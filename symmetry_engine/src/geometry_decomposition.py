#!/usr/bin/env python3

import ast
import hashlib
import json
import math
import re

from collections import Counter, defaultdict
from fractions import Fraction
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[2]

RECIPE_PATH = (
    ROOT / "constant_engine/recipes/constants.yaml"
)

OUTPUT_PATH = (
    ROOT / "symmetry_engine/latest-geometry-decomposition.json"
)

SCOPES = {
    "external": "external_geometry",
    "internal": "inversion_geometry",
}


# ============================================================
# Exact expression parsing
# ============================================================

def parse_factor(source):

    prepared = re.sub(
        r"!(\d+)",
        r"SUBFACTORIAL(\1)",
        str(source)
    ).replace("^", "**")

    node = ast.parse(
        prepared,
        mode="eval"
    ).body

    return expression_tree(node)


def expression_tree(node):

    if isinstance(node, ast.Constant):

        if type(node.value) not in (int, float):
            raise ValueError(
                f"Unsupported literal: {node.value}"
            )

        return (
            "number",
            str(Fraction(str(node.value)))
        )

    if isinstance(node, ast.Name):
        return ("symbol", node.id)

    if isinstance(node, ast.UnaryOp):

        operators = {
            ast.UAdd: "positive",
            ast.USub: "negative",
        }

        if type(node.op) not in operators:
            raise ValueError("Unsupported unary operator")

        return (
            operators[type(node.op)],
            expression_tree(node.operand)
        )

    if isinstance(node, ast.BinOp):

        operators = {
            ast.Add: "add",
            ast.Sub: "subtract",
            ast.Mult: "multiply",
            ast.Div: "divide",
            ast.Pow: "power",
        }

        if type(node.op) not in operators:
            raise ValueError("Unsupported binary operator")

        return (
            operators[type(node.op)],
            expression_tree(node.left),
            expression_tree(node.right)
        )

    if isinstance(node, ast.Call):

        if not isinstance(node.func, ast.Name):
            raise ValueError("Unsupported function")

        if node.keywords:
            raise ValueError("Unexpected keyword arguments")

        return (
            "function",
            node.func.id,
            tuple(
                expression_tree(arg)
                for arg in node.args
            )
        )

    raise ValueError(
        f"Unsupported expression: {ast.dump(node)}"
    )


def rational_value(tree):

    kind = tree[0]

    if kind == "number":
        return Fraction(tree[1])

    if kind in ("negative", "positive"):

        value = rational_value(tree[1])

        if value is None:
            return None

        return (
            -value
            if kind == "negative"
            else value
        )

    if kind in (
        "add", "subtract", "multiply", "divide"
    ):

        a = rational_value(tree[1])
        b = rational_value(tree[2])

        if a is None or b is None:
            return None

        if kind == "add":
            return a + b

        if kind == "subtract":
            return a - b

        if kind == "multiply":
            return a * b

        if kind == "divide":
            return a / b

    if kind == "power":

        a = rational_value(tree[1])
        b = rational_value(tree[2])

        if (
            a is not None
            and b is not None
            and b.denominator == 1
            and abs(b) <= 256
        ):
            return a ** int(b)

    return None


def tree_label(tree):

    kind = tree[0]

    if kind in ("number", "symbol"):
        return tree[1]

    if kind == "negative":
        return f"-({tree_label(tree[1])})"

    if kind == "positive":
        return tree_label(tree[1])

    if kind == "function":

        name = tree[1]

        args = ",".join(
            tree_label(arg)
            for arg in tree[2]
        )

        if name == "SUBFACTORIAL":
            return f"!{args}"

        return f"{name}({args})"

    operators = {
        "add": "+",
        "subtract": "-",
        "multiply": "*",
        "divide": "/",
        "power": "^",
    }

    return (
        f"({tree_label(tree[1])}"
        f"{operators[kind]}"
        f"{tree_label(tree[2])})"
    )


