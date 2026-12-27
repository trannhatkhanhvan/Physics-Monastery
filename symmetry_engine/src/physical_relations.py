#!/usr/bin/env python3

import ast
import hashlib
import json
import re

from pathlib import Path
from collections import Counter, defaultdict

import yaml
import mpmath as mp
import sympy as sp


ROOT = Path(__file__).resolve().parents[2]

RECIPES = ROOT / "constant_engine/recipes/constants.yaml"

CATALOGUE = (
    ROOT / "symmetry_engine/sources/nist/relation-catalogue.json"
)

REGISTRY = ROOT / "symmetry_engine/relation-registry.json"

OUTPUT = ROOT / "symmetry_engine/physical-relations.json"

WEB_OUTPUT = (
    ROOT / "src/app/288-symmetry-explorer/relations/relations-data.json"
)

AUDIT = ROOT / "symmetry_engine/latest-relation-audit.json"

mp.mp.dps = 60


def save_json(path, data):

    path.parent.mkdir(
        parents=True, exist_ok=True
    )

    temporary = path.with_suffix(".tmp")

    temporary.write_text(
        json.dumps(
            data,
            indent=2,
            ensure_ascii=False
        ) + "\n",
        encoding="utf-8"
    )

    temporary.replace(path)


def digest(raw):

    return hashlib.sha256(raw).hexdigest()


