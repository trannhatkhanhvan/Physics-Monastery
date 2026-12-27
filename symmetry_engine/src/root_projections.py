
"""
Exact conjugation-projection census.

Expand the symmetry dictionary using the
Closed-Forms Explorer's projected triple actions.

Preserve structural identity, algebraic identity,
parent pairing, scalar parity and spectral origin.

Read-only. No canonical recipe modifications.
"""

from collections import Counter, defaultdict
from decimal import localcontext
from pathlib import Path

import json
import signal
import hashlib

import sympy as sp

from census import (
    load_baseline,
    build_census,
    checksum,
    RECIPE_PATH,
    NUMERICAL_PATH,
)

from root_algebra import (
    ROOTS,
    from_recipe,
    normal_form,
)

from conjugation import (
    classify,
    conjugate,
    project_even,
    project_odd,
)

from root_population import (
    build_dictionary,
    baseline_assignments,
    population_counts,
    structural_key,
    algebraic_key,
    unsigned_algebraic_key,
)

z1, z2, z3, z4 = ROOTS

BASE = Path(__file__).resolve().parents[2]

CLOSED_FORMS = (
    BASE
    / "symmetry_engine/root-projection-dictionary.json"
)

OUTPUT = (
    BASE
    / "symmetry_engine/latest-root-projections.json"
)

MAX_RUNTIME_SECONDS = 120


# =====================================================
# EXACT ALGEBRA
# =====================================================

def equivalent(left, right):

    return normal_form(
        sp.expand(left-right)
    ) == 0


def exact_projection(parent, operation):

    if operation == "Re":

        return sp.expand(
            project_even(parent)
        )

    if operation == "Im":

        return sp.expand(
            project_odd(parent)/sp.I
        )

    raise ValueError(operation)


def physical_identification(expression):

    # Identification used by the model,
    # not an independently established
    # experimental identity.

    if equivalent(expression, z1**2):

        return {
            "symbol": "alpha",
            "name": "fine-structure constant",
            "status": "model-identification",
        }

    return None


# =====================================================
# READ THE CLOSED-FORMS DICTIONARY
# =====================================================

def load_projected_actions():

    entries = json.loads(
        CLOSED_FORMS.read_text(encoding="utf-8")
    )

    assert len({
        item["id"] for item in entries
    }) == len(entries)

    projected = [
        item
        for item in entries
        if item.get("projection") in ("Re", "Im")
    ]

    assert len(projected) == 24

    assert Counter(
        item["column"] for item in projected
    ) == {
        4: 16,
        6: 4,
        8: 4,
    }

    assert all(
        item["kind"] == "real"
        for item in projected
    )

    assert all(
        item["rootPartCount"] == 3
        for item in projected
    )

    print(
        "PASS: Closed-Forms projection "
        "dictionary verified."
    )

    return projected


# =====================================================
# PROJECTED ROOT IDENTITIES
# =====================================================

def build_projections(entries):

    projected = []

    parents = defaultdict(dict)

    for item in entries:

        column = item["column"]

        operation = item["projection"]

        parent_text = item["parentExpression"]

        parent = from_recipe(parent_text)

        assert classify(parent) == "mixed"

        scalar = exact_projection(
            parent, operation
        )

        assert normal_form(scalar) != 0

        # Re and Im both return real scalars.

        assert equivalent(
            conjugate(scalar),
            scalar
        )

        origin_parity = (
            "even" if operation == "Re"
            else "odd"
        )

        component = (
            scalar if operation == "Re"
            else sp.I*scalar
        )

        expected_component = (
            project_even(parent)
            if operation == "Re"
            else project_odd(parent)
        )

        assert equivalent(
            component,
            expected_component
        )

        parent_key = (
            column,
            structural_key(parent)
        )

        record = {
            "id": item["id"],
            "label": item["label"],
            "column": column,
            "construction": "projection",
            "search_active": item["searchActive"],
            "projection": operation,
            "parent": parent_text,
            "parent_key": parent_key[1],
            "power": item["matrixPower"],
            "expression": scalar,
            "reduced_expression":
                str(sp.factor(scalar)),
            "spectral_component":
                str(component),
            "spectral_parity": origin_parity,
            "scalar_parity": "even",
            "algebraic_class":
                algebraic_key(scalar),
            "unsigned_algebraic_class":
                unsigned_algebraic_key(scalar),
            "numerical_value": item["value"],
            "physical_identification":
                physical_identification(scalar),
        }

        assert operation not in parents[parent_key]

        parents[parent_key][operation] = record

        projected.append(record)

    # Verify that both complementary projections
    # reconstruct every original mixed parent.

    for parent_key, pair in parents.items():

        assert set(pair) == {"Re", "Im"}

        real = pair["Re"]
        imag = pair["Im"]

        parent = from_recipe(real["parent"])

        assert equivalent(
            real["expression"]
            + sp.I*imag["expression"],
            parent
        )

        real["complement_id"] = imag["id"]

        imag["complement_id"] = real["id"]

    assert len(parents) == 12

    print(
        "PASS: 24 projected scalar identities."
    )

    print(
        "PASS: All 12 complex parents "
        "exactly reconstructed."
    )

    return projected


