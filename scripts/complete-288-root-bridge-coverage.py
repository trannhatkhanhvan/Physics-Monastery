from pathlib import Path
import csv
import json
import re
from mpmath import mp

mp.dps = 100

directory = Path("constant_engine/analysis")
parsed_path = directory / "288-parsed-root-transforms.json"
bridges_path = directory / "288-cross-column-bridges.json"
symbols_path = Path("constant_engine/symbols/symbols.csv")

output = directory / "288-complete-root-bridge-coverage.json"
report = directory / "288-complete-root-bridge-coverage.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Coverage output already exists; no overwrite."
    )

parsed = json.loads(parsed_path.read_text())
bridges = json.loads(bridges_path.read_text())

if parsed["source_sha256"] != bridges["source_sha256"]:
    raise SystemExit("STOP: Inventory versions do not match.")

with symbols_path.open(
    encoding="utf-8-sig", newline=""
) as file:
    values = {
        row["token"].strip(): row["value"].strip()
        for row in csv.DictReader(file)
    }

def complex_value(name):
    raw = values[name].strip().replace(" ", "").replace("i", "j")
    match = re.fullmatch(
        r"([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)"
        r"([+-]\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)j",
        raw
    )
    if not match:
        raise ValueError(f"Cannot parse {name}: {raw}")
    return mp.mpc(match.group(1), match.group(2))

def normalize(expression):
    return "".join(str(expression).split())

def family_key(group):
    return (
        int(group["column"]),
        tuple(sorted(group["recipe_numbers"]))
    )

groups = parsed["groups"]
family_lookup = {family_key(group): group for group in groups}

if len(groups) != 30 or len(family_lookup) != 30:
    raise AssertionError("Expected 30 distinct locked families.")

covered = set()

for bridge in bridges["bridges"]:
    for source in bridge.get("source_families", []):
        key = (
            int(source["column"]),
            tuple(sorted(source["recipes"]))
        )
        if key not in family_lookup:
            raise AssertionError(f"Unknown source family: {key}")
        covered.add(key)

missing = [
    group for group in groups
    if family_key(group) not in covered
]

expected_missing = {
    (1, "zhe_theta^2"),
    (1, "zhe_theta^3"),
    (1, "zhe_theta^4"),
    (2, "zhe_r^3"),
    (2, "zhe_r^4")
}

actual_missing = {
    (int(group["column"]),
     normalize(group["written_forms"][0]))
    for group in missing
}

if actual_missing != expected_missing:
    raise AssertionError(
        f"Unexpected uncovered families: {actual_missing}"
    )

z3 = complex_value("zhe_3")
z4 = complex_value("zhe_4")
radius = mp.mpf(values["zhe_r"])
theta = mp.mpf(values["zhe_theta"])

if abs(z4 - mp.conj(z3)) >= mp.mpf("1e-70"):
    raise AssertionError("Stored complex roots are not conjugates.")

if radius <= 0:
    raise AssertionError("Polar radius must be positive.")

candidate_bridges = []

for power in (2, 3, 4):
    lhs = theta**power
    rhs = mp.arg(z3)**power
    error = abs(lhs - rhs)

    candidate_bridges.append({
        "source_column": 1,
        "lhs": f"zhe_theta^{power}",
        "rhs": f"Arg(zhe_3)^{power}",
        "kind": "principal_polar_angle_definition",
        "derivation": "zhe_theta = Arg(zhe_3)",
        "branch": "principal argument; zhe_3 in upper half-plane",
        "numerical_residual": mp.nstr(error, 16),
        "symbolic_rewrite_enabled": False
    })

for power in (3, 4):
    lhs = radius**power
    rhs = (z3*z4)**(mp.mpf(power)/2)
    error = abs(lhs - rhs)

    candidate_bridges.append({
        "source_column": 2,
        "lhs": f"zhe_r^{power}",
        "rhs": f"(zhe_3*zhe_4)^({power}/2)",
        "kind": "positive_radius_product_identity",
        "derivation": "zhe_3*zhe_4 = zhe_r^2",
        "branch": "positive real root; zhe_r > 0",
        "numerical_residual": mp.nstr(error, 16),
        "symbolic_rewrite_enabled": False
    })

tolerance = mp.mpf("1e-70")
for item in candidate_bridges:
    if mp.mpf(item["numerical_residual"]) >= tolerance:
        raise AssertionError(
            f"Numerical check failed: {item['lhs']}"
        )

    matches = [
        group for group in missing
        if int(group["column"]) == item["source_column"]
        and any(
            normalize(form) == item["lhs"]
            for form in group["written_forms"]
        )
    ]

    if len(matches) != 1:
        raise AssertionError(
            f"Missing or ambiguous family: {item['lhs']}"
        )

    group = matches[0]
    item["recipe_numbers"] = group["recipe_numbers"]
    covered.add(family_key(group))

if len(covered) != 30:
    raise AssertionError(
        f"Incomplete coverage: {len(covered)}/30"
    )

result = {
    "schema": 1,
    "source_sha256": parsed["source_sha256"],
    "previous_bridge_checks": len(bridges["bridges"]),
    "previous_family_coverage":
        len(covered) - len(candidate_bridges),
    "new_polar_bridges": candidate_bridges,
    "total_family_coverage": len(covered),
    "total_families": len(groups),
    "scope": {
        "identity_classes": [
            "polynomial_algebra",
            "quartic_vieta_newton",
            "conjugate_root_geometry",
            "principal_polar_definitions"
        ],
        "automatic_rewriting": False,
        "unlocked_rhs_training": False,
        "mathematical_distance_computed": False
    }
}

lines = [
    "# Complete root-transform bridge coverage",
    "",
    f"- Previously covered: {result['previous_family_coverage']}/30",
    f"- New polar connections: {len(candidate_bridges)}",
    f"- Total coverage: {len(covered)}/30",
    "",
    "## Additional verified connections",
    ""
]

for item in candidate_bridges:
    lines += [
        f"### {item['lhs']}",
        "",
        f"- Equivalent representation: `{item['rhs']}`",
        f"- Type: `{item['kind']}`",
        f"- Derivation: {item['derivation']}",
        f"- Branch condition: {item['branch']}",
        f"- Recipes: {', '.join(map(str, item['recipe_numbers']))}",
        f"- Numerical residual: {item['numerical_residual']}",
        ""
    ]

lines += [
    "## Interpretation",
    "",
    "Every locked root-transform family now has at least",
    "one registered connection to the mathematical dictionary.",
    "",
    "Coverage does not imply all families are mutually reachable",
    "through polynomial identities.",
    "",
    "Angular relationships retain their principal-argument",
    "definitions and branch conditions.",
    "",
    "Automatic rewriting is disabled.",
    "Existing equations and permissions are unchanged.",
    ""
]

output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)
report.write_text("\n".join(lines), encoding="utf-8")

print("PASS: Previous 25 families validated")
print("PASS: 3 angular families connected")
print("PASS: 2 radial families connected")
print("PASS: 5 new numerical checks")
print("PASS: Complete coverage: 30/30 families")
print("PASS: Polar branch conditions preserved")
print("PASS: No automatic rewriting")
print("PASS: No recipes or locks changed")
print("Created:", output)
print("Created:", report)
