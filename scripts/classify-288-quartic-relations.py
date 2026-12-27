from pathlib import Path
from fractions import Fraction as F
from collections import Counter
import ast
import json

folder = Path("constant_engine/analysis")

parsed = json.loads(
    (folder / "288-parsed-root-transforms.json").read_text()
)
previous = json.loads(
    (folder / "288-direct-root-relationships.json").read_text()
)

if parsed["source_sha256"] != previous["source_sha256"]:
    raise SystemExit("STOP: Inventory versions differ.")

families = parsed["groups"]

if len(families) != 30:
    raise SystemExit("STOP: Expected 30 families.")

if len(parsed["unlocked_targets_excluded"]) != 17:
    raise SystemExit("STOP: Expected 17 excluded targets.")

# Exact rational polynomial arithmetic in:
# zhe_1, zhe_2, zhe_3, pi
N = 4
ZERO_MON = (0, 0, 0, 0)

def clean(p):
    return {m: v for m, v in p.items() if v}

def const(c):
    return clean({ZERO_MON: F(c)})

def variable(i):
    m = [0]*N
    m[i] = 1
    return {tuple(m): F(1)}

def add(a, b):
    r = dict(a)
    for m, c in b.items():
        r[m] = r.get(m, F(0)) + c
    return clean(r)

def neg(a):
    return {m: -c for m, c in a.items()}

def sub(a, b):
    return add(a, neg(b))

def mul(a, b):
    r = {}
    for ma, ca in a.items():
        for mb, cb in b.items():
            m = tuple(x+y for x, y in zip(ma, mb))
            r[m] = r.get(m, F(0)) + ca*cb
    return clean(r)

def power(a, n):
    if type(n) is not int or not 0 <= n <= 2:
        raise ValueError("Only powers 0, 1, 2 supported.")
    result = const(1)
    for _ in range(n):
        result = mul(result, a)
    return result

u, v, w, pi = [variable(i) for i in range(4)]

# Exact Vieta root-sum elimination.
names = {
    "zhe_1": u,
    "zhe_2": v,
    "zhe_3": w,
    "zhe_4": neg(add(add(u, v), w))
}

def parse(s):
    tree = ast.parse(s.replace("^", "**"), mode="eval")

    def visit(n):
        if isinstance(n, ast.Name) and n.id in names:
            return names[n.id]

        if isinstance(n, ast.Constant) and type(n.value) is int:
            return const(n.value)

        if isinstance(n, ast.UnaryOp):
            a = visit(n.operand)
            if isinstance(n.op, ast.USub):
                return neg(a)
            if isinstance(n.op, ast.UAdd):
                return a

        if isinstance(n, ast.BinOp):
            if isinstance(n.op, ast.Pow):
                if not isinstance(n.right, ast.Constant):
                    raise ValueError("Power must be an integer.")
                return power(visit(n.left), n.right.value)

            a, b = visit(n.left), visit(n.right)

            if isinstance(n.op, ast.Add):
                return add(a, b)
            if isinstance(n.op, ast.Sub):
                return sub(a, b)
            if isinstance(n.op, ast.Mult):
                return mul(a, b)

        raise ValueError(
            "Unsupported expression: " + ast.dump(n)
        )

    return visit(tree.body)

# From the second Newton sum, after eliminating zhe_4:
#
# zhe_3^2 = -zhe_1^2-zhe_2^2-zhe_1*zhe_2
#           -zhe_1*zhe_3-zhe_2*zhe_3-2*pi
#
# Valid for polynomials of root degree <= 2.
w_squared = neg(
    add(
        add(
            add(
                add(
                    add(power(u, 2), power(v, 2)),
                    mul(u, v)
                ),
                mul(u, w)
            ),
            mul(v, w)
        ),
        mul(const(2), pi)
    )
)

W2_MON = (0, 0, 2, 0)

def reduce_quadratic(p):
    coefficient = p.get(W2_MON, F(0))
    rest = {
        m: c for m, c in p.items()
        if m != W2_MON
    }
    return clean(
        add(rest, mul(const(coefficient), w_squared))
    )

def canonical(expression):
    p = parse(expression)
    if any(sum(m[:3]) > 2 for m in p):
        raise ValueError("Expression exceeds quadratic scope.")
    return reduce_quadratic(p)

def equal(a, b):
    return not sub(a, b)

# Independent exact regression checks.
assert equal(
    canonical("zhe_1+zhe_3+zhe_4"),
    neg(canonical("zhe_2"))
)

assert equal(
    add(
        canonical("zhe_1^2+zhe_2^2"),
        canonical("zhe_3^2+zhe_4^2")
    ),
    neg(mul(const(4), pi))
)

assert equal(
    canonical("zhe_1^2+zhe_3^2+zhe_4^2"),
    sub(
        neg(mul(const(4), pi)),
        power(v, 2)
    )
)

