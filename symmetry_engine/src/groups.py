
"""
Read-only symmetry grouping and pattern discovery.

No canonical recipes, symbols, numerical snapshots,
or existing engine files are modified.
"""

from collections import defaultdict
from decimal import Decimal, localcontext
from fractions import Fraction
from dataclasses import dataclass
import signal
import json

from census import (
    load_baseline,
    build_census,
    checksum,
    RECIPE_PATH,
    NUMERICAL_PATH,
)

D = Decimal

TOLERANCES = tuple(
    D(x) for x in ("1", "2", "3", "4", "5", "5.5")
)

MAX_RUNTIME_SECONDS = 120
MAX_INTERVALS = 10000
REPORT_LIMIT = 25

OUTPUT_PATH = (
    RECIPE_PATH.parents[2]
    / "symmetry_engine/latest-groups.json"
)

DIRECT = (Fraction(1),)

REFLECTION = (
    Fraction(1),
    Fraction(-1),
)

POSITIVE_RATIONALS = {
    Fraction(1),
    Fraction(2),
    Fraction(3),
    Fraction(4),
    Fraction(1, 2),
    Fraction(1, 3),
    Fraction(1, 4),
    Fraction(2, 3),
    Fraction(3, 2),
    Fraction(3, 4),
    Fraction(4, 3),
}

RATIONAL = tuple(sorted(
    POSITIVE_RATIONALS |
    {-x for x in POSITIVE_RATIONALS}
))

TIERS = {
    "direct": DIRECT,
    "reflection": REFLECTION,
    "rational": RATIONAL,
}


# =====================================================
# DATA STRUCTURES
# =====================================================

@dataclass(frozen=True)
class Observation:

    number: int
    constant_id: str
    column: int
    axis: str
    value: Decimal
    uncertainty: Decimal
    physical_sigma: Decimal
    sigma_method: str


@dataclass(frozen=True)
class Interval:

    observation: Observation
    factor: Fraction
    center: Decimal
    uncertainty: Decimal
    low: Decimal
    high: Decimal


def decimal_factor(factor):

    return (
        D(factor.numerator)
        / D(factor.denominator)
    )


def factor_cost(factor):

    return (
        abs(factor.numerator)
        + factor.denominator
    )


# =====================================================
# EXTRACT OBSERVATIONS
# =====================================================

def observations(census, mode):

    result = []

    for row in census:

        if mode == "inversions":

            value = row["inversion"]
            uncertainty = row["inversion_uncertainty"]
            axis = "real"

        elif mode == "bare":

            real = row["internal_real"]
            imag = row["internal_imag"]

            magnitude = max(abs(real), abs(imag))

            threshold = magnitude * D("1e-40")

            if abs(imag) <= threshold:

                value = real
                axis = "real"

            elif abs(real) <= threshold:

                value = imag
                axis = "imaginary"

            else:

                raise ValueError(
                    f"{row['constant_id']}: "
                    "general complex geometry requires "
                    "directional segment grouping"
                )

            uncertainty = row["internal_uncertainty"]

        else:

            raise ValueError(f"Unknown mode: {mode}")

        if not (
            value.is_finite()
            and uncertainty.is_finite()
        ):
            raise ValueError(
                f"{row['constant_id']}: nonfinite input"
            )

        if uncertainty <= 0:
            raise ValueError(
                f"{row['constant_id']}: "
                "nonpositive uncertainty"
            )

        result.append(Observation(
            number=row["number"],
            constant_id=row["constant_id"],
            column=row["column"],
            axis=axis,
            value=value,
            uncertainty=uncertainty,
            physical_sigma=row["sigma"],
            sigma_method=row["sigma_method"],
        ))

    return result


# =====================================================
# NORMALIZED INTERVALS
# =====================================================

def make_intervals(
    observations,
    factors,
    tolerance,
    positive_generator=False,
):

    intervals = []

    for obs in observations:

        for factor in factors:

            k = decimal_factor(factor)

            center = obs.value / k

            uncertainty = (
                obs.uncertainty / abs(k)
            )

            low = center - tolerance * uncertainty
            high = center + tolerance * uncertainty

            # For sign-symmetric search tiers,
            # choose a nonnegative generator convention.
            #
            # Signs are retained in the multipliers.

            if positive_generator:

                if high < 0:
                    continue

                low = max(D(0), low)

            intervals.append(Interval(
                observation=obs,
                factor=factor,
                center=center,
                uncertainty=uncertainty,
                low=low,
                high=high,
            ))

            if len(intervals) > MAX_INTERVALS:
                raise RuntimeError(
                    "Grouping interval budget exceeded."
                )

    return intervals


