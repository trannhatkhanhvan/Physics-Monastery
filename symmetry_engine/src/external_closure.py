#!/usr/bin/env python3

from __future__ import annotations

import sys
import json
import hashlib

from pathlib import Path
from collections import Counter, defaultdict

import mpmath as mp


ROOT = Path(__file__).resolve().parents[2]

ENGINE_SRC = ROOT / "constant_engine/src"

sys.path.insert(0, str(ENGINE_SRC))

from build_all import (
    load_symbols,
    load_recipes,
    SYMBOLS_CSV,
    RECIPES_YAML,
    Quantity,
    fraction,
)

from physical_relations import (
    evaluate_expression,
    save_json,
)

mp.mp.dps = 180

REGISTRY = (
    ROOT / "symmetry_engine/relation-registry.json"
)

NETWORK = (
    ROOT / "symmetry_engine/physical-relations.json"
)

OUTPUT = (
    ROOT / "symmetry_engine/latest-external-closure.json"
)

WEB_OUTPUT = (
    ROOT
    / "src/app/288-symmetry-explorer/relations"
    / "external-closure.json"
)

TARGET_DIGITS = 7

DIAGNOSTIC_SCALE = mp.mpf("1e-7")


def sha256(path):

    return hashlib.sha256(
        path.read_bytes()
    ).hexdigest()


def serialize_number(value):

    value = mp.mpc(value)

    return {
        "real": mp.nstr(value.real, 100),
        "imag": mp.nstr(value.imag, 100),
        "is_real": value.imag == 0,
    }


def display_number(value, digits=18):

    value = mp.mpc(value)

    if value.imag == 0:

        return mp.nstr(
            value.real, digits
        )

    return mp.nstr(value, digits)


def finite_quantity(quantity, label):

    if not mp.isfinite(quantity.value):

        raise ValueError(
            f"{label}: nonfinite value"
        )

    return quantity


# ==========================================================
# Symbol access tracking
# ==========================================================

class TrackedSymbols(dict):

    def __init__(self, source):

        super().__init__(source)

        self.accessed = set()
        self.missing = set()

    def __getitem__(self, token):

        self.accessed.add(token)

        if not dict.__contains__(self, token):

            self.missing.add(token)

        return dict.__getitem__(
            self, token
        )

    def __contains__(self, token):

        present = dict.__contains__(
            self, token
        )

        self.accessed.add(token)

        if not present:

            self.missing.add(token)

        return present

    def get(self, token, default=None):

        self.accessed.add(token)

        if not dict.__contains__(self, token):

            self.missing.add(token)

        return dict.get(
            self, token, default
        )


# ==========================================================
# External fraction evaluation
# ==========================================================

def evaluate_external(recipe, symbols):

    geometry = recipe["external_geometry"]

    boundary = recipe["external_boundary"]

    external_geometry = fraction(

        geometry.get("numerator", []),

        geometry.get("denominator", []),

        symbols,
    )

    external_boundary = fraction(

        boundary.get("numerator", []),

        boundary.get("denominator", []),

        symbols,
    )

    value = external_geometry.value * (
        external_boundary.value
    )

    units = defaultdict(
        lambda: 0
    )

    for quantity in (
        external_geometry,
        external_boundary,
    ):

        for unit, power in quantity.units.items():

            units[unit] += power

    units = {
        unit: power
        for unit, power in units.items()
        if power != 0
    }

    product = Quantity(
        value, units
    )

    return (

        finite_quantity(
            external_geometry,
            "external geometry"
        ),

        finite_quantity(
            external_boundary,
            "external boundary"
        ),

        finite_quantity(
            product,
            "external product"
        ),
    )


# ==========================================================
# Evaluate the complete external dependency system
# ==========================================================

