
"""
Exact conjugation symmetry of the hyperbolic partition roots.

Read-only analysis of the canonical symmetry set.
No recipes or numerical snapshots are modified.
"""

from collections import Counter, defaultdict
from itertools import combinations, product
from functools import lru_cache
from decimal import localcontext
from pathlib import Path

import json
import signal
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
    p,
    a,
    normal_form,
    from_recipe,
    spectral_trace,
    spectral_determinant,
)

z1, z2, z3, z4 = ROOTS

MAX_RUNTIME_SECONDS = 120

OUTPUT = (
    Path(__file__).resolve().parents[1]
    / "latest-conjugation.json"
)


# =====================================================
# EXACT SPECTRAL CONJUGATION
#
# zhe_1 and zhe_2 are real.
# zhe_3 and zhe_4 are conjugates.
# r and theta are real polar parameters.
#
# Work with polynomial expressions having real
# coefficients and formal real parameters pi and a.
# =====================================================

def conjugate(expression):

    expression = sp.sympify(expression)

    replacements = {
        z3: z4,
        z4: z3,
        sp.I: -sp.I,
    }

    return expression.xreplace(replacements)


@lru_cache(maxsize=2048)
def classify(expression):

    expression = sp.sympify(expression)

    original = normal_form(expression)

    if original == 0:
        return "zero"

    reflected = normal_form(
        conjugate(expression)
    )

    if normal_form(reflected-original) == 0:
        return "even"

    if normal_form(reflected+original) == 0:
        return "odd"

    return "mixed"


def parity(expression):

    kind = classify(expression)

    return {
        "even": 1,
        "odd": -1,
    }.get(kind)


def axis_admissible(expression):

    return classify(expression) in (
        "even", "odd"
    )


# =====================================================
# EVEN AND ODD PROJECTIONS
# =====================================================

def project_even(expression):

    expression = sp.sympify(expression)

    return sp.expand(
        (expression + conjugate(expression)) / 2
    )


def project_odd(expression):

    expression = sp.sympify(expression)

    return sp.expand(
        (expression - conjugate(expression)) / 2
    )


def equivalent(left, right):

    return normal_form(
        sp.sympify(left) - sp.sympify(right)
    ) == 0


def required_geometry_parity(expression):

    kind = classify(expression)

    if kind in ("even", "odd"):
        return kind

    return None


# =====================================================
# RESTRICTED COLUMN GRAMMAR
#
# Maximum four distinct spectral roots.
#
# The 234 family is restricted to powers 1 and 2.
# The remaining triple families are examined through
# power eight before conjugation filtering.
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
            "rotation",
            power=n,
        )

        add(
            2, r**n,
            "dilation",
            power=n,
        )

    # Column 3: second exterior power.

    for selected in combinations(range(4), 2):

        add(
            3,
            spectral_determinant(selected, 1),
            "pair-product",
            selected=[j+1 for j in selected],
            power=1,
        )

    # Column 4: third exterior power.

    for selected in combinations(range(4), 3):

        indices = tuple(j+1 for j in selected)

        max_power = (
            2 if indices == (2, 3, 4) else 8
        )

        for n in range(1, max_power+1):

            add(
                4,
                spectral_determinant(selected, n),
                "triple-product",
                selected=list(indices),
                power=n,
            )

    # Columns 5-8: signed restricted traces.
    #
    # Identify signatures up to a global sign.
    # The global sign remains available to the
    # internal geometry.

    for column, size, power in (
        (5, 2, 1),
        (6, 3, 1),
        (7, 2, 2),
        (8, 3, 2),
    ):

        for selected in combinations(range(4), size):

            for tail in product(
                (-1, 1),
                repeat=size-1
            ):

                signs = (1,) + tail

                weights = [0, 0, 0, 0]

                for index, sign in zip(
                    selected, signs
                ):

                    weights[index] = sign

                add(
                    column,
                    spectral_trace(weights, power),
                    "signed-trace",
                    selected=[
                        j+1 for j in selected
                    ],
                    weights=weights,
                    power=power,
                )

    return dict(columns)


# =====================================================
# EXACT SELF-TESTS
# =====================================================