# =====================================================
# FIT A COMMON GENERATOR
# =====================================================

def fit_group(intervals, tolerance):

    low = max(x.low for x in intervals)
    high = min(x.high for x in intervals)

    if low > high:
        raise ValueError(
            "Group does not have a common intersection."
        )

    weights = [
        D(1) / x.uncertainty**2
        for x in intervals
    ]

    total_weight = sum(weights)

    mean = sum(
        w * x.center
        for w, x in zip(weights, intervals)
    ) / total_weight

    # Restrict the least-squares solution to the
    # common permitted interval.

    generator = max(low, min(high, mean))

    members = []

    for x in sorted(
        intervals,
        key=lambda x: x.observation.number
    ):

        k = decimal_factor(x.factor)

        predicted = generator * k

        residual = (
            predicted - x.observation.value
        ) / x.observation.uncertainty

        if abs(residual) > tolerance + D("1e-75"):
            raise AssertionError(
                "Invalid normalized group residual."
            )

        members.append({
            "number": x.observation.number,
            "constant_id": x.observation.constant_id,
            "column": x.observation.column,
            "factor": str(x.factor),
            "required_value": x.observation.value,
            "uncertainty": x.observation.uncertainty,
            "candidate_value": predicted,
            "group_sigma": residual,
            "current_physical_sigma":
                x.observation.physical_sigma,
            "sigma_method":
                x.observation.sigma_method,
        })

    residuals = [
        abs(m["group_sigma"])
        for m in members
    ]

    rms = (
        sum(s*s for s in residuals)
        / D(len(residuals))
    ).sqrt()

    return {
        "generator": generator,
        "low": low,
        "high": high,
        "size": len(members),
        "column_count": len({
            m["column"] for m in members
        }),
        "max_sigma": max(residuals),
        "rms_sigma": rms,
        "factor_cost": sum(
            factor_cost(x.factor)
            for x in intervals
        ),
        "members": members,
    }


# =====================================================
# INTERVAL SWEEP
#
# Every common intersection contains at least one
# interval endpoint.
#
# Test those endpoints rather than an arbitrary
# numerical sampling grid.
# =====================================================

def discover_groups(
    observations,
    factors,
    tolerance,
    minimum_size=2,
):

    positive_generator = len(factors) > 1

    intervals = make_intervals(
        observations,
        factors,
        tolerance,
        positive_generator,
    )

    events = defaultdict(
        lambda: {"start": [], "end": []}
    )

    for index, interval in enumerate(intervals):

        events[interval.low]["start"].append(index)
        events[interval.high]["end"].append(index)

    active = set()
    seen = set()
    groups = []

    for point in sorted(events):

        event = events[point]

        active.update(event["start"])

        # Closed intervals: evaluate the point before
        # removing intervals that end at this point.

        by_equation = defaultdict(list)

        for index in active:

            interval = intervals[index]

            by_equation[
                interval.observation.number
            ].append(interval)

        if len(by_equation) >= minimum_size:

            selected = []

            for choices in by_equation.values():

                # Only one multiplier per equation.
                # Prefer lower residual, then simplicity.

                best = min(
                    choices,
                    key=lambda x: (
                        abs(
                            point - x.center
                        ) / x.uncertainty,
                        factor_cost(x.factor),
                        x.factor,
                    )
                )

                selected.append(best)

            key = tuple(sorted(
                (
                    x.observation.number,
                    x.factor,
                )
                for x in selected
            ))

            if key not in seen:

                seen.add(key)

                group = fit_group(
                    selected,
                    tolerance
                )

                groups.append(group)

        active.difference_update(event["end"])

    return groups


# =====================================================
# REMOVE STRICTLY CONTAINED GROUP ASSIGNMENTS
# =====================================================

def maximal_groups(groups):

    ranked = sorted(
        groups,
        key=lambda g: (
            -g["size"],
            g["max_sigma"],
            g["rms_sigma"],
            g["factor_cost"],
        )
    )

    retained = []

    for group in ranked:

        assignment = frozenset(
            (
                m["number"],
                m["factor"],
            )
            for m in group["members"]
        )

        if any(
            assignment <= previous
            for previous, _ in retained
        ):
            continue

        retained.append((assignment, group))

    return [group for _, group in retained]