# =====================================================
# EXACT FAMILY TESTS
# =====================================================

def self_test(projected):

    for item in projected:

        column = item["column"]

        power = item["power"]

        parent = from_recipe(item["parent"])

        actual = item["expression"]

        if column == 4:

            D = (z1*z2)**power

            expected = (
                D*(z3**power+z4**power)/2
                if item["projection"] == "Re"
                else
                D*(z3**power-z4**power)/(2*sp.I)
            )

        elif column in (6, 8):

            j = (
                z1 if "zhe_1" in item["parent"]
                else z2
            )

            expected = (
                j**power
                if item["projection"] == "Re"
                else
                (z3**power-z4**power)/sp.I
            )

        else:

            raise ValueError(column)

        assert equivalent(actual, expected), (
            item["id"]
        )

    print(
        "PASS: Exact exterior-product "
        "projection identities."
    )

    print(
        "PASS: Exact additive projection "
        "reductions."
    )

    alpha_rows = [
        item for item in projected
        if item["physical_identification"]
    ]

    assert any(
        item["column"] == 8
        and item["projection"] == "Re"
        and equivalent(item["expression"], z1**2)
        for item in alpha_rows
    )

    print(
        "PASS: Model alpha identification retained."
    )


# =====================================================
# COMBINE DIRECT AND PROJECTED VOCABULARIES
# =====================================================

def expanded_vocabulary(
    dictionary,
    counts,
    projected
):

    entries = []

    for key, item in dictionary.items():

        if not item["admissible"]:
            continue

        entries.append({
            "id": key[1],
            "column": key[0],
            "construction": "direct",
            "expression": item["expression"],
            "reduced_expression":
                str(item["expression"]),
            "scalar_parity": item["parity"],
            "spectral_parity": item["parity"],
            "algebraic_class":
                item["algebraic_class"],
            "unsigned_algebraic_class":
                item["unsigned_algebraic_class"],
            "population": counts[key],
        })

    assert len(entries) == 44

    for item in projected:

        entries.append({
            **item,
            "population": 0,
        })

    assert len(entries) == 68

    assert sum(
        item["population"]
        for item in entries
    ) == 288

    assert Counter(
        item["column"]
        for item in entries
    ) == {
        1: 8,
        2: 8,
        3: 2,
        4: 26,
        5: 4,
        6: 8,
        7: 4,
        8: 8,
    }

    return entries


# =====================================================
# IDENTIFY EXACT EQUIVALENCES
# =====================================================

def equivalence_groups(entries):

    groups = defaultdict(list)

    for item in entries:

        groups[
            item["unsigned_algebraic_class"]
        ].append(item)

    result = []

    for key, members in groups.items():

        if len(members) < 2:
            continue

        representative = members[0]

        relations = []

        for item in members:

            sign = (
                1 if equivalent(
                    item["expression"],
                    representative["expression"]
                )
                else -1
            )

            assert equivalent(
                item["expression"],
                sign*representative["expression"]
            )

            relations.append({
                "column": item["column"],
                "id": item["id"],
                "construction": item["construction"],
                "sign": sign,
                "population": item["population"],
            })

        result.append({
            "algebraic_class": key,
            "representative":
                representative["id"],
            "members": relations,
        })

    return result


# =====================================================
# PROJECTION-PAIR POPULATION TRACKING
# =====================================================

def projection_populations(
    entries,
    assignments=None
):

    # Optional candidate counts:
    # {(column, structural_id): population}
    #
    # This allows subsequent search modules to
    # evaluate paired occupancy without changing
    # the canonical recipe file.

    pairs = defaultdict(dict)

    for item in entries:

        if item["construction"] != "projection":
            continue

        key = (
            item["column"],
            item["parent_key"]
        )

        population = (
            item["population"]
            if assignments is None
            else assignments.get(
                (item["column"], item["id"]),
                0
            )
        )

        assert isinstance(population, int)
        assert population >= 0

        pairs[key][item["projection"]] = {
            "id": item["id"],
            "population": population,
        }

    result = []

    for key, pair in pairs.items():

        even = pair["Re"]["population"]
        odd = pair["Im"]["population"]

        status = (
            "paired"
            if even > 0 and odd > 0
            else "unoccupied"
            if even == 0 and odd == 0
            else "unpaired"
        )

        result.append({
            "column": key[0],
            "parent": key[1],
            "Re": pair["Re"],
            "Im": pair["Im"],
            "total": even+odd,
            "contrast": even-odd,
            "status": status,
        })

    return result


# =====================================================
# REPORT
# =====================================================

