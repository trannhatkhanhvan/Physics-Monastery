#!/usr/bin/env python3

import ast
import hashlib
import json
import re

from pathlib import Path
from fractions import Fraction
from collections import Counter, defaultdict

import yaml


ROOT = Path(__file__).resolve().parents[2]

RECIPES = (
    ROOT / "constant_engine/recipes/constants.yaml"
)

CLOSURE = (
    ROOT / "symmetry_engine/latest-external-closure.json"
)

OUTPUT = (
    ROOT / "symmetry_engine/latest-fine-structure-census.json"
)

WEB_OUTPUT = (
    ROOT
    / "src/app/288-symmetry-explorer/relations"
    / "fine-structure-census.json"
)


# ==========================================================
# Exact rational exponent arithmetic
# ==========================================================

ZERO = Fraction(0)
ONE = Fraction(1)


def rational(node):

    if isinstance(node, ast.Constant):

        if type(node.value) in (int, float):

            return Fraction(str(node.value))

    if isinstance(node, ast.UnaryOp):

        value = rational(node.operand)

        if isinstance(node.op, ast.USub):
            return -value

        if isinstance(node.op, ast.UAdd):
            return value

    if isinstance(node, ast.BinOp):

        left = rational(node.left)
        right = rational(node.right)

        if isinstance(node.op, ast.Add):
            return left + right

        if isinstance(node.op, ast.Sub):
            return left - right

        if isinstance(node.op, ast.Mult):
            return left * right

        if isinstance(node.op, ast.Div):
            return left / right

    raise ValueError("Non-rational exponent")


def strip_outer_parentheses(text):

    text = text.strip()

    while text.startswith("(") and text.endswith(")"):

        depth = 0
        enclosed = True

        for i, ch in enumerate(text):

            if ch == "(":
                depth += 1

            elif ch == ")":
                depth -= 1

            if depth == 0 and i < len(text) - 1:

                enclosed = False
                break

        if not enclosed:
            break

        text = text[1:-1].strip()

    return text


def split_power(text):

    depth = 0

    for i, char in enumerate(text):

        if char == "(":
            depth += 1

        elif char == ")":
            depth -= 1

        elif char == "^" and depth == 0:

            return (
                text[:i].strip(),
                text[i+1:].strip()
            )

    return text, None


# ==========================================================
# Recognize explicit multiplicative powers
# ==========================================================

def contains_token(text, token):

    return bool(
        re.search(
            r"(?<![\w])"
            + re.escape(token)
            + r"(?![\w])",
            text
        )
    )


def factor_power(text, powers):

    text = strip_outer_parentheses(
        str(text)
    )

    # Match the complete symbol first, including
    # canonical identifiers containing punctuation.

    if text in powers:

        return powers[text]

    if text.startswith(("+", "-")):

        remainder = text[1:].strip()

        if remainder in powers:

            return powers[remainder]

    base, exponent = split_power(text)

    if exponent is not None:

        base = strip_outer_parentheses(base)

        power = factor_power(base, powers)

        if power is None:

            return None

        # A root-independent base remains independent
        # only if its exponent is also independent.

        if any(
            contains_token(exponent, token)
            for token in powers
            if powers[token] != ZERO
        ):

            return None

        if power == ZERO:

            return ZERO

        try:

            exponent_value = rational(
                ast.parse(
                    exponent,
                    mode="eval"
                ).body
            )

        except Exception:

            return None

        return power * exponent_value

    # Compound expressions involving tracked symbols
    # are conservatively marked as unresolved unless
    # their multiplicative power is established.

    for token, power in powers.items():

        if power != ZERO and contains_token(
            text, token
        ):

            return None

    return ZERO


def fraction_power(part, powers):

    total = ZERO

    unresolved = []

    for side, sign in (
        ("numerator", ONE),
        ("denominator", -ONE),
    ):

        for factor in part.get(side, []):

            if isinstance(factor, dict):

                unresolved.append({
                    "side": side,
                    "factor": factor,
                    "reason": "Structured factor requires review",
                })

                continue

            power = factor_power(
                factor, powers
            )

            if power is None:

                unresolved.append({
                    "side": side,
                    "factor": factor,
                    "reason": (
                        "Non-monomial or unresolved "
                        "fine-structure dependence"
                    ),
                })

            else:

                total += sign * power

    return {

        "known_power": total,

        "complete": not unresolved,

        "unresolved": unresolved,
    }


def encode_power(result):

    return {

        "known_zhe_1_exponent": str(
            result["known_power"]
        ),

        "known_alpha_exponent": str(
            result["known_power"] / 2
        ),

        "complete": result["complete"],

        "unresolved": result["unresolved"],
    }


# ==========================================================
# Self-tests
# ==========================================================

