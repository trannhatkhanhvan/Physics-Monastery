
"""
Permanent root-family population analysis.

Preserve structural identity separately from
algebraic equivalence.

Track complete Walsh signature spaces,
conjugation parity, population distributions,
and proposed population changes.

Read-only analysis. Never modify canonical recipes.
"""

from collections import Counter, defaultdict
from itertools import product
from decimal import localcontext
from pathlib import Path
import json
import signal

import sympy as sp

from census import (
    load_baseline,
    build_census,
    checksum,
    RECIPE_PATH,
    NUMERICAL_PATH,
)

from root_algebra import (
    ROOTS,
    r,
    theta,
    from_recipe,
    normal_form,
)

from conjugation import (
    conjugate,
    classify,
    project_even,
    project_odd,
    column_vocabulary,
)

z1, z2, z3, z4 = ROOTS

OUTPUT = (
    Path(__file__).resolve().parents[1]
    / "latest-root-population.json"
)

MAX_RUNTIME_SECONDS = 120


# =====================================================
# STRUCTURAL AND ALGEBRAIC IDENTITIES
# =====================================================

def structural_key(expression):

    # Canonicalize ordinary polynomial notation,
    # but DO NOT apply quartic closure identities.
    #
    # In particular, preserve:
    # zhe_1 + zhe_2 versus zhe_3 + zhe_4
    # zhe_r**2 versus zhe_3*zhe_4

    return str(sp.expand(expression))


def algebraic_key(expression):

    return str(normal_form(expression))


def unsigned_algebraic_key(expression):

    return min(
        algebraic_key(expression),
        algebraic_key(-expression),
    )


def equivalent(left, right):

    return normal_form(
        sp.sympify(left)-sp.sympify(right)
    ) == 0


# =====================================================
# GENERAL WALSH-HADAMARD TRANSFORM
#
# Binary indexing.
# Unnormalized forward transform.
# Inverse transform divides by 2**dimension.
# =====================================================

def binary_states(dimension):

    return list(
        product((0, 1), repeat=dimension)
    )


def walsh_transform(values, dimension):

    states = binary_states(dimension)

    if len(values) != len(states):
        raise ValueError(
            "Incorrect Walsh population length."
        )

    result = []

    for frequency in states:

        coefficient = sum(
            (-1)**sum(
                a*b for a, b in zip(
                    frequency, state
                )
            ) * value
            for state, value in zip(states, values)
        )

        result.append(
            sp.expand(coefficient)
        )

    return result


def walsh_inverse(coefficients, dimension):

    scale = sp.Integer(2)**dimension

    return [
        sp.expand(value/scale)
        for value in walsh_transform(
            coefficients, dimension
        )
    ]


def population_walsh(values, dimension, axes):

    coefficients = walsh_transform(
        values, dimension
    )

    recovered = walsh_inverse(
        coefficients, dimension
    )

    assert recovered == values

    result = []

    for bits, coefficient in zip(
        binary_states(dimension),
        coefficients
    ):

        active_axes = [
            name
            for bit, name in zip(bits, axes)
            if bit
        ]

        result.append({
            "signature": "".join(map(str, bits)),
            "contrast": (
                "*".join(active_axes)
                if active_axes
                else "total"
            ),
            "coefficient": int(coefficient),
        })

    return result


# =====================================================
# COMPLETE NATURAL THREE-ROOT SIGNATURE FAMILY
# =====================================================

def triple_signatures(power):

    entries = []

    for root_bit, sign3_bit, sign4_bit in (
        binary_states(3)
    ):

        j = root_bit + 1

        s = (-1)**sign3_bit
        t = (-1)**sign4_bit

        expression = (
            ROOTS[j-1]**power
            + s*z3**power
            + t*z4**power
        )

        entries.append({
            "bits": (
                root_bit,
                sign3_bit,
                sign4_bit,
            ),
            "root": j,
            "sign3": s,
            "sign4": t,
            "power": power,
            "expression": expression,
            "parity": classify(expression),
        })

    return entries


# =====================================================
# COMPLETE STRUCTURAL VOCABULARY
# =====================================================

def build_dictionary():

    dictionary = {}

    for column, entries in (
        column_vocabulary().items()
    ):

        for item in entries:

            expression = item["expression"]

            key = (
                column,
                structural_key(expression),
            )

            parity = classify(expression)

            dictionary[key] = {
                "column": column,
                "expression": expression,
                "family": item["family"],
                "metadata": item["metadata"],
                "parity": parity,
                "admissible": parity in (
                    "even", "odd"
                ),
                "algebraic_class":
                    algebraic_key(expression),
                "unsigned_algebraic_class":
                    unsigned_algebraic_key(
                        expression
                    ),
            }

    return dictionary