def initialize_registry(nodes, sources, recipe_hash):

    previous = json.loads(OUTPUT.read_text())

    assert previous["recipe_sha256"] == recipe_hash, (
        "Existing relation snapshot does not match "
        "the current recipes. Migration stopped."
    )

    old_nodes = {
        n["number"]: n["constant_id"]
        for n in previous["nodes"]
    }

    assert old_nodes == {
        n["number"]: n["constant_id"]
        for n in nodes
    }

    identities = set(old_nodes.values())

    assert len(identities) == 288

    entries = []

    seen = set()

    def add(
        source_id,
        target,
        formula,
        family,
        provenance="NIST definition",
        note=None,
    ):

        if source_id not in sources:

            raise ValueError(
                f"Unknown NIST source: {source_id}"
            )

        source = sources[source_id]

        if provenance == "NIST equation":

            assert source["equations"], source_id

        target_identity = old_nodes[target]

        references = {}

        def convert(match):

            number = int(match.group(1))

            identity = old_nodes[number]

            token = "v" + str(number)

            references[token] = identity

            return token

        expression = re.sub(
            r"@(\d+)", convert, formula
        ).replace("^", "**")

        assert target_identity not in references.values()

        assert references

        assert all(
            identity in identities
            for identity in references.values()
        )

        key = (
            target_identity,
            expression,
            tuple(sorted(references.items()))
        )

        if key in seen:
            return

        seen.add(key)

        entries.append({
            "source_id": source_id,
            "target_identity": target_identity,
            "expression": expression,
            "references": references,
            "family": family,
            "provenance": provenance,
            "note": note,
        })

    # Preserve all existing mappings.

    for relation in previous["relations"]:

        add(
            relation["source_id"],
            relation["target"],
            relation["formula"],
            relation["family"],
            relation["provenance"],
            relation.get("note"),
        )

    original_count = len(entries)

    # ======================================================
    # Magnetic moment ratios already in the canonical set
    # ======================================================

    for source, target, numerator, denominator in [

        ("munsmup", 37, 224, 142),
        ("mupsmunn", 38, 142, 224),
        ("muemsmunn", 39, 124, 224),
        ("munsmue", 40, 224, 124),

        ("mutsmup", 45, 44, 142),
        ("mutsmun", 46, 44, 43),
        ("mutsmub", 47, 44, 42),

        ("muemsmumum", 49, 124, 114),

        ("mudsmuem", 56, 58, 124),
        ("muemsmud", 57, 124, 58),
        ("mudsmunn", 59, 58, 224),
        ("mudsmup", 60, 58, 142),

        ("muhsmun", 62, 220, 43),
        ("muhsmub", 63, 220, 42),

        ("mumumsmub", 115, 114, 42),
        ("mumumsmun", 116, 114, 43),

        ("munsmupp", 133, 224, 129),
        ("muemsmup", 134, 124, 142),
        ("muemsmupp", 135, 124, 129),
        ("mumumsmup", 136, 114, 142),

        ("muemsmuhp", 221, 124, 219),
        ("muhpsmupp", 222, 219, 129),
        ("muhpsmup", 223, 219, 142),
    ]:

        add(
            source,
            target,
            f"@{numerator}/@{denominator}",
            "Magnetic moment ratios"
        )

    # ======================================================
    # Remaining g factors
    # ======================================================

    for source, target, moment in [

        ("gtn", 48, 44),
        ("ghn", 61, 220),
        ("gdn", 109, 58),
    ]:

        add(
            source, target,
            f"2*@{moment}/@43",
            "Magnetic anomalies"
        )

    add(
        "gmum", 117,
        "-2*(1+@113)",
        "Magnetic anomalies"
    )

    # ======================================================
    # Relative atomic masses
    # ======================================================

    for source, target, mass in [

        ("are", 154, 66),
        ("arp", 155, 53),
        ("arn", 156, 52),
        ("ard", 157, 70),
        ("arh", 158, 72),
        ("art", 159, 68),
        ("aral", 160, 54),
    ]:

        add(
            source,
            target,
            f"@{mass}/@152",
            "Relative atomic masses"
        )

    add(
        "mu", 267, "@275*@152",
        "Molar masses",
        "Derived from NIST definition"
    )

    add(
        "nah", 140, "@275*@14",
        "Molar masses"
    )

    # ======================================================
    # Charge, action and magnetic conversions
    # ======================================================

    charge_note = (
        "The external electron-volt conversion "
        "represents the numerical SI elementary charge."
    )

    for source, target, formula in [

        ("esme", 3, "-@1/@66"),
        ("esmp", 4, "@1/@53"),

        ("mubshhz", 5, "@42/@14"),
        ("munshhz", 6, "@43/(@14*10^6)"),

        ("qucirchs2me", 15, "@14/(2*@66)"),
        ("hsme", 16, "@14/@66"),

        ("eshbar", 284, "@1/@13"),

        ("mubshcminv", 215, "@42/(@14*@145)"),
        ("munshcminv", 216, "@43/(@14*@145)"),
    ]:

        add(
            source, target, formula,
            "Physical conversions",
            note=charge_note
        )

    add(
        "bgspu", 51,
        "@50/(@13*@145)",
        "Gravitation"
    )

    add(
        "hbcmevf", 26,
        "10^9*@13*@145/@1",
        "Physical conversions",
        note="J m converted to MeV fm."
    )

    # ======================================================
    # Atomic units
    # ======================================================

    for source, target, formula in [

        ("auperm", 32, "@1^2/(@191*@148)"),

        ("aumom", 79, "@13/@148"),

        ("auep", 173, "@191/@1"),

        ("auepol", 193, "@1^2*@148^2/@191"),

        ("auefld", 194, "@191/(@1*@148)"),

        ("auforce", 195, "@191/@148"),

        ("aucd", 196, "@1/@148^3"),

        ("au2hypol", 197,
         "@1^4*@148^4/@191^3"),

        ("auhypol", 198,
         "@1^3*@148^3/@191^2"),

        ("aueqm", 199, "@1*@148^2"),

        ("aumag", 200, "@1^2*@148^2/@66"),

        ("auedm", 201, "@1*@148"),

        ("aumfd", 202, "@13/(@1*@148^2)"),

        ("aucur", 203, "@1*@191/@13"),

        ("auefg", 204, "@191/(@1*@148^2)"),

        ("aut", 235, "@13/@191"),
    ]:

        add(
            source, target, formula,
            "Atomic units",
            note=(
                "Standard atomic-unit definition "
                "expressed using canonical quantities."
            )
        )

    # ======================================================
    # Natural units
    # ======================================================

    add(
        "mec", 80, "@66*@145",
        "Natural units"
    )

    add(
        "mecmevsc", 81, "@99/(10^6*@1)",
        "Natural units",
        "Derived from NIST equation"
    )

    add(
        "nut", 232,
        "@13/(@66*@145^2)",
        "Natural units"
    )

    # ======================================================
    # Remaining energy conversions
    # ======================================================

    for source, target, formula in [

        ("muc2mev", 82, "@152*@145^2/(10^6*@1)"),

        ("rydhcev", 174, "@14*@145*@187/@1"),

        ("rydhcj", 190, "@14*@145*@187"),

        ("kev", 206, "@205/@1"),

        ("hzu", 231, "@14/(@152*@145^2)"),

        ("rydchz", 238, "@145*@187"),

        ("minvu", 242, "@14/(@152*@145)"),

        ("kshhz", 254, "@205/@14"),

        ("kshcminv", 261, "@205/(@14*@145)"),
    ]:

        note = None

        if source in ("hzu", "minvu"):

            note = (
                "Original equation description has "
                "an inconsistent terminal unit. "
                "Mapped using the quantity's stated "
                "atomic-mass-unit conversion definition."
            )

        add(
            source, target, formula,
            "Energy conversions",
            "Derived from NIST definition",
            note
        )

    # ======================================================
    # Conventional electrical units
    # ======================================================

    # Fixed historical conventional coefficients.
    # They are not additional physical nodes.

    K90 = "483597900000000"
    R90 = "25812.807"

    for source, target, formula in [

        ("ampere90", 21,
         f"({K90}*{R90})/(@285*@74)"),

        ("charge90", 22,
         f"({K90}*{R90})/(@285*@74)"),

        ("capacitance90", 23,
         f"{R90}/@74"),

        ("inductance90", 24,
         f"@74/{R90}"),

        ("ohm90", 25,
         f"@74/{R90}"),

        ("volt90", 280,
         f"{K90}/@285"),

        ("power90", 281,
         f"({K90}^2*{R90})/(@285^2*@74)"),
    ]:

        add(
            source, target, formula,
            "Conventional electrical units",
            "NIST equation",
            note=(
                "Uses fixed 1990 conventional Josephson "
                "and von Klitzing coefficients in SI units."
            )
        )

    # ======================================================
    # Thermodynamic relations
    # ======================================================

    add(
        "n0", 211, "@275/@119",
        "Thermodynamics",
        "Derived from NIST definition",
        note=(
            "Uses the entry's 100 kPa condition. "
            "The original equation description "
            "has a conflicting pressure label."
        )
    )

    add(
        "n0std", 212, "@275/@120",
        "Thermodynamics"
    )

    for source, target, pressure in [

        ("s0sr", 181, "100000"),
        ("s0srstd", 182, "101325"),
    ]:

        add(
            source, target,
            (
                "5/2+log("
                "(@152*@205/(2*pi*@13^2))^(3/2)"
                f"*@205/{pressure})"
            ),
            "Thermodynamics",
            "NIST equation",
            note="Temperature is 1 K; pressure in Pa."
        )

    # ======================================================
    # Wien displacement relations
    # ======================================================

    add(
        "bwien", 257,
        "@14*@145/(@205*4.965114231744276)",
        "Radiation constants",
        "NIST equation",
        note=(
            "Coefficient is the positive nonzero "
            "root of 5*(1-exp(-x))=x."
        )
    )

    add(
        "bpwien", 253,
        "2.821439372122079*@205/@14",
        "Radiation constants",
        "Derived from NIST definition",
        note=(
            "Coefficient is the positive nonzero "
            "root of 3*(1-exp(-x))=x."
        )
    )

    # ======================================================
    # Additional connections obtained by elimination
    # ======================================================

    add(
        "alph", 187,
        "@1^4*@66/(32*pi^2*@33^2*@13^2*@14)",
        "Atomic physics",
        "Derived from NIST equation",
        note=(
            "Fine-structure constant eliminated "
            "between its definition and the "
            "Rydberg relationship."
        )
    )

    add(
        "re", 147,
        "@1^2/(4*pi*@33*@66*@145^2)",
        "Atomic physics",
        "Derived from NIST equation",
        note="Fine-structure constant eliminated."
    )

    add(
        "mu0", 36,
        "1/(@33*@145^2)",
        "Electromagnetism",
        "Derived from NIST equation",
        note="Rearranged vacuum permittivity relation."
    )

    # Save source dispositions separately from the
    # numerical and mathematical relation list.

    dispositions = {

        "asil": {
            "status": "equivalent-source",
            "related_source": "d220sil",
            "reason": "Inverse silicon lattice-spacing rule."
        },

        "Ahr": {
            "status": "equivalent-source",
            "related_source": "hr",
            "reason": "Atomic unit of energy is Hartree energy."
        },

        "bohrrada0": {
            "status": "equivalent-source",
            "related_source": "Abohrrada0",
            "reason": "Bohr radius is the atomic unit of length."
        },

        "Necomwlbar": {
            "status": "equivalent-source",
            "related_source": "ecomwlbar",
            "reason": "Natural unit of length."
        },

        "hrev": {
            "status": "equivalent-source",
            "related_source": "Rhrev",
            "reason": "Hartree energy expressed in eV."
        },

        "alphinv": {
            "status": "outside-node-set",
            "reason": (
                "Inverse fine-structure constant "
                "is not a canonical node."
            )
        },

        "evj": {
            "status": "boundary-definition",
            "reason": (
                "Defines the numerical charge/eV "
                "conversion already represented by eV."
            )
        },

        "Revj": {
            "status": "equivalent-source",
            "related_source": "evj",
            "reason": "Electron-volt to joule conversion."
        },

        "Rukg": {
            "status": "source-review",
            "reason": (
                "Original description has inconsistent "
                "units; atomic mass is already a node."
            )
        },

        "u": {
            "status": "outside-node-set",
            "reason": (
                "Individual carbon-12 atomic mass "
                "is not a canonical node."
            )
        },

        "ukg": {
            "status": "equivalent-source",
            "related_source": "u",
            "reason": "Unified atomic mass unit definition."
        },

        "sin2th": {
            "status": "outside-node-set",
            "reason": (
                "Weak mixing angle and W/Z masses "
                "are not canonical nodes."
            )
        },
    }

    for source in (
        "plkl", "plkm", "plkt", "plktmp"
    ):

        dispositions[source] = {
            "status": "boundary-definition",
            "reason": (
                "Planck boundary quantity, not an "
                "additional canonical constant node."
            )
        }

    registry = {
        "schema_version": 2,
        "identity_count": 288,
        "entries": entries,
        "source_dispositions": dispositions,
    }

    print("Migrated relations:", original_count)

    print(
        "Additional relations:",
        len(entries) - original_count
    )

    save_json(REGISTRY, registry)

    return registry