# ============================================================
# Exact multiplicative decomposition
# ============================================================

def prime_factors(number):

    if number < 1:
        raise ValueError(
            "Prime factorization requires a positive integer"
        )

    factors = Counter()

    divisor = 2

    while divisor * divisor <= number:

        while number % divisor == 0:

            factors[str(divisor)] += 1
            number //= divisor

        divisor += 1

    if number > 1:
        factors[str(number)] += 1

    return factors


def subfactorial(n):

    if not 0 <= n <= 100:
        raise ValueError(
            f"Unsupported subfactorial: {n}"
        )

    a, b = 1, 0

    if n == 0:
        return a

    for k in range(2, n + 1):
        a, b = b, (k - 1) * (a + b)

    return b


def add_exponent(vector, key, power):

    vector[key] += power

    if vector[key] == 0:
        del vector[key]


def is_positive_numeric(tree):

    value = rational_value(tree)

    if value is not None:
        return value > 0

    if (
        tree[0] == "function"
        and tree[1] == "SUBFACTORIAL"
        and len(tree[2]) == 1
    ):

        n = rational_value(tree[2][0])

        return (
            n is not None
            and n.denominator == 1
            and 2 <= n <= 100
        )

    return False


def normalized_factors(
    tree,
    vector,
    exponent=Fraction(1)
):

    kind = tree[0]

    # Integer powers permit exact distribution over
    # multiplicative products without selecting
    # a fractional-power branch.

    if kind == "multiply":

        if exponent.denominator == 1:

            normalized_factors(
                tree[1], vector, exponent
            )

            normalized_factors(
                tree[2], vector, exponent
            )

            return

    if kind == "divide":

        if exponent.denominator == 1:

            normalized_factors(
                tree[1], vector, exponent
            )

            normalized_factors(
                tree[2], vector, -exponent
            )

            return

    if kind == "positive":

        normalized_factors(
            tree[1], vector, exponent
        )

        return

    if kind == "negative":

        if exponent.denominator == 1:

            add_exponent(
                vector, "-1", exponent
            )

            normalized_factors(
                tree[1], vector, exponent
            )

            return

    if kind == "power":

        power = rational_value(tree[2])

        if power is not None:

            # Combining nested powers is safe when
            # the outer exponent is an integer.
            #
            # Positive numerical bases also permit
            # exact rational-power normalization.

            if (
                exponent.denominator == 1
                or is_positive_numeric(tree[1])
            ):

                normalized_factors(
                    tree[1],
                    vector,
                    exponent * power
                )

                return

    if kind == "number":

        value = Fraction(tree[1])

        if value == 0:
            raise ValueError(
                "Zero cannot enter a multiplicative "
                "exponent dictionary"
            )

        if value < 0:

            if exponent.denominator != 1:

                add_exponent(
                    vector,
                    tree_label(tree),
                    exponent
                )

                return

            add_exponent(
                vector, "-1", exponent
            )

            value = abs(value)

        for prime, count in prime_factors(
            value.numerator
        ).items():

            add_exponent(
                vector,
                prime,
                exponent * count
            )

        for prime, count in prime_factors(
            value.denominator
        ).items():

            add_exponent(
                vector,
                prime,
                -exponent * count
            )

        return

    if (
        kind == "function"
        and tree[1] == "SUBFACTORIAL"
    ):

        if len(tree[2]) != 1:
            raise ValueError(
                "Invalid subfactorial expression"
            )

        n = rational_value(tree[2][0])

        if (
            n is None
            or n.denominator != 1
        ):
            raise ValueError(
                "Noninteger subfactorial argument"
            )

        value = subfactorial(int(n))

        normalized_factors(
            ("number", str(value)),
            vector,
            exponent
        )

        return

    # Unresolved functions, sums, symbolic powers,
    # and branch-sensitive nested expressions are
    # retained as complete symbolic factors.

    add_exponent(
        vector,
        tree_label(tree),
        exponent
    )


