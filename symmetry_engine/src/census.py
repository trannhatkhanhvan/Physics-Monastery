
"""
Read-only structural census of the 288 equations.

This module never modifies recipes, symbols, numerical
exports, or constant-engine source files.
"""

import ast
import hashlib
import json
import re

from collections import Counter, defaultdict
from decimal import Decimal, localcontext
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[2]

RECIPE_PATH = (
    ROOT / "constant_engine/recipes/constants.yaml"
)

NUMERICAL_PATH = (
    ROOT /
    "src/app/288-symmetry-explorer/numerical-results.json"
)

SLOTS = (
    "external_geometry",
    "external_boundary",
    "inversion_geometry",
    "root_transform",
)

TOLERANCE = Decimal("5.5")

# Coordinates of root monomials:
#
# (zhe_1, zhe_2, zhe_3, zhe_4, zhe_r, zhe_theta)

VARIABLES = (
    "zhe_1",
    "zhe_2",
    "zhe_3",
    "zhe_4",
    "zhe_r",
    "zhe_theta",
)

ZERO = (0,) * len(VARIABLES)


# =====================================================
# READ-ONLY BASELINE
# =====================================================

def checksum(raw):
    return hashlib.sha256(raw).hexdigest()


def load_baseline():

    recipe_bytes = RECIPE_PATH.read_bytes()
    numerical_bytes = NUMERICAL_PATH.read_bytes()

    document = yaml.safe_load(recipe_bytes)
    recipes = document["constants"]

    numerical = json.loads(numerical_bytes)

    if numerical.get("schema") != 2:
        raise ValueError("Expected numerical schema 2.")

    if numerical.get("sha256") != checksum(recipe_bytes):
        raise ValueError(
            "Numerical snapshot does not match canonical recipes."
        )

    records = numerical["records"]

    if len(recipes) != 288 or len(records) != 288:
        raise ValueError("Expected 288 recipes and records.")

    if numerical.get("count") != 288:
        raise ValueError("Invalid numerical snapshot count.")

    numbers = {
        int(r["recipe_number"]) for r in recipes
    }

    if numbers != set(range(1, 289)):
        raise ValueError("Invalid equation numbering.")

    ids = [str(r["constant_id"]) for r in recipes]

    if len(set(ids)) != 288:
        raise ValueError("Duplicate constant identities.")

    if set(ids) != set(records):
        raise ValueError("Recipe and numerical identities differ.")

    columns = Counter(
        int(r["column"]) for r in recipes
    )

    if columns != Counter({c: 36 for c in range(1, 9)}):
        raise ValueError("Invalid 36-by-8 structure.")

    for recipe in recipes:

        cid = str(recipe["constant_id"])
        record = records[cid]

        for slot in SLOTS:
            if slot not in recipe:
                raise ValueError(f"{cid}: missing {slot}")

        if record["constant_id"] != cid:
            raise ValueError(f"{cid}: identity mismatch")

        if (
            int(record["recipe_number"])
            != int(recipe["recipe_number"])
        ):
            raise ValueError(f"{cid}: numbering mismatch")

        if (
            str(record["dimension"])
            != str(recipe["dimension"])
        ):
            raise ValueError(f"{cid}: dimension mismatch")

    recipes = sorted(
        recipes,
        key=lambda r: int(r["recipe_number"])
    )

    return recipes, records, {
        "recipe_sha256": checksum(recipe_bytes),
        "numerical_sha256": checksum(numerical_bytes),
    }


# =====================================================
# SAFE SYMBOLIC ROOT PARSER
#
# Expand root expressions as exact integer-coefficient
# polynomials. Do not evaluate arbitrary Python code.
# =====================================================

def clean(poly):
    return {
        powers: coefficient
        for powers, coefficient in poly.items()
        if coefficient != 0
    }


def add(left, right, sign=1):

    result = dict(left)

    for powers, coefficient in right.items():
        result[powers] = (
            result.get(powers, 0)
            + sign * coefficient
        )

    return clean(result)


def multiply(left, right):

    result = {}

    for a, ca in left.items():
        for b, cb in right.items():

            powers = tuple(
                x + y for x, y in zip(a, b)
            )

            result[powers] = (
                result.get(powers, 0) + ca * cb
            )

    return clean(result)