def self_test():

    tests = [
        (z1, "even"),
        (z2, "even"),
        (z3, "mixed"),
        (z4, "mixed"),

        (r, "even"),
        (theta, "even"),

        (z3+z4, "even"),
        (z3-z4, "odd"),
        (z3*z4, "even"),

        (z3**2+z4**2, "even"),
        (z3**2-z4**2, "odd"),

        ((z3-z4)**2, "even"),
        ((z3-z4)**3, "odd"),
        ((z3-z4)**4, "even"),

        (z1*z3*z4, "even"),
        (z2*z3*z4, "even"),

        (z1*z2*z3, "mixed"),
        (z1*z2*z4, "mixed"),

        (z1+z3+z4, "even"),
        (z1-z3-z4, "even"),

        (sp.I*(z3-z4), "even"),

        (p, "even"),
        (a, "even"),

        (sum(ROOTS), "zero"),
    ]

    for expression, expected in tests:

        actual = classify(expression)

        if actual != expected:

            raise AssertionError(
                f"{expression}: expected "
                f"{expected}, received {actual}"
            )

        assert equivalent(
            conjugate(conjugate(expression)),
            expression
        )

        even = project_even(expression)
        odd = project_odd(expression)

        assert equivalent(
            even+odd,
            expression
        )

        assert classify(even) in (
            "even", "zero"
        )

        assert classify(odd) in (
            "odd", "zero"
        )

        assert equivalent(
            project_even(even),
            even
        )

        assert equivalent(
            project_odd(odd),
            odd
        )

        assert equivalent(
            project_even(odd),
            0
        )

        assert equivalent(
            project_odd(even),
            0
        )

        print(
            f"PASS: {expression} | {actual}"
        )

    # Verify the Z2 multiplication table.

    E = z3+z4
    O = z3-z4

    for x, y in (
        (E, E),
        (E, O),
        (O, E),
        (O, O),
    ):

        assert parity(x*y) == (
            parity(x)*parity(y)
        )

    print(
        "PASS: Conjugation is an involution."
    )

    print(
        "PASS: Even and odd projection identities."
    )

    print(
        "PASS: Z2 multiplication table."
    )

    print(
        f"PASS: {len(tests)} exact classification tests."
    )


# =====================================================
# CLASSIFY THE CURRENT 288 ROOT ACTIONS
# =====================================================

def classify_baseline(census):

    results = []
    counts = Counter()

    print("\n=== BASELINE CONJUGATION AUDIT ===")

    for row in census:

        expression = from_recipe(
            row["expression"]
        )

        kind = classify(expression)

        counts[kind] += 1

        if kind not in ("even", "odd"):

            raise AssertionError(
                f"Baseline root not formally axis-admissible: "
                f"{row['constant_id']} | "
                f"{expression} | {kind}"
            )

        # Numerical audit is secondary.
        # Parity itself was established symbolically.

        real = row["root_real"]
        imag = row["root_imag"]

        scale = max(abs(real), abs(imag))

        if scale == 0:
            raise AssertionError(
                f"Zero root: {row['constant_id']}"
            )

        tolerance = scale * type(scale)("1e-40")

        if kind == "even":
            assert abs(imag) <= tolerance

        if kind == "odd":
            assert abs(real) <= tolerance

        results.append({
            "number": row["number"],
            "constant_id": row["constant_id"],
            "column": row["column"],
            "expression": row["expression"],
            "parity": kind,
            "eigenvalue": parity(expression),
            "required_internal_parity":
                required_geometry_parity(expression),
        })

    for kind in ("even", "odd", "mixed", "zero"):

        print(
            f"{kind:8s}: {counts[kind]}"
        )

    assert len(results) == 288

    print(
        "PASS: All baseline root actions "
        "have definite conjugation parity."
    )

    return results


# =====================================================
# CLASSIFY THE COLUMN VOCABULARY
# =====================================================

