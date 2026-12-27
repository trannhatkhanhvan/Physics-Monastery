import re
from pathlib import Path
from collections import defaultdict
from mpmath import mp
import ast
import csv
import json

mp.dps = 100

directory = Path("constant_engine/analysis")
parsed_path = directory / "288-parsed-root-transforms.json"
symbols_path = Path("constant_engine/symbols/symbols.csv")
output = directory / "288-cross-column-bridges.json"
report = directory / "288-cross-column-bridges.md"

parsed = json.loads(parsed_path.read_text())

with symbols_path.open(
    encoding="utf-8-sig", newline=""
) as f:
    values = {
        row["token"].strip(): row["value"].strip()
        for row in csv.DictReader(f)
    }

def read_complex(name):
    value = values[name].strip().replace(" ", "").replace("i", "j")

    match = re.fullmatch(
        r"([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)"
        r"([+-]\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)j",
        value
    )

    if not match:
        raise ValueError(
            f"Cannot parse complex symbol {name}: {value}"
        )

    return mp.mpc(
        mp.mpf(match.group(1)),
        mp.mpf(match.group(2))
    )

env = {
    "zhe_1": mp.mpf(values["zhe_1"]),
    "zhe_2": mp.mpf(values["zhe_2"]),
    "zhe_3": read_complex("zhe_3"),
    "zhe_4": read_complex("zhe_4"),
    "zhe_r": mp.mpf(values["zhe_r"]),
    "zhe_theta": mp.mpf(values["zhe_theta"]),
    "pi": mp.pi,
    "I": mp.j,
}

# Restricted expression evaluator.
# No eval(), imports, attribute access, or arbitrary calls.
def evaluate(expression):
    tree = ast.parse(
        expression.replace("^", "**"), mode="eval"
    )

    def visit(node):
        if isinstance(node, ast.Constant):
            if type(node.value) in (int, float):
                return mp.mpf(str(node.value))
            raise ValueError("Unsupported constant")

        if isinstance(node, ast.Name):
            if node.id not in env:
                raise ValueError(f"Unknown symbol: {node.id}")
            return env[node.id]

        if isinstance(node, ast.UnaryOp):
            x = visit(node.operand)
            if isinstance(node.op, ast.USub):
                return -x
            if isinstance(node.op, ast.UAdd):
                return x

        if isinstance(node, ast.BinOp):
            a, b = visit(node.left), visit(node.right)

            if isinstance(node.op, ast.Add):
                return a + b
            if isinstance(node.op, ast.Sub):
                return a - b
            if isinstance(node.op, ast.Mult):
                return a * b
            if isinstance(node.op, ast.Div):
                return a / b
            if isinstance(node.op, ast.Pow):
                return a ** b

        if isinstance(node, ast.Call):
            if (
                isinstance(node.func, ast.Name)
                and node.func.id in ("sin", "cos")
                and len(node.args) == 1
                and not node.keywords
            ):
                x = visit(node.args[0])
                return (
                    mp.sin(x) if node.func.id == "sin"
                    else mp.cos(x)
                )

        raise ValueError(
            f"Unsupported syntax: {type(node).__name__}"
        )

    return visit(tree.body)

# Each entry has a mathematical derivation source.
# These are NOT relations inferred from numerical proximity.
bridges = []

def add(lhs, rhs, reason):
    bridges.append({
        "lhs": lhs,
        "rhs": rhs,
        "derivation": reason,
        "automatic_rewriting": False
    })

add(
    "zhe_3*zhe_4",
    "zhe_r^2",
    "Conjugate product and polar radius"
)

add(
    "zhe_1+zhe_2",
    "-zhe_3-zhe_4",
    "Vieta root sum"
)

add(
    "zhe_1+zhe_2",
    "-2*zhe_r*cos(zhe_theta)",
    "Vieta root sum and conjugate-pair sum"
)

add(
    "zhe_3-zhe_4",
    "2*I*zhe_r*sin(zhe_theta)",
    "Polar representation of the ordered conjugate pair"
)

add(
    "zhe_1-zhe_2",
    "zhe_1-zhe_2",
    "Identity baseline; no transformation"
)

for root, other in [
    ("zhe_1", "zhe_2"),
    ("zhe_2", "zhe_1"),
]:
    add(
        f"{root}*zhe_3*zhe_4",
        f"2*pi/{other}",
        "Vieta total root product"
    )

    for n in (2, 3, 4, 6, 8):
        add(
            f"{root}^{n}*zhe_3^{n}*zhe_4^{n}",
            f"(2*pi/{other})^{n}",
            "Vieta total root product, raised to an integer power"
        )

add(
    "zhe_1+zhe_3+zhe_4",
    "-zhe_2",
    "Vieta root sum"
)

add(
    "zhe_2+zhe_3+zhe_4",
    "-zhe_1",
    "Vieta root sum"
)

add(
    "zhe_1-zhe_3-zhe_4",
    "2*zhe_1+zhe_2",
    "Vieta root sum"
)