def polynomial(node):

    if isinstance(node, ast.Name):

        if node.id not in VARIABLES:
            raise ValueError(
                f"Unknown root symbol: {node.id}"
            )

        powers = tuple(
            int(name == node.id)
            for name in VARIABLES
        )

        return {powers: 1}

    if isinstance(node, ast.Constant):

        if type(node.value) is not int:
            raise ValueError("Expected integer coefficient.")

        return clean({ZERO: node.value})

    if isinstance(node, ast.UnaryOp):

        result = polynomial(node.operand)

        if isinstance(node.op, ast.USub):
            return {
                powers: -coefficient
                for powers, coefficient in result.items()
            }

        if isinstance(node.op, ast.UAdd):
            return result

    if isinstance(node, ast.BinOp):

        left = polynomial(node.left)

        if isinstance(node.op, ast.Pow):

            exponent = node.right

            if not (
                isinstance(exponent, ast.Constant)
                and type(exponent.value) is int
                and 0 <= exponent.value <= 32
            ):
                raise ValueError("Unsupported root power.")

            result = {ZERO: 1}

            for _ in range(exponent.value):
                result = multiply(result, left)

            return result

        right = polynomial(node.right)

        if isinstance(node.op, ast.Add):
            return add(left, right)

        if isinstance(node.op, ast.Sub):
            return add(left, right, -1)

        if isinstance(node.op, ast.Mult):
            return multiply(left, right)

    raise ValueError(
        f"Unsupported root expression: {ast.dump(node)}"
    )


def parse_root(expression):

    tree = ast.parse(
        expression.strip().replace("^", "**"),
        mode="eval"
    )

    return polynomial(tree.body)


def canonical_key(poly):

    return tuple(sorted(poly.items()))


# =====================================================
# MATRIX CLASSIFICATION
# =====================================================

def classify_root(poly):

    # Single monomial structures:
    # polar powers and spectral determinants.

    if len(poly) == 1:

        powers, coefficient = next(iter(poly.items()))

        if coefficient == 1:

            if powers[:5] == (0, 0, 0, 0, 0):

                if powers[5] > 0:
                    return {
                        "family": "rotation-angle power",
                        "degree": powers[5],
                        "sector": "circulatory",
                    }

            if (
                powers[:4] == (0, 0, 0, 0)
                and powers[4] > 0
                and powers[5] == 0
            ):
                return {
                    "family": "radial-dilation power",
                    "degree": powers[4],
                    "sector": "circulatory",
                }

            if powers[4:] == (0, 0):

                selected = [
                    i + 1
                    for i, power in enumerate(powers[:4])
                    if power
                ]

                degrees = {
                    power
                    for power in powers[:4]
                    if power
                }

                if selected and len(degrees) == 1:

                    degree = next(iter(degrees))
                    size = len(selected)

                    family = {
                        1: "eigenvalue power",
                        2: "spectral determinant power",
                        3: "adjugate eigenvalue power",
                        4: "full determinant power",
                    }[size]

                    return {
                        "family": family,
                        "degree": degree,
                        "selected": selected,
                        "omitted": [
                            i for i in range(1, 5)
                            if i not in selected
                        ],
                    }

    # Signed spectral traces:
    # tr(W D^n), where W selects and signs eigenvalues.

    weights = [0, 0, 0, 0]
    degrees = set()

    for powers, coefficient in poly.items():

        if (
            powers[4:] != (0, 0)
            or coefficient not in (-1, 1)
        ):
            break

        selected = [
            i
            for i, power in enumerate(powers[:4])
            if power
        ]

        if len(selected) != 1:
            break

        index = selected[0]

        if weights[index] != 0:
            break

        weights[index] = coefficient
        degrees.add(powers[index])

    else:

        if len(degrees) == 1:

            degree = next(iter(degrees))

            return {
                "family": "spectral trace",
                "degree": degree,
                "weights": weights,
                "participation": sum(
                    w != 0 for w in weights
                ),
                "signed": any(w < 0 for w in weights),
                "complementary": any(
                    w == 0 for w in weights
                ),
            }

    return {
        "family": "unclassified",
    }


# =====================================================
# EXACT POLAR / CARTESIAN IDENTITIES
#
# zhe_r^2 = zhe_3 * zhe_4.
#
# Canonicalize the polynomial portion of the root
# action using this exact identity.
# =====================================================