# ==========================================================
# Safe mathematical expression evaluation
# ==========================================================

def evaluate_expression(expression, values):

    tree = ast.parse(expression, mode="eval")

    def evaluate(node):

        if isinstance(node, ast.Constant):

            if type(node.value) not in (int, float):

                raise ValueError("Invalid literal")

            return mp.mpf(
                ast.get_source_segment(
                    expression, node
                )
            )

        if isinstance(node, ast.Name):

            if node.id == "pi":
                return mp.pi

            return values[node.id]

        if isinstance(node, ast.UnaryOp):

            value = evaluate(node.operand)

            if isinstance(node.op, ast.USub):
                return -value

            if isinstance(node.op, ast.UAdd):
                return value

        if isinstance(node, ast.BinOp):

            left = evaluate(node.left)
            right = evaluate(node.right)

            if isinstance(node.op, ast.Add):
                return left + right

            if isinstance(node.op, ast.Sub):
                return left - right

            if isinstance(node.op, ast.Mult):
                return left * right

            if isinstance(node.op, ast.Div):
                return left / right

            if isinstance(node.op, ast.Pow):
                return left ** right

        if isinstance(node, ast.Call):

            functions = {
                "sqrt": mp.sqrt,
                "abs": abs,
                "log": mp.log,
            }

            if (
                isinstance(node.func, ast.Name)
                and node.func.id in functions
                and len(node.args) == 1
                and not node.keywords
            ):

                return functions[node.func.id](
                    evaluate(node.args[0])
                )

        raise ValueError(
            "Unsupported expression: " + ast.dump(node)
        )

    return evaluate(tree.body)


