
"""
Column-specific matrix root vocabulary.

Read-only structural analysis.
Never modifies canonical recipes or numerical exports.
"""

from itertools import combinations, product
from collections import defaultdict
from decimal import localcontext
from pathlib import Path
import json

import mpmath as mp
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
    r,
    theta,
    from_recipe,
    normal_form,
    spectral_trace,
    spectral_determinant,
)

mp.mp.dps = 85

TOLERANCE = mp.mpf("5.5")

OUTPUT = (
    Path(__file__).resolve().parents[1]
    / "latest-column-roots.json"
)


# =====================================================
# COLUMN-SPECIFIC ROOT VOCABULARY
# =====================================================

def column_vocabulary():

    columns = defaultdict(list)

    def add(column, expression, family, **metadata):

        columns[column].append({
            "expression": expression,
            "family": family,
            "metadata": metadata,
        })

    # Column 1: polar rotation.
    # Column 2: polar dilation.

    for n in range(1, 9):

        add(
            1, theta**n,
            "polar-rotation",
            power=n
        )

        add(
            2, r**n,
            "polar-dilation",
            power=n
        )

    # Column 3: exterior degree 2.

    for selected in combinations(range(4), 2):

        if selected == (0, 1):
            sector = "oscillatory"
        elif selected == (2, 3):
            sector = "circulatory"
        else:
            sector = "mixed-tensor"

        add(
            3,
            spectral_determinant(selected, 1),
            "pair-product",
            selected=[i+1 for i in selected],
            sector=sector,
            power=1,
        )

    # Column 4: complete exterior degree 3.

    for selected in combinations(range(4), 3):

        sector = (
            "oscillatory"
            if {2, 3}.issubset(selected)
            else "circulatory"
        )

        omitted = next(
            i+1 for i in range(4)
            if i not in selected
        )

        for n in range(1, 9):

            add(
                4,
                spectral_determinant(selected, n),
                "triple-product",
                selected=[i+1 for i in selected],
                omitted=omitted,
                sector=sector,
                power=n,
            )

    # Columns 5-8: selected signed spectral traces.
    #
    # Preserve every relative signature while removing
    # redundant global sign reversals.

    for column, size, power in (
        (5, 2, 1),
        (6, 3, 1),
        (7, 2, 2),
        (8, 3, 2),
    ):

        for selected in combinations(range(4), size):

            for tail in product((-1, 1), repeat=size-1):

                signs = (1,) + tail

                weights = [0, 0, 0, 0]

                for i, sign in zip(selected, signs):
                    weights[i] = sign

                add(
                    column,
                    spectral_trace(weights, power),
                    "signed-spectral-trace",
                    selected=[i+1 for i in selected],
                    weights=weights,
                    power=power,
                )

    return dict(columns)


# =====================================================
# RECOVER THE NUMERICAL ROOTS
#
# Use the existing high-precision numerical export.
# Validate against every current root action.
# =====================================================

def as_mp(value):
    return mp.mpf(str(value))


def row_root(row):
    return mp.mpc(
        as_mp(row["root_real"]),
        as_mp(row["root_imag"])
    )


def evaluate(expression, values):

    replacements = {}

    for symbol, value in values.items():

        value = mp.mpc(value)

        replacements[symbol] = (
            sp.Float(str(value.real), 80)
            + sp.I * sp.Float(str(value.imag), 80)
        )

    result = expression.evalf(
        75, subs=replacements
    )

    real, imag = result.as_real_imag()

    return mp.mpc(str(real), str(imag))