def locate_action(column, expression, dictionary):

    # Match structural identities FIRST.
    #
    # Never replace a circulatory trace with an
    # oscillatory trace merely because quartic
    # closure makes them numerically equivalent.

    key = (
        column,
        structural_key(expression)
    )

    if key in dictionary:
        return key, 1

    negative_key = (
        column,
        structural_key(-expression)
    )

    if negative_key in dictionary:
        return negative_key, -1

    raise ValueError(
        f"Unknown structural root action: "
        f"column={column}, "
        f"expression={expression}"
    )


# =====================================================
# BASELINE POPULATION
# =====================================================

def baseline_assignments(census, dictionary):

    assignments = {}

    for row in census:

        column = int(row["column"])

        expression = from_recipe(
            row["expression"]
        )

        key, sign = locate_action(
            column,
            expression,
            dictionary
        )

        if not dictionary[key]["admissible"]:

            raise AssertionError(
                f"Inadmissible baseline action: "
                f"{row['constant_id']}"
            )

        assignments[row["number"]] = {
            "number": row["number"],
            "constant_id": row["constant_id"],
            "column": column,
            "key": key,
            "sign": sign,
        }

    assert len(assignments) == 288

    counts = Counter(
        row["column"]
        for row in assignments.values()
    )

    assert counts == {
        column: 36
        for column in range(1, 9)
    }

    return assignments


def population_counts(assignments):

    return Counter(
        row["key"]
        for row in assignments.values()
    )


# =====================================================
# POPULATION MATRICES
# =====================================================

def population_matrix(
    column, power, kind, counts
):

    def count(expression):

        return counts.get(
            (
                column,
                structural_key(expression)
            ),
            0
        )

    if kind == "pair":

        # Rows: oscillatory, circulatory.
        # Columns: trace, difference.

        return [
            [
                count(z1**power+z2**power),
                count(z1**power-z2**power),
            ],
            [
                count(z3**power+z4**power),
                count(z3**power-z4**power),
            ],
        ]

    if kind == "triple":

        # Rows: zhe_1, zhe_2.
        # Columns: ++, +- , -+, --.

        entries = triple_signatures(power)

        values = [
            count(item["expression"])
            for item in entries
        ]

        return [
            values[:4],
            values[4:],
        ]

    raise ValueError(kind)


def analyze_matrices(counts):

    results = []

    for column, power, kind in (
        (5, 1, "pair"),
        (6, 1, "triple"),
        (7, 2, "pair"),
        (8, 2, "triple"),
    ):

        matrix = population_matrix(
            column,
            power,
            kind,
            counts
        )

        values = [
            value
            for row in matrix
            for value in row
        ]

        # The canonical natural sectors are
        # expected to cover all 36 equations.
        #
        # If a future search introduces a
        # different admissible sector, report
        # the missing population explicitly.

        covered = sum(values)

        outside_population = sum(
            value
            for key, value in counts.items()
            if key[0] == column
        ) - covered

        if kind == "pair":

            axes = [
                "spectral-sector",
                "trace-difference",
            ]

            dimension = 2

            statuses = [
                ["even", "even"],
                ["even", "odd"],
            ]

            columns = [
                "trace",
                "difference",
            ]

        else:

            axes = [
                "oscillatory-root",
                "sign-zhe_3",
                "sign-zhe_4",
            ]

            dimension = 3

            statuses = [
                [
                    item["parity"]
                    for item in
                    triple_signatures(power)[:4]
                ],
                [
                    item["parity"]
                    for item in
                    triple_signatures(power)[4:]
                ],
            ]

            columns = [
                "++", "+-", "-+", "--"
            ]

        walsh = population_walsh(
            values,
            dimension,
            axes
        )

        result = {
            "column": column,
            "matrix_power": power,
            "kind": kind,
            "matrix": matrix,
            "signature_columns": columns,
            "conjugation_status": statuses,
            "row_totals": [
                sum(row) for row in matrix
            ],
            "column_totals": [
                sum(row[j] for row in matrix)
                for j in range(len(matrix[0]))
            ],
            "covered_population": covered,
            "outside_population":
                outside_population,
            "walsh_coefficients": walsh,
        }

        if kind == "triple":

            # Also retain the original reduced
            # two-by-two even population matrix.

            reduced = [
                [row[0], row[3]]
                for row in matrix
            ]

            result["even_population_matrix"] = (
                reduced
            )

            result["even_walsh_coefficients"] = (
                population_walsh(
                    [
                        value
                        for row in reduced
                        for value in row
                    ],
                    2,
                    [
                        "oscillatory-root",
                        "paired-sign",
                    ],
                )
            )

        results.append(result)

    return results


# =====================================================
# REUSABLE CANDIDATE POPULATION ANALYSIS
#
# Input:
# {recipe_number: root_expression_string}
#
# Does not alter the baseline assignments.
# =====================================================