def build_external_system(recipes, base_symbols):

    canonical_ids = {
        recipe["constant_id"]
        for recipe in recipes
    }

    assert len(canonical_ids) == 288

    # Prevent stored complete values of canonical constants
    # from entering this independent evaluation.

    excluded = (
        set(base_symbols)
        & canonical_ids
    )

    symbols = {

        token: quantity

        for token, quantity
        in base_symbols.items()

        if token not in canonical_ids
    }

    # Existing spelling alias for proton mass.
    # It must not retain an old canonical value.

    if "m_+" in canonical_ids:

        symbols.pop(
            "m_plus", None
        )

    # The inversion boundary is forbidden.

    symbols.pop("IB", None)

    print("\n=== BASE SYMBOL ISOLATION ===")

    print(
        "Removed canonical symbol entries:",
        len(excluded)
    )

    for identity in sorted(excluded):

        print("EXCLUDED:", identity)

    assert not (
        canonical_ids & set(symbols)
    )

    assert "IB" not in symbols

    pending = {

        recipe["constant_id"]: recipe

        for recipe in recipes
    }

    records = {}

    blocked = {}

    pass_number = 0

    while pending:

        pass_number += 1

        progress = 0

        blocked = {}

        print(
            f"\n=== EXTERNAL BUILD PASS {pass_number} ==="
        )

        for identity, recipe in list(
            pending.items()
        ):

            tracked = TrackedSymbols(
                symbols
            )

            try:

                geometry, boundary, value = (
                    evaluate_external(
                        recipe, tracked
                    )
                )

                if "IB" in tracked.accessed:

                    raise ValueError(
                        "Inversion boundary access"
                    )

            except Exception as exc:

                blocked[identity] = {

                    "number": recipe[
                        "recipe_number"
                    ],

                    "error": (
                        type(exc).__name__
                        + ": "
                        + str(exc)
                    ),

                    "missing_symbols": sorted(
                        tracked.missing
                    ),

                    "accessed_symbols": sorted(
                        tracked.accessed
                    ),
                }

                continue

            dependencies = sorted(

                tracked.accessed
                & canonical_ids
            )

            if (
                "m_plus" in tracked.accessed
                and "m_+" in canonical_ids
            ):

                dependencies = sorted(
                    set(dependencies)
                    | {"m_+"}
                )

            assert all(
                dep in records
                for dep in dependencies
            )

            symbols[identity] = value

            if identity == "m_+":

                symbols["m_plus"] = value

            records[identity] = {

                "number": recipe[
                    "recipe_number"
                ],

                "constant_id": identity,

                "name": recipe[
                    "display_name"
                ],

                "column": int(
                    recipe["column"]
                ),

                "external_geometry": (
                    serialize_number(
                        geometry.value
                    )
                ),

                "external_boundary": (
                    serialize_number(
                        boundary.value
                    )
                ),

                "external_value": (
                    serialize_number(
                        value.value
                    )
                ),

                "units": {
                    key: str(power)
                    for key, power
                    in value.units.items()
                },

                "canonical_dependencies": (
                    dependencies
                ),

                "accessed_symbols": sorted(
                    tracked.accessed
                ),

                "external_geometry_structure": (
                    recipe["external_geometry"]
                    .get("structure")
                ),

                "external_boundary_structure": (
                    recipe["external_boundary"]
                    .get("structure")
                ),

                "build_pass": pass_number,

                "layer": "external-only",
            }

            del pending[identity]

            progress += 1

            print(

                f'{recipe["recipe_number"]:03d}',

                "|", identity,

                "| G =", display_number(
                    geometry.value
                ),

                "| B =", display_number(
                    boundary.value
                ),

                "| X =", display_number(
                    value.value
                ),
            )

        if progress == 0:

            break

    print("\n=== EXTERNAL BUILD SUMMARY ===")

    print(
        "Resolved:", len(records), "/ 288"
    )

    print(
        "Unresolved:", len(pending)
    )

    if pending:

        print("\n=== UNRESOLVED EXTERNAL EXPRESSIONS ===")

        for identity, error in blocked.items():

            print(identity, "|", error)

    return (
        symbols,
        records,
        blocked,
        excluded,
    )


