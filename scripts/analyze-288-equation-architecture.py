from pathlib import Path
from collections import Counter, defaultdict
from itertools import combinations
import json

folder = Path("constant_engine/analysis")
inventory = json.loads(
    (folder / "288-structural-inventory.json").read_text()
)
parsed = json.loads(
    (folder / "288-parsed-root-transforms.json").read_text()
)

if inventory["source_sha256"] != parsed["source_sha256"]:
    raise SystemExit("STOP: Inventory versions differ.")

excluded = set(parsed["unlocked_targets_excluded"])
expected = {
    34, 35, 36, 185, 186,
    192, 193, 194, 195, 196, 197, 198,
    219, 220, 221, 222, 223
}
if excluded != expected:
    raise SystemExit("STOP: Approved exclusions differ.")

group_names = (
    "external_geometry",
    "external_boundary",
    "inversion_geometry"
)

recipes = [
    r for r in inventory["recipes"]
    if int(r["recipe_number"]) not in excluded
]

assert len(inventory["recipes"]) == 288
assert len(recipes) == 271

# Normalize whitespace, but never alter signs,
# powers, symbolic names, or the numerator/denominator
# placement of a factor.
def normalize_factor(value):
    return "".join(str(value).split())

def group_signature(group):
    numerator = tuple(sorted(
        normalize_factor(x)
        for x in group["numerator"]
    ))
    denominator = tuple(sorted(
        normalize_factor(x)
        for x in group["denominator"]
    ))
    return numerator, denominator

def reverse_signature(signature):
    return signature[1], signature[0]

def signed_factors(signature):
    """
    Extract only standalone -1 factors.

    Return:
        overall sign (+1 or -1),
        unsigned numerator factors,
        unsigned denominator factors.

    Preserve all other factors exactly.
    """
    numerator, denominator = signature

    minus_count = (
        numerator.count("-1")
        + denominator.count("-1")
    )

    sign = -1 if minus_count % 2 else 1

    unsigned_num = tuple(
        x for x in numerator if x != "-1"
    )
    unsigned_den = tuple(
        x for x in denominator if x != "-1"
    )

    return sign, unsigned_num, unsigned_den


def group_status(a, b):
    if a == b:
        return "identical"

    # First recognize a literal numerator/denominator
    # reversal without changing any signs.
    if (
        a == reverse_signature(b)
        and (a[0] or a[1])
    ):
        return "reversed"

    sign_a, num_a, den_a = signed_factors(a)
    sign_b, num_b, den_b = signed_factors(b)

    # A signed reciprocal must have:
    # 1. Matching overall signs.
    # 2. Reversed unsigned numerator/denominator factors.
    # 3. At least one non-sign factor.
    #
    # The group signatures themselves remain unchanged.
    if (
        sign_a == sign_b
        and num_a == den_b
        and den_a == num_b
        and (num_a or den_a)
    ):
        return "reversed"

    return "different"

records = []

for r in recipes:
    groups = r["factor_groups"]

    for name in group_names:
        if name not in groups:
            raise AssertionError(
                f"Recipe {r['recipe_number']} missing {name}"
            )

    record = {
        "number": int(r["recipe_number"]),
        "constant_id": r["constant_id"],
        "column": int(r["column"]),
        "island": str(r["island"]),
        "combine": r.get("combine"),
        "groups": {
            name: group_signature(groups[name])
            for name in group_names
        },
        "root": normalize_factor(
            r["root_transform"]["id"]
        )
    }
    records.append(record)

pair_results = []
counts = Counter()

for a, b in combinations(records, 2):
    statuses = {
        name: group_status(
            a["groups"][name], b["groups"][name]
        )
        for name in group_names
    }

    same_root = a["root"] == b["root"]
    same_combine = a["combine"] == b["combine"]
    same_column = a["column"] == b["column"]

    identical_count = sum(
        value == "identical"
        for value in statuses.values()
    )
    reversed_count = sum(
        value == "reversed"
        for value in statuses.values()
    )

    # "Reversed" means factor placement reverses.
    # It does NOT establish reciprocal equation values.
    fully_identical = (
        identical_count == 3
        and same_root
        and same_combine
    )

    external_reversal = (
        statuses["external_geometry"] == "reversed"
        and statuses["external_boundary"] == "reversed"
        and statuses["inversion_geometry"] == "identical"
        and same_root
    )

    geometry_boundary_identity = (
        statuses["external_geometry"] == "identical"
        and statuses["external_boundary"] == "identical"
    )

    shared_internal = (
        statuses["inversion_geometry"] == "identical"
        and same_root
    )

    if fully_identical:
        kind = "identical_complete_architecture"
    elif external_reversal:
        kind = "reversed_external_groups_shared_internal"
    elif geometry_boundary_identity and shared_internal:
        kind = "same_four_components_different_combine"
    elif geometry_boundary_identity:
        kind = "same_external_geometry_and_boundary"
    elif shared_internal and (
        identical_count + reversed_count >= 2
    ):
        kind = "shared_internal_with_external_pattern"
    elif shared_internal:
        kind = "shared_inversion_and_root"
    elif identical_count + reversed_count >= 2:
        kind = "multiple_group_relationships"
    else:
        kind = "no_selected_complete_architecture_pattern"

    counts[kind] += 1

    if kind in (
        "identical_complete_architecture",
        "reversed_external_groups_shared_internal",
        "same_four_components_different_combine",
        "same_external_geometry_and_boundary",
        "shared_internal_with_external_pattern",
        "multiple_group_relationships"
    ):
        pair_results.append({
            "recipe_a": a["number"],
            "recipe_b": b["number"],
            "constant_a": a["constant_id"],
            "constant_b": b["constant_id"],
            "column_a": a["column"],
            "column_b": b["column"],
            "island_a": a["island"],
            "island_b": b["island"],
            "group_relationships": statuses,
            "same_root_expression": same_root,
            "same_combine": same_combine,
            "combine_a": a["combine"],
            "combine_b": b["combine"],
            "classification": kind,
            "establishes_value_identity": False
        })

