from pathlib import Path
from fractions import Fraction
from math import gcd
from functools import reduce
import ast
import json

folder = Path("constant_engine/analysis")

parsed = json.loads(
    (folder / "288-parsed-root-transforms.json").read_text()
)

families = parsed["groups"]

assert len(families) == 30
assert len(parsed["unlocked_targets_excluded"]) == 17

def polynomial(group):
    raw = json.loads(group["canonical_polynomial"])

    return {
        tuple(int(x) for x in exponents): Fraction(coefficient)
        for exponents, coefficient in raw
    }

def support(poly):
    return {
        index
        for powers in poly
        for index, exponent in enumerate(powers)
        if exponent != 0
    }

def monomial(poly):
    if len(poly) != 1:
        return None

    powers, coefficient = next(iter(poly.items()))

    if coefficient != 1:
        return None

    return powers

def power_relation(a, b):
    ma = monomial(a)
    mb = monomial(b)

    if ma is None or mb is None:
        return None

    sa, sb = support(a), support(b)

    if not sa or sa != sb:
        return None

    # Does one monomial equal an integer power
    # of the other? Preserve the direction.
    for base, other, direction in (
        (ma, mb, "first_to_second"),
        (mb, ma, "second_to_first")
    ):
        nonzero = [
            (x, y) for x, y in zip(base, other)
            if x != 0
        ]

        if not nonzero:
            continue

        ratios = [
            Fraction(y, x) for x, y in nonzero
        ]

        if (
            len(set(ratios)) == 1
            and ratios[0].denominator == 1
            and ratios[0].numerator > 1
        ):
            exponent = int(ratios[0])

            if all(
                y == x * exponent
                for x, y in zip(base, other)
            ):
                return {
                    "direction": direction,
                    "exponent": exponent,
                    "basis": "exact_monomial_power"
                }

    return None

def sign_variant(a, b):
    if set(a) != set(b) or len(a) < 2:
        return False

    # Same monomial terms, with only signs changed.
    if not all(
        abs(a[key]) == abs(b[key])
        for key in a
    ):
        return False

    return any(a[key] != b[key] for key in a)

def expression_type(poly):
    if len(poly) == 1:
        powers = monomial(poly)

        if powers is None:
            return "single_monomial"

        active = sum(exponent != 0 for exponent in powers)

        if active == 1:
            return "single_root_power"

        return "root_product"

    degrees = {
        sum(powers)
        for powers in poly
    }

    if degrees == {1}:
        return "linear_combination"

    if degrees == {2}:
        return "quadratic_combination"

    return "mixed_polynomial"

records = []

for index, group in enumerate(families, 1):
    poly = polynomial(group)

    records.append({
        "family": index,
        "column": int(group["column"]),
        "recipes": group["recipe_numbers"],
        "forms": group["written_forms"],
        "type": expression_type(poly),
        "support": support(poly),
        "polynomial": poly
    })

def classify(a, b):
    pa = a["polynomial"]
    pb = b["polynomial"]

    if pa == pb:
        return "exact_polynomial_equality", {}

    power = power_relation(pa, pb)
    if power:
        return "exact_power_relation", power

    if sign_variant(pa, pb):
        return "sign_variant", {
            "shared_terms": len(pa)
        }

    if (
        a["support"] == b["support"]
        and a["type"] == b["type"]
    ):
        return "same_support_and_operation", {
            "operation": a["type"]
        }

    common_terms = set(pa) & set(pb)

    if common_terms:
        return "shared_polynomial_terms", {
            "shared_term_count": len(common_terms)
        }

    shared = a["support"] & b["support"]

    if shared:
        return "shared_root_constituents", {
            "shared_root_count": len(shared)
        }

    return "common_quartic_only", {}

priority = {
    "exact_polynomial_equality": 0,
    "exact_power_relation": 1,
    "sign_variant": 2,
    "same_support_and_operation": 3,
    "shared_polynomial_terms": 4,
    "shared_root_constituents": 5,
    "common_quartic_only": 6
}