def report(entries, groups, pairs):

    print("\n=== EXPANDED ROOT VOCABULARY ===")

    for column in range(1, 9):

        rows = [
            item for item in entries
            if item["column"] == column
        ]

        direct = sum(
            item["construction"] == "direct"
            for item in rows
        )

        projected = len(rows)-direct

        population = sum(
            item["population"]
            for item in rows
        )

        assert population == 36

        print(
            f"Column {column}: "
            f"{direct} direct + "
            f"{projected} projected = "
            f"{len(rows)} families | "
            f"{population} equations"
        )

    print("\n=== PROJECTED ROOT REDUCTIONS ===")

    for item in entries:

        if item["construction"] != "projection":
            continue

        print(
            f"Column {item['column']} | "
            f"{item['id']}"
        )

        print(
            "  Reduced:",
            item["reduced_expression"]
        )

        print(
            "  Spectral origin:",
            item["spectral_parity"]
        )

        print(
            "  Complement:",
            item["complement_id"]
        )

        if item["physical_identification"]:

            print(
                "  Model identification:",
                item["physical_identification"]["symbol"]
            )

    print("\n=== EXACT EQUIVALENCE GROUPS ===")

    for group in groups:

        print(
            "\nRepresentative:",
            group["representative"]
        )

        for item in group["members"]:

            print(
                f"  Column {item['column']} | "
                f"sign={item['sign']:+d} | "
                f"{item['id']}"
            )

    print("\n=== PROJECTION PAIR POPULATIONS ===")

    for pair in pairs:

        print(
            f"Column {pair['column']} | "
            f"Re={pair['Re']['population']} | "
            f"Im={pair['Im']['population']} | "
            f"{pair['status']} | "
            f"{pair['parent']}"
        )

    print("\n=== FINAL SUMMARY ===")

    print("Structural representations:", len(entries))

    print(
        "Signed algebraic classes:",
        len({
            item["algebraic_class"]
            for item in entries
        })
    )

    print(
        "Algebraic classes modulo sign:",
        len({
            item["unsigned_algebraic_class"]
            for item in entries
        })
    )

    print(
        "Occupied structural representations:",
        sum(
            item["population"] > 0
            for item in entries
        )
    )

    print(
        "Column-constrained assignments:",
        len(entries)*36
    )


# =====================================================
# MAIN
# =====================================================

def timeout_handler(signum, frame):

    raise TimeoutError(
        "Projection census time budget exceeded."
    )


def main():

    signal.signal(
        signal.SIGALRM,
        timeout_handler
    )

    signal.alarm(MAX_RUNTIME_SECONDS)

    try:

        with localcontext() as ctx:

            ctx.prec = 100

            initial_dictionary_hash = (
                hashlib.sha256(
                    CLOSED_FORMS.read_bytes()
                ).hexdigest()
            )

            recipes, records, baseline = (
                load_baseline()
            )

            census = build_census(
                recipes, records
            )

            dictionary = build_dictionary()

            assignments = baseline_assignments(
                census, dictionary
            )

            counts = population_counts(
                assignments
            )

            projected = build_projections(
                load_projected_actions()
            )

            self_test(projected)

            entries = expanded_vocabulary(
                dictionary,
                counts,
                projected
            )

            groups = equivalence_groups(entries)

            pairs = projection_populations(entries)

            report(entries, groups, pairs)

            # Confirm that the population API
            # distinguishes occupied pairs from
            # unpaired projections.

            first = pairs[0]

            synthetic = {
                (
                    first["column"],
                    first["Re"]["id"]
                ): 2,
                (
                    first["column"],
                    first["Im"]["id"]
                ): 1,
            }

            test = projection_populations(
                entries, synthetic
            )

            assert test[0]["status"] == "paired"
            assert test[0]["total"] == 3
            assert test[0]["contrast"] == 1

            assert all(
                item["status"] == "unoccupied"
                for item in pairs
            )

            print(
                "PASS: Projection-pair "
                "population test."
            )

            assert checksum(
                RECIPE_PATH.read_bytes()
            ) == baseline["recipe_sha256"]

            assert checksum(
                NUMERICAL_PATH.read_bytes()
            ) == baseline["numerical_sha256"]

            assert hashlib.sha256(
                CLOSED_FORMS.read_bytes()
            ).hexdigest() == initial_dictionary_hash

            output = {
                "schema": 1,
                "baseline": baseline,
                "closed_forms_sha256":
                    initial_dictionary_hash,
                "vocabulary": [
                    {
                        **item,
                        "expression":
                            str(item["expression"]),
                    }
                    for item in entries
                ],
                "equivalence_groups": groups,
                "projection_pairs": pairs,
            }

            temporary = OUTPUT.with_suffix(
                ".json.tmp"
            )

            temporary.write_text(
                json.dumps(
                    output,
                    indent=2,
                    ensure_ascii=False
                ) + "\n",
                encoding="utf-8"
            )

            temporary.replace(OUTPUT)

            print(f"\nSAVED: {OUTPUT}")

            print(
                "PASS: Canonical recipes unchanged."
            )

            print(
                "PASS: Numerical snapshot unchanged."
            )

            print(
                "PASS: Closed-Forms dictionary unchanged."
            )

            print(
                "PASS: Projection census complete."
            )

    finally:

        signal.alarm(0)


if __name__ == "__main__":

    main()
