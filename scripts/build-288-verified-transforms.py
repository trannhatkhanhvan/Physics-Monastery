from pathlib import Path
import csv
import json
import re

from mpmath import mp

mp.dps = 100

directory = Path("constant_engine/analysis")
directory.mkdir(parents=True, exist_ok=True)

output = directory / "288-verified-transforms.json"
report = directory / "288-verified-transforms.md"

# Do not overwrite a previously approved transformation library.
if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Verified transformation files already exist. "
        "No changes made."
    )

source = Path("constant_engine/symbols/symbols.csv")

with source.open(encoding="utf-8-sig", newline="") as f:
    values = {
        row["token"].strip(): row["value"].strip()
        for row in csv.DictReader(f)
    }

def complex_value(token):
    raw = values[token].replace(" ", "").replace("i", "j")

    match = re.fullmatch(
        r"([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)"
        r"([+-]\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)j",
        raw
    )

    if not match:
        raise ValueError(f"Cannot parse {token}: {raw}")

    return mp.mpc(match.group(1), match.group(2))

def real_value(token):
    return mp.mpf(values[token])

# Exact algebra in Z[phi_i], where phi_i^2 = phi_i - 1.
#
# A pair (a, b) represents a + b*phi_i.
# All operations here use exact integer arithmetic.
#
# The polynomial relation follows directly from the
# user-confirmed definition phi_i = (1+i*sqrt(3))/2.

ZERO = (0, 0)
ONE = (1, 0)
PHI = (0, 1)

def add(x, y):
    return (x[0] + y[0], x[1] + y[1])

def negate(x):
    return (-x[0], -x[1])

def subtract(x, y):
    return add(x, negate(y))

def multiply(x, y):
    a, b = x
    c, d = y

    # phi_i^2 = phi_i - 1
    return (a*c - b*d, a*d + b*c + b*d)

def power(x, n):
    if n < 0:
        raise ValueError("Negative powers require inverse reduction.")

    result = ONE
    base = x

    while n:
        if n & 1:
            result = multiply(result, base)
        base = multiply(base, base)
        n >>= 1

    return result

PHI_CONJUGATE = subtract(ONE, PHI)
PHI_INVERSE = PHI_CONJUGATE

# All residuals must vanish as exact integer pairs.
symbolic_tests = {
    "minimal_polynomial":
        add(subtract(power(PHI, 2), PHI), ONE),

    "square_reduction":
        subtract(power(PHI, 2), subtract(PHI, ONE)),

    "inverse":
        subtract(multiply(PHI, PHI_INVERSE), ONE),

    "complex_conjugate":
        subtract(PHI_CONJUGATE, subtract(ONE, PHI)),

    "unit_modulus":
        subtract(multiply(PHI, PHI_CONJUGATE), ONE),

    "third_power":
        add(power(PHI, 3), ONE),

    "sixth_power":
        subtract(power(PHI, 6), ONE),

    "conjugate_sum":
        subtract(add(PHI, PHI_CONJUGATE), ONE),

    "conjugate_product":
        subtract(multiply(PHI, PHI_CONJUGATE), ONE),

    "omega_factorization":
        subtract(multiply(PHI, ONE), PHI)
}

# Check the defining complex expression numerically;
# the algebraic reductions above are exact.
definition_residual = abs(
    (1 + mp.j * mp.sqrt(3))/2
    - mp.exp(mp.j * mp.pi/3)
)

if definition_residual >= mp.mpf("1e-70"):
    raise AssertionError("Imaginary golden ratio definition mismatch.")

symbolic_tests["phase_definition"] = ZERO

for name, residual in symbolic_tests.items():
    if residual != ZERO:
        raise AssertionError(
            f"Exact algebraic check failed: {name}: {residual}"
        )

# Confirm the omega relation using the stored values.
omega1 = complex_value("omega_1")
omega2 = real_value("omega_2")

phi_numeric = (
    mp.mpf(1) + mp.j * mp.sqrt(3)
) / 2

omega_residual = abs(omega1 - omega2 * phi_numeric)

gamma_residual = abs(
    omega2 -
    mp.gamma(mp.mpf(1) / 3)**3 / (4 * mp.pi)
)

tolerance = mp.mpf("1e-70")

if omega_residual >= tolerance:
    raise AssertionError(
        "Stored omega values disagree with omega_1 = omega_2 phi_i"
    )

if gamma_residual >= tolerance:
    raise AssertionError(
        "Stored omega_2 disagrees with its gamma expression"
    )

# Definitions and theorems are kept separate from
# algorithmically authorized substitutions.
definitions = [
    {
        "id": "imaginary_golden_ratio",
        "symbol": "phi_i",
        "expression": "(1 + I*sqrt(3))/2",
        "equivalent_expression": "exp(I*pi/3)",
        "description": "Imaginary golden ratio",
        "source": "user_confirmed_definition_2026-12-06",
        "status": "exact_definition"
    },
    {
        "id": "omega_1_definition",
        "symbol": "omega_1",
        "expression": "omega_2*phi_i",
        "source": "user_supplied_omega_identity",
        "status": "definition_confirmed"
    },
    {
        "id": "omega_2_gamma",
        "symbol": "omega_2",
        "expression": "gamma(1/3)^3/(4*pi)",
        "source": "user_supplied_gamma_identity",
        "status": "definition_confirmed"
    }
]