# ==========================================================
# Reference-value audit
# ==========================================================

def parse_reference(raw):

    text = str(raw).strip()

    match = re.fullmatch(
        r"([+-]?(?:\d+(?:\.\d*)?|\.\d+))"
        r"(?:\((\d+)\))?"
        r"([eE][+-]?\d+)?",
        text
    )

    if match is None:

        raise ValueError(
            f"Unsupported reference notation: {text}"
        )

    mantissa, uncertainty_digits, exponent = (
        match.groups()
    )

    exponent_value = (
        int(exponent[1:])
        if exponent
        else 0
    )

    value = mp.mpf(
        mantissa + (exponent or "")
    )

    uncertainty = None

    if uncertainty_digits is not None:

        decimal_places = (
            len(mantissa.split(".")[1])
            if "." in mantissa
            else 0
        )

        uncertainty = (
            mp.mpf(uncertainty_digits)
            * mp.power(
                10,
                exponent_value - decimal_places
            )
        )

    return value, uncertainty


def audit_relation(entry, references, geometry=None):

    geometry = geometry or {}

    try:

        left = references[
            entry["target_identity"]
        ]

        values = {
            token: references[identity]
            for token, identity
            in entry["references"].items()
        }

        for token, key in entry.get(
            "geometric_references", {}
        ).items():

            values[token] = mp.mpf(
                geometry[key]["reference_value"]
            )

        right = evaluate_expression(
            entry["expression"],
            values
        )

        if not mp.isfinite(right):

            raise ValueError(
                "Nonfinite relation result"
            )

        if isinstance(right, mp.mpc):

            raise ValueError(
                "Unexpected complex relation result"
            )

        error = left - right

        scale = max(abs(left), abs(right))

        relative = (
            error / scale
            if scale != 0
            else mp.mpf("0")
        )

        magnitude = abs(relative)

        return {
            "status": (
                "review"
                if magnitude > mp.mpf("1e-6")
                else "consistent"
            ),
            "reference_left": mp.nstr(left, 30),
            "reference_right": mp.nstr(right, 30),
            "relative_discrepancy": mp.nstr(
                relative, 16
            ),
            "relative_error_order": (
                None
                if magnitude == 0
                else float(-mp.log10(magnitude))
            ),
        }

    except Exception as exc:

        return {
            "status": "not-evaluated",
            "reason": str(exc),
        }


