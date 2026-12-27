from pathlib import Path
from fractions import Fraction
from collections import defaultdict
import ast
import json

analysis = Path("constant_engine/analysis")
inventory = json.loads(
    (analysis / "288-structural-inventory.json").read_text()
)
locks = json.loads(
    Path(
        "src/app/288-symmetry-explorer/"
        "approved-side-lock-defaults.json"
    ).read_text()
)

variables = [
    "zhe_1", "zhe_2", "zhe_3", "zhe_4",
    "zhe_r", "zhe_theta"
]

zero_monomial = (0,) * len(variables)

def constant(value):
    return {zero_monomial: Fraction(value)}

def variable(name):
    if name not in variables:
        raise ValueError(f"Unknown root symbol: {name}")
    exponents = [0] * len(variables)
    exponents[variables.index(name)] = 1
    return {tuple(exponents): Fraction(1)}

def clean(poly):
    return {
        monomial: coefficient
        for monomial, coefficient in poly.items()
        if coefficient
    }

def add(a, b):
    result = dict(a)
    for monomial, coefficient in b.items():
        result[monomial] = (
            result.get(monomial, Fraction(0))
            + coefficient
        )
    return clean(result)

def negate(a):
    return {m: -c for m, c in a.items()}

def multiply(a, b):
    result = {}
    for ma, ca in a.items():
        for mb, cb in b.items():
            monomial = tuple(x + y for x, y in zip(ma, mb))
            result[monomial] = (
                result.get(monomial, Fraction(0))
                + ca * cb
            )
    return clean(result)

def power(base, exponent):
    if not isinstance(exponent, int) or not 0 <= exponent <= 32:
        raise ValueError("Power must be an integer from 0 to 32")
    result = constant(1)
    while exponent:
        if exponent & 1:
            result = multiply(result, base)
        base = multiply(base, base)
        exponent >>= 1
    return result

def parse(expression):
    # The recipe notation uses ^ for exponentiation.
    # Python's parser uses **.
    tree = ast.parse(expression.replace("^", "**"), mode="eval")

    def evaluate(node):
        if isinstance(node, ast.Name):
            return variable(node.id)

        if isinstance(node, ast.Constant):
            if type(node.value) is int:
                return constant(node.value)
            raise ValueError("Only integer literal coefficients supported")

        if isinstance(node, ast.UnaryOp):
            item = evaluate(node.operand)
            if isinstance(node.op, ast.USub):
                return negate(item)
            if isinstance(node.op, ast.UAdd):
                return item
            raise ValueError("Unsupported unary operator")

        if isinstance(node, ast.BinOp):
            if isinstance(node.op, ast.Pow):
                right = node.right
                if not (
                    isinstance(right, ast.Constant)
                    and type(right.value) is int
                ):
                    raise ValueError("Expected nonnegative integer power")
                return power(evaluate(node.left), right.value)

            a = evaluate(node.left)
            b = evaluate(node.right)

            if isinstance(node.op, ast.Add):
                return add(a, b)
            if isinstance(node.op, ast.Sub):
                return add(a, negate(b))
            if isinstance(node.op, ast.Mult):
                return multiply(a, b)

            raise ValueError("Unsupported binary operator")

        raise ValueError(
            f"Unsupported syntax: {type(node).__name__}"
        )

    return clean(evaluate(tree.body))

def signature(polynomial):
    return json.dumps([
        [list(m), str(c)]
        for m, c in sorted(polynomial.items())
    ], separators=(",", ":"))

# Exact algebraic self-tests.
equivalent = [
    (
        "(zhe_1*zhe_3*zhe_4)^2",
        "zhe_1^2*zhe_3^2*zhe_4^2"
    ),
    (
        "zhe_3*zhe_4*zhe_1",
        "zhe_1*zhe_3*zhe_4"
    ),
    (
        "zhe_1+zhe_3+zhe_4",
        "zhe_4+zhe_1+zhe_3"
    ),
    (
        "zhe_1^2-zhe_2^2",
        "(zhe_1-zhe_2)*(zhe_1+zhe_2)"
    )
]

