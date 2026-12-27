
"""
Explicit Planck-divisor incidence populations.

Preserve written geometric factors, signs, powers,
slots, numerator/denominator positions and membership.

No arbitrary integer factorization.
No expansion of physical dependencies.
"""

from pathlib import Path
from collections import Counter
import re

import yaml
import sympy as sp

DIVISORS = (44, 35, 18, 32, 8)

SLOTS = {
    "external": "external_geometry",
    "internal": "inversion_geometry",
}

SCOPES = ("combined", "external", "internal")

# Recognize explicit divisor factors, including:
# !5, -35, 18^0.5, 8^(0.5), 8^3.
#
# Do not classify exponents, indices, or arbitrary
# multiples as independent divisor occurrences.

FACTOR = re.compile(
    r"^[+-]?"
    r"(!5|44|35|18|32|8)"
    r"(?:\s*\^\s*"
    r"(?:\(\s*[+-]?\d+(?:\.\d+)?\s*\)"
    r"|[+-]?\d+(?:\.\d+)?))?$"
)


def classify_factor(raw):

    text = str(raw).strip()

    match = FACTOR.fullmatch(text)

    if not match:
        return None

    token = match.group(1)

    return 44 if token == "!5" else int(token)


def equation_occurrences(recipe):

    result = []

    for scope, slot in SLOTS.items():

        geometry = recipe[slot]

        for side in ("numerator", "denominator"):

            for factor in geometry.get(side) or []:

                divisor = classify_factor(factor)

                if divisor is None:
                    continue

                result.append({
                    "divisor": divisor,
                    "scope": scope,
                    "slot": slot,
                    "side": side,
                    "factor": str(factor),
                })

    return result


def cell(members, occurrences, divisor, scope):

    result = []

    for member in members:

        matches = [
            item
            for item in occurrences[member["number"]]
            if item["divisor"] == divisor
            and (
                scope == "combined"
                or item["scope"] == scope
            )
        ]

        if matches:

            result.append({
                **member,
                "factors": matches,
            })

    return {
        "population": len(result),
        "members": result,
    }


def make_scope(matrices, occurrences, scope):

    columns = []

    for matrix in matrices:

        rows = []
        all_members = []

        for root_row in matrix["cells"]:

            for root_cell in root_row:

                if not root_cell["admissible"]:
                    continue

                members = root_cell["members"]

                all_members.extend(members)

                rows.append({
                    "expression": root_cell["expression"],
                    "root_population":
                        root_cell["population"],
                    "cells": [
                        cell(
                            members,
                            occurrences,
                            divisor,
                            scope
                        )
                        for divisor in DIVISORS
                    ],
                })

        assert len(all_members) == 36

        assert len({
            m["number"] for m in all_members
        }) == 36

        cells = [
            cell(
                all_members,
                occurrences,
                divisor,
                scope
            )
            for divisor in DIVISORS
        ]

        counts = [
            c["population"] for c in cells
        ]

        for j, count in enumerate(counts):

            assert sum(
                row["cells"][j]["population"]
                for row in rows
            ) == count

        support = [
            int(count > 0)
            for count in counts
        ]

        occupied = sum(support)

        missing = [
            divisor
            for divisor, bit in zip(
                DIVISORS, support
            )
            if not bit
        ]

        deficit = (
            len(missing) if occupied else 0
        )

        columns.append({
            "column": matrix["column"],
            "cells": cells,
            "support": support,
            "coverage": occupied,
            "deficit": deficit,
            "missing": missing if occupied else [],
            "status": (
                "none" if occupied == 0
                else "complete"
                if occupied == len(DIVISORS)
                else "incomplete"
            ),
            "joint_rows": rows,
        })

    assert len(columns) == 8

    support_matrix = [
        item["support"] for item in columns
    ]

    return {
        "columns": columns,
        "support_matrix": support_matrix,
        "rank": int(
            sp.Matrix(support_matrix).rank()
        ),
        "deficit": sum(
            item["deficit"] for item in columns
        ),
    }


def build_planck_population(
    recipe_path,
    canonical_matrices,
    candidate_matrices=None
):

    recipes = yaml.safe_load(
        Path(recipe_path).read_text(
            encoding="utf-8"
        )
    )["constants"]

    assert len(recipes) == 288

    numbers = {
        int(recipe["recipe_number"])
        for recipe in recipes
    }

    assert numbers == set(range(1, 289))

    assert Counter(
        int(recipe["column"])
        for recipe in recipes
    ) == {
        k: 36 for k in range(1, 9)
    }

    occurrences = {
        int(recipe["recipe_number"]):
            equation_occurrences(recipe)
        for recipe in recipes
    }

    canonical = {
        scope: make_scope(
            canonical_matrices,
            occurrences,
            scope
        )
        for scope in SCOPES
    }

    candidate = None

    if candidate_matrices is not None:

        # Current candidate interface changes
        # root assignments only.
        #
        # The geometric factors remain canonical.

        candidate = {
            scope: make_scope(
                candidate_matrices,
                occurrences,
                scope
            )
            for scope in SCOPES
        }

        for scope in SCOPES:

            old = canonical[scope]
            new = candidate[scope]

            assert (
                old["support_matrix"]
                == new["support_matrix"]
            )

            for a, b in zip(
                old["columns"],
                new["columns"]
            ):

                assert [
                    c["population"]
                    for c in a["cells"]
                ] == [
                    c["population"]
                    for c in b["cells"]
                ]

    return {
        "divisors": list(DIVISORS),
        "canonical": canonical,
        "candidate": candidate,
        "candidate_geometry_policy":
            "canonical-geometry-root-replacements-only",
    }


def report_planck(data):

    for scope in SCOPES:

        result = data["canonical"][scope]

        print(
            f"\n=== PLANCK POPULATION: "
            f"{scope.upper()} ==="
        )

        print("Divisors:", data["divisors"])

        for column in result["columns"]:

            print(
                f"Column {column['column']}:",
                [
                    cell["population"]
                    for cell in column["cells"]
                ],
                "|", column["status"],
                "| missing:", column["missing"]
            )

        print("Support rank:", result["rank"])

        print(
            "Completeness deficit:",
            result["deficit"]
        )

    print(
        "\nPASS: Joint divisor marginals verified."
    )

    print(
        "PASS: Distinct equation incidences counted."
    )

    print(
        "PASS: Factor positions preserved."
    )