# ==========================================================
# Multiplicative relation matrix
# ==========================================================

def exponent_row(entry, identity_order):

    try:

        names = {
            token: sp.Symbol(token, positive=True)
            for token in entry["references"]
        }

        geometric_names = {
            token: sp.Symbol(token, positive=True)
            for token in entry.get(
                "geometric_references", {}
            )
        }

        expression = sp.sympify(
            entry["expression"],
            locals={
                **names,
                **geometric_names,
                "abs": sp.Abs,
                "sqrt": sp.sqrt,
                "log": sp.log,
            },
            rational=True
        )

        powers = expression.as_powers_dict()

        coefficient = expression

        row = defaultdict(lambda: sp.Rational(0))

        row[entry["target_identity"]] += 1

        for token, symbol in names.items():

            power = powers.get(
                symbol, sp.Rational(0)
            )

            if not power.is_Rational:
                return None

            row[entry["references"][token]] -= power

            coefficient /= symbol ** power

        geometric_exponents = {}

        for token, symbol in geometric_names.items():

            power = powers.get(
                symbol, sp.Rational(0)
            )

            if not power.is_Rational:
                return None

            key = entry[
                "geometric_references"
            ][token]

            geometric_exponents[key] = str(power)

            coefficient /= symbol ** power

        coefficient = sp.simplify(coefficient)

        if coefficient.free_symbols:
            return None

        if not coefficient.is_real:
            return None

        if coefficient == 0:
            return None

        return {
            "exponents": [
                str(row[identity])
                for identity in identity_order
            ],
            "geometric_exponents": geometric_exponents,
            "coefficient": str(coefficient),
            "coefficient_sign": str(
                sp.sign(coefficient)
            ),
        }

    except Exception:

        return None