# ============================================================
# Written-factor decomposition
# ============================================================

def written_factors(
    tree,
    vector,
    exponent=Fraction(1)
):

    kind = tree[0]

    if (
        kind == "negative"
        and exponent.denominator == 1
    ):

        add_exponent(
            vector, "-1", exponent
        )

        written_factors(
            tree[1], vector, exponent
        )

        return

    if kind == "positive":

        written_factors(
            tree[1], vector, exponent
        )

        return

    if kind == "power":

        power = rational_value(tree[2])

        if power is not None:

            add_exponent(
                vector,
                tree_label(tree[1]),
                exponent * power
            )

            return

    if tree == ("number", "1"):
        return

    add_exponent(
        vector,
        tree_label(tree),
        exponent
    )


def serialize_vector(vector):

    return {
        key: str(value)
        for key, value in sorted(vector.items())
        if value != 0
    }


def unsigned_signature(vector):

    # Preserve the original sign exponent elsewhere,
    # but exclude a real global sign from this
    # family-grouping signature.

    return tuple(
        (key, str(value))
        for key, value in sorted(vector.items())
        if key != "-1" and value != 0
    )


# ============================================================
# Recipe geometry census
# ============================================================

def analyze_geometry(geometry):

    written = defaultdict(Fraction)
    normalized = defaultdict(Fraction)

    occurrences = []

    for side, direction in (
        ("numerator", Fraction(1)),
        ("denominator", Fraction(-1))
    ):

        for source in geometry.get(side, []):

            tree = parse_factor(source)

            local_written = defaultdict(Fraction)
            local_normalized = defaultdict(Fraction)

            written_factors(
                tree,
                local_written,
                direction
            )

            normalized_factors(
                tree,
                local_normalized,
                direction
            )

            for key, power in local_written.items():

                add_exponent(
                    written, key, power
                )

            for key, power in local_normalized.items():

                add_exponent(
                    normalized, key, power
                )

            occurrences.append({
                "source": source,
                "side": side,
                "expression_tree": tree,
                "written": serialize_vector(
                    local_written
                ),
                "normalized": serialize_vector(
                    local_normalized
                ),
            })

    return {
        "structure": geometry.get("structure"),
        "numerator": geometry.get("numerator", []),
        "denominator": geometry.get("denominator", []),
        "occurrences": occurrences,
        "written": serialize_vector(written),
        "normalized": serialize_vector(normalized),
    }


def build_records(recipes):

    records = []

    for recipe in recipes:

        record = {
            "recipe_number": recipe["recipe_number"],
            "constant_id": recipe["constant_id"],
            "column": int(recipe["column"]),
            "island": recipe.get("island"),
            "root": recipe["root_transform"]["id"],
            "combine": recipe.get("combine", "+"),
        }

        for scope, field in SCOPES.items():

            try:

                record[scope] = analyze_geometry(
                    recipe[field]
                )

            except Exception as exc:

                raise ValueError(
                    f"Recipe {recipe['recipe_number']} "
                    f"({recipe['constant_id']}), "
                    f"{field}: {exc}"
                ) from exc

        records.append(record)

    return records


# ============================================================
# Dictionaries and exponent matrices
# ============================================================

def build_dictionary(records, representation):

    return sorted({
        factor
        for record in records
        for scope in SCOPES
        for factor in record[scope][representation]
    })


def build_matrix(
    records,
    scope,
    representation,
    dictionary
):

    return [
        [
            record[scope][representation].get(
                factor, "0"
            )
            for factor in dictionary
        ]
        for record in records
    ]


def build_occurrence_dictionary(records):

    dictionary = defaultdict(list)

    for record in records:

        for scope in SCOPES:

            for occurrence in record[scope]["occurrences"]:

                dictionary[occurrence["source"]].append({
                    "recipe_number": record["recipe_number"],
                    "constant_id": record["constant_id"],
                    "column": record["column"],
                    "root": record["root"],
                    "scope": scope,
                    "side": occurrence["side"],
                })

    return dict(sorted(dictionary.items()))