different = [
    ("zhe_1+zhe_2", "zhe_1-zhe_2"),
    ("zhe_1^2+zhe_2^2", "zhe_1^2-zhe_2^2"),
    ("zhe_3*zhe_4", "zhe_3+zhe_4")
]

for a, b in equivalent:
    assert signature(parse(a)) == signature(parse(b)), (a, b)

for a, b in different:
    assert signature(parse(a)) != signature(parse(b)), (a, b)

groups = defaultdict(list)
records = []
excluded = []

for recipe in inventory["recipes"]:
    number = int(recipe["recipe_number"])
    permission = locks[str(number)]

    if not permission["right"]:
        excluded.append(number)
        continue

    expression = str(
        recipe["root_transform"]["id"]
    )

    polynomial = parse(expression)
    canonical = signature(polynomial)

    item = {
        "recipe_number": number,
        "column": int(recipe["column"]),
        "original_expression": expression,
        "canonical_polynomial": canonical
    }

    records.append(item)
    groups[(item["column"], canonical)].append(item)

expected_excluded = [
    34, 35, 36, 185, 186,
    192, 193, 194, 195, 196, 197, 198,
    219, 220, 221, 222, 223
]

assert excluded == expected_excluded, excluded
assert len(records) == 271
assert sum(len(g) for g in groups.values()) == 271

summary = {
    "schema": 1,
    "source_sha256": inventory["source_sha256"],
    "locked_expressions_parsed": len(records),
    "unlocked_targets_excluded": excluded,
    "distinct_column_expression_forms": len(groups),
    "algebraic_scope": (
        "Commutative polynomial algebra only; "
        "no quartic or polar identities applied"
    ),
    "automatic_rewriting": False,
    "groups": [
        {
            "column": column,
            "canonical_polynomial": canonical,
            "recipe_numbers": [
                r["recipe_number"] for r in items
            ],
            "written_forms": sorted(set(
                r["original_expression"] for r in items
            ))
        }
        for (column, canonical), items in sorted(
            groups.items(), key=lambda x: (x[0][0], x[0][1])
        )
    ]
}

output = analysis / "288-parsed-root-transforms.json"
report = analysis / "288-parsed-root-transforms.md"

lines = [
    "# Parsed root-transform dictionary",
    "",
    f"- Locked RHS expressions parsed: {len(records)}",
    f"- Distinct column-specific forms: {len(groups)}",
    f"- Unlocked RHSs excluded: {len(excluded)}",
    f"- Exact algebraic equivalence tests: {len(equivalent)} passed",
    f"- Distinction tests: {len(different)} passed",
    "",
    "No Vieta transformations applied.",
    "",
    "## Expressions by column",
    ""
]

for group in summary["groups"]:
    lines.append(
        f"### Column {group['column']}"
    )
    lines.append(
        "Recipes: " + ", ".join(
            str(n) for n in group["recipe_numbers"]
        )
    )
    lines.append(
        "Written forms: " + "; ".join(
            f"`{form}`" for form in group["written_forms"]
        )
    )
    lines.append("")

output.write_text(
    json.dumps(summary, indent=2, ensure_ascii=False) + "\n"
)
report.write_text("\n".join(lines) + "\n")

print("PASS: Exact root-expression parser")
print(f"PASS: {len(equivalent)} algebraic equivalence tests")
print(f"PASS: {len(different)} distinction tests")
print(f"PASS: {len(records)} locked expressions parsed")
print(f"PASS: {len(excluded)} unlocked RHSs excluded")
print(f"Distinct column-specific forms: {len(groups)}")
print("PASS: No Vieta substitutions applied")
print("PASS: No recipes or locks changed")
print("Created:", output)
print("Created:", report)
