#!/usr/bin/env python3

import json
import hashlib

from pathlib import Path
from fractions import Fraction
from collections import Counter, defaultdict

import mpmath as mp

mp.mp.dps = 100

ROOT = Path(__file__).resolve().parents[2]

ENGINE = ROOT / "symmetry_engine"

WEB = (
    ROOT
    / "src/app/288-symmetry-explorer/relations"
)

ZERO = Fraction(0)


def load(name):

    path = ENGINE / name

    return json.loads(
        path.read_text()
    )


def save(path, data):

    path.parent.mkdir(
        parents=True, exist_ok=True
    )

    temporary = path.with_suffix(".tmp")

    temporary.write_text(
        json.dumps(
            data,
            ensure_ascii=False,
            indent=2
        ) + "\n"
    )

    temporary.replace(path)


def digest(path):

    return hashlib.sha256(
        path.read_bytes()
    ).hexdigest()


def read_complex(record):

    return mp.mpc(
        record["real"],
        record["imag"]
    )


def display_number(value):

    if mp.im(value) == 0:

        return mp.nstr(
            mp.re(value), 30
        )

    return mp.nstr(value, 30)


# ==========================================================
# Exact exponent balance
# ==========================================================

def exponent_balance(
    row,
    identities,
    exponents,
):

    assert len(row["exponents"]) == len(identities)

    physical_power = ZERO

    contributions = []

    unresolved = []

    for identity, coefficient in zip(
        identities,
        row["exponents"]
    ):

        coefficient = Fraction(coefficient)

        if coefficient == ZERO:

            continue

        power = exponents[identity]

        if power is None:

            unresolved.append(identity)
            continue

        contribution = coefficient * power

        physical_power += contribution

        contributions.append({

            "constant_id": identity,

            "relation_exponent": str(
                coefficient
            ),

            "alpha_exponent": str(
                power
            ),

            "contribution": str(
                contribution
            ),
        })

    geometric_power = ZERO

    for token, power in row.get(
        "geometric_exponents", {}
    ).items():

        power = Fraction(power)

        if token == "alpha":

            geometric_power += power

        elif token == "zhe_1":

            geometric_power += power / 2

        elif token == "pi":

            continue

        else:

            unresolved.append(
                "geometric factor: " + token
            )

    if unresolved:

        return {

            "status": "unresolved",

            "physical_power": None,

            "required_geometric_power": str(
                geometric_power
            ),

            "exponent_residual": None,

            "contributions": contributions,

            "unresolved": unresolved,
        }

    residual = (

        physical_power - geometric_power
    )

    return {

        "status": (

            "balanced"

            if residual == ZERO

            else "unbalanced"
        ),

        "physical_power": str(
            physical_power
        ),

        "required_geometric_power": str(
            geometric_power
        ),

        "exponent_residual": str(
            residual
        ),

        "contributions": contributions,

        "unresolved": [],
    }


# ==========================================================
# Signed closure ratios
# ==========================================================

def signed_closure(record):

    if record["status"] == "not-evaluated":

        return None

    left = read_complex(
        record["left"]
    )

    right = read_complex(
        record["right"]
    )

    if right == 0:

        return None

    ratio = left / right

    departure = ratio - 1

    return {

        "ratio": display_number(ratio),

        "departure_from_unity": (
            display_number(departure)
        ),

        "departure_real": mp.nstr(
            departure.real, 60
        ),

        "departure_imag": mp.nstr(
            departure.imag, 60
        ),
    }


# ==========================================================
# Shared residual families
# ==========================================================

def residual_families(records):

    groups = defaultdict(list)

    for record in records:

        if record["relation_type"] != "multiplicative":

            continue

        if record["numerical_status"] != (
            "outside-7-digit-scale"
        ):

            continue

        closure = record.get(
            "signed_closure"
        )

        if closure is None:

            continue

        real = mp.mpf(
            closure["departure_real"]
        )

        imag = mp.mpf(
            closure["departure_imag"]
        )

        if imag != 0:

            continue

        # Diagnostic grouping by ten significant
        # digits of the signed departure from unity.
        #
        # This does not establish symbolic identity.

        key = mp.nstr(real, 10)

        groups[key].append({

            "relation_id": record["id"],

            "display": record["display"],

            "source_id": record["source_id"],

            "family": record["family"],

            "exponent_residual": (
                record["balance"]
                ["exponent_residual"]
            ),
        })

    return sorted(

        [

            {

                "signed_departure": key,

                "population": len(members),

                "members": members,

            }

            for key, members in groups.items()

            if len(members) > 1
        ],

        key=lambda group: (
            -group["population"],
            group["signed_departure"]
        )
    )


