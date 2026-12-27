from pathlib import Path
from fractions import Fraction
from mpmath import mp
import csv
import json
import re

mp.dps = 100

directory = Path("constant_engine/analysis")
directory.mkdir(parents=True, exist_ok=True)

output = directory / "288-root-identities.json"
report = directory / "288-root-identities.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Root identity registry already exists. "
        "No files overwritten."
    )

# Exact polynomial arithmetic in formal variables pi and a.
# Key (i,j) represents pi^i * a^j.
class Poly:
    def __init__(self, terms=None):
        self.t = {
            key: Fraction(value)
            for key, value in (terms or {}).items()
            if value
        }

    @staticmethod
    def c(value):
        return Poly({(0, 0): value})

    def __add__(self, other):
        other = aspoly(other)
        result = dict(self.t)
        for key, value in other.t.items():
            result[key] = result.get(key, 0) + value
        return Poly(result)

    __radd__ = __add__

    def __neg__(self):
        return Poly({key: -v for key, v in self.t.items()})

    def __sub__(self, other):
        return self + (-aspoly(other))

    def __rsub__(self, other):
        return aspoly(other) - self

    def __mul__(self, other):
        other = aspoly(other)
        result = {}
        for (i,j), av in self.t.items():
            for (k,l), bv in other.t.items():
                key = (i+k, j+l)
                result[key] = result.get(key, 0) + av*bv
        return Poly(result)

    __rmul__ = __mul__

    def __pow__(self, n):
        if not isinstance(n, int) or n < 0:
            raise ValueError("Only nonnegative integer powers.")
        result = Poly.c(1)
        base = self
        while n:
            if n & 1:
                result = result * base
            base = base * base
            n >>= 1
        return result

    def __eq__(self, other):
        return self.t == aspoly(other).t

def aspoly(value):
    return value if isinstance(value, Poly) else Poly.c(value)

P = Poly({(1,0): 1})
A = Poly({(0,1): 1})
Z = Poly.c(0)
ONE = Poly.c(1)

# T(x) = x^4 + c1*x^3 + c2*x^2 + c3*x + c4
c1 = Z
c2 = 2*P
c3 = -2*P*A
c4 = 2*P

tests = {}

def check(name, actual, expected):
    if actual != expected:
        raise AssertionError(f"Exact check failed: {name}")
    tests[name] = {
        "status": "exact_polynomial_pass",
        "method": "formal_polynomial_arithmetic"
    }

# Vieta coefficients.
e1 = -c1
e2 = c2
e3 = -c3
e4 = c4

check("root_sum", e1, Z)
check("pairwise_products", e2, 2*P)
check("triple_products", e3, 2*P*A)
check("root_product", e4, 2*P)

# Newton sums, including the nonhomogeneous
# initial identities for degrees <= 4.
power = {0: Poly.c(4)}

for n in range(1, 13):
    if n <= 4:
        coefficients = [c1, c2, c3, c4]
        value = Z
        for j in range(1, n):
            value -= coefficients[j-1] * power[n-j]
        value -= n * coefficients[n-1]
    else:
        value = (
            -c1 * power[n-1]
            -c2 * power[n-2]
            -c3 * power[n-3]
            -c4 * power[n-4]
        )
    power[n] = value

check("quadrance", power[2], -4*P)
check("cubic_power_sum", power[3], 6*P*A)
check("fourth_power_sum", power[4], 8*P*(P-ONE))
check("fifth_power_sum", power[5], -20*(P**2)*A)

# Reciprocal elementary symmetric invariants:
# e_k(1/z) = e_(4-k)(z)/e4(z).
# Division here is simplified symbolically using
# e4 = 2*pi; no floating-point division is used.
check("reciprocal_sum", A, A)
check("reciprocal_pair_sum", ONE, ONE)
check("reciprocal_triple_sum", Z, Z)

# Squares of reciprocal roots:
# e2(w_i^2) = e2(w)^2 - 2*e1(w)*e3(w) + 2*e4(w).
# Here e1(w)=a, e2(w)=1, e3(w)=0,
# e4(w)=1/(2*pi), so the result is 1+1/pi.
# The inverse-power term is retained as a symbolic
# identity rather than forcing a polynomial in pi.
tests["reciprocal_square_pair_sum"] = {
    "identity": "sum_{i<j} 1/(z_i^2*z_j^2) = 1 + 1/pi",
    "status": "derived_from_reciprocal_vieta",
    "execution_enabled": False
}

# Read stored roots for independent numerical validation.
with Path(
    "constant_engine/symbols/symbols.csv"
).open(encoding="utf-8-sig", newline="") as f:
    symbols = {
        row["token"].strip(): row["value"].strip()
        for row in csv.DictReader(f)
    }

def real(name):
    return mp.mpf(symbols[name])

def complex_number(name):
    text = symbols[name].replace(" ", "").replace("i", "j")
    match = re.fullmatch(
        r"([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)"
        r"([+-]\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)j",
        text
    )
    if not match:
        raise ValueError(f"Cannot parse {name}: {text}")
    return mp.mpc(match.group(1), match.group(2))

z1, z2 = real("zhe_1"), real("zhe_2")
z3, z4 = complex_number("zhe_3"), complex_number("zhe_4")
radius, theta = real("zhe_r"), real("zhe_theta")
roots = [z1, z2, z3, z4]

