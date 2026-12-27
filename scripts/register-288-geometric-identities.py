from pathlib import Path
from mpmath import mp
import csv
import json

mp.dps = 100

directory = Path("constant_engine/analysis")
source = Path("constant_engine/symbols/symbols.csv")
previous = directory / "288-identity-candidates.json"
destination = directory / "288-geometric-identity-library.json"

with source.open(encoding="utf-8-sig", newline="") as f:
    symbols = {
        r["token"].strip(): r["value"].strip()
        for r in csv.DictReader(f)
    }

def v(name):
    return mp.mpf(symbols[name])

pi = mp.pi
gamma_e = mp.euler
G14 = mp.gamma(mp.mpf(1) / 4)
G13 = mp.gamma(mp.mpf(1) / 3)
G12 = mp.gamma(mp.mpf(1) / 2)

# Exact displayed forms from the two supplied images.
# Each tuple contains: family, identity, left value,
# right value. None means verification requires
# a definition not yet present in the symbol table.

identities = [
    ("lemniscate", "s = 2 L",
     v("s"), 2*v("L")),

    ("lemniscate", "L = 2 L_1",
     v("L"), 2*v("L_1")),

    ("lemniscate", "L_1 = s/4",
     v("L_1"), v("s")/4),

    ("lemniscate", "L_2 = pi/s",
     v("L_2"), pi/v("s")),

    ("lemniscate", "G_Ga = s/(2 pi)",
     v("G_Ga"), v("s")/(2*pi)),

    ("lemniscate", "C_U = sqrt(2) L_2",
     v("C_U"), mp.sqrt(2)*v("L_2")),

    ("elliptic_integral", "s = 4 K_elliptic(i)",
     v("s"), 4*mp.ellipk(-1)),

    ("domino_tiling", "C_d = 2 K/(2 pi)",
     v("C_d"), 2*v("K")/(2*pi)),

    ("dimer", "D_d = exp(4 K/(2 pi))",
     v("D_d"), mp.exp(4*v("K")/(2*pi))),

    ("dimer", "D_d = exp(2 C_d)",
     v("D_d"), mp.exp(2*v("C_d"))),

    ("special_functions",
     "S = log((exp(EulerGamma) C_U)^2)",
     v("S"), mp.log((mp.exp(gamma_e)*v("C_U"))**2)),

    ("special_functions", "zeta(1/2,C_Q/2) = 0",
     mp.zeta(mp.mpf(1)/2, v("C_Q")/2),
     mp.mpf(0)),

    ("omega_lattice",
     "omega_1 = Gamma(1/3)^3/(4 pi) * phi_i",
     None, None),

    ("omega_lattice",
     "omega_2 = Gamma(1/3)^3/(4 pi)",
     v("omega_2"), G13**3/(4*pi)),

    ("gamma_lemniscate",
     "s = Gamma(1/4)^2/sqrt(2 pi)",
     v("s"), G14**2/mp.sqrt(2*pi)),

    ("gamma_lemniscate",
     "L = Gamma(1/4)^2/sqrt(8 pi)",
     v("L"), G14**2/mp.sqrt(8*pi)),

    ("gamma_lemniscate",
     "L_1 = Gamma(1/4)^2/sqrt(32 pi)",
     v("L_1"), G14**2/mp.sqrt(32*pi)),

    ("gamma_lemniscate",
     "L_2 = (2 pi/sqrt(2))*Gamma(1/2)/Gamma(1/4)^2",
     v("L_2"), (2*pi/mp.sqrt(2))*G12/G14**2),

    ("gamma_lemniscate",
     "C_U = 2 pi*Gamma(1/2)/Gamma(1/4)^2",
     v("C_U"), 2*pi*G12/G14**2),

    ("gamma_lemniscate",
     "G_Ga = Gamma(1/4)^2/(2 pi sqrt(2 pi))",
     v("G_Ga"), G14**2/(2*pi*mp.sqrt(2*pi))),
]

assert len(identities) == 20

threshold = mp.mpf("1e-70")
records = []

print("GEOMETRIC IDENTITY REGISTRY")
print("=" * 70)

for family, equation, left, right in identities:
    if left is None:
        status = "definition_required"
        residual = None
        print(f"DEFER  {equation}")
    else:
        error = abs(left-right)
        status = (
            "numerically_consistent"
            if error < threshold
            else "requires_investigation"
        )
        residual = mp.nstr(error, 15)
        flag = "PASS" if status == "numerically_consistent" else "CHECK"
        print(f"{flag:5}  {equation}")
        print(f"       residual = {residual}")

    records.append({
        "family": family,
        "equation": equation,
        "status": status,
        "absolute_residual": residual,
        "source": "user_supplied_identity_images_2026-12-06",
        "symbolic_substitution_authorized": False
    })

prior_checks = []
if previous.exists():
    old = json.loads(previous.read_text())
    prior_checks = old.get("identities", [])

result = {
    "schema": 1,
    "purpose": "Geometric identity library",
    "precision_digits": mp.dps,
    "numerical_tolerance": "1e-70",
    "elliptic_integral_convention":
        "K_elliptic(i) = mpmath.ellipk(-1); "
        "distinct from Catalan's constant K",
    "identity_proof_status":
        "Exact definitions and derivations still to be documented",
    "new_identities": records,
    "previous_numerical_checks": prior_checks,
    "summary": {
        "supplied_identities": len(records),
        "numerically_consistent": sum(
            r["status"] == "numerically_consistent"
            for r in records
        ),
        "requires_investigation": sum(
            r["status"] == "requires_investigation"
            for r in records
        ),
        "definition_required": sum(
            r["status"] == "definition_required"
            for r in records
        ),
        "previous_checks_preserved": len(prior_checks)
    }
}

directory.mkdir(parents=True, exist_ok=True)

destination.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)

summary = result["summary"]
print()
print(f"Recorded identities: {summary['supplied_identities']}")
print(f"Consistent: {summary['numerically_consistent']}")
print(f"Investigation needed: {summary['requires_investigation']}")
print(f"Definition needed: {summary['definition_required']}")
print(f"Previous checks preserved: {summary['previous_checks_preserved']}")
print(f"Registry: {destination}")
print("No existing recipes, locks, or equations modified.")