assert not equal(
    canonical("zhe_1-zhe_2"),
    canonical("zhe_1+zhe_2")
)

# Select only expressions the reduction method supports.
selected = []

for index, group in enumerate(families, 1):
    expression = group["written_forms"][0]

    if int(group["column"]) not in (5, 6, 7, 8):
        continue

    selected.append({
        "family": index,
        "column": int(group["column"]),
        "expression": expression,
        "recipes": group["recipe_numbers"],
        "polynomial": canonical(expression)
    })

if len(selected) != 15:
    raise AssertionError(
        f"Expected 15 linear/quadratic families, got {len(selected)}."
    )

relations = []

def multiple_of_pi(p):
    if not p:
        return F(0)
    pi_mon = (0, 0, 0, 1)
    if set(p) == {pi_mon}:
        return p[pi_mon]
    return None

for i, a in enumerate(selected):
    for b in selected[i+1:]:
        pa = a["polynomial"]
        pb = b["polynomial"]

        # Search A = sign*B + c*pi, sign = +1 or -1.
        candidates = []

        for sign in (1, -1):
            difference = sub(pa, mul(const(sign), pb))
            coefficient = multiple_of_pi(difference)

            if coefficient is not None:
                candidates.append((sign, coefficient))

        if not candidates:
            continue

        # Prefer exact equality, then pure negation,
        # then a relationship involving an additive pi term.
        sign, coefficient = sorted(
            candidates,
            key=lambda item: (
                item[1] != 0,
                item[0] != 1,
                abs(item[1])
            )
        )[0]

        kind = (
            "exact_equality" if sign == 1 and coefficient == 0
            else "exact_negation" if sign == -1 and coefficient == 0
            else "quartic_affine_identity"
        )

        relations.append({
            "family_a": a["family"],
            "family_b": b["family"],
            "expression_a": a["expression"],
            "expression_b": b["expression"],
            "kind": kind,
            "identity": (
                "A = "
                + ("B" if sign == 1 else "-B")
                + (
                    "" if coefficient == 0
                    else f" + ({coefficient})*pi"
                )
            ),
            "multiplier_of_b": sign,
            "pi_coefficient": str(coefficient),
            "basis": [
                "Vieta root sum",
                "Newton second power sum",
                "exact rational polynomial arithmetic"
            ],
            "verification": "exact_symbolic",
            "automatic_rewriting": False
        })

counts = Counter(r["kind"] for r in relations)

result = {
    "schema": 1,
    "source_sha256": parsed["source_sha256"],
    "scope": "Linear and quadratic root expressions only",
    "selected_families": len(selected),
    "compared_pairs": len(selected)*(len(selected)-1)//2,
    "exact_relations_found": len(relations),
    "counts": dict(counts),
    "relations": relations,
    "policy": {
        "existing_structural_classification_preserved": True,
        "numerical_near_matches_not_used": True,
        "automatic_rewriting": False,
        "unlocked_rhs_excluded": True
    }
}

output = folder / "288-quartic-aware-relations.json"
report = folder / "288-quartic-aware-relations.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Quartic-aware outputs already exist."
    )

lines = [
    "# Quartic-aware root relationships",
    "",
    f"- Linear/quadratic families: {len(selected)}",
    f"- Pair comparisons: {result['compared_pairs']}",
    f"- Exact relations discovered: {len(relations)}",
    "",
    "All results use exact rational polynomial arithmetic.",
    "No floating-point similarity tests are used.",
    "",
    "## Relations",
    ""
]

for r in relations:
    lines += [
        f"### Families {r['family_a']} and {r['family_b']}",
        "",
        f"- A: `{r['expression_a']}`",
        f"- B: `{r['expression_b']}`",
        f"- Relationship: `{r['identity']}`",
        f"- Classification: `{r['kind']}`",
        "- Proof basis: Vieta and Newton identities",
        ""
    ]

lines += [
    "## Scope",
    "",
    "This procedure checks relations of the form",
    "`A = B + c*pi` or `A = -B + c*pi`.",
    "It is not a complete algebraic-equivalence solver.",
    "Higher powers, products, and polar expressions",
    "require additional typed reduction rules.",
    "Existing recipes and locks remain unchanged.",
    ""
]

output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)

report.write_text("\n".join(lines), encoding="utf-8")

print("PASS: Exact quartic-aware polynomial reduction")
print("PASS: 4 regression checks")
print(f"PASS: {len(selected)} linear/quadratic families")
print(f"PASS: {result['compared_pairs']} pair comparisons")
print(f"Exact quartic-derived relationships: {len(relations)}")

for kind, count in sorted(counts.items()):
    print(f"  {kind}: {count}")

print("PASS: No numerical near-match identities")
print("PASS: Previous classification unchanged")
print("PASS: 17 unlocked RHSs excluded")
print("PASS: No recipes or locks modified")
print("Created:", output)
print("Created:", report)