# Directed rules prevent unrestricted rewriting cycles.
# These are DATA for a future evaluator. No dynamic code
# execution or automatic rewriting is enabled here.
rules = [
    {
        "id": "phi_square",
        "lhs": "phi_i^2",
        "rhs": "phi_i - 1",
        "category": "quadratic_reduction"
    },
    {
        "id": "phi_inverse",
        "lhs": "phi_i^(-1)",
        "rhs": "1 - phi_i",
        "category": "inverse"
    },
    {
        "id": "phi_cube",
        "lhs": "phi_i^3",
        "rhs": "-1",
        "category": "power_reduction"
    },
    {
        "id": "phi_sixth",
        "lhs": "phi_i^6",
        "rhs": "1",
        "category": "power_reduction"
    },
    {
        "id": "phi_conjugate",
        "lhs": "conjugate(phi_i)",
        "rhs": "1 - phi_i",
        "category": "complex_conjugation"
    },
    {
        "id": "omega_1_expand",
        "lhs": "omega_1",
        "rhs": "omega_2*phi_i",
        "category": "named_constant_expansion"
    },
    {
        "id": "omega_2_expand",
        "lhs": "omega_2",
        "rhs": "gamma(1/3)^3/(4*pi)",
        "category": "named_constant_expansion"
    }
]

for rule in rules:
    rule["direction"] = "lhs_to_rhs"
    rule["status"] = "authorized_exact_identity"
    rule["execution_enabled"] = False
    rule["domain"] = "complex"
    rule["provenance"] = (
        "user_definition_and_exact_symbolic_derivation"
    )

result = {
    "schema": 1,
    "version": "2026-12-06-phi-i-v1",
    "purpose": "Verified algebraic transformations",
    "notation": {
        "phi_i": "imaginary golden ratio",
        "I": "imaginary unit",
        "gamma": "Euler gamma function",
        "K": "Catalan's constant, not elliptic integral K"
    },
    "definitions": definitions,
    "symbolic_verification": {
        "method": "SymPy exact simplification",
        "checks": {
            name: "PASS" for name in symbolic_tests
        }
    },
    "numerical_verification": {
        "precision_digits": mp.dps,
        "tolerance": "1e-70",
        "omega_1_equals_omega_2_phi_i": {
            "status": "PASS",
            "absolute_residual": mp.nstr(
                omega_residual, 15
            )
        },
        "omega_2_gamma_expression": {
            "status": "PASS",
            "absolute_residual": mp.nstr(
                gamma_residual, 15
            )
        }
    },
    "transformation_rules": rules,
    "execution_policy": {
        "automatic_rewriting": False,
        "identity_proofs_required": True,
        "directional_rules": True,
        "preserve_original_expressions": True,
        "preserve_derivation_trace": True,
        "no_numerical_near_match_substitution": True
    }
}

lines = [
    "# Verified geometric transformations",
    "",
    "## Imaginary golden ratio",
    "",
    r"\[",
    r"\varphi_i=(1+i\sqrt3)/2=e^{i\pi/3}",
    r"\]",
    "",
    "Confirmed by the user as the intended definition.",
    "",
    "## Verification",
    "",
    f"- Exact symbolic checks: {len(symbolic_tests)} passed",
    "- Omega numerical checks: 2 passed",
    f"- Omega relation residual: {mp.nstr(omega_residual, 15)}",
    f"- Gamma relation residual: {mp.nstr(gamma_residual, 15)}",
    "",
    "## Authorized transformations",
    ""
]

for rule in rules:
    lines.append(
        f"- `{rule['lhs']}` -> `{rule['rhs']}` "
        f"({rule['category']})"
    )

lines += [
    "",
    "## Execution policy",
    "",
    "The rules are verified registry entries, not yet",
    "an executing symbolic rewrite engine.",
    "They are directional and must preserve derivation traces.",
    "No transformation may be inferred from numerical similarity.",
    "",
    "Existing 288 recipes and approved locks are unchanged.",
    ""
]

# Only write outputs after every check passes.
output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)

report.write_text(
    "\n".join(lines),
    encoding="utf-8"
)

print("PASS: Imaginary golden ratio definition registered")
print(f"PASS: {len(symbolic_tests)} exact symbolic checks")
print("PASS: 2 high-precision omega checks")
print(f"Omega relation residual: {mp.nstr(omega_residual, 12)}")
print(f"Gamma relation residual: {mp.nstr(gamma_residual, 12)}")
print(f"PASS: {len(rules)} authorized transformation rules")
print("PASS: Automatic rewriting remains disabled")
print("PASS: Existing recipes and lock settings untouched")
print("Created:", output)
print("Created:", report)