# ============================================================
# Geometry equivalence families
# ============================================================

def build_families(
    records,
    scope,
    representation
):

    groups = defaultdict(list)

    for record in records:

        vector = {
            key: Fraction(value)
            for key, value in
            record[scope][representation].items()
        }

        signature = unsigned_signature(vector)

        sign_power = vector.get(
            "-1", Fraction(0)
        )

        groups[signature].append({
            "recipe_number": record["recipe_number"],
            "constant_id": record["constant_id"],
            "column": record["column"],
            "root": record["root"],
            "sign_exponent": str(sign_power),
            "combine": record["combine"],
        })

    families = []

    for signature, members in groups.items():

        families.append({
            "geometry": dict(signature),
            "population": len(members),
            "members": members,
        })

    return sorted(
        families,
        key=lambda group: (
            -group["population"],
            min(
                member["recipe_number"]
                for member in group["members"]
            )
        )
    )


# ============================================================
# Self-tests
# ============================================================

def test_decomposition():

    assert subfactorial(5) == 44

    result = analyze_geometry({
        "numerator": ["V_7_2"],
        "denominator": ["18"],
    })

    assert result["written"] == {
        "18": "-1",
        "V_7_2": "1",
    }

    assert result["normalized"] == {
        "2": "-1",
        "3": "-2",
        "V_7_2": "1",
    }

    result = analyze_geometry({
        "numerator": ["!5^0.5"],
        "denominator": ["32"],
    })

    assert result["written"] == {
        "!5": "1/2",
        "32": "-1",
    }

    assert result["normalized"] == {
        "11": "1/2",
        "2": "-4",
    }

    result = analyze_geometry({
        "numerator": ["-18"],
        "denominator": ["18"],
    })

    assert result["normalized"] == {
        "-1": "1"
    }

    assert len(result["occurrences"]) == 2

    result = analyze_geometry({
        "numerator": ["(zhe_1^12)^0.5"],
        "denominator": [],
    })

    # Do not silently assume a branch identity.

    assert result["normalized"] == {
        "(zhe_1^12)": "1/2"
    }

    result = analyze_geometry({
        "numerator": ["(2^8)^0.5"],
        "denominator": [],
    })

    assert result["normalized"] == {
        "2": "4"
    }

    result = analyze_geometry({
        "numerator": ["e^-γ"],
        "denominator": [],
    })

    assert len(result["normalized"]) == 1

    result = analyze_geometry({
        "numerator": ["(D_Do+pi)"],
        "denominator": [],
    })

    assert result["normalized"] == {
        "(D_Do+pi)": "1"
    }

    result = analyze_geometry({
        "numerator": ["Im(ipt)"],
        "denominator": [],
    })

    assert result["normalized"] == {
        "Im(ipt)": "1"
    }

    print("PASS: Exact rational exponent tests.")
    print("PASS: Integer prime factorization.")
    print("PASS: Explicit Planck factors preserved.")
    print("PASS: Numerator/denominator cancellation.")
    print("PASS: Original factor occurrences retained.")
    print("PASS: Fractional-power branches preserved.")
    print("PASS: Functions and additive trees preserved.")


# ============================================================
# Main decomposition
# ============================================================