assert sum(counts.values()) == 271 * 270 // 2

# Explicit regression test for the known
# neutron/proton magnetic-moment pair.
by_number = {r["number"]: r for r in records}
a, b = by_number[37], by_number[38]

assert group_status(
    a["groups"]["external_geometry"],
    b["groups"]["external_geometry"]
) == "reversed"

assert group_status(
    a["groups"]["external_boundary"],
    b["groups"]["external_boundary"]
) == "reversed"

assert group_status(
    a["groups"]["inversion_geometry"],
    b["groups"]["inversion_geometry"]
) == "identical"

assert a["root"] == b["root"]
assert a["combine"] != b["combine"]

# Collect exact component reuse without flattening
# geometries or merging their constituent factors.
component_reuse = {}

for name in group_names:
    seen = defaultdict(list)

    for r in records:
        seen[r["groups"][name]].append(r["number"])

    component_reuse[name] = sorted(
        (
            {"recipes": sorted(numbers), "count": len(numbers)}
            for numbers in seen.values()
            if len(numbers) >= 2
        ),
        key=lambda item: (-item["count"], item["recipes"][0])
    )

priority = [
    "reversed_external_groups_shared_internal",
    "identical_complete_architecture",
    "same_four_components_different_combine",
    "shared_internal_with_external_pattern",
    "same_external_geometry_and_boundary",
    "multiple_group_relationships"
]

by_kind = defaultdict(list)
for item in pair_results:
    by_kind[item["classification"]].append(item)

result = {
    "schema": 1,
    "source_sha256": inventory["source_sha256"],
    "locked_recipes": len(records),
    "excluded_unlocked_right_sides": sorted(excluded),
    "pairs_examined": 271 * 270 // 2,
    "counts": dict(counts),
    "component_reuse": component_reuse,
    "selected_relationships": pair_results,
    "rules": {
        "preserve_external_geometry": True,
        "preserve_external_boundary": True,
        "preserve_inversion_geometry": True,
        "preserve_root_transform": True,
        "respect_combine_field": True,
        "factor_order_ignored_within_each_side": True,
        "no_numeric_equality_inferred": True,
        "no_automatic_rewriting": True,
        "no_recipe_changes": True
    }
}

output = folder / "288-equation-architecture-analysis.json"
report = folder / "288-equation-architecture-analysis.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Architecture reports already exist."
    )

lines = [
    "# Complete equation architecture analysis",
    "",
    "- Locked recipes: 271",
    "- Unlocked RHSs excluded: 17",
    f"- Equation pairs examined: {result['pairs_examined']}",
    "",
    "## Relationship counts",
    ""
]

for kind in priority + [
    "shared_inversion_and_root",
    "no_selected_complete_architecture_pattern"
]:
    lines.append(f"- {kind}: {counts[kind]}")

lines += [
    "",
    "## Exact reuse of factor groups",
    ""
]

for name in group_names:
    repeated = component_reuse[name]
    lines.append(
        f"- {name}: {len(repeated)} groups reused "
        "by two or more equations"
    )

lines += [
    "",
    "## Selected equation pairs",
    "",
    "The examples below describe structure only, "
    "not numerical equalities.",
    ""
]

for kind in priority:
    examples = sorted(
        by_kind[kind],
        key=lambda r: (r["recipe_a"], r["recipe_b"])
    )

    lines += [
        f"### {kind}",
        "",
        f"Total: {len(examples)}",
        ""
    ]

    for r in examples[:12]:
        lines.append(
            f"- {r['recipe_a']} ({r['constant_a']}) "
            f"and {r['recipe_b']} ({r['constant_b']}); "
            f"columns {r['column_a']}/{r['column_b']}; "
            f"groups={r['group_relationships']}; "
            f"same_root={r['same_root_expression']}; "
            f"combine={r['combine_a']}/{r['combine_b']}"
        )

    lines.append("")

lines += [
    "## Important restrictions",
    "",
    "A reversed factor group is not, by itself,",
    "a proof that the complete equations are reciprocal.",
    "",
    "The combine field is recorded but not interpreted.",
    "",
    "No factor group has been flattened or exchanged",
    "with another factor group.",
    "",
    "No numerical values, recipes, or locks were changed.",
    ""
]

output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)
report.write_text(
    "\n".join(lines), encoding="utf-8"
)

print("PASS: 271 complete equation architectures indexed")
print(f"PASS: {result['pairs_examined']} pair comparisons")
print("PASS: Numerator and denominator positions preserved")
print("PASS: All three factor groups kept separate")
print("PASS: Root transforms kept separate")
print("PASS: Reciprocal-pattern regression for recipes 37/38")
print("PASS: 17 unlocked right-hand sides excluded")
print("PASS: No recipes, locks, or site files changed")

for kind in priority:
    print(f"{kind}: {counts[kind]}")

print("Created:", output)
print("Created:", report)