# ==========================================================
# External closure diagnostics
# ==========================================================

def closure_result(left, right):

    left = mp.mpc(left)
    right = mp.mpc(right)

    if not (
        mp.isfinite(left)
        and mp.isfinite(right)
    ):

        raise ValueError(
            "Nonfinite relation result"
        )

    difference = left - right

    scale = max(
        abs(left), abs(right)
    )

    relative_magnitude = (
        abs(difference) / scale
        if scale != 0
        else mp.mpf("0")
    )

    # This logarithmic measure is an error order,
    # not the engine's fractional digit-match metric.

    error_order = (

        None

        if relative_magnitude == 0

        else float(
            -mp.log10(relative_magnitude)
        )
    )

    status = (

        "within-7-digit-scale"

        if relative_magnitude <= DIAGNOSTIC_SCALE

        else "outside-7-digit-scale"
    )

    return {

        "status": status,

        "left": serialize_number(left),

        "right": serialize_number(right),

        "difference": serialize_number(
            difference
        ),

        "relative_discrepancy": mp.nstr(
            relative_magnitude, 30
        ),

        "relative_error_order": error_order,

        "target_digits": TARGET_DIGITS,

        "retained": True,
    }


# ==========================================================
# Evaluate a physical or geometric relation
# ==========================================================

def evaluate_rule(
    entry,
    symbols,
    records,
    geometric_values,
):

    values = {}

    for token, identity in entry[
        "references"
    ].items():

        if identity not in records:

            raise ValueError(
                "Unresolved external dependency: "
                + identity
            )

        values[token] = (
            symbols[identity].value
        )

    for token, key in entry.get(
        "geometric_references", {}
    ).items():

        values[token] = (
            geometric_values[key]
        )

    for token, key in entry.get(
        "boundary_references", {}
    ).items():

        values[token] = (
            symbols[key].value
        )

    return evaluate_expression(
        entry["expression"],
        values
    )


def geometric_symbol_values(
    base_symbols,
    registry,
):

    values = {
        "pi": mp.pi
    }

    if "zhe_1" not in base_symbols:

        raise ValueError(
            "Missing geometric symbol zhe_1"
        )

    values["zhe_1"] = (
        base_symbols["zhe_1"].value
    )

    # No CODATA substitution for alpha.
    # Use the model's declared geometric expression.

    alpha_expression = registry[
        "geometric_factors"
    ]["alpha"]["model_expression"]

    values["alpha"] = evaluate_expression(

        alpha_expression,

        {
            "zhe_1": values["zhe_1"]
        }
    )

    print("\n=== GEOMETRIC FACTORS ===")

    print(
        "zhe_1:",
        display_number(
            values["zhe_1"], 40
        )
    )

    print(
        "Geometric alpha:",
        display_number(
            values["alpha"], 40
        )
    )

    print(
        "Reference alpha:",
        registry[
            "geometric_factors"
        ]["alpha"]["reference_value"]
    )

    print(
        "PASS: External audit uses geometric alpha."
    )

    return values


# ==========================================================
# Physical relation evaluation
# ==========================================================

def evaluate_physical_relations(
    network,
    symbols,
    records,
    geometry,
):

    results = []

    print("\n=== EXTERNAL PHYSICAL RELATIONS ===")

    for relation in network["relations"]:

        item = {

            "id": relation["id"],

            "display": relation["display"],

            "source_id": relation["source_id"],

            "target_identity": (
                relation["target_identity"]
            ),

            "family": relation["family"],

            "relation_role": relation.get(
                "relation_role", "unspecified"
            ),

            "members": relation["members"],
        }

        try:

            target = relation[
                "target_identity"
            ]

            if target not in records:

                raise ValueError(
                    "Unresolved external target: "
                    + target
                )

            left = symbols[target].value

            right = evaluate_rule(
                relation,
                symbols,
                records,
                geometry,
            )

            item.update(
                closure_result(
                    left, right
                )
            )

        except Exception as exc:

            item.update({

                "status": "not-evaluated",

                "reason": str(exc),

                "retained": True,
            })

        results.append(item)

        print(

            f'{item["id"]:03d}',

            "|", item["display"],

            "|", item["status"],

            "|", item.get(
                "relative_discrepancy",
                item.get("reason", "")
            )
        )

    return results