def main():

    test_decomposition()

    source = RECIPE_PATH.read_bytes()

    source_hash = hashlib.sha256(
        source
    ).hexdigest()

    recipes = yaml.safe_load(source)["constants"]

    assert len(recipes) == 288

    assert len({
        recipe["constant_id"]
        for recipe in recipes
    }) == 288

    assert [
        recipe["recipe_number"]
        for recipe in recipes
    ] == list(range(1, 289))

    assert Counter(
        int(recipe["column"])
        for recipe in recipes
    ) == {
        c: 36 for c in range(1, 9)
    }

    records = build_records(recipes)

    dictionaries = {
        representation: build_dictionary(
            records,
            representation
        )
        for representation in (
            "written", "normalized"
        )
    }

    matrices = {}

    families = {}

    for representation in (
        "written", "normalized"
    ):

        matrices[representation] = {}

        families[representation] = {}

        for scope in SCOPES:

            matrices[representation][scope] = (
                build_matrix(
                    records,
                    scope,
                    representation,
                    dictionaries[representation]
                )
            )

            families[representation][scope] = (
                build_families(
                    records,
                    scope,
                    representation
                )
            )

            matrix = matrices[
                representation
            ][scope]

            assert len(matrix) == 288

            assert all(
                len(row) == len(
                    dictionaries[representation]
                )
                for row in matrix
            )

            assert sum(
                family["population"]
                for family in
                families[representation][scope]
            ) == 288

    occurrences = build_occurrence_dictionary(
        records
    )

    occurrence_count = sum(
        len(members)
        for members in occurrences.values()
    )

    expected_occurrences = sum(
        len(recipe[field].get(side, []))
        for recipe in recipes
        for field in SCOPES.values()
        for side in ("numerator", "denominator")
    )

    assert occurrence_count == expected_occurrences

    result = {
        "schema_version": 1,
        "recipe_sha256": source_hash,
        "recipe_count": len(records),
        "dictionaries": dictionaries,
        "matrices": matrices,
        "families": families,
        "written_occurrences": occurrences,
        "records": records,
        "normalization_policy": (
            "Exact rational exponents, integer prime "
            "factorization, and explicit subfactorial "
            "evaluation. No unverified named-constant "
            "identities or branch simplifications."
        ),
    }

    print("\n=== GEOMETRY DICTIONARY ===")

    print(
        "Distinct written source expressions:",
        len(occurrences)
    )

    print(
        "Total written factor occurrences:",
        occurrence_count
    )

    for representation, dictionary in (
        dictionaries.items()
    ):

        print(
            f"\n{representation.upper()}: "
            f"{len(dictionary)} factors"
        )

        for factor in dictionary:
            print(" ", factor)

    print("\n=== GEOMETRIC MATRICES ===")

    for representation in matrices:

        for scope in SCOPES:

            print(
                f"{representation}/{scope}: "
                f"288 x "
                f"{len(dictionaries[representation])}"
            )

    print("\n=== INTERNAL GEOMETRY FAMILIES ===")

    for group in families["normalized"]["internal"]:

        if group["population"] < 2:
            continue

        geometry = " * ".join(
            f"{factor}^({power})"
            for factor, power in
            group["geometry"].items()
        ) or "1"

        print(
            f"\nPopulation {group['population']}: "
            f"{geometry}"
        )

        for member in group["members"]:

            print(
                f"  {member['recipe_number']:03d} | "
                f"C{member['column']} | "
                f"{member['constant_id']} | "
                f"{member['root']} | "
                f"sign exponent: "
                f"{member['sign_exponent']}"
            )

    assert RECIPE_PATH.read_bytes() == source

    temporary = OUTPUT_PATH.with_suffix(".tmp")

    temporary.write_text(
        json.dumps(
            result,
            indent=2,
            ensure_ascii=False
        ) + "\n",
        encoding="utf-8"
    )

    temporary.replace(OUTPUT_PATH)

    print("\n=== VALIDATION ===")
    print("PASS: All 288 recipes represented.")
    print("PASS: 36 equations per column.")
    print("PASS: Four exact exponent matrices.")
    print("PASS: Every factor occurrence accounted for.")
    print("PASS: Geometry families partition all recipes.")
    print("PASS: Canonical recipes unchanged.")
    print("SAVED:", OUTPUT_PATH)


if __name__ == "__main__":
    main()