# =====================================================
# COVERAGE
# =====================================================

def coverage(groups):

    return {
        m["number"]
        for group in groups
        for m in group["members"]
    }


def best_group_by_equation(groups):

    result = {}

    for group in groups:

        for member in group["members"]:

            number = member["number"]

            old = result.get(number)

            rank = (
                -group["size"],
                group["max_sigma"],
                group["rms_sigma"],
                group["factor_cost"],
            )

            if old is None or rank < old[0]:

                result[number] = (
                    rank,
                    group,
                    member,
                )

    return result


# =====================================================
# REPORTING
# =====================================================

def report_group(index, group, axis):

    suffix = "i" if axis == "imaginary" else ""

    print(
        f"\nGROUP {index:03d} | "
        f"{group['size']} equations | "
        f"{group['column_count']} columns"
    )

    print(
        f"  Generator: "
        f"{group['generator']:.14g}{suffix}"
    )

    print(
        f"  Permitted interval: "
        f"[{group['low']:.14g}, "
        f"{group['high']:.14g}]{suffix}"
    )

    print(
        f"  Group max sigma: "
        f"{group['max_sigma']:.6f}"
    )

    print(
        f"  Group RMS sigma: "
        f"{group['rms_sigma']:.6f}"
    )

    for member in group["members"]:

        print(
            f"    #{member['number']:03d} "
            f"{member['constant_id']:<22} "
            f"k={member['factor']:>5} | "
            f"group={member['group_sigma']:+.5f} | "
            f"current="
            f"{member['current_physical_sigma']:+.5f}"
        )


def run_search(census):

    results = []

    for mode in ("inversions", "bare"):

        obs = observations(census, mode)

        print(
            f"\n=== {mode.upper()} GROUP SEARCH ==="
        )

        for axis in ("real", "imaginary"):

            subset = [
                x for x in obs
                if x.axis == axis
            ]

            if not subset:
                continue

            print(
                f"\nAXIS: {axis} | "
                f"{len(subset)} equations"
            )

            for tier, factors in TIERS.items():

                print(f"\nTIER: {tier}")

                for tolerance in TOLERANCES:

                    discovered = discover_groups(
                        subset,
                        factors,
                        tolerance,
                    )

                    groups = maximal_groups(
                        discovered
                    )

                    grouped = coverage(groups)

                    largest = max(
                        (g["size"] for g in groups),
                        default=0
                    )

                    print(
                        f"  {tolerance} sigma | "
                        f"groups={len(groups)} | "
                        f"coverage="
                        f"{len(grouped)}/{len(subset)} | "
                        f"largest={largest}",
                        flush=True
                    )

                    results.append({
                        "mode": mode,
                        "axis": axis,
                        "tier": tier,
                        "tolerance": tolerance,
                        "observation_count": len(subset),
                        "group_count": len(groups),
                        "coverage": len(grouped),
                        "largest": largest,
                        "groups": groups,
                    })

    return results


# =====================================================
# DOUBT AND GROUP SUPPORT
# =====================================================

def report_doubt(census, results):

    print(
        "\n=== HIGH-SIGMA EQUATIONS "
        "AND BASELINE GROUP SUPPORT ==="
    )

    ranked = sorted(
        census,
        key=lambda row: abs(row["sigma"]),
        reverse=True,
    )

    lookup = {}

    for result in results:

        if result["tolerance"] != D("5.5"):
            continue

        key = (
            result["mode"],
            result["tier"],
            result["axis"],
        )

        lookup[key] = best_group_by_equation(
            result["groups"]
        )

    for row in ranked[:30]:

        number = row["number"]

        print(
            f"\n#{number:03d} "
            f"{row['constant_id']} | "
            f"current sigma={row['sigma']:+.6f}"
        )

        for mode in ("inversions", "bare"):

            for tier in TIERS:

                matches = []

                for axis in ("real", "imaginary"):

                    key = (mode, tier, axis)

                    item = lookup.get(
                        key, {}
                    ).get(number)

                    if item:
                        matches.append(item)

                if not matches:

                    print(
                        f"  {mode:10s} {tier:10s} "
                        "no compatible group"
                    )

                    continue

                _, group, member = min(
                    matches,
                    key=lambda x: x[0]
                )

                print(
                    f"  {mode:10s} {tier:10s} "
                    f"members={group['size']:3d} | "
                    f"max={group['max_sigma']:.4f} | "
                    f"own={member['group_sigma']:+.4f}"
                )


