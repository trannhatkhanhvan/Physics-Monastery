
"""
Read-only matrix root algebra and vocabulary discovery.
"""

from collections import defaultdict, Counter
from itertools import combinations, product
from functools import lru_cache
from decimal import localcontext
import signal
import sympy as sp

from census import (
    load_baseline,
    build_census,
    parse_root,
    checksum,
    RECIPE_PATH,
    NUMERICAL_PATH,
)

MAX_RUNTIME_SECONDS = 120
MAX_CANDIDATES = 700

z1, z2, z3, z4, r, theta = sp.symbols(
    "zhe_1 zhe_2 zhe_3 zhe_4 zhe_r zhe_theta"
)

p, a, t = sp.symbols("pi a t")

ROOTS = (z1, z2, z3, z4)
VARIABLES = ROOTS + (r, theta)

D = sp.diag(*ROOTS)
O = sp.diag(z1, z2)
C = sp.diag(z3, z4)

QUARTIC = t**4 + 2*p*t**2 - 2*p*a*t + 2*p

RELATION_1 = QUARTIC.subs(t, z1)

RELATION_2 = (
    z2**3
    + z1*z2**2
    + (z1**2 + 2*p)*z2
    + z1**3
    + 2*p*z1
    - 2*p*a
)

RELATION_3 = (
    z3**2
    + (z1 + z2)*z3
    + z1**2
    + z1*z2
    + z2**2
    + 2*p
)

RELATION_R = r**2 - z3*z4


def remainder(expression, relation, variable):
    if not expression.has(variable):
        return expression
    return sp.rem(expression, relation, variable)


@lru_cache(maxsize=2048)
def normal_form(expression):

    result = sp.expand(expression)

    result = remainder(result, RELATION_R, r)

    result = result.subs(z4, -z1-z2-z3)

    result = remainder(
        sp.expand(result), RELATION_3, z3
    )

    result = remainder(
        sp.expand(result), RELATION_2, z2
    )

    result = remainder(
        sp.expand(result), RELATION_1, z1
    )

    return sp.expand(result)


def equivalent(left, right):
    return normal_form(
        sp.sympify(left) - sp.sympify(right)
    ) == 0


def from_recipe(expression):

    terms = []

    for powers, coefficient in parse_root(expression).items():

        term = sp.Integer(coefficient)

        for variable, power in zip(VARIABLES, powers):
            term *= variable**power

        terms.append(term)

    return sp.Add(*terms)


# =====================================================
# MATRIX OPERATORS
# =====================================================

def spectral_trace(weights, power):

    return sp.Add(*[
        w * z**power
        for w, z in zip(weights, ROOTS)
        if w
    ])


def spectral_determinant(selected, power):

    return sp.prod(
        ROOTS[i] for i in selected
    )**power


def adjugate_eigenvalue(index):

    return sp.prod(
        ROOTS[j]
        for j in range(4)
        if j != index
    )


def adjugate_trace(weights, power):

    return sp.Add(*[
        w * adjugate_eigenvalue(i)**power
        for i, w in enumerate(weights)
        if w
    ])


def spectral_discriminant(selected):

    x, y = [ROOTS[i] for i in selected]

    return (x+y)**2 - 4*x*y


def elementary_invariant(degree):

    return sp.Add(*[
        sp.prod(selected)
        for selected in combinations(ROOTS, degree)
    ])


# =====================================================
# EXACT ALGEBRA TESTS
# =====================================================