def radial_normal_form(poly):

    result = {}

    for powers, coefficient in poly.items():

        p = list(powers)

        pairs, remainder = divmod(p[4], 2)

        p[2] += pairs
        p[3] += pairs
        p[4] = remainder

        key = tuple(p)

        result[key] = (
            result.get(key, 0) + coefficient
        )

    return clean(result)


# =====================================================
# HIGH-PRECISION SIGMA
#
# Preserve the distinction between experimental
# uncertainty and effective last-digit precision.
# =====================================================

TRANSLATION = str.maketrans(
    "⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺−",
    "0123456789-+-"
)

REFERENCE = re.compile(
    r"^\s*([+-]?\d+(?:\.\d+)?)"
    r"(?:\((\d+)\))?"
    r"\s*×\s*10\^([+-]?\d+)(?:\s|$)"
)


def sigma2022(recipe, record):

    raw = str(record["codata2022"]).translate(
        TRANSLATION
    )

    match = REFERENCE.match(raw)

    if not match:
        raise ValueError(f"Invalid reference: {raw}")

    mantissa, digits, exponent = match.groups()

    center = Decimal(mantissa).scaleb(int(exponent))
    prediction = Decimal(record["computed_precise"])

    if digits is not None:

        places = len(
            mantissa.partition(".")[2]
        )

        uncertainty = Decimal(digits).scaleb(
            int(exponent) - places
        )

        method = "measured"

    elif recipe["expected_kind"] == "exact":

        designated_digits = str(
            recipe["expected_digits"]
        )

        if not designated_digits.isdigit():
            raise ValueError("Invalid designated precision.")

        if center == 0:
            raise ValueError(
                "Zero reference requires explicit precision."
            )

        exponent = (
            center.adjusted()
            - len(designated_digits)
            + 1
        )

        uncertainty = Decimal(2).scaleb(exponent)

        method = "effective"

    else:
        raise ValueError("Missing measured uncertainty.")

    if uncertainty <= 0:
        raise ValueError("Invalid sigma scale.")

    residual = (
        center - prediction
    ) / uncertainty

    return residual, method


# =====================================================
# STRUCTURAL CENSUS
# =====================================================

def build_census(recipes, records):

    census = []

    for recipe in recipes:

        cid = str(recipe["constant_id"])
        record = records[cid]

        expression = recipe["root_transform"]["id"]

        poly = parse_root(expression)

        matrix = classify_root(poly)

        sigma, method = sigma2022(recipe, record)

        census.append({
            "number": int(recipe["recipe_number"]),
            "column": int(recipe["column"]),
            "constant_id": cid,
            "expression": expression,
            "root_key": canonical_key(poly),
            "radial_key": canonical_key(
                radial_normal_form(poly)
            ),
            "matrix": matrix,
            "root_real": Decimal(record["root_real"]),
            "root_imag": Decimal(record["root_imag"]),
            "inversion": Decimal(
                record["inversion_calculated"]
            ),
            "inversion_uncertainty": Decimal(
                record["inversion_uncertainty"]
            ),
            "internal_real": Decimal(
                record["internal_real"]
            ),
            "internal_imag": Decimal(
                record["internal_imag"]
            ),
            "internal_uncertainty": Decimal(
                record["internal_uncertainty"]
            ),
            "sigma": sigma,
            "sigma_method": method,
        })

    return census