def compare_candidate(
    assignments,
    replacements,
    dictionary
):

    candidate = {
        number: dict(row)
        for number, row in assignments.items()
    }

    changes = []

    for number, expression_text in (
        replacements.items()
    ):

        row = candidate[number]

        expression = from_recipe(
            expression_text
        )

        new_key, sign = locate_action(
            row["column"],
            expression,
            dictionary
        )

        action = dictionary[new_key]

        if not action["admissible"]:

            raise ValueError(
                f"Inadmissible candidate root: "
                f"{expression_text} | "
                f"{action['parity']}"
            )

        old_key = row["key"]

        changes.append({
            "number": number,
            "constant_id": row["constant_id"],
            "column": row["column"],
            "from": old_key[1],
            "to": new_key[1],
            "old_sign": row["sign"],
            "new_sign": sign,
        })

        row["key"] = new_key
        row["sign"] = sign

    baseline_counts = population_counts(
        assignments
    )

    candidate_counts = population_counts(
        candidate
    )

    assert sum(baseline_counts.values()) == 288
    assert sum(candidate_counts.values()) == 288

    delta = []

    for key in sorted(
        baseline_counts.keys()
        | candidate_counts.keys()
    ):

        difference = (
            candidate_counts[key]
            - baseline_counts[key]
        )

        if difference:

            delta.append({
                "column": key[0],
                "expression": key[1],
                "baseline": baseline_counts[key],
                "candidate": candidate_counts[key],
                "delta": difference,
            })

    assert sum(
        entry["delta"] for entry in delta
    ) == 0

    baseline_matrices = analyze_matrices(
        baseline_counts
    )

    candidate_matrices = analyze_matrices(
        candidate_counts
    )

    matrix_deltas = []

    for old, new in zip(
        baseline_matrices,
        candidate_matrices
    ):

        differences = [
            [
                b-a
                for a, b in zip(
                    old_row, new_row
                )
            ]
            for old_row, new_row in zip(
                old["matrix"],
                new["matrix"]
            )
        ]

        walsh_deltas = [
            {
                "signature": a["signature"],
                "contrast": a["contrast"],
                "delta": (
                    b["coefficient"]
                    - a["coefficient"]
                ),
            }
            for a, b in zip(
                old["walsh_coefficients"],
                new["walsh_coefficients"],
            )
        ]

        matrix_deltas.append({
            "column": old["column"],
            "matrix_delta": differences,
            "walsh_delta": walsh_deltas,
        })

    return {
        "changes": changes,
        "population_delta": delta,
        "baseline_matrices": baseline_matrices,
        "candidate_matrices": candidate_matrices,
        "matrix_deltas": matrix_deltas,
    }


# =====================================================
# EXACT WALSH AND CONJUGATION TESTS
# =====================================================

def self_test():

    for power in (1, 2, 3, 4):

        for root in (z1, z2):

            values = [
                root**power
                + (-1)**b*z3**power
                + (-1)**c*z4**power
                for b, c in binary_states(2)
            ]

            transformed = [
                value/4
                for value in walsh_transform(
                    values, 2
                )
            ]

            expected = [
                root**power,
                z4**power,
                z3**power,
                0,
            ]

            assert all(
                equivalent(x, y)
                for x, y in zip(
                    transformed, expected
                )
            )

            A = values[1]
            B = values[2]

            assert equivalent(
                conjugate(A), B
            )

            assert equivalent(
                project_even(A),
                root**power
            )

            assert equivalent(
                project_odd(A),
                z3**power-z4**power
            )

        print(
            f"PASS: Walsh reconstruction "
            f"and conjugation, power {power}."
        )

    assert structural_key(z1+z2) != (
        structural_key(z3+z4)
    )

    assert unsigned_algebraic_key(z1+z2) == (
        unsigned_algebraic_key(z3+z4)
    )

    assert structural_key(r**2) != (
        structural_key(z3*z4)
    )

    assert algebraic_key(r**2) == (
        algebraic_key(z3*z4)
    )

    print(
        "PASS: Structural identities preserved "
        "across algebraic equivalences."
    )


# =====================================================
# REPORT COMPLETE POPULATION
# =====================================================

def report_dictionary(dictionary, counts):

    output = []

    print("\n=== COMPLETE ROOT POPULATION ===")

    for column in range(1, 9):

        print(f"\nCOLUMN {column}")

        total = 0

        for key, item in dictionary.items():

            if key[0] != column:
                continue

            population = counts[key]

            total += population

            if not item["admissible"]:
                status = "EXCLUDED"
                assert population == 0

            elif population == 0:
                status = "UNUSED"

            else:
                status = "OCCUPIED"

            print(
                f"  {population:2d} | "
                f"{status:8s} | "
                f"{item['parity']:5s} | "
                f"{key[1]}"
            )

            output.append({
                **item,
                "expression": key[1],
                "population": population,
                "status": status,
            })

        assert total == 36

        print(f"  TOTAL: {total}")

    return output