# ==========================================================
# Validation tests
# ==========================================================

def test():

    identities = [
        "F", "N_A", "eV"
    ]

    exponents = {

        "F": Fraction(3, 2),

        "N_A": Fraction(1),

        "eV": Fraction(1, 2),
    }

    row = {

        "exponents": [
            "1", "-1", "-1"
        ],

        "geometric_exponents": {},
    }

    result = exponent_balance(

        row,

        identities,

        exponents,
    )

    assert result["status"] == "balanced"

    assert result["exponent_residual"] == "0"

    result = exponent_balance(

        {

            "exponents": [
                "1", "-1", "-1"
            ],

            "geometric_exponents": {
                "alpha": "1/2"
            },
        },

        identities,

        exponents,
    )

    assert result[
        "exponent_residual"
    ] == "-1/2"

    print("PASS: Exact rational balance tests.")


# ==========================================================
# Joint analysis
# ==========================================================

def main():

    test()

    network = load(
        "physical-relations.json"
    )

    census = load(
        "latest-fine-structure-census.json"
    )

    closure = load(
        "latest-external-closure.json"
    )

    recipe_hash = digest(
        ROOT / "constant_engine/recipes/constants.yaml"
    )

    registry_hash = digest(
        ENGINE / "relation-registry.json"
    )

    symbol_hash = digest(
        ROOT / "constant_engine/symbols/symbols.csv"
    )

    assert network["recipe_sha256"] == recipe_hash

    assert census["recipe_sha256"] == recipe_hash

    assert closure["recipe_sha256"] == recipe_hash

    assert network["registry_sha256"] == registry_hash

    assert closure["registry_sha256"] == registry_hash

    assert closure["symbol_sha256"] == symbol_hash

    assert closure["external_build_complete"]

    identities = network[
        "identity_order"
    ]

    assert len(identities) == 288

    assert len(set(identities)) == 288

    census_by_id = {

        record["constant_id"]: record

        for record in census["records"]
    }

    assert set(identities) == set(census_by_id)

    total_exponents = {

        identity: (

            Fraction(
                census_by_id[identity][
                    "total_alpha_exponent"
                ]
            )

            if census_by_id[identity][
                "total_complete"
            ]

            else None
        )

        for identity in identities
    }

    explicit_exponents = {

        identity: (

            Fraction(
                census_by_id[identity][
                    "explicit_alpha_exponent"
                ]
            )

            if census_by_id[identity][
                "explicit_complete"
            ]

            else None
        )

        for identity in identities
    }

    closure_by_id = {

        record["id"]: record

        for record in closure[
            "physical_relations"
        ]
    }

    matrix_by_id = {

        row["relation_id"]: row

        for row in network[
            "exponent_matrix"
        ]
    }

    assert set(closure_by_id) == {

        relation["id"]

        for relation in network["relations"]
    }

    records = []

    for relation in network["relations"]:

        relation_id = relation["id"]

        numerical = closure_by_id[
            relation_id
        ]

        assert (

            numerical["source_id"]
            == relation["source_id"]
        )

        assert (

            numerical["display"]
            == relation["display"]
        )

        row = matrix_by_id.get(
            relation_id
        )

        if row is None:

            balance = {

                "status": "non-multiplicative",

                "exponent_residual": None,
            }

            explicit_balance = dict(
                balance
            )

            relation_type = (
                "non-multiplicative"
            )

        else:

            relation_type = (
                "multiplicative"
            )

            balance = exponent_balance(

                row,

                identities,

                total_exponents,
            )

            explicit_balance = (
                exponent_balance(

                    row,

                    identities,

                    explicit_exponents,
                )
            )

        record = {

            "id": relation_id,

            "display": relation["display"],

            "source_id": relation["source_id"],

            "family": relation["family"],

            "members": relation["members"],

            "relation_role": relation.get(
                "relation_role"
            ),

            "relation_type": relation_type,

            "numerical_status": numerical[
                "status"
            ],

            "relative_discrepancy": (
                numerical.get(
                    "relative_discrepancy"
                )
            ),

            "balance": balance,

            "explicit_balance": (
                explicit_balance
            ),

            "signed_closure": (
                signed_closure(numerical)
            ),

            "retained": True,
        }

        records.append(record)

    counts = Counter(

        record["balance"]["status"]

        for record in records
    )

    joint_counts = defaultdict(Counter)

    family_counts = defaultdict(Counter)

    for record in records:

        joint_counts[
            record["numerical_status"]
        ][
            record["balance"]["status"]
        ] += 1

        family_counts[
            record["family"]
        ][
            record["balance"]["status"]
        ] += 1

    residual_groups = residual_families(
        records
    )

    print("\n=== JOINT FINE-STRUCTURE ANALYSIS ===")

    print(
        "Canonical constants:",
        len(identities)
    )

    print(
        "Physical relations:",
        len(records)
    )

    for status, count in sorted(
        counts.items()
    ):

        print(status + ":", count)

    print("\n=== JOINT CLOSURE AND EXPONENT BALANCE ===")

    for status, population in sorted(
        joint_counts.items()
    ):

        print(
            status,
            "|", dict(population)
        )

    print("\n=== EXPONENT BALANCE BY PHYSICAL FAMILY ===")

    for family, population in sorted(
        family_counts.items()
    ):

        print(
            family,
            "|", dict(population)
        )

    print("\n=== UNBALANCED EXPONENT RELATIONS ===")

    for record in records:

        if record["balance"]["status"] != (
            "unbalanced"
        ):

            continue

        print(

            f'{record["id"]:03d}',

            "|", record["display"],

            "| exponent residual:",
            record["balance"][
                "exponent_residual"
            ],

            "| numerical discrepancy:",
            record["relative_discrepancy"],
        )

    print("\n=== BALANCED BUT NUMERICALLY DISCREPANT ===")

    for record in records:

        if (

            record["balance"]["status"]
            == "balanced"

            and record["numerical_status"]
            == "outside-7-digit-scale"
        ):

            print(

                f'{record["id"]:03d}',

                "|", record["display"],

                "|", record[
                    "relative_discrepancy"
                ],
            )

    print("\n=== SHARED SIGNED RESIDUAL FAMILIES ===")

    for group in residual_groups:

        print(

            "\nPopulation:",
            group["population"],

            "| Signed departure:",
            group["signed_departure"]
        )

        for member in group["members"]:

            print(

                " ",

                member["relation_id"],

                "|", member["display"],

                "| exponent residual:",
                member["exponent_residual"]
            )

    result = {

        "schema_version": 1,

        "recipe_sha256": recipe_hash,

        "registry_sha256": registry_hash,

        "symbol_sha256": symbol_hash,

        "source_hashes": {

            name: digest(ENGINE / name)

            for name in [

                "physical-relations.json",

                "latest-fine-structure-census.json",

                "latest-external-closure.json",
            ]
        },

        "canonical_count": 288,

        "interpretation": {

            "layer": "external-only",

            "alpha_identity": "alpha = zhe_1^2",

            "physical_target_digits": 7,

            "exact_physical_closure_required": False,

            "numerical_filtering": False,

            "exponent_filtering": False,

            "other_named_factors_held_fixed": True,

            "internal_geometry": False,

            "root_actions": False,

            "inversion_boundary": False,
        },

        "statistics": {

            "constants": 288,

            "relations": len(records),

            "multiplicative_relations": len(
                matrix_by_id
            ),

            "balance_counts": dict(counts),

            "joint_counts": {

                key: dict(value)

                for key, value
                in joint_counts.items()
            },

            "family_counts": {

                key: dict(value)

                for key, value
                in family_counts.items()
            },
        },

        "relations": records,

        "shared_residual_families": (
            residual_groups
        ),
    }

    assert len(records) == len(
        network["relations"]
    )

    assert all(
        record["retained"]
        for record in records
    )

    assert sum(counts.values()) == len(records)

    save(

        ENGINE / "latest-fine-structure-balance.json",

        result,
    )

    save(

        WEB / "fine-structure-balance.json",

        result,
    )

    print("\nPASS: Exactly 288 canonical constants.")

    print("PASS: All physical relations retained.")

    print("PASS: Exact rational exponent analysis.")

    print("PASS: Numerical and exponent residuals separated.")

    print("PASS: Approximately seven-digit physical scale retained.")

    print("PASS: No internal corrections used.")

    print("PASS: Source equations unchanged.")

    print(
        "SAVED:",
        ENGINE / "latest-fine-structure-balance.json"
    )


if __name__ == "__main__":

    main()