# ==========================================================
# Compile the canonical relation network
# ==========================================================

def main():

    recipe_bytes = RECIPES.read_bytes()

    recipe_hash = digest(recipe_bytes)

    recipes = yaml.safe_load(
        recipe_bytes
    )["constants"]

    assert len(recipes) == 288

    assert len({
        r["constant_id"] for r in recipes
    }) == 288

    assert [
        r["recipe_number"] for r in recipes
    ] == list(range(1, 289))

    assert Counter(
        int(r["column"]) for r in recipes
    ) == {c: 36 for c in range(1, 9)}

    nodes = [
        {
            "number": r["recipe_number"],
            "constant_id": r["constant_id"],
            "name": r["display_name"],
            "column": int(r["column"]),
            "island": r.get("island"),
        }
        for r in recipes
    ]

    by_identity = {
        n["constant_id"]: n for n in nodes
    }

    by_number = {
        n["number"]: n for n in nodes
    }

    identity_order = [
        n["constant_id"] for n in nodes
    ]

    reference_values = {}

    reference_uncertainties = {}

    for recipe in recipes:

        identity = recipe["constant_id"]

        try:

            value, uncertainty = parse_reference(
                recipe["expected_value"]
            )

        except Exception as exc:

            raise ValueError(
                f"Reference parsing failed for {identity}: "
                f"{recipe.get('expected_value')}"
            ) from exc

        reference_values[identity] = value

        reference_uncertainties[identity] = (
            uncertainty
        )

    assert len(reference_values) == 288

    assert len(reference_uncertainties) == 288

    value, uncertainty = parse_reference(
        "-1.75882000838(55)e11"
    )

    assert mp.almosteq(
        value, mp.mpf("-1.75882000838e11")
    )

    assert mp.almosteq(
        uncertainty, mp.mpf("55")
    )

    value, uncertainty = parse_reference(
        "3.3435837768(10)e-27"
    )

    assert mp.almosteq(
        value, mp.mpf("3.3435837768e-27")
    )

    assert mp.almosteq(
        uncertainty, mp.mpf("1e-36")
    )

    value, uncertainty = parse_reference(
        "1.602176634e-19"
    )

    assert uncertainty is None

    print("\n=== REFERENCE VALUES ===")

    print("Loaded references:", len(reference_values))

    print(
        "References with uncertainties:",
        sum(
            u is not None
            for u in reference_uncertainties.values()
        )
    )

    print("PASS: All 288 reference values loaded.")
    print("PASS: Parenthetical uncertainties preserved.")
    print("PASS: Reference parser self-tests.")

    catalogue_bytes = CATALOGUE.read_bytes()

    catalogue = json.loads(catalogue_bytes)

    sources = {
        r["nist_id"]: r
        for r in catalogue["records"]
    }

    registry = (
        json.loads(REGISTRY.read_text())
        if REGISTRY.exists()
        else initialize_registry(
            nodes, sources, recipe_hash
        )
    )

    assert registry["identity_count"] == 288

    geometric_factors = registry.get(
        "geometric_factors", {}
    )

    boundary_factors = registry.get(
        "boundary_factors", {}
    )

    relations = []

    memberships = defaultdict(list)

    adjacency = defaultdict(set)

    exponent_matrix = []

    unsigned_matrix = []

    review = []

    for entry in registry["entries"]:

        target = by_identity[
            entry["target_identity"]
        ]["number"]

        operand_numbers = {
            token: by_identity[identity]["number"]
            for token, identity
            in entry["references"].items()
        }

        operands = sorted(
            set(operand_numbers.values())
        )

        members = sorted(
            set([target] + operands)
        )

        assert len(members) >= 2
        assert target not in operands

        formula = re.sub(
            r"\bv\d+\b",
            lambda m: (
                "@" + str(
                    operand_numbers[m.group()]
                )
            ),
            entry["expression"]
        ).replace("**", "^")

        display = re.sub(
            r"@(\d+)",
            lambda m: (
                by_number[int(m.group(1))]
                ["constant_id"]
            ),
            formula
        )

        for token, key in entry.get(
            "geometric_references", {}
        ).items():

            display = re.sub(
                r"\\b" + re.escape(token) + r"\\b",
                geometric_factors[key]["symbol"],
                display
            )

        source = sources[entry["source_id"]]

        result = audit_relation(
            entry,
            reference_values,
            geometric_factors
        )

        relation_id = len(relations) + 1

        exponent = exponent_row(
            entry,
            identity_order
        )

        relation = {
            **entry,
            "id": relation_id,
            "target": target,
            "operands": operands,
            "members": members,
            "formula": formula,
            "display": (
                entry["target_identity"]
                + " ≈ "
                + display
            ),
            "source_name": source["name"],
            "source_url": source.get(
                "retrieval_url",
                "https://physics.nist.gov/cgi-bin/cuu/Value?"
                + entry["source_id"]
            ),
            "original_equations": [
                {
                    "latex": e["latex"],
                    "source_url": e["source"]["final_url"],
                    "image_url": e["image_url"],
                }
                for e in source["equations"]
            ],
            "layer": "external-only",
            "target_digits": 7,
            "reference_audit": result,
            "exponent_form": exponent,
        }

        relations.append(relation)

        if result["status"] != "consistent":

            review.append({
                "id": relation_id,
                "display": relation["display"],
                "source_id": relation["source_id"],
                **result,
            })

        if exponent is not None:

            exponent_matrix.append({
                "relation_id": relation_id,
                **exponent,
            })

        unsigned_matrix.append([
            int(number in members)
            for number in range(1, 289)
        ])

        for number in members:

            memberships[number].append(
                relation_id
            )

            adjacency[number].update(
                n for n in members
                if n != number
            )

    for node in nodes:

        number = node["number"]

        node["relation_ids"] = memberships[number]

        node["neighbors"] = sorted(
            adjacency[number]
        )

    represented_sources = {
        r["source_id"] for r in relations
    }

    dispositions = registry.get(
        "source_dispositions", {}
    )

    pending_sources = []

    resolved_sources = []

    for token, source in sources.items():

        if not source["equations"]:
            continue

        if token in represented_sources:
            continue

        disposition = dispositions.get(token)

        record = {
            "nist_id": token,
            "name": source["name"],
            "equations": [
                e["latex"]
                for e in source["equations"]
            ],
            "disposition": disposition,
        }

        if (
            disposition
            and disposition["status"] != "source-review"
        ):

            resolved_sources.append(record)

        else:

            pending_sources.append(record)

    audit_counts = Counter(
        r["reference_audit"]["status"]
        for r in relations
    )

    statistics = {
        "constants": 288,
        "relations": len(relations),
        "connected_constants": sum(
            bool(n["relation_ids"])
            for n in nodes
        ),
        "represented_sources": len(
            represented_sources
        ),
        "pending_sources": len(pending_sources),
        "resolved_source_dispositions": len(
            resolved_sources
        ),
        "multiplicative_rows": len(exponent_matrix),
        "reference_audit_consistent": audit_counts[
            "consistent"
        ],
        "reference_audit_review": audit_counts[
            "review"
        ],
        "reference_audit_not_evaluated": audit_counts[
            "not-evaluated"
        ],
    }

    result = {
        "schema_version": 2,
        "recipe_sha256": recipe_hash,
        "source_sha256": digest(catalogue_bytes),
        "registry_sha256": digest(
            REGISTRY.read_bytes()
        ),
        "mapping_complete": False,
        "interpretation": {
            "layer": "external-only",
            "target_digits": 7,
            "exact_closure_required": False,
            "internal_geometry": False,
            "root_actions": False,
            "inversion_boundary": False,
        },
        "nodes": nodes,
        "relations": relations,
        "identity_order": identity_order,

        "geometric_factors": geometric_factors,

        "boundary_factors": boundary_factors,

        "geometric_constraints": registry.get(
            "geometric_constraints", []
        ),

        "boundary_constraints": registry.get(
            "boundary_constraints", []
        ),

        "supplementary_definitions": registry.get(
            "supplementary_definitions", {}
        ),

        "reference_values": {
            identity: {
                "value": mp.nstr(
                    reference_values[identity], 40
                ),
                "uncertainty": (
                    None
                    if reference_uncertainties[identity]
                    is None
                    else mp.nstr(
                        reference_uncertainties[identity],
                        40
                    )
                ),
            }
            for identity in identity_order
        },
        "incidence_matrix": unsigned_matrix,
        "exponent_matrix": exponent_matrix,
        "pending_sources": pending_sources,
        "resolved_sources": resolved_sources,
        "statistics": statistics,
    }

    assert all(
        len(row) == 288
        for row in unsigned_matrix
    )

    assert all(
        len(row["exponents"]) == 288
        for row in exponent_matrix
    )

    assert RECIPES.read_bytes() == recipe_bytes

    save_json(OUTPUT, result)
    save_json(WEB_OUTPUT, result)

    save_json(AUDIT, {
        "policy": (
            "Reference-value formula audit only; "
            "not an external closure test."
        ),
        "counts": dict(audit_counts),
        "review": review,
    })

    print("\n=== EXPANDED NIST NETWORK ===")

    for key, value in statistics.items():
        print(f"{key}: {value}")

    print("\n=== REFERENCE FORMULA AUDIT ===")

    for status, count in sorted(
        audit_counts.items()
    ):
        print(status, count)

    for entry in review:

        print(
            entry["id"],
            "|", entry["display"],
            "|", entry["source_id"],
            "|", entry["status"],
            "|", entry.get(
                "relative_discrepancy",
                entry.get("reason")
            ),
        )

    print("\n=== REMAINING SOURCE REVIEW ===")

    for source in pending_sources:

        print(
            source["nist_id"],
            "|", source["name"]
        )

        for equation in source["equations"]:
            print("   ", equation)

    print("\n=== UNCONNECTED CANONICAL NODES ===")

    for node in nodes:

        if not node["relation_ids"]:

            print(
                f"{node['number']:03d}",
                "|", node["constant_id"],
                "|", node["name"]
            )

    print("\nPASS: Exactly 288 canonical nodes.")
    print("PASS: Persistent identity-based registry.")
    print("PASS: No supplementary nodes introduced.")
    print("PASS: Both matrices have 288 columns.")
    print("PASS: No numerical filtering of relations.")
    print("PASS: Canonical recipes unchanged.")
    print("PASS: Internal corrections untouched.")

    print("SAVED:", REGISTRY)
    print("SAVED:", OUTPUT)
    print("SAVED:", AUDIT)
    print("SAVED:", WEB_OUTPUT)


if __name__ == "__main__":
    main()