pairs = []
counts = {name: 0 for name in priority}

for i, a in enumerate(records):
    for b in records[i+1:]:
        kind, detail = classify(a, b)
        counts[kind] += 1

        pairs.append({
            "family_a": a["family"],
            "family_b": b["family"],
            "column_a": a["column"],
            "column_b": b["column"],
            "relationship": kind,
            "details": detail,
            "asserts_equality": (
                kind == "exact_polynomial_equality"
            )
        })

assert len(pairs) == 435
assert sum(counts.values()) == 435

def get_pair(i, j):
    return next(
        p for p in pairs
        if {p["family_a"], p["family_b"]} == {i, j}
    )

# Regression tests using known expression families.
# F4/F5: radius squared and radius cubed.
# F10/F11: same triple product and its square.
# F17/F18: real-root difference and sum.
assert get_pair(10, 11)["relationship"] == "exact_power_relation"
assert get_pair(17, 18)["relationship"] == "sign_variant"

# Every root family must be represented exactly once.
assert len({r["family"] for r in records}) == 30

result = {
    "schema": 1,
    "source_sha256": parsed["source_sha256"],
    "purpose": "Direct structural classification",
    "families": [
        {
            "family": r["family"],
            "column": r["column"],
            "recipes": r["recipes"],
            "forms": r["forms"],
            "type": r["type"]
        }
        for r in records
    ],
    "summary": counts,
    "relationships": pairs,
    "rules": {
        "power_relation_is_exact_algebra": True,
        "sign_variant_does_not_assert_equality": True,
        "shared_constituents_do_not_assert_equality": True,
        "common_quartic_is_background_only": True,
        "quartic_substitutions_not_applied": True,
        "automatic_rewriting": False,
        "unlocked_right_sides_excluded": True
    }
}

output = folder / "288-direct-root-relationships.json"
report = folder / "288-direct-root-relationships.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Direct relationship outputs already exist."
    )

lines = [
    "# Direct root-expression relationships",
    "",
    "## Relationship classification",
    ""
]

for name in priority:
    lines.append(f"- {name}: {counts[name]} pairs")

lines.extend([
    "",
    "## Strongest direct neighbors by family",
    ""
])

for record in records:
    number = record["family"]

    neighbors = [
        p for p in pairs
        if number in (p["family_a"], p["family_b"])
    ]

    neighbors.sort(
        key=lambda p: (
            priority[p["relationship"]],
            -p["details"].get("shared_term_count", 0),
            -p["details"].get("shared_root_count", 0),
            p["family_a"] + p["family_b"]
        )
    )

    lines.extend([
        f"### Family {number} — Column {record['column']}",
        "",
        "Expression: " + "; ".join(
            f"`{form}`" for form in record["forms"]
        ),
        f"Construction: {record['type']}",
        ""
    ])

    for p in neighbors[:6]:
        other = (
            p["family_b"]
            if p["family_a"] == number
            else p["family_a"]
        )

        lines.append(
            f"- Family {other}: {p['relationship']}"
            + (
                f" — {p['details']}"
                if p["details"] else ""
            )
        )

    lines.append("")

lines.extend([
    "## Interpretation",
    "",
    "These are direct algebraic and structural comparisons.",
    "Ordinary polynomial expansion has been applied.",
    "Quartic identities have not yet been applied.",
    "Shared roots alone do not establish equality.",
    "No candidate equations have been generated.",
    "No existing recipes or locks have been modified.",
    ""
])

output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)

report.write_text(
    "\n".join(lines),
    encoding="utf-8"
)

print("PASS: 30 root families classified")
print("PASS: 435 pairwise comparisons")
print("PASS: Exact power relationships distinguished")
print("PASS: Sign variants distinguished")
print("PASS: Ordinary polynomial equivalence supported")
print("PASS: Equality and structure remain separate")
print("PASS: No automatic rewriting")
print("PASS: No recipes or lock settings changed")

for name in priority:
    print(f"{name}: {counts[name]}")

print("Created:", output)
print("Created:", report)