def report_matrices(matrices):

    print("\n=== WALSH POPULATION MATRICES ===")

    for item in matrices:

        print(
            f"\nCOLUMN {item['column']}"
            f" | {item['kind']}"
        )

        print(
            "  Signature columns:",
            item["signature_columns"]
        )

        for row in item["matrix"]:
            print(" ", row)

        print(
            "  Row totals:",
            item["row_totals"]
        )

        print(
            "  Column totals:",
            item["column_totals"]
        )

        print(
            "  Outside natural sector:",
            item["outside_population"]
        )

        for entry in item["walsh_coefficients"]:

            print(
                f"  W[{entry['signature']}] "
                f"{entry['contrast']}: "
                f"{entry['coefficient']:+d}"
            )


# =====================================================
# MAIN
# =====================================================

def timeout_handler(signum, frame):

    raise TimeoutError(
        "Population analysis time budget exceeded."
    )


def main():

    signal.signal(
        signal.SIGALRM,
        timeout_handler
    )

    signal.alarm(MAX_RUNTIME_SECONDS)

    try:

        with localcontext() as ctx:

            ctx.prec = 100

            self_test()

            recipes, records, baseline = (
                load_baseline()
            )

            census = build_census(
                recipes, records
            )

            dictionary = build_dictionary()

            assignments = baseline_assignments(
                census, dictionary
            )

            counts = population_counts(
                assignments
            )

            vocabulary = report_dictionary(
                dictionary, counts
            )

            matrices = analyze_matrices(counts)

            report_matrices(matrices)

            # Test the candidate comparison API.

            # This is a synthetic structural test,
            # NOT a proposed physical replacement.
            #
            # Relabel one circulatory trace as
            # its equivalent oscillatory trace.

            test_row = next(
                row
                for row in assignments.values()
                if row["column"] == 5
                and row["key"][1] ==
                    structural_key(z3+z4)
            )

            test = compare_candidate(
                assignments,
                {
                    test_row["number"]:
                        "zhe_1 + zhe_2"
                },
                dictionary
            )

            assert len(
                test["population_delta"]
            ) == 2

            assert sorted(
                row["delta"]
                for row in test["population_delta"]
            ) == [-1, 1]

            assert counts == population_counts(
                assignments
            )

            print(
                "\nPASS: Candidate population "
                "delta test."
            )

            print(
                "PASS: Baseline population "
                "unchanged by candidate test."
            )

            # Reject a mixed triple signature.

            try:

                compare_candidate(
                    assignments,
                    {
                        181:
                            "zhe_1 + zhe_3 - zhe_4"
                    },
                    dictionary
                )

            except ValueError:

                print(
                    "PASS: Mixed-signature "
                    "candidate rejected."
                )

            else:

                raise AssertionError(
                    "Mixed candidate was accepted."
                )

            occupied = [
                item
                for item in vocabulary
                if item["population"] > 0
            ]

            print(
                "\n=== POPULATION SUMMARY ==="
            )

            print(
                "Total equations:",
                sum(counts.values())
            )

            print(
                "Occupied structural actions:",
                len(occupied)
            )

            print(
                "Occupied algebraic classes:",
                len({
                    item["algebraic_class"]
                    for item in occupied
                })
            )

            print(
                "Occupied unsigned classes:",
                len({
                    item["unsigned_algebraic_class"]
                    for item in occupied
                })
            )

            print(
                "Unused admissible templates:",
                sum(
                    item["status"] == "UNUSED"
                    for item in vocabulary
                )
            )

            print(
                "Excluded templates:",
                sum(
                    item["status"] == "EXCLUDED"
                    for item in vocabulary
                )
            )

            assert checksum(
                RECIPE_PATH.read_bytes()
            ) == baseline["recipe_sha256"]

            assert checksum(
                NUMERICAL_PATH.read_bytes()
            ) == baseline["numerical_sha256"]

            output = {
                "schema": 1,
                "baseline": baseline,
                "vocabulary": vocabulary,
                "assignments": list(
                    assignments.values()
                ),
                "population_matrices": matrices,
            }

            temporary = OUTPUT.with_suffix(
                ".json.tmp"
            )

            temporary.write_text(
                json.dumps(
                    output,
                    indent=2,
                    ensure_ascii=False
                ) + "\n"
            )

            temporary.replace(OUTPUT)

            print(f"\nSAVED: {OUTPUT}")

            print(
                "PASS: Canonical recipes unchanged."
            )

            print(
                "PASS: Numerical snapshot unchanged."
            )

            print(
                "PASS: Root population analysis complete."
            )

    finally:

        signal.alarm(0)


if __name__ == "__main__":

    main()