# ==========================================================
# Geometric constraints
# ==========================================================

def evaluate_geometric_constraints(
    registry,
    symbols,
    records,
    geometry,
):

    results = []

    print("\n=== GEOMETRIC CONSTRAINTS ===")

    for constraint in registry.get(
        "geometric_constraints", []
    ):

        item = dict(constraint)

        try:

            target = constraint[
                "geometric_target"
            ]

            left = geometry[target]

            right = evaluate_rule(
                constraint,
                symbols,
                records,
                geometry,
            )

            item.update(
                closure_result(
                    left, right
                )
            )

        except Exception as exc:

            item.update({

                "status": "not-evaluated",

                "reason": str(exc),

                "retained": True,
            })

        results.append(item)

        print(

            constraint["source_id"],

            "|", constraint[
                "geometric_target"
            ],

            "|", item["status"],

            "|", item.get(
                "relative_discrepancy",
                item.get("reason", "")
            )
        )

    return results


# ==========================================================
# Boundary constraints
# ==========================================================

def evaluate_boundary_constraints(
    registry,
    symbols,
    records,
    geometry,
):

    results = []

    print("\n=== PLANCK BOUNDARY CONSTRAINTS ===")

    for constraint in registry.get(
        "boundary_constraints", []
    ):

        item = dict(constraint)

        try:

            target = constraint[
                "boundary_target"
            ]

            left = symbols[target].value

            right = evaluate_rule(
                constraint,
                symbols,
                records,
                geometry,
            )

            item.update(
                closure_result(
                    left, right
                )
            )

        except Exception as exc:

            item.update({

                "status": "not-evaluated",

                "reason": str(exc),

                "retained": True,
            })

        results.append(item)

        print(

            constraint["source_id"],

            "|", constraint[
                "boundary_target"
            ],

            "|", item["status"],

            "|", item.get(
                "relative_discrepancy",
                item.get("reason", "")
            )
        )

    return results


# ==========================================================
# Main investigation
# ==========================================================