def recover_roots(census):

    actions = defaultdict(list)

    for row in census:

        expression = from_recipe(
            row["expression"]
        )

        actions[normal_form(expression)].append(
            row_root(row)
        )

    def known(expression):

        key = normal_form(expression)

        if key not in actions:
            raise ValueError(
                f"Missing baseline action: {expression}"
            )

        values = actions[key]
        first = values[0]

        for value in values:

            if abs(value-first) > (
                mp.mpf("1e-55")
                * max(1, abs(first))
            ):
                raise ValueError(
                    "Inconsistent baseline root action."
                )

        return first

    z1, z2, z3, z4 = ROOTS

    # Complementary trace identities give z1 and z2.

    v1 = -known(z2+z3+z4)
    v2 = -known(z1+z3+z4)

    # Trace closure and circulatory spectral difference.

    circulatory_sum = -v1-v2

    circulatory_difference = known(z3-z4)

    v3 = (
        circulatory_sum + circulatory_difference
    ) / 2

    v4 = (
        circulatory_sum - circulatory_difference
    ) / 2

    # Positive radial coordinate.

    radius = mp.sqrt(
        known(r**2).real
    )

    # Preserve the signed rotation coordinate using
    # the ratio of its existing third and second powers.

    angle = known(theta**3) / known(theta**2)

    values = {
        z1: v1,
        z2: v2,
        z3: v3,
        z4: v4,
        r: radius,
        theta: angle,
    }

    # Validate reconstruction before any search.

    for row in census:

        expression = from_recipe(
            row["expression"]
        )

        predicted = evaluate(
            expression, values
        )

        expected = row_root(row)

        if abs(predicted-expected) > (
            mp.mpf("1e-50")
            * max(1, abs(expected))
        ):

            raise AssertionError(
                f"Root reconstruction failed: "
                f"{row['constant_id']}"
            )

    print(
        "PASS: Numerical roots reconstruct "
        "all 288 current root actions."
    )

    print("\n=== RECOVERED ROOTS ===")

    for symbol, value in values.items():
        print(symbol, "=", mp.nstr(value, 30))

    return values


# =====================================================
# REPORT AND VALIDATE THE COLUMN GRAMMAR
# =====================================================

def validate_vocabulary(columns, census):

    expected_counts = {
        1: 8,
        2: 8,
        3: 6,
        4: 32,
        5: 12,
        6: 16,
        7: 12,
        8: 16,
    }

    assert {
        column: len(entries)
        for column, entries in columns.items()
    } == expected_counts

    permitted = {}

    for column, entries in columns.items():

        keys = {
            normal_form(item["expression"])
            for item in entries
        }

        # Overall sign is a representation choice.
        # Keep its effect on the internal geometry.

        permitted[column] = keys | {
            -key for key in keys
        }

    for row in census:

        key = normal_form(
            from_recipe(row["expression"])
        )

        if key not in permitted[row["column"]]:

            raise AssertionError(
                f"Current root outside column vocabulary: "
                f"{row['constant_id']}"
            )

    print(
        "PASS: All 288 current root actions "
        "are admitted by their column grammar."
    )


def serialize_value(value):

    value = mp.mpc(value)

    return {
        "real": mp.nstr(value.real, 65),
        "imag": mp.nstr(value.imag, 65),
        "modulus": mp.nstr(abs(value), 65),
    }


def axis_of(value):

    scale = abs(value)

    if scale == 0:
        return "zero"

    if abs(value.imag) <= scale*mp.mpf("1e-50"):
        return "real"

    if abs(value.real) <= scale*mp.mpf("1e-50"):
        return "imaginary"

    return "complex"


def report_vocabulary(columns, values):

    output = []

    print("\n=== PERMITTED COLUMN ROOT ACTIONS ===")

    for column in range(1, 9):

        entries = columns[column]

        print(
            f"\nCOLUMN {column} | "
            f"{len(entries)} permitted actions"
        )

        for item in entries:

            expression = item["expression"]

            value = evaluate(
                expression, values
            )

            entry = {
                "column": column,
                "expression": str(expression),
                "family": item["family"],
                "metadata": item["metadata"],
                "value": serialize_value(value),
                "axis": axis_of(value),
            }

            output.append(entry)

            print(
                f"  {expression} | "
                f"{entry['axis']} | "
                f"{mp.nstr(value, 12)}"
            )

    return output


# =====================================================
# COLUMN 4 ALTERNATIVE ROOT ASSIGNMENTS
# =====================================================

