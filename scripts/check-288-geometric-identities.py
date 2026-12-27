import csv
import json
import re
from pathlib import Path
from mpmath import mp

mp.dps = 90

source = Path("constant_engine/symbols/symbols.csv")
output = Path("constant_engine/analysis/288-identity-candidates.json")

with source.open(encoding="utf-8-sig", newline="") as f:
    symbols = {
        row["token"].strip(): row["value"].strip()
        for row in csv.DictReader(f)
    }

def value(name):
    return mp.mpf(symbols[name])

def complex_value(name):
    raw = symbols[name].replace(" ", "").replace("i", "j")
    if raw.endswith("j"):
        raw = raw[:-1]
    match = re.fullmatch(
        r"([+-]?\d+(?:\.\d+)?)([+-]\d+(?:\.\d+)?)",
        raw
    )
    if not match:
        raise ValueError(
            f"Cannot parse complex symbol {name}: {raw}"
        )
    return mp.mpc(match.group(1), match.group(2))

z1, z2 = value("zhe_1"), value("zhe_2")
z3, z4 = complex_value("zhe_3"), complex_value("zhe_4")
omega1 = complex_value("omega_1")

tests = [
    ("s = 2 L", value("s") - 2 * value("L")),
    ("s = 4 L_1", value("s") - 4 * value("L_1")),
    ("C_d = K/pi", value("C_d") - value("K") / mp.pi),
    ("zhe_4 = conjugate(zhe_3)", z4 - mp.conj(z3)),
    ("sum of four roots = 0", z1 + z2 + z3 + z4),
    ("zhe_r = abs(zhe_3)", value("zhe_r") - abs(z3)),
    ("zhe_theta = arg(zhe_3)", value("zhe_theta") - mp.arg(z3)),
    ("omega_2 = 2 Re(omega_1)",
     value("omega_2") - 2 * mp.re(omega1))
]

threshold = mp.mpf("1e-70")
records = []

print("GEOMETRIC RELATIONSHIP CHECKS")
print("=" * 65)

for name, residual in tests:
    error = abs(residual)
    passed = bool(error < threshold)

    records.append({
        "relation": name,
        "absolute_residual": mp.nstr(error, 15),
        "consistent_at_70_decimal_places": passed,
        "status": (
            "numerically_consistent"
            if passed else "requires_investigation"
        ),
        "symbolic_substitution_authorized": False
    })

    print(f"{'PASS' if passed else 'CHECK'}  {name}")
    print(f"       residual: {mp.nstr(error, 10)}")

result = {
    "schema": 1,
    "source": str(source),
    "precision_decimal_digits": mp.dps,
    "threshold": "1e-70",
    "proof_status": "numerical_checks_only",
    "identities": records
}

output.write_text(
    json.dumps(result, indent=2) + "\n",
    encoding="utf-8"
)

print()
print(f"Recorded: {output}")
print(f"Consistent: {sum(x['consistent_at_70_decimal_places'] for x in records)}")
print(f"Needs investigation: {sum(not x['consistent_at_70_decimal_places'] for x in records)}")