def self_test():

    tests = [
        ("Full trace", sum(ROOTS), 0),
        ("Full determinant", sp.prod(ROOTS), 2*p),

        (
            "Second characteristic invariant",
            elementary_invariant(2), 2*p
        ),

        (
            "Third characteristic invariant",
            elementary_invariant(3), 2*p*a
        ),

        (
            "Quadrance closure",
            sum(z**2 for z in ROOTS), -4*p
        ),

        (
            "Cubic trace closure",
            sum(z**3 for z in ROOTS), 6*p*a
        ),

        (
            "Quartic trace closure",
            sum(z**4 for z in ROOTS), 8*p*(p-1)
        ),

        (
            "Radial determinant",
            r**2, z3*z4
        ),

        (
            "Radial fourth power",
            r**4, z3**2*z4**2
        ),

        (
            "Complementary sector traces",
            z1+z2, -z3-z4
        ),

        (
            "Oscillatory discriminant",
            (z1-z2)**2,
            (z1+z2)**2-4*z1*z2
        ),

        (
            "Circulatory discriminant",
            (z3-z4)**2,
            (z3+z4)**2-4*z3*z4
        ),

        (
            "Oscillatory quadratic trace",
            z1**2+z2**2,
            (z1+z2)**2-2*z1*z2
        ),

        (
            "Complementary linear trace",
            z1+z3+z4, -z2
        ),

        (
            "Signed complementary trace",
            z1-z3-z4, 2*z1+z2
        ),

        (
            "Complementary quadratic trace",
            z1**2+z3**2+z4**2,
            -4*p-z2**2
        ),

        (
            "Signed complementary quadratic trace",
            z1**2-z3**2-z4**2,
            4*p+2*z1**2+z2**2
        ),

        (
            "Adjugate eigenvalue",
            z2*adjugate_eigenvalue(1), 2*p
        ),
    ]

    for i, z in enumerate(ROOTS):

        tests.append((
            f"Cayley-Hamilton root {i+1}",
            QUARTIC.subs(t, z), 0
        ))

    for label, lhs, rhs in tests:

        if not equivalent(lhs, rhs):
            raise AssertionError(
                f"Algebra test failed: {label}"
            )

        print(f"PASS: {label}")

    print(f"PASS: {len(tests)} exact algebra tests.")


# =====================================================
# GENERATIVE ROOT VOCABULARY
# =====================================================

def candidate_vocabulary():

    candidates = []

    def add(family, label, expression, **metadata):

        if len(candidates) >= MAX_CANDIDATES:
            raise RuntimeError(
                "Root candidate budget exceeded."
            )

        candidates.append({
            "family": family,
            "label": label,
            "expression": expression,
            "metadata": metadata,
        })

    # Polar matrix actions.

    for n in range(1, 9):

        add(
            "rotation-angle",
            f"theta^{n}",
            theta**n,
            power=n
        )

        add(
            "radial-dilation",
            f"r^{n}",
            r**n,
            power=n
        )

    signatures = [
        w
        for w in product((-1, 0, 1), repeat=4)
        if any(w)
    ]

    # Signed spectral traces.

    for n in range(1, 5):

        for w in signatures:

            add(
                "spectral-trace",
                f"tr(W{w} D^{n})",
                spectral_trace(w, n),
                weights=w,
                power=n
            )

    # Determinants and individual adjugate eigenvalues.

    for size in range(1, 5):

        for selected in combinations(range(4), size):

            for n in range(1, 9):

                add(
                    "spectral-determinant",
                    f"det(D{selected})^{n}",
                    spectral_determinant(selected, n),
                    selected=selected,
                    power=n
                )

    # Signed adjugate traces.

    for n in range(1, 3):

        for w in signatures:

            if sum(x != 0 for x in w) < 2:
                continue

            add(
                "adjugate-trace",
                f"tr(W{w} adj(D)^{n})",
                adjugate_trace(w, n),
                weights=w,
                power=n
            )

    # Discriminants of two-root subspaces.

    for selected in combinations(range(4), 2):

        add(
            "spectral-discriminant",
            f"discriminant(D{selected})",
            spectral_discriminant(selected),
            selected=selected
        )

    # Characteristic polynomial invariants.

    for n in range(1, 5):

        add(
            "characteristic-invariant",
            f"elementary-symmetric-{n}",
            elementary_invariant(n),
            degree=n
        )

    return candidates


# =====================================================
# BASELINE ROOT CLASSES
# =====================================================

def baseline_root_classes(census):

    classes = defaultdict(list)

    for row in census:

        key = normal_form(
            from_recipe(row["expression"])
        )

        classes[key].append(row)

    return classes