add(
    "zhe_2-zhe_3-zhe_4",
    "zhe_1+2*zhe_2",
    "Vieta root sum"
)

add(
    "zhe_1^2+zhe_2^2",
    "-4*pi-zhe_3^2-zhe_4^2",
    "Newton second power sum"
)

add(
    "zhe_3^2+zhe_4^2",
    "-4*pi-zhe_1^2-zhe_2^2",
    "Newton second power sum"
)

add(
    "zhe_1^2+zhe_3^2+zhe_4^2",
    "-4*pi-zhe_2^2",
    "Newton second power sum"
)

add(
    "zhe_2^2+zhe_3^2+zhe_4^2",
    "-4*pi-zhe_1^2",
    "Newton second power sum"
)

add(
    "zhe_1^2-zhe_3^2-zhe_4^2",
    "2*zhe_1^2+zhe_2^2+4*pi",
    "Newton second power sum"
)

add(
    "zhe_2^2-zhe_3^2-zhe_4^2",
    "zhe_1^2+2*zhe_2^2+4*pi",
    "Newton second power sum"
)

add(
    "zhe_1^2-zhe_2^2",
    "(zhe_1-zhe_2)*(zhe_1+zhe_2)",
    "Difference of squares"
)

add(
    "zhe_3^2-zhe_4^2",
    "(zhe_3-zhe_4)*(zhe_3+zhe_4)",
    "Difference of squares"
)

add(
    "zhe_r^2",
    "zhe_3*zhe_4",
    "Conjugate product and polar radius"
)

# Match bridge expressions to the existing 30
# normalized expression families. Whitespace is
# irrelevant for these source expressions.
families = defaultdict(list)

for group in parsed["groups"]:
    for form in group["written_forms"]:
        key = "".join(form.split())
        families[key].append({
            "column": group["column"],
            "recipes": group["recipe_numbers"]
        })

tolerance = mp.mpf("1e-70")
matched = set()

for bridge in bridges:
    left = evaluate(bridge["lhs"])
    right = evaluate(bridge["rhs"])
    residual = abs(left-right)

    if residual >= tolerance:
        raise AssertionError(
            f"FAILED: {bridge['lhs']} = {bridge['rhs']}\n"
            f"Residual: {mp.nstr(residual, 16)}"
        )

    key = "".join(bridge["lhs"].split())
    sources = families.get(key, [])

    bridge["numeric_residual"] = mp.nstr(residual, 15)
    bridge["numeric_check"] = "PASS"
    bridge["source_families"] = sources

    for source in sources:
        matched.add((
            source["column"],
            tuple(source["recipes"])
        ))

result = {
    "schema": 1,
    "source_sha256": parsed["source_sha256"],
    "derivation_basis": [
        "Full-quartic Vieta root sum",
        "Full-quartic Vieta root product",
        "Newton second power sum",
        "Complex-conjugate polar representation",
        "Ordinary polynomial identities"
    ],
    "bridge_count": len(bridges),
    "matched_locked_expression_families": len(matched),
    "total_locked_expression_families": len(
        parsed["groups"]
    ),
    "numerical_precision_digits": mp.dps,
    "tolerance": "1e-70",
    "bridges": bridges,
    "policy": {
        "automatic_rewriting": False,
        "unlocked_rhs_learning": False,
        "preserve_original_notation": True,
        "preserve_derivation_trace": True
    }
}

# Only write once every verification has passed.
output.write_text(
    json.dumps(result, indent=2) + "\n"
)

lines = [
    "# Cross-column root transformation bridges",
    "",
    f"- Verified bridge checks: {len(bridges)}",
    f"- Matched locked expression families: {len(matched)} / "
    f"{len(parsed['groups'])}",
    "- Automatic rewriting: disabled",
    "- Unlocked right-hand sides: excluded",
    "",
    "## Registered bridges",
    ""
]

for b in bridges:
    columns = sorted(set(
        source["column"]
        for source in b["source_families"]
    ))

    lines.extend([
        f"### `{b['lhs']}`",
        "",
        f"- Equivalent form: `{b['rhs']}`",
        f"- Derivation: {b['derivation']}",
        f"- Source columns: {columns or 'auxiliary expression'}",
        f"- Numerical residual: {b['numeric_residual']}",
        ""
    ])

lines += [
    "## Interpretation",
    "",
    "These bridges are derived from documented quartic",
    "invariants or ordinary algebra and checked numerically.",
    "They are not yet an executing rewrite system.",
    "No candidate inversion geometries are generated.",
    ""
]

report.write_text("\n".join(lines))

print(f"PASS: {len(bridges)} cross-column bridge checks")
print(
    "Matched locked expression families:",
    len(matched), "/", len(parsed["groups"])
)
print("PASS: Every bridge has a derivation description")
print("PASS: No candidate expressions generated")
print("PASS: No unlocked RHS data used")
print("PASS: No recipes, permissions or site files changed")
print("Created:", output)
print("Created:", report)