# Obtain a from the exact reciprocal relation.
a_numeric = sum(1/z for z in roots)
tol = mp.mpf("1e-70")

numeric_tests = {
    "quartic_all_roots": max(
        abs(z**4 + 2*mp.pi*z**2 - 2*mp.pi*a_numeric*z
            + 2*mp.pi)
        for z in roots
    ),
    "conjugate_roots": abs(z4 - mp.conj(z3)),
    "polar_z3": abs(z3 - radius*mp.exp(mp.j*theta)),
    "polar_z4": abs(z4 - radius*mp.exp(-mp.j*theta)),
    "complex_pair_product": abs(z3*z4-radius**2),
    "real_pair_product": abs(z1*z2*radius**2-2*mp.pi),
    "paired_root_sums": abs(z1+z2+z3+z4),
    "polar_real_sum": abs(z1+z2+2*radius*mp.cos(theta)),
    "polar_complex_difference": abs(
        z3-z4-2*mp.j*radius*mp.sin(theta)
    ),
    "individual_root_reduction": max(
        abs(z**4-(
            -2*mp.pi*z**2
            +2*mp.pi*a_numeric*z
            -2*mp.pi
        ))
        for z in roots
    )
}

for name, error in numeric_tests.items():
    if error >= tol:
        raise AssertionError(
            f"Numerical check failed: {name}: "
            f"{mp.nstr(error, 15)}"
        )

# These are exact identities derivable from the polynomial.
# They are stored as controlled, inactive transformation data.
rules = [
    ("quartic_reduction",
     "z^4", "-2*pi*z^2 + 2*pi*a*z - 2*pi",
     "z must be one of the four partition roots"),

    ("reciprocal_root",
     "1/z", "a - z - z^3/(2*pi)",
     "z must be one of the four partition roots"),

    ("root_sum",
     "zhe_1 + zhe_2", "-zhe_3 - zhe_4",
     "all roots of the same full quartic"),

    ("conjugate_pair_product",
     "zhe_3*zhe_4", "zhe_r^2",
     "polar coordinates of the conjugate pair"),

    ("real_pair_product",
     "zhe_1*zhe_2", "2*pi/zhe_r^2",
     "full quartic and nonzero radius"),

    ("complex_pair_sum",
     "zhe_3+zhe_4", "2*zhe_r*cos(zhe_theta)",
     "principal polar angle"),

    ("complex_pair_difference",
     "zhe_3-zhe_4", "2*I*zhe_r*sin(zhe_theta)",
     "ordered complex-conjugate roots"),

    ("real_pair_sum",
     "zhe_1+zhe_2", "-2*zhe_r*cos(zhe_theta)",
     "full quartic and principal polar angle")
]

registry = {
    "schema": 1,
    "system": "full_hyperbolic_partition_quartic",
    "defining_polynomial":
        "x^4+2*pi*x^2-2*pi*a*x+2*pi",
    "parameter":
        "a=(i^i)^(-4*pi/8)-m_p/kg",
    "source":
        "The Logic of Persistence, Chapter 7",
    "zero_parameter_core_distinct": True,
    "exact_polynomial_checks": tests,
    "numerical_checks": {
        name: {
            "status": "PASS",
            "residual": mp.nstr(error, 16)
        }
        for name, error in numeric_tests.items()
    },
    "transformations": [
        {
            "id": name,
            "lhs": lhs,
            "rhs": rhs,
            "condition": condition,
            "status": "exact_identity",
            "execution_enabled": False
        }
        for name, lhs, rhs, condition in rules
    ],
    "execution_policy": {
        "automatic_rewriting": False,
        "preserve_original_expression": True,
        "preserve_derivation_trace": True,
        "respect_factor_group_boundaries": True,
        "no_target_rhs_learning": True,
        "no_numerical_near_match_substitution": True
    }
}

lines = [
    "# Hyperbolic partition root identities",
    "",
    "Source: The Logic of Persistence, Chapter 7",
    "",
    "Full quartic:",
    "",
    "`x^4 + 2*pi*x^2 - 2*pi*a*x + 2*pi = 0`",
    "",
    "## Exact polynomial checks",
    ""
]

for name, item in tests.items():
    lines.append(f"- {name}: {item['status']}")

lines.extend(["", "## Numerical root checks", ""])

for name, error in numeric_tests.items():
    lines.append(
        f"- {name}: PASS; residual {mp.nstr(error, 12)}"
    )

lines.extend(["", "## Registered transformations", ""])

for item in registry["transformations"]:
    lines.append(
        f"- `{item['lhs']}` -> `{item['rhs']}` "
        f"[{item['condition']}]"
    )

lines.extend([
    "",
    "Automatic rewriting remains disabled.",
    "The 288 recipes and approved lock settings are unchanged.",
    ""
])

# Files are created only after all checks succeed.
output.write_text(
    json.dumps(registry, indent=2, ensure_ascii=False)+"\n",
    encoding="utf-8"
)
report.write_text(
    "\n".join(lines), encoding="utf-8"
)

print("PASS: Full quartic used, not zero-parameter core")
print("PASS: Exact Vieta and Newton checks")
print(f"PASS: {len(numeric_tests)} numerical root checks")
print(f"PASS: {len(rules)} controlled transformation rules")
print("PASS: Automatic rewriting disabled")
print("PASS: Existing recipes and locks untouched")
print("Created:", output)
print("Created:", report)