def report_baseline(classes):

    print("\n=== EXACT BASELINE ROOT CLASSES ===")
    print("Distinct algebraic classes:", len(classes))

    for index, (key, members) in enumerate(
        classes.items(), start=1
    ):

        print(
            f"\nCLASS {index:02d}: "
            f"{len(members)} equations"
        )

        print(
            "  Columns:",
            sorted({r["column"] for r in members})
        )

        for expression in sorted({
            r["expression"] for r in members
        }):

            print("  Action:", expression)

        print("  Normal form:", key)


# =====================================================
# DISCOVER ALTERNATIVE ROOT ACTIONS
# =====================================================

def discover_root_classes(candidates):

    classes = defaultdict(list)
    zero_candidates = []

    for index, candidate in enumerate(
        candidates, start=1
    ):

        key = normal_form(candidate["expression"])

        if key == 0:
            zero_candidates.append(candidate)
        else:
            classes[key].append(candidate)

        if index % 50 == 0:

            print(
                f"Reduced {index}/{len(candidates)} actions.",
                flush=True
            )

    return classes, zero_candidates


def representation_order(candidate):

    expression = candidate["expression"]

    return (
        int(sp.count_ops(expression)),
        len(str(expression)),
        candidate["label"]
    )


def report_discovery(baseline, discovered, zero_candidates):

    print("\n=== ROOT VOCABULARY DISCOVERY ===")

    existing = set(baseline)
    generated = set(discovered)

    matched = existing & generated
    novel = generated - existing
    unmatched = existing - generated

    print("Distinct nonzero classes:", len(discovered))
    print("Identically zero actions:", len(zero_candidates))
    print("Baseline classes reproduced:", len(matched))
    print("New algebraic classes:", len(novel))
    print("Unmatched baseline classes:", len(unmatched))

    print("\n=== BASELINE ALTERNATIVE REPRESENTATIONS ===")

    for key, members in baseline.items():

        print(
            f"\n{members[0]['expression']} | "
            f"{len(members)} equations"
        )

        seen = set()

        for candidate in sorted(
            discovered.get(key, []),
            key=representation_order
        ):

            identity = (
                candidate["family"],
                str(candidate["expression"])
            )

            if identity in seen:
                continue

            seen.add(identity)

            print(
                "  ",
                candidate["family"],
                "|",
                candidate["label"],
                "|",
                candidate["expression"]
            )

    print("\n=== NEW ROOT ACTION CLASSES ===")

    families = Counter()

    for index, key in enumerate(
        sorted(novel, key=str), start=1
    ):

        representative = min(
            discovered[key],
            key=representation_order
        )

        families[representative["family"]] += 1

        print(
            f"{index:03d} | "
            f"{representative['family']} | "
            f"{representative['expression']}"
        )

    print("\n=== NEW CLASS FAMILY SUMMARY ===")

    for family, count in families.most_common():
        print(f"{count:4d}  {family}")

    print(
        "\nNew classes are symbolic candidates, "
        "not validated constant solutions."
    )


def timeout_handler(signum, frame):
    raise TimeoutError("Root algebra time budget exceeded.")


def main():

    signal.signal(signal.SIGALRM, timeout_handler)
    signal.alarm(MAX_RUNTIME_SECONDS)

    try:

        with localcontext() as ctx:

            ctx.prec = 100

            self_test()

            recipes, records, baseline = load_baseline()

            census = build_census(recipes, records)

            current = baseline_root_classes(census)

            report_baseline(current)

            candidates = candidate_vocabulary()

            print(
                "\nGenerated matrix actions:",
                len(candidates)
            )

            discovered, zeros = discover_root_classes(
                candidates
            )

            report_discovery(
                current, discovered, zeros
            )

            print(
                "\nNormal-form cache:",
                normal_form.cache_info()
            )

            assert checksum(
                RECIPE_PATH.read_bytes()
            ) == baseline["recipe_sha256"]

            assert checksum(
                NUMERICAL_PATH.read_bytes()
            ) == baseline["numerical_sha256"]

            print("\nPASS: Canonical recipes unchanged.")
            print("PASS: Numerical snapshot unchanged.")
            print("PASS: Root-system discovery complete.")

    finally:

        signal.alarm(0)


if __name__ == "__main__":
    main()