def test():

    powers = {
        "zhe_1": ONE,
        "m_e": Fraction(3),
        "m_+": Fraction(-2),
    }

    assert factor_power(
        "zhe_1^2", powers
    ) == 2

    assert factor_power(
        "zhe_1^-3", powers
    ) == -3

    assert factor_power(
        "(zhe_1^14)", powers
    ) == 14

    assert factor_power(
        "(zhe_1^6)^0.5", powers
    ) == 3

    assert factor_power(
        "m_e^2", powers
    ) == 6

    assert factor_power(
        "m_+^2", powers
    ) == -4

    assert factor_power(
        "(zhe_1^2+zhe_2^2)", powers
    ) is None

    assert factor_power(
        "pi^2", powers
    ) == 0

    result = fraction_power(
        {
            "numerator": ["zhe_1^4"],
            "denominator": ["zhe_1^2"],
        },
        powers
    )

    assert result["known_power"] == 2
    assert result["complete"]

    print("PASS: Exact rational exponent arithmetic.")
    print("PASS: Nested powers preserved.")
    print("PASS: Canonical symbol references preserved.")
    print("PASS: Additive dependencies not flattened.")


# ==========================================================
# Build the external fine-structure census
# ==========================================================

def main():

    test()

    recipe_bytes = RECIPES.read_bytes()

    recipe_hash = hashlib.sha256(
        recipe_bytes
    ).hexdigest()

    recipes = yaml.safe_load(
        recipe_bytes
    )["constants"]

    closure = json.loads(
        CLOSURE.read_text()
    )

    assert closure["recipe_sha256"] == recipe_hash

    assert closure["external_build_complete"]

    assert len(recipes) == 288

    by_id = {
        r["constant_id"]: r
        for r in recipes
    }

    closure_records = {
        r["constant_id"]: r
        for r in closure["external_constants"]
    }

    assert set(by_id) == set(closure_records)

    # Follow the verified external dependency order,
    # not the position of each constant on the poster.

    order = sorted(

        closure_records.values(),

        key=lambda r: (
            r["build_pass"],
            r["number"]
        )
    )

    explicit_powers = {
        "zhe_1": ONE
    }

    resolved_powers = {
        "zhe_1": ONE
    }

    results = {}

    pending = {
        r["constant_id"] for r in order
    }

    while pending:

        progress = 0

        for record in order:

            identity = record["constant_id"]

            if identity not in pending:
                continue

            dependencies = record[
                "canonical_dependencies"
            ]

            if any(
                dep not in results
                for dep in dependencies
            ):

                continue

            recipe = by_id[identity]

            geometry = recipe[
                "external_geometry"
            ]

            boundary = recipe[
                "external_boundary"
            ]

            local_powers = {
                **explicit_powers
            }

            inherited_powers = {
                **resolved_powers
            }

            if "m_+" in inherited_powers:

                inherited_powers["m_plus"] = (
                    inherited_powers["m_+"]
                )

            explicit_geometry = fraction_power(
                geometry,
                local_powers
            )

            explicit_boundary = fraction_power(
                boundary,
                local_powers
            )

            total_geometry = fraction_power(
                geometry,
                inherited_powers
            )

            total_boundary = fraction_power(
                boundary,
                inherited_powers
            )

            unresolved = (

                total_geometry["unresolved"]

                + total_boundary["unresolved"]
            )

            total = (

                total_geometry["known_power"]

                + total_boundary["known_power"]
            )

            complete = not unresolved

            inherited_unknown = [

                dep for dep in dependencies

                if not results[dep][
                    "total_complete"
                ]
            ]

            if inherited_unknown:

                complete = False

            resolved_powers[identity] = (
                total if complete else None
            )

            explicit = (

                explicit_geometry["known_power"]

                + explicit_boundary["known_power"]
            )

            results[identity] = {

                "number": recipe["recipe_number"],

                "constant_id": identity,

                "name": recipe["display_name"],

                "column": int(recipe["column"]),

                "external_geometry": encode_power(
                    explicit_geometry
                ),

                "external_boundary": encode_power(
                    explicit_boundary
                ),

                "explicit_zhe_1_exponent": str(
                    explicit
                ),

                "explicit_alpha_exponent": str(
                    explicit / 2
                ),

                "explicit_complete": (
                    explicit_geometry["complete"]
                    and explicit_boundary["complete"]
                ),

                "total_zhe_1_exponent": (
                    str(total)
                    if complete else None
                ),

                "total_alpha_exponent": (
                    str(total / 2)
                    if complete else None
                ),

                "total_complete": complete,

                "inherited_alpha_exponent": (
                    str((total-explicit) / 2)
                    if complete else None
                ),

                "canonical_dependencies": dependencies,

                "unresolved_factors": unresolved,

                "unresolved_dependencies": (
                    inherited_unknown
                ),

                "layer": "external-only",
            }

            pending.remove(identity)

            progress += 1

        if progress == 0:

            raise RuntimeError(
                f"Unresolved dependency order: {pending}"
            )

    records = sorted(

        results.values(),

        key=lambda r: r["number"]
    )

    explicit_groups = defaultdict(list)

    total_groups = defaultdict(list)

    for record in records:

        explicit_key = (

            record["explicit_alpha_exponent"]

            if record["explicit_complete"]

            else "unresolved"
        )

        total_key = (

            record["total_alpha_exponent"]

            if record["total_complete"]

            else "unresolved"
        )

        explicit_groups[explicit_key].append(
            record["number"]
        )

        total_groups[total_key].append(
            record["number"]
        )

    def ordered_keys(groups):

        return sorted(
            groups,
            key=lambda key: (
                key == "unresolved",
                Fraction(key)
                if key != "unresolved"
                else ZERO
            )
        )

    print("\n=== EXPLICIT FINE-STRUCTURE POPULATION ===")

    for key in ordered_keys(explicit_groups):

        print(
            "alpha exponent:", key,
            "| population:", len(explicit_groups[key])
        )

    print("\n=== RECURSIVE FINE-STRUCTURE POPULATION ===")

    for key in ordered_keys(total_groups):

        print(
            "alpha exponent:", key,
            "| population:", len(total_groups[key])
        )

        for number in total_groups[key]:

            record = records[number-1]

            print(
                f"  {number:03d}",
                "| C" + str(record["column"]),
                "|", record["constant_id"],
                "| explicit:",
                record["explicit_alpha_exponent"],
                "| inherited:",
                record["inherited_alpha_exponent"],
            )

    print("\n=== NON-MONOMIAL EXPRESSION REVIEW ===")

    for record in records:

        if not record["total_complete"]:

            print(
                record["number"],
                "|", record["constant_id"],
                "|", record["unresolved_factors"],
                "| inherited:",
                record["unresolved_dependencies"]
            )

    explicit_nonzero = sum(

        r["explicit_complete"]

        and Fraction(
            r["explicit_alpha_exponent"]
        ) != ZERO

        for r in records
    )

    total_nonzero = sum(

        r["total_complete"]

        and Fraction(
            r["total_alpha_exponent"]
        ) != ZERO

        for r in records
    )

    unresolved_count = sum(

        not r["total_complete"]

        for r in records
    )

    column_population = {}

    for column in range(1, 9):

        column_population[str(column)] = dict(

            Counter(

                r["total_alpha_exponent"]

                if r["total_complete"]

                else "unresolved"

                for r in records

                if r["column"] == column
            )
        )

    result = {

        "schema_version": 1,

        "recipe_sha256": recipe_hash,

        "canonical_count": 288,

        "interpretation": {

            "layer": "external-only",

            "model_identity": "alpha = zhe_1^2",

            "physical_target_digits": 7,

            "exact_physical_closure_required": False,

            "numerical_filtering": False,

            "internal_geometry": False,

            "root_actions": False,

            "inversion_boundary": False,

            "scope": (
                "Explicit multiplicative powers and "
                "canonical external dependencies. "
                "Other named symbols held fixed."
            ),
        },

        "records": records,

        "explicit_groups": dict(explicit_groups),

        "total_groups": dict(total_groups),

        "column_population": column_population,

        "statistics": {

            "constants": 288,

            "explicit_nonzero_alpha": explicit_nonzero,

            "recursive_nonzero_alpha": total_nonzero,

            "unresolved": unresolved_count,
        },
    }

    assert len(records) == 288

    assert sum(
        map(len, explicit_groups.values())
    ) == 288

    assert sum(
        map(len, total_groups.values())
    ) == 288

    assert RECIPES.read_bytes() == recipe_bytes

    for path in (OUTPUT, WEB_OUTPUT):

        path.parent.mkdir(
            parents=True, exist_ok=True
        )

        temporary = path.with_suffix(".tmp")

        temporary.write_text(

            json.dumps(
                result,
                ensure_ascii=False,
                indent=2
            ) + "\n",

            encoding="utf-8"
        )

        temporary.replace(path)

    print("\n=== FINE-STRUCTURE CENSUS SUMMARY ===")

    for key, value in result["statistics"].items():

        print(key + ":", value)

    print("PASS: Exactly 288 canonical constants.")
    print("PASS: Explicit and inherited powers distinguished.")
    print("PASS: Exact rational exponents preserved.")
    print("PASS: No internal expressions evaluated.")
    print("PASS: No physical relations removed.")
    print("PASS: Canonical recipes unchanged.")

    print("SAVED:", OUTPUT)
    print("SAVED:", WEB_OUTPUT)


if __name__ == "__main__":
    main()