def required_inversion(row):

    # Reconstruct from the high-precision internal
    # geometry export rather than relying on the
    # abbreviated inversion display.

    geometry = mp.mpc(
        as_mp(row["internal_real"]),
        as_mp(row["internal_imag"]),
    )

    inversion = geometry * row_root(row)

    if abs(inversion.imag) > (
        mp.mpf("1e-50")
        * max(1, abs(inversion))
    ):
        raise ValueError(
            "Baseline inversion is not real."
        )

    return inversion.real


def scan_column_four(columns, census, values):

    rows = [
        row for row in census
        if row["column"] == 4
    ]

    candidates = []

    actions = [
        (
            item,
            evaluate(item["expression"], values)
        )
        for item in columns[4]
    ]

    print("\n=== COLUMN 4 ALTERNATIVE ASSIGNMENTS ===")

    for row in rows:

        inversion = required_inversion(row)

        inversion_uncertainty = (
            as_mp(row["internal_uncertainty"])
            * abs(row_root(row))
        )

        current = normal_form(
            from_recipe(row["expression"])
        )

        print(
            f"\n#{row['number']:03d} "
            f"{row['constant_id']}"
        )

        print("  Current:", row["expression"])

        print(
            "  Current sigma:",
            row["sigma"]
        )

        for item, root_value in actions:

            if abs(root_value) == 0:
                continue

            geometry = inversion/root_value

            # Uncertainty is a directed segment in
            # the complex plane, not a circular disk.

            uncertainty_vector = (
                inversion_uncertainty/root_value
            )

            low = (
                geometry
                - TOLERANCE*uncertainty_vector
            )

            high = (
                geometry
                + TOLERANCE*uncertainty_vector
            )

            is_current = (
                normal_form(item["expression"])
                == current
            )

            record = {
                "number": row["number"],
                "constant_id": row["constant_id"],
                "current_root": row["expression"],
                "current_sigma": str(row["sigma"]),
                "candidate_root": str(
                    item["expression"]
                ),
                "metadata": item["metadata"],
                "is_current": is_current,
                "root": serialize_value(root_value),
                "required_geometry":
                    serialize_value(geometry),
                "geometry_axis":
                    axis_of(geometry),
                "uncertainty_vector":
                    serialize_value(uncertainty_vector),
                "interval_5_5_sigma": {
                    "start": serialize_value(low),
                    "end": serialize_value(high),
                },
            }

            candidates.append(record)

            # Report the newly explored circulatory
            # triple-product block in Terminal.

            if (
                item["metadata"]["sector"]
                == "circulatory"
            ):

                print(
                    f"  {item['expression']} | "
                    f"G={mp.nstr(geometry, 12)} | "
                    f"u={mp.nstr(abs(uncertainty_vector), 7)}"
                )

    print(
        "\nColumn 4 assignments evaluated:",
        len(candidates)
    )

    print(
        "Circulatory triple assignments:",
        sum(
            item["metadata"]["sector"]
            == "circulatory"
            for item in candidates
        )
    )

    return candidates


# =====================================================
# MAIN
# =====================================================

def main():

    with localcontext() as ctx:

        ctx.prec = 100

        recipes, records, baseline = load_baseline()

        census = build_census(recipes, records)

        columns = column_vocabulary()

        validate_vocabulary(
            columns, census
        )

        values = recover_roots(census)

        vocabulary = report_vocabulary(
            columns, values
        )

        assignments = scan_column_four(
            columns, census, values
        )

        assert checksum(
            RECIPE_PATH.read_bytes()
        ) == baseline["recipe_sha256"]

        assert checksum(
            NUMERICAL_PATH.read_bytes()
        ) == baseline["numerical_sha256"]

        output = {
            "schema": 1,
            "baseline": baseline,
            "status": "required-geometry-targets",
            "column_vocabulary": vocabulary,
            "column_four_assignments": assignments,
        }

        OUTPUT.write_text(
            json.dumps(
                output,
                indent=2,
                ensure_ascii=False,
            )
        )

        print(f"\nSAVED: {OUTPUT}")

        print("PASS: Canonical recipes unchanged.")
        print("PASS: Numerical snapshot unchanged.")
        print("PASS: Column root analysis complete.")


if __name__ == "__main__":
    main()
