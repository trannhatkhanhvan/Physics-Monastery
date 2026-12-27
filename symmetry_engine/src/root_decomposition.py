
"""
Root decomposition snapshots.

The canonical and candidate populations are derived
from the existing root_population engine.

No canonical recipes are modified.
"""

from collections import Counter, defaultdict
from decimal import localcontext
from pathlib import Path

import argparse
import hashlib
import json
import signal

import sympy as sp

from census import (
    load_baseline,
    build_census,
    RECIPE_PATH,
    NUMERICAL_PATH,
)

from root_algebra import ROOTS, r, theta

from planck_population import (
    build_planck_population,
    report_planck,
)


from root_population import (
    build_dictionary,
    baseline_assignments,
    population_counts,
    structural_key,
    analyze_matrices,
    compare_candidate,
)

z1, z2, z3, z4 = ROOTS

BASE = Path(__file__).resolve().parents[1]

OUTPUT = BASE / "latest-root-decomposition.json"


def digest(path):

    return hashlib.sha256(
        path.read_bytes()
    ).hexdigest()


def matrix_specs():

    powers = [
        str(n) for n in range(1, 9)
    ]

    return [
        {
            "column": 1,
            "title": "Angular powers",
            "rows": ["жθ"],
            "columns": powers,
            "expressions": [
                [
                    theta**n
                    for n in range(1, 9)
                ]
            ],
        },
        {
            "column": 2,
            "title": "Radial powers",
            "rows": ["жr"],
            "columns": powers,
            "expressions": [
                [
                    r**n
                    for n in range(1, 9)
                ]
            ],
        },
        {
            "column": 3,
            "title": "Pair products",
            "rows": ["Pair"],
            "columns": ["12", "34"],
            "expressions": [
                [z1*z2, z3*z4]
            ],
        },
        {
            "column": 4,
            "title": "Triple products",
            "rows": ["134", "234"],
            "columns": powers,
            "expressions": [
                [
                    (z1*z3*z4)**n
                    for n in range(1, 9)
                ],
                [
                    (z2*z3*z4)**n
                    for n in range(1, 9)
                ],
            ],
        },
        *[
            {
                "column": column,
                "title": title,
                "rows": ["12", "34"],
                "columns": ["+", "−"],
                "expressions": [
                    [
                        z1**power+z2**power,
                        z1**power-z2**power,
                    ],
                    [
                        z3**power+z4**power,
                        z3**power-z4**power,
                    ],
                ],
            }
            if kind == "pair"
            else {
                "column": column,
                "title": title,
                "rows": ["ж₁", "ж₂"],
                "columns": ["++", "+−", "−+", "−−"],
                "expressions": [
                    [
                        root**power
                        + s*z3**power
                        + t*z4**power
                        for s, t in (
                            (1, 1),
                            (1, -1),
                            (-1, 1),
                            (-1, -1),
                        )
                    ]
                    for root in (z1, z2)
                ],
            }
            for column, title, power, kind in (
                (5, "Pair traces", 1, "pair"),
                (6, "Triple traces", 1, "triple"),
                (7, "Pair quadrances", 2, "pair"),
                (8, "Triple quadrances", 2, "triple"),
            )
        ],
    ]


def matrix_snapshot(assignments, dictionary):

    counts = population_counts(assignments)

    membership = defaultdict(list)

    for row in assignments.values():

        membership[row["key"]].append({
            "number": row["number"],
            "constant_id": row["constant_id"],
            "sign": row["sign"],
        })

    analytical = {
        item["column"]: item
        for item in analyze_matrices(counts)
    }

    matrices = []

    represented_keys = set()

    for spec in matrix_specs():

        column = spec["column"]

        cells = []

        for expressions in spec["expressions"]:

            row = []

            for expression in expressions:

                key = (
                    column,
                    structural_key(expression)
                )

                item = dictionary.get(key)

                admissible = bool(
                    item and item["admissible"]
                )

                population = counts.get(key, 0)

                members = sorted(
                    membership.get(key, []),
                    key=lambda member: member["number"]
                )

                assert len(members) == population

                if admissible:

                    assert key not in represented_keys

                    represented_keys.add(key)

                else:

                    assert population == 0

                row.append({
                    "expression": key[1],
                    "latex": sp.latex(expression),
                    "admissible": admissible,
                    "parity": (
                        item["parity"]
                        if item else None
                    ),
                    "population": (
                        population
                        if admissible else None
                    ),
                    "members": members,
                })

            cells.append(row)

        row_totals = [
            sum(
                cell["population"] or 0
                for cell in row
            )
            for row in cells
        ]

        column_totals = [
            sum(
                row[j]["population"] or 0
                for row in cells
            )
            for j in range(len(cells[0]))
        ]

        assert sum(row_totals) == 36

        matrix = {
            "column": column,
            "title": spec["title"],
            "rows": spec["rows"],
            "columns": spec["columns"],
            "cells": cells,
            "row_totals": row_totals,
            "column_totals": column_totals,
            "total": sum(row_totals),
        }

        if column in analytical:

            data = analytical[column]

            expected = [
                [
                    cell["population"] or 0
                    for cell in row
                ]
                for row in cells
            ]

            assert expected == data["matrix"]

            matrix["walsh"] = (
                data["walsh_coefficients"]
            )

            if "even_walsh_coefficients" in data:

                matrix["even_walsh"] = (
                    data["even_walsh_coefficients"]
                )

        matrices.append(matrix)

    admissible_keys = {
        key
        for key, item in dictionary.items()
        if item["admissible"]
    }

    assert represented_keys == admissible_keys

    assert len(represented_keys) == 44

    assert len(assignments) == 288

    assert sum(
        matrix["total"]
        for matrix in matrices
    ) == 288

    return matrices