def report(census):

    print("\n=== STRUCTURAL CENSUS ===")

    print("Equations:", len(census))
    print("Structural slots:", len(census) * len(SLOTS))

    print(
        "Distinct root expressions:",
        len({r["root_key"] for r in census})
    )

    print(
        "Distinct after radial identity reduction:",
        len({r["radial_key"] for r in census})
    )

    print("\n=== MATRIX ROOT FAMILIES ===")

    families = Counter(
        r["matrix"]["family"] for r in census
    )

    for family, count in families.most_common():
        print(f"{count:3d}  {family}")

    print("\n=== EIGHT-COLUMN ROOT DICTIONARY ===")

    for column in range(1, 9):

        rows = [
            r for r in census
            if r["column"] == column
        ]

        groups = defaultdict(list)

        for row in rows:
            groups[row["root_key"]].append(row)

        print(f"\nCOLUMN {column}")

        for members in groups.values():

            first = members[0]

            print(
                f"  {len(members):2d} equations | "
                f"{first['expression']}"
            )

            print(
                "     Matrix:",
                json.dumps(first["matrix"])
            )

            print(
                "     Members:",
                ", ".join(
                    f"#{r['number']} {r['constant_id']}"
                    for r in members
                )
            )

    print("\n=== CROSS-COLUMN EXACT RADIAL IDENTITIES ===")

    equivalences = defaultdict(list)

    for row in census:
        equivalences[row["radial_key"]].append(row)

    for members in equivalences.values():

        columns = {
            r["column"] for r in members
        }

        expressions = {
            r["expression"] for r in members
        }

        if len(columns) > 1 and len(expressions) > 1:

            print(
                "Columns:",
                sorted(columns)
            )

            print(
                "Expressions:",
                sorted(expressions)
            )

            print("Equation count:", len(members))

    print("\n=== NUMERICAL DOUBT ===")

    ranked = sorted(
        census,
        key=lambda r: abs(r["sigma"]),
        reverse=True
    )

    for row in ranked[:30]:

        print(
            f"#{row['number']:03d} "
            f"{row['constant_id']:<24} "
            f"{row['sigma']:+.6f} sigma  "
            f"{row['sigma_method']}"
        )

    print("\n=== ACCEPTANCE SUMMARY ===")

    for method in ("measured", "effective"):

        rows = [
            r for r in census
            if r["sigma_method"] == method
        ]

        for limit in (
            Decimal("1"),
            Decimal("2"),
            Decimal("3"),
            Decimal("4"),
            Decimal("5"),
            TOLERANCE,
        ):

            passed = sum(
                abs(r["sigma"]) <= limit
                for r in rows
            )

            print(
                f"{method:10s} | "
                f"Within {limit} sigma: "
                f"{passed}/{len(rows)}"
            )

    unknown = [
        r for r in census
        if r["matrix"]["family"] == "unclassified"
    ]

    print("\nUnclassified root actions:", len(unknown))

    for row in unknown:
        print(row["number"], row["expression"])


# =====================================================
# SELF-TESTS
# =====================================================

def self_test():

    assert parse_root("zhe_3*zhe_4") == parse_root(
        "zhe_4 * zhe_3"
    )

    assert parse_root(
        "(zhe_1*zhe_3*zhe_4)^2"
    ) == parse_root(
        "zhe_1^2*zhe_3^2*zhe_4^2"
    )

    trace = classify_root(
        parse_root("zhe_1 - zhe_2")
    )

    assert trace["family"] == "spectral trace"
    assert trace["weights"] == [1, -1, 0, 0]
    assert trace["degree"] == 1

    trace2 = classify_root(
        parse_root("zhe_2^2-zhe_3^2-zhe_4^2")
    )

    assert trace2["weights"] == [0, 1, -1, -1]
    assert trace2["degree"] == 2

    adjugate = classify_root(
        parse_root("zhe_1^3*zhe_3^3*zhe_4^3")
    )

    assert adjugate["family"] == "adjugate eigenvalue power"
    assert adjugate["omitted"] == [2]
    assert adjugate["degree"] == 3

    assert radial_normal_form(
        parse_root("zhe_r^2")
    ) == radial_normal_form(
        parse_root("zhe_3*zhe_4")
    )

    assert radial_normal_form(
        parse_root("zhe_r^4")
    ) == radial_normal_form(
        parse_root("zhe_3^2*zhe_4^2")
    )

    print("PASS: Matrix root algebra self-tests.")


def main():

    with localcontext() as ctx:

        ctx.prec = 100

        self_test()

        recipes, records, baseline = load_baseline()

        print("\n=== BASELINE IDENTITY ===")

        print(json.dumps(baseline, indent=2))

        census = build_census(recipes, records)

        report(census)

        # Confirm that the protected input files remain
        # byte-for-byte identical to their original state.

        assert checksum(
            RECIPE_PATH.read_bytes()
        ) == baseline["recipe_sha256"]

        assert checksum(
            NUMERICAL_PATH.read_bytes()
        ) == baseline["numerical_sha256"]

        print("\nPASS: Canonical recipes unchanged.")
        print("PASS: Numerical snapshot unchanged.")
        print("PASS: Read-only census complete.")


if __name__ == "__main__":
    main()
