from pathlib import Path
from itertools import combinations
from mpmath import mp
import csv
import json
import re

mp.dps = 100

directory = Path("constant_engine/analysis")
inventory_path = directory / "288-structural-inventory.json"
locks_path = Path(
    "src/app/288-symmetry-explorer/"
    "approved-side-lock-defaults.json"
)
symbols_path = Path("constant_engine/symbols/symbols.csv")

inventory = json.loads(inventory_path.read_text())
locks = json.loads(locks_path.read_text())

with symbols_path.open(encoding="utf-8-sig", newline="") as f:
    symbols = {
        row["token"].strip(): row["value"].strip()
        for row in csv.DictReader(f)
    }

def root_value(name):
    raw = symbols[name].replace(" ", "").replace("i", "j")

    if raw.endswith("j"):
        match = re.fullmatch(
            r"([+-]?\d+(?:\.\d+)?)"
            r"([+-]\d+(?:\.\d+)?)j",
            raw
        )
        if not match:
            raise ValueError(f"Cannot parse {name}: {raw}")
        return mp.mpc(match.group(1), match.group(2))

    return mp.mpf(raw)

names = [f"zhe_{i}" for i in range(1, 5)]
z = {name: root_value(name) for name in names}

tol = mp.mpf("1e-70")

def check(label, lhs, rhs):
    error = abs(lhs - rhs)
    if error >= tol:
        raise AssertionError(
            f"{label} failed: {mp.nstr(error, 15)}"
        )
    return mp.nstr(error, 15)

def product(items):
    result = mp.mpf(1)
    for name in items:
        result *= z[name]
    return result

def total(items):
    return sum((z[name] for name in items), mp.mpf(0))

def quadrance(items):
    return sum(
        (z[name]**2 for name in items),
        mp.mpf(0)
    )

all_roots = tuple(names)

# Independently check the invariants used to construct
# pair and triple identities.
assert abs(total(all_roots)) < tol
assert abs(quadrance(all_roots) + 4*mp.pi) < tol
assert abs(product(all_roots) - 2*mp.pi) < tol

pairs = []
triples = []

for selected in combinations(names, 2):
    complement = tuple(
        name for name in names if name not in selected
    )

    a, b = selected
    sa = total(selected)
    pa = product(selected)
    qa = quadrance(selected)

    # These are consequences of the verified Vieta
    # identities, not identities inferred from proximity.
    tests = {
        "complement_sum":
            check("pair sum", sa, -total(complement)),
        "complement_product":
            check(
                "pair product",
                pa * product(complement),
                2*mp.pi
            ),
        "complement_quadrance":
            check(
                "pair quadrance",
                qa + quadrance(complement),
                -4*mp.pi
            ),
        "pair_sum_square":
            check(
                "pair sum square",
                sa**2,
                qa + 2*pa
            ),
        "pair_difference_square":
            check(
                "pair difference square",
                (z[a]-z[b])**2,
                sa**2 - 4*pa
            )
    }

    pairs.append({
        "roots": list(selected),
        "complement": list(complement),
        "identity_family": [
            "complement_sum",
            "complement_product",
            "complement_quadrance",
            "sum_product_quadrance",
            "difference_square"
        ],
        "numerical_checks": tests
    })

for selected in combinations(names, 3):
    missing = next(
        name for name in names if name not in selected
    )

    tests = {
        "triple_sum":
            check(
                "triple sum",
                total(selected),
                -z[missing]
            ),
        "triple_product":
            check(
                "triple product",
                product(selected)*z[missing],
                2*mp.pi
            ),
        "triple_quadrance":
            check(
                "triple quadrance",
                quadrance(selected),
                -4*mp.pi-z[missing]**2
            )
    }

    triples.append({
        "roots": list(selected),
        "omitted_root": missing,
        "identity_family": [
            "triple_sum",
            "triple_product",
            "triple_quadrance"
        ],
        "numerical_checks": tests
    })

# Collect the actual root expressions from the recipes.
# The engine does not inspect unlocked right-hand sides.
root_usage = {}

for recipe in inventory["recipes"]:
    number = int(recipe["recipe_number"])
    permission = locks[str(number)]

    if not permission["right"]:
        continue

    expression = str(
        recipe.get("root_transform", {}).get("id", "")
    )

    column = str(recipe["column"])
    root_usage.setdefault(column, {})
    root_usage[column].setdefault(expression, [])
    root_usage[column][expression].append(number)

# A registry records mathematical consequences and usage.
# It does not yet apply transformations automatically.
result = {
    "schema": 1,
    "source_sha256": inventory["source_sha256"],
    "foundation": [
        "sum(zhe_1,...,zhe_4) = 0",
        "sum(zhe_1^2,...,zhe_4^2) = -4*pi",
        "zhe_1*zhe_2*zhe_3*zhe_4 = 2*pi"
    ],
    "verification": {
        "type": "Vieta-derived identities with "
                "100-digit numerical consistency checks",
        "tolerance": "1e-70"
    },
    "pairs": pairs,
    "triples": triples,
    "locked_root_usage_by_column": root_usage,
    "policy": {
        "automatic_rewriting": False,
        "preserve_equation_factor_groups": True,
        "exclude_unlocked_rhs": True,
        "preserve_derivation_trace": True
    }
}

output = directory / "288-root-combination-dictionary.json"
report = directory / "288-root-combination-dictionary.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Root-combination dictionary already exists."
    )

lines = [
    "# Root-combination dictionary",
    "",
    "Derived from the full hyperbolic partition quartic.",
    "",
    f"- Root pairs: {len(pairs)}",
    f"- Root triples: {len(triples)}",
    f"- Pair checks: {len(pairs)*5}",
    f"- Triple checks: {len(triples)*3}",
    "- Automatic rewriting: disabled",
    "",
    "## Complementary root pairs",
    ""
]

for entry in pairs:
    lines.append(
        "- " + ", ".join(entry["roots"])
        + " | complement: "
        + ", ".join(entry["complement"])
    )

lines += ["", "## Root triples", ""]

for entry in triples:
    lines.append(
        "- " + ", ".join(entry["roots"])
        + " | omitted: " + entry["omitted_root"]
    )

lines += [
    "",
    "## Locked root-transform expressions",
    ""
]

for column in sorted(root_usage, key=int):
    lines.append(f"### Column {column}")
    lines.append("")

    for expression, recipes in sorted(
        root_usage[column].items()
    ):
        lines.append(
            f"- `{expression}`: "
            f"{len(recipes)} locked equations"
        )

    lines.append("")

lines += [
    "## Interpretation",
    "",
    "Pair and triple identities are mathematical consequences",
    "of the full quartic's Vieta invariants.",
    "The script checks their numerical consistency separately.",
    "No expression transformations are executed yet.",
    "Unlocked right-hand sides are excluded from usage data.",
    ""
]

# Write only after validation has passed.
output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)
report.write_text(
    "\n".join(lines), encoding="utf-8"
)

print(f"PASS: {len(pairs)} root pairs")
print(f"PASS: {len(triples)} root triples")
print(f"PASS: {len(pairs)*5 + len(triples)*3} numerical checks")
print("PASS: Root expressions indexed by column")
print("PASS: Unlocked right-hand sides excluded")
print("PASS: Existing equations and locks untouched")
print("Created:", output)
print("Created:", report)