def candidate_assignments(
    assignments,
    replacements,
    dictionary
):

    # Validate all changes through the existing
    # population engine before constructing a
    # complete alternative assignment.

    comparison = compare_candidate(
        assignments,
        replacements,
        dictionary
    )

    candidate = {
        number: dict(row)
        for number, row in assignments.items()
    }

    for change in comparison["changes"]:

        row = candidate[change["number"]]

        row["key"] = (
            change["column"],
            change["to"]
        )

        row["sign"] = change["new_sign"]

    assert len(candidate) == 288

    assert Counter(
        row["column"]
        for row in candidate.values()
    ) == {
        n: 36 for n in range(1, 9)
    }

    return candidate, comparison


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--candidate",
        type=Path,
        help="Optional candidate replacement JSON."
    )

    args = parser.parse_args()

    with localcontext() as ctx:

        ctx.prec = 100

        recipes, records, baseline = (
            load_baseline()
        )

        census = build_census(recipes, records)

        dictionary = build_dictionary()

        assignments = baseline_assignments(
            census, dictionary
        )

        canonical = matrix_snapshot(
            assignments, dictionary
        )

        result = {
            "schema": 1,
            "baseline": baseline,
            "canonical": canonical,
            "candidate": None,
        }

        if args.candidate:

            proposal = json.loads(
                args.candidate.read_text(
                    encoding="utf-8"
                )
            )

            assert (
                proposal["recipe_sha256"]
                == baseline["recipe_sha256"]
            ), "Candidate recipe source is stale."

            replacements = {
                int(number): expression
                for number, expression
                in proposal["replacements"].items()
            }

            alternate, comparison = (
                candidate_assignments(
                    assignments,
                    replacements,
                    dictionary
                )
            )

            matrices = matrix_snapshot(
                alternate, dictionary
            )

            for old, new in zip(
                canonical, matrices
            ):

                assert old["total"] == new["total"] == 36

                delta = [
                    (
                        (b["population"] or 0)
                        - (a["population"] or 0)
                    )
                    for old_row, new_row in zip(
                        old["cells"], new["cells"]
                    )
                    for a, b in zip(old_row, new_row)
                ]

                assert sum(delta) == 0

            result["candidate"] = {
                "name": proposal.get(
                    "name",
                    "Candidate assignment"
                ),
                "matrices": matrices,
                "changes": comparison["changes"],
                "numerically_validated": False,
            }

        assert (
            digest(RECIPE_PATH)
            == baseline["recipe_sha256"]
        )

        assert (
            digest(NUMERICAL_PATH)
            == baseline["numerical_sha256"]
        )

        result["planck"] = build_planck_population(
            RECIPE_PATH,
            canonical,
            (
                result["candidate"]["matrices"]
                if result["candidate"] else None
            )
        )

        report_planck(result["planck"])

        temporary = OUTPUT.with_suffix(".json.tmp")

        temporary.write_text(
            json.dumps(
                result,
                indent=2,
                ensure_ascii=False
            ) + "\n",
            encoding="utf-8"
        )

        temporary.replace(OUTPUT)

        print("\n=== ROOT DECOMPOSITION ===")

        for matrix in canonical:

            print(
                f"\nN_{matrix['column']} | "
                f"{matrix['title']}"
            )

            for row in matrix["cells"]:

                print([
                    cell["population"]
                    for cell in row
                ])

            print("Total:", matrix["total"])

        print("\nPASS: All 44 admissible roots represented.")
        print("PASS: All 288 equation memberships verified.")
        print("PASS: Eight population matrices.")
        print("PASS: Each column contains 36 equations.")
        print("PASS: Existing Walsh matrices matched.")
        print("PASS: Canonical recipes unchanged.")
        print("PASS: Numerical snapshot unchanged.")

        if result["candidate"]:

            print(
                "Candidate structural changes:",
                len(result["candidate"]["changes"])
            )

            print(
                "PASS: Candidate population conservation."
            )

        print("SAVED:", OUTPUT)


def timeout_handler(signum, frame):

    raise TimeoutError(
        "Root decomposition time budget exceeded."
    )


if __name__ == "__main__":

    signal.signal(
        signal.SIGALRM,
        timeout_handler
    )

    signal.alarm(120)

    try:

        main()

    finally:

        signal.alarm(0)