# =====================================================
# SELF-TESTS
# =====================================================

def test_observation(number, value, uncertainty):

    return Observation(
        number=number,
        constant_id=f"test-{number}",
        column=1,
        axis="real",
        value=D(value),
        uncertainty=D(uncertainty),
        physical_sigma=D(0),
        sigma_method="measured",
    )


def self_test():

    # Shared direct generator.

    direct_data = [
        test_observation(1, "10.00", "0.01"),
        test_observation(2, "10.02", "0.01"),
        test_observation(3, "9.99", "0.01"),
    ]

    groups = discover_groups(
        direct_data, DIRECT, D("2")
    )

    assert any(g["size"] == 3 for g in groups)

    print("PASS: Shared direct generator.")

    # Adjacent overlaps must not be mistaken for
    # a complete common intersection.

    chain = [
        test_observation(1, "0", "1"),
        test_observation(2, "1.5", "1"),
        test_observation(3, "3", "1"),
    ]

    groups = discover_groups(
        chain, DIRECT, D("1")
    )

    assert not any(
        g["size"] == 3 for g in groups
    )

    print("PASS: False overlap chain rejected.")

    # Closed intervals sharing exactly one endpoint.

    touching = [
        test_observation(1, "10", "1"),
        test_observation(2, "12", "1"),
    ]

    groups = discover_groups(
        touching, DIRECT, D("1")
    )

    assert any(
        g["generator"] == D("11")
        for g in groups
    )

    print("PASS: Closed interval intersection.")

    # Sign and rational transformations.

    pattern = [
        test_observation(1, "10", "0.001"),
        test_observation(2, "-10", "0.001"),
        test_observation(3, "20", "0.002"),
        test_observation(4, "5", "0.0005"),
    ]

    groups = discover_groups(
        pattern, RATIONAL, D("1")
    )

    complete = [
        g for g in groups
        if g["size"] == 4
    ]

    assert complete

    assert any(
        g["generator"] == D("10")
        and g["max_sigma"] == 0
        for g in complete
    )

    print("PASS: Multiplicative family recovered.")

    # Multiple compatible multipliers cannot count
    # one equation more than once.

    wide = [
        test_observation(1, "10", "100"),
        test_observation(2, "20", "100"),
    ]

    groups = discover_groups(
        wide, RATIONAL, D("1")
    )

    assert all(
        g["size"] <= 2
        for g in groups
    )

    print("PASS: Duplicate membership prevented.")

    print("PASS: All grouping self-tests.")


# =====================================================
# MAIN
# =====================================================

def timeout_handler(signum, frame):

    raise TimeoutError(
        "Grouping time budget exceeded."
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

            results = run_search(census)

            print("\n=== TOP BASELINE GROUPS ===")

            for result in results:

                if result["tolerance"] != D("5.5"):
                    continue

                print(
                    f"\n--- {result['mode']} | "
                    f"{result['axis']} | "
                    f"{result['tier']} ---"
                )

                for index, group in enumerate(
                    result["groups"][:REPORT_LIMIT],
                    start=1
                ):

                    report_group(
                        index,
                        group,
                        result["axis"]
                    )

            report_doubt(census, results)

            assert checksum(
                RECIPE_PATH.read_bytes()
            ) == baseline["recipe_sha256"]

            assert checksum(
                NUMERICAL_PATH.read_bytes()
            ) == baseline["numerical_sha256"]

            output = {
                "schema": 1,
                "baseline": baseline,
                "status": "numerical-group-candidates",
                "tiers": {
                    key: [str(x) for x in values]
                    for key, values in TIERS.items()
                },
                "results": results,
            }

            OUTPUT_PATH.write_text(
                json.dumps(
                    output,
                    default=str,
                    indent=2,
                    ensure_ascii=False,
                )
            )

            print(f"\nSAVED: {OUTPUT_PATH}")

            print(
                "PASS: Canonical recipes unchanged."
            )

            print(
                "PASS: Numerical snapshot unchanged."
            )

            print(
                "PASS: Baseline grouping complete."
            )

    finally:

        signal.alarm(0)


if __name__ == "__main__":

    main()