def classify_columns(columns, census):

    admitted = defaultdict(list)
    results = []

    expected = {
        1: (8, 0, 0, 0),
        2: (8, 0, 0, 0),
        3: (2, 0, 4, 0),
        4: (10, 0, 16, 0),
        5: (3, 1, 8, 0),
        6: (4, 0, 12, 0),
        7: (3, 1, 8, 0),
        8: (4, 0, 12, 0),
    }

    print(
        "\n=== EXACT COLUMN VOCABULARY ==="
    )

    for column in range(1, 9):

        counts = Counter()

        print(f"\nCOLUMN {column}")

        for item in columns[column]:

            expression = item["expression"]

            kind = classify(expression)

            counts[kind] += 1

            allowed = axis_admissible(expression)

            entry = {
                "column": column,
                "expression": str(expression),
                "family": item["family"],
                "metadata": item["metadata"],
                "parity": kind,
                "eigenvalue": parity(expression),
                "axis_admissible": allowed,
                "required_internal_parity":
                    required_geometry_parity(expression),
                "even_component":
                    str(project_even(expression)),
                "odd_component":
                    str(project_odd(expression)),
            }

            results.append(entry)

            if allowed:

                admitted[column].append(expression)

                print(
                    f"  ADMITTED | {kind:4s} | "
                    f"{expression}"
                )

            else:

                print(
                    f"  EXCLUDED | {kind:5s} | "
                    f"{expression}"
                )

        actual = tuple(
            counts[kind]
            for kind in (
                "even", "odd", "mixed", "zero"
            )
        )

        print("  Counts:", dict(counts))

        if actual != expected[column]:

            print(
                "  NOTE: Exact reduction differs "
                "from preliminary count:",
                expected[column],
            )

    # Verify that our grammar still reproduces
    # every canonical root action.

    permitted = {}

    for column, expressions in admitted.items():

        keys = {
            normal_form(expression)
            for expression in expressions
        }

        permitted[column] = keys | {
            normal_form(-key)
            for key in keys
        }

    missing = []

    for row in census:

        expression = from_recipe(
            row["expression"]
        )

        if normal_form(expression) not in (
            permitted[row["column"]]
        ):

            missing.append({
                "number": row["number"],
                "constant_id": row["constant_id"],
                "column": row["column"],
                "expression": row["expression"],
            })

    if missing:

        print(
            "\nWARNING: Baseline expressions "
            "outside proposed grammar:"
        )

        for item in missing:
            print(item)

        raise AssertionError(
            "Proposed grammar does not preserve "
            "the complete baseline."
        )

    print(
        "\nPASS: All 288 baseline actions "
        "are reproduced by the restricted grammar."
    )

    print(
        "Total expression templates:",
        len(results)
    )

    print(
        "Axis-admissible templates:",
        sum(
            item["axis_admissible"]
            for item in results
        )
    )

    print(
        "Excluded templates:",
        sum(
            not item["axis_admissible"]
            for item in results
        )
    )

    return results


# =====================================================
# EIGHT RELATIVE SIGNATURE CLASSES
#
# Fix the first sign to +1.
# The remaining three signs generate (Z2)^3.
# =====================================================

def investigate_signatures():

    print(
        "\n=== EIGHT RELATIVE SIGNATURE CLASSES ==="
    )

    results = []

    for power in (1, 2, 3, 4):

        print(f"\nMATRIX POWER {power}")

        for bits in product((0, 1), repeat=3):

            weights = (1,) + tuple(
                -1 if bit else 1
                for bit in bits
            )

            expression = spectral_trace(
                weights, power
            )

            reflected = conjugate(expression)

            kind = classify(expression)

            code = "".join(map(str, bits))

            results.append({
                "signature": code,
                "weights": weights,
                "power": power,
                "expression": str(expression),
                "conjugate": str(reflected),
                "normal_form":
                    str(normal_form(expression)),
                "parity": kind,
                "even_component":
                    str(project_even(expression)),
                "odd_component":
                    str(project_odd(expression)),
            })

            print(
                f"  {code} | "
                f"{weights} | "
                f"{kind:5s} | "
                f"{expression}"
            )

    return results


# =====================================================
# MAIN
# =====================================================

def timeout_handler(signum, frame):

    raise TimeoutError(
        "Conjugation analysis time budget exceeded."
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

            self_test()

            recipes, records, baseline = (
                load_baseline()
            )

            census = build_census(
                recipes, records
            )

            baseline_actions = (
                classify_baseline(census)
            )

            vocabulary = classify_columns(
                column_vocabulary(),
                census
            )

            signatures = (
                investigate_signatures()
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
                "status":
                    "exact-conjugation-classification",
                "baseline_actions":
                    baseline_actions,
                "column_vocabulary":
                    vocabulary,
                "signature_classes":
                    signatures,
            }

            temporary = OUTPUT.with_suffix(
                ".json.tmp"
            )

            temporary.write_text(
                json.dumps(
                    output,
                    indent=2,
                    ensure_ascii=False
                ) + "\n"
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
                "PASS: Exact conjugation analysis complete."
            )

    finally:

        signal.alarm(0)


if __name__ == "__main__":
    main()