def main():

    recipe_hash = sha256(
        RECIPES_YAML
    )

    symbol_hash = sha256(
        SYMBOLS_CSV
    )

    registry_hash = sha256(
        REGISTRY
    )

    registry = json.loads(
        REGISTRY.read_text()
    )

    network = json.loads(
        NETWORK.read_text()
    )

    assert (
        network["recipe_sha256"]
        == recipe_hash
    ), (
        "Physical relation snapshot is stale."
    )

    assert (
        network["registry_sha256"]
        == registry_hash
    ), (
        "Physical relation registry is stale."
    )

    recipes = load_recipes(
        RECIPES_YAML
    )

    assert len(recipes) == 288

    # Deliberately load only the original symbol table.
    # Never load generated_symbols.csv.

    base_symbols = load_symbols(
        SYMBOLS_CSV
    )

    geometry = geometric_symbol_values(
        base_symbols,
        registry,
    )

    symbols, records, blocked, excluded = (
        build_external_system(
            recipes,
            base_symbols,
        )
    )

    physical_results = (
        evaluate_physical_relations(
            network,
            symbols,
            records,
            geometry,
        )
    )

    geometric_results = (
        evaluate_geometric_constraints(
            registry,
            symbols,
            records,
            geometry,
        )
    )

    boundary_results = (
        evaluate_boundary_constraints(
            registry,
            symbols,
            records,
            geometry,
        )
    )

    counts = Counter(
        item["status"]
        for item in physical_results
    )

    family_counts = defaultdict(
        Counter
    )

    for item in physical_results:

        family_counts[
            item["family"]
        ][item["status"]] += 1

    evaluated = [

        item for item in physical_results

        if item["status"] != "not-evaluated"
    ]

    worst = sorted(

        evaluated,

        key=lambda item: mp.mpf(
            item["relative_discrepancy"]
        ),

        reverse=True,
    )

    print("\n=== PHYSICAL CLOSURE BY FAMILY ===")

    for family, family_count in sorted(
        family_counts.items()
    ):

        print(
            family,
            "|", dict(family_count)
        )

    print("\n=== LARGEST EXTERNAL DISCREPANCIES ===")

    for item in worst[:25]:

        print(

            item["id"],

            "|", item["display"],

            "|", item[
                "relative_discrepancy"
            ],

            "|", item[
                "relation_role"
            ]
        )

    print("\n=== EXTERNAL CLOSURE SUMMARY ===")

    print("Canonical population:", 288)

    print(
        "External constants evaluated:",
        len(records)
    )

    print(
        "Physical relations:",
        len(physical_results)
    )

    for status, count in sorted(
        counts.items()
    ):

        print(status + ":", count)

    print(
        "Geometric constraints:",
        len(geometric_results)
    )

    print(
        "Boundary constraints:",
        len(boundary_results)
    )

    result = {

        "schema_version": 1,

        "recipe_sha256": recipe_hash,

        "symbol_sha256": symbol_hash,

        "registry_sha256": registry_hash,

        "canonical_count": 288,

        "external_build_complete": (
            len(records) == 288
        ),

        "interpretation": {

            "layer": "external-only",

            "target_digits": TARGET_DIGITS,

            "exact_closure_required": False,

            "numerical_filtering": False,

            "internal_geometry": False,

            "root_actions": False,

            "inversion_boundary": False,
        },

        "excluded_canonical_symbols": (
            sorted(excluded)
        ),

        "external_constants": sorted(

            records.values(),

            key=lambda item: item["number"]
        ),

        "unresolved": blocked,

        "geometric_values": {

            key: serialize_number(value)

            for key, value in geometry.items()
        },

        "physical_relations": (
            physical_results
        ),

        "geometric_constraints": (
            geometric_results
        ),

        "boundary_constraints": (
            boundary_results
        ),

        "statistics": {

            "canonical_constants": 288,

            "external_constants": len(
                records
            ),

            "physical_relations": len(
                physical_results
            ),

            "physical_status_counts": dict(
                counts
            ),

            "geometric_status_counts": dict(
                Counter(
                    item["status"]
                    for item in geometric_results
                )
            ),

            "boundary_status_counts": dict(
                Counter(
                    item["status"]
                    for item in boundary_results
                )
            ),

            "family_counts": {

                key: dict(value)

                for key, value
                in family_counts.items()
            },
        },
    }

    assert sha256(
        RECIPES_YAML
    ) == recipe_hash

    assert sha256(
        SYMBOLS_CSV
    ) == symbol_hash

    assert sha256(
        REGISTRY
    ) == registry_hash

    assert all(
        item["retained"]
        for item in physical_results
    )

    assert len(physical_results) == len(
        network["relations"]
    )

    save_json(OUTPUT, result)

    save_json(WEB_OUTPUT, result)

    print("\nPASS: Fixed 288-constant population.")

    print(
        "PASS: Generated canonical symbols excluded."
    )

    print(
        "PASS: Recursive external dependencies only."
    )

    print(
        "PASS: Geometric alpha retained."
    )

    print(
        "PASS: No internal corrections evaluated."
    )

    print(
        "PASS: No relations removed."
    )

    print(
        "PASS: Canonical recipes unchanged."
    )

    print(
        "PASS: Original symbol dictionary unchanged."
    )

    print(
        "PASS: Relation registry unchanged."
    )

    print("SAVED:", OUTPUT)

    print("SAVED:", WEB_OUTPUT)


if __name__ == "__main__":

    main()

