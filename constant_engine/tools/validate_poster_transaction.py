from __future__ import annotations

import argparse
import ast
import copy
import hashlib
import json
import re
import shutil
import subprocess
import sys

from collections import Counter, defaultdict
from datetime import datetime
from decimal import Decimal, localcontext
from fractions import Fraction
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[2]
RECIPES = ROOT / "constant_engine/recipes/constants.yaml"

SNAPSHOT = (
    ROOT
    / "src/app/288-symmetry-explorer/numerical-results.json"
)

SYMBOLS = ROOT / "constant_engine/symbols/symbols.csv"

GENERATED = (
    ROOT / "constant_engine/symbols/generated_symbols.csv"
)

SIGMA_LIMIT = Decimal("5.5")

sys.path.insert(0, str(ROOT / "constant_engine/src"))

import build_all as engine
import mpmath as mp

BASE_SYMBOLS = engine.load_symbols(SYMBOLS)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(path):
    return (
        hashlib.sha256(path.read_bytes()).hexdigest()
        if path.exists()
        else None
    )


def canonical_hash():
    return hashlib.sha256(
        RECIPES.read_text(encoding="utf-8").encode("utf-8")
    ).hexdigest()


def compact(value):
    return re.sub(r"\s+", "", str(value))


def geometry_text(value):
    if isinstance(value, str):
        return value

    if value.get("structure") is not None:
        return str(value["structure"])

    numerator = "*".join(
        map(str, value.get("numerator", []))
    ) or "1"

    denominator = "*".join(
        map(str, value.get("denominator", []))
    )

    return (
        f"({numerator})/({denominator})"
        if denominator
        else numerator
    )


def root_text(value):
    if isinstance(value, str):
        return compact(value)

    root = str(value["id"])
    power = value.get("power")

    if power is not None and str(power) not in {"1", "1.0"}:
        root = f"({root})^{power}"

    return compact(root)


def group_key(recipe):
    return (
        str(recipe["column"]),
        str(recipe["island"]),
    )


def key_text(key):
    return ":".join(key)


def groups(recipes):
    result = defaultdict(list)

    for recipe in recipes:
        result[group_key(recipe)].append(recipe)

    return result


def compile_geometry(expression):
    """
    Convert multiplicative closed forms into executable
    numerator and denominator factors.

    Retain the original display expression independently.
    Unsupported expressions are rejected, never guessed.
    """

    expression = geometry_text(expression)

    require(
        len(expression) <= 2000,
        "Closed-form expression exceeds validation limit."
    )

    source = expression.strip()
    source = source.replace("−", "-")
    source = source.replace("×", "*")
    source = source.replace("π", "pi")
    source = source.replace("^", "**")

    source = re.sub(
        r"!\s*(\d+)",
        r"__derangement_\1",
        source
    )

    tree = ast.parse(source, mode="eval")

    def exponent(node):
        if isinstance(node, ast.Constant):
            require(
                type(node.value) in (int, float),
                "Unsupported exponent."
            )

            return Fraction(str(node.value))

        if isinstance(node, ast.UnaryOp):
            value = exponent(node.operand)

            if isinstance(node.op, ast.USub):
                return -value

            if isinstance(node.op, ast.UAdd):
                return value

        if isinstance(node, ast.BinOp):
            a = exponent(node.left)
            b = exponent(node.right)

            if isinstance(node.op, ast.Div):
                return a / b

            if isinstance(node.op, ast.Mult):
                return a * b

            if isinstance(node.op, ast.Add):
                return a + b

            if isinstance(node.op, ast.Sub):
                return a - b

        raise ValueError(
            "Unsupported symbolic exponent."
        )

    def positive(token):
        try:
            q = engine.fraction(
                [token],
                [],
                dict(BASE_SYMBOLS)
            )

            value = mp.mpc(q.value)

            return (
                not q.units
                and value.imag == 0
                and value.real > 0
            )
        except Exception:
            return False

    def raise_factors(factors, power):
        if power.denominator != 1:
            require(
                all(positive(t) for t, _ in factors),
                "Cannot safely distribute a fractional power "
                "over nonpositive or unknown factors."
            )

        return [
            (token, old_power * power)
            for token, old_power in factors
        ]

    def walk(node):
        if isinstance(node, ast.Constant):
            require(
                type(node.value) in (int, float),
                "Invalid numeric factor."
            )

            token = ast.get_source_segment(
                source, node
            ) or str(node.value)

            return [(token, Fraction(1))]

        if isinstance(node, ast.Name):
            token = node.id

            if token.startswith("__derangement_"):
                token = "!" + token.split("_")[-1]

            return [(token, Fraction(1))]

        if isinstance(node, ast.UnaryOp):
            factors = walk(node.operand)

            if isinstance(node.op, ast.USub):
                return [("-1", Fraction(1))] + factors

            if isinstance(node.op, ast.UAdd):
                return factors

        if isinstance(node, ast.BinOp):
            if isinstance(node.op, ast.Mult):
                return walk(node.left) + walk(node.right)

            if isinstance(node.op, ast.Div):
                return walk(node.left) + [
                    (token, -power)
                    for token, power in walk(node.right)
                ]

            if isinstance(node.op, ast.Pow):
                return raise_factors(
                    walk(node.left),
                    exponent(node.right)
                )

        if isinstance(node, ast.Call):
            require(
                isinstance(node.func, ast.Name)
                and len(node.args) == 1
                and not node.keywords,
                "Unsupported function call."
            )

            name = node.func.id

            if name == "sqrt":
                return raise_factors(
                    walk(node.args[0]),
                    Fraction(1, 2)
                )

            if name == "subfact":
                n = exponent(node.args[0])

                require(
                    n.denominator == 1 and n >= 0,
                    "Invalid derangement argument."
                )

                return [(f"!{n.numerator}", Fraction(1))]

            if name in {"zeta", "gamma"}:
                n = exponent(node.args[0])

                require(
                    n.denominator == 1,
                    "Unsupported function argument."
                )

                return [
                    (f"{name}({n.numerator})", Fraction(1))
                ]

            if name in {"Im", "Re"}:
                token = ast.unparse(node)

                require(
                    token in BASE_SYMBOLS,
                    f"Unknown complex constant: {token}"
                )

                return [(token, Fraction(1))]

        raise ValueError(
            "Unsupported closed-form syntax: "
            + ast.unparse(node)
        )

    numerator = []
    denominator = []

    for token, power in walk(tree.body):
        if power == 0:
            continue

        destination = (
            numerator if power > 0 else denominator
        )

        power = abs(power)

        if power == 1:
            destination.append(token)

        elif power.denominator == 1:
            destination.append(
                f"{token}^{power.numerator}"
            )

        else:
            destination.append(
                f"{token}^({power.numerator}/"
                f"{power.denominator})"
            )

    return {
        "numerator": numerator or ["1"],
        "denominator": denominator,
        "structure": expression,
    }


def install_root(recipe, proposed):
    if isinstance(proposed, dict):
        new_root = copy.deepcopy(proposed)
    else:
        new_root = {"id": str(proposed)}

    require(
        bool(new_root.get("id")),
        "Missing proposed root action."
    )

    if root_text(new_root) == root_text(
        recipe["root_transform"]
    ):
        return

    new_root.setdefault(
        "structure",
        str(new_root["id"])
    )

    # Do not inherit a power from the old root.
    recipe["root_transform"] = new_root


def reconstruct(original, transaction):
    require(
        transaction.get("schema") == 1
        and transaction.get("kind")
        == "poster-transaction",
        "Unsupported transaction schema."
    )

    require(
        transaction.get("recipe_sha256")
        == canonical_hash(),
        "Stale transaction: canonical recipe hash differs."
    )

    proposed = copy.deepcopy(original)

    before = {
        str(r["constant_id"]): r
        for r in original
    }

    after = {
        str(r["constant_id"]): r
        for r in proposed
    }

    require(
        len(before) == 288,
        "Canonical poster must contain 288 identities."
    )

    layout = transaction["layout"]

    require(
        len(layout) == 288,
        "Transaction layout must contain all 288 constants."
    )

    ids = set()
    positions = set()
    changed = set()

    for row in layout:
        cid = str(row["id"])

        require(
            cid in before and cid not in ids,
            f"Unknown or duplicate identity: {cid}"
        )

        old = before[cid]
        new = after[cid]

        require(
            int(row["oldNumber"])
            == int(old["recipe_number"]),
            f"Stale recipe number: {cid}"
        )

        position = int(row["newNumber"])
        column = int(row["column"])
        island = int(row["island"])

        require(
            1 <= position <= 288
            and position not in positions,
            f"Invalid or duplicate position: {position}"
        )

        require(
            column == (position - 1) // 36 + 1,
            f"Incorrect column assignment: {cid}"
        )

        require(
            island >= 1,
            f"Invalid group assignment: {cid}"
        )

        ids.add(cid)
        positions.add(position)

        new["recipe_number"] = position
        new["column"] = str(column)
        new["island"] = str(island)

    require(
        ids == set(before)
        and positions == set(range(1, 289)),
        "Incomplete poster layout."
    )

    for change in transaction["changes"]:
        cid = str(change["constant_id"])

        require(
            cid in after and cid not in changed,
            f"Unknown or duplicate equation change: {cid}"
        )

        old = before[cid]
        new = after[cid]

        require(
            int(change["oldNumber"])
            == int(old["recipe_number"]),
            f"Stale change position: {cid}"
        )

        require(
            compact(geometry_text(change["oldGeometry"]))
            == compact(
                geometry_text(old["inversion_geometry"])
            ),
            f"Old geometry no longer matches: {cid}"
        )

        old_root_options = {
            root_text(old["root_transform"]),
            compact(old["root_transform"]["id"]),
        }

        if old["root_transform"].get("structure"):
            old_root_options.add(
                compact(old["root_transform"]["structure"])
            )

        require(
            root_text(change["oldRoot"]) in old_root_options,
            f"Old root no longer matches: {cid}"
        )

        new["inversion_geometry"] = compile_geometry(
            change["inversion_geometry"]
        )

        install_root(
            new,
            change["root_transform"]
        )

        changed.add(cid)

    proposed.sort(
        key=lambda r: int(r["recipe_number"])
    )

    return proposed, changed


def verify_structure(original, proposed, transaction):
    before = groups(original)
    after = groups(proposed)

    population = Counter(
        int(r["column"])
        for r in proposed
    )

    require(
        population == Counter({
            column: 36
            for column in range(1, 9)
        }),
        "Column populations are not balanced."
    )

    new_by_id = {
        str(r["constant_id"]): r
        for r in proposed
    }

    incoming = defaultdict(set)

    for key, members in before.items():
        destinations = {
            group_key(new_by_id[str(r["constant_id"])])
            for r in members
        }

        require(
            len(destinations) == 1,
            f"Original group was split: {key_text(key)}"
        )

        destination = next(iter(destinations))
        incoming[destination].add(key_text(key))

    merge = transaction["plan"].get("merge")

    allowed_merge = (
        {
            str(merge["sourceKey"]),
            str(merge["targetKey"])
        }
        if merge
        else None
    )

    actual_merges = []

    for destination, sources in incoming.items():
        if len(sources) > 1:
            require(
                sources == allowed_merge,
                "Undeclared group consolidation: "
                + ", ".join(sorted(sources))
            )

            actual_merges.append(sources)

    require(
        len(actual_merges) == (1 if merge else 0),
        "Declared consolidation does not match layout."
    )

    for key, members in after.items():
        root_signatures = {
            root_text(r["root_transform"])
            for r in members
        }

        require(
            len(root_signatures) == 1,
            f"Inconsistent roots in group {key_text(key)}"
        )

        positions = sorted(
            int(r["recipe_number"])
            for r in members
        )

        require(
            positions
            == list(range(
                positions[0],
                positions[-1] + 1
            )),
            f"Noncontiguous group: {key_text(key)}"
        )

    polar_before = sum(
        int(key[0]) <= 2
        for key in before
    )

    polar_after = sum(
        int(key[0]) <= 2
        for key in after
    )

    cartesian_before = len(before) - polar_before
    cartesian_after = len(after) - polar_after

    require(
        polar_before == polar_after == 14,
        "Polar group count must remain 14."
    )

    require(
        abs(cartesian_after - 44)
        <= abs(cartesian_before - 44),
        "Cartesian group count moves away from 44."
    )

    print(
        "Polar groups:",
        polar_before, "->", polar_after
    )

    print(
        "Cartesian groups:",
        cartesian_before, "->", cartesian_after
    )

    return {
        "polar_before": polar_before,
        "polar_after": polar_after,
        "cartesian_before": cartesian_before,
        "cartesian_after": cartesian_after,
        "populations": dict(population),
    }


def planck_coverage(recipes):
    javascript = """
import fs from "node:fs";
import {
    planckColumnCoverage
} from "./src/app/288-symmetry-explorer/statistics/parameter-families.js";

const recipes = JSON.parse(
    fs.readFileSync(0, "utf8")
);

const rows = planckColumnCoverage(recipes);

console.log(JSON.stringify(
    rows.map(row => ({
        column: row.column,
        coverage: row.coverage,
        balanced: row.balanced,
        missing: row.missing
    }))
));
"""

    result = subprocess.run(
        [
            "node",
            "--input-type=module",
            "-e",
            javascript
        ],
        cwd=ROOT,
        input=json.dumps(
            recipes,
            ensure_ascii=False,
            default=str
        ),
        text=True,
        capture_output=True,
        check=True
    )

    return json.loads(result.stdout)


def isolated_build(destination, data=None):
    engine_root = destination / "constant_engine"

    shutil.copytree(
        ROOT / "constant_engine/src",
        engine_root / "src",
        ignore=shutil.ignore_patterns("__pycache__")
    )

    (engine_root / "symbols").mkdir(parents=True)
    (engine_root / "recipes").mkdir(parents=True)

    shutil.copy2(
        SYMBOLS,
        engine_root / "symbols/symbols.csv"
    )

    recipe_file = (
        engine_root / "recipes/constants.yaml"
    )

    if data is None:
        shutil.copy2(RECIPES, recipe_file)
    else:
        recipe_file.write_text(
            yaml.safe_dump(
                data,
                allow_unicode=True,
                sort_keys=False
            ),
            encoding="utf-8"
        )

        require(
            yaml.safe_load(
                recipe_file.read_text(encoding="utf-8")
            ) == data,
            "Candidate YAML round-trip failed."
        )

    numerical = (
        destination
        / "src/app/288-symmetry-explorer"
        / "numerical-results.json"
    )

    numerical.parent.mkdir(parents=True)

    log = destination / "build-output.txt"

    print(
        "\n=== ISOLATED BUILD:",
        destination.name.upper(),
        "==="
    )

    with log.open("w", encoding="utf-8") as output:
        process = subprocess.Popen(
            [
                sys.executable,
                "-u",
                str(engine_root / "src/build_all.py")
            ],
            cwd=destination,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1
        )

        for line in process.stdout:
            print(line, end="", flush=True)
            output.write(line)

        require(
            process.wait() == 0,
            f"Numerical engine failed. See {log}"
        )

    require(
        numerical.exists(),
        "No complete numerical export was generated."
    )

    result = json.loads(
        numerical.read_text(encoding="utf-8")
    )

    require(
        result["count"] == 288
        and len(result["records"]) == 288,
        "Isolated build did not produce 288 records."
    )

    require(
        result["sha256"]
        == hashlib.sha256(
            recipe_file.read_text(
                encoding="utf-8"
            ).encode("utf-8")
        ).hexdigest(),
        "Isolated numerical source hash mismatch."
    )

    return result


def reference(recipe):
    match = engine._CODATA_RE.fullmatch(
        str(recipe["expected_value"]).strip()
    )

    require(
        match is not None,
        f"Invalid reference: {recipe['constant_id']}"
    )

    mantissa = match.group("mant")

    exp = int(
        match.group("exp")
        or match.group("exp2")
        or match.group("exp3")
        or "0"
    )

    value = Decimal(mantissa).scaleb(exp)

    uncertainty = match.group("unc")

    if uncertainty is None:
        return value, None

    decimals = (
        len(mantissa.split(".")[1])
        if "." in mantissa
        else 0
    )

    return (
        value,
        Decimal(uncertainty).scaleb(exp - decimals)
    )


def numerical_quality(recipe, record):
    with localcontext() as context:
        context.prec = 100

        value = Decimal(record["computed_precise"])
        ref, uncertainty = reference(recipe)

        require(
            value.is_finite() and ref.is_finite(),
            "Nonfinite numerical result."
        )

        kind = engine.expected_kind_of(recipe)

        if kind != "exact":
            require(
                uncertainty is not None
                and uncertainty > 0,
                "Measured constant lacks valid uncertainty."
            )

            residual = (value - ref) / uncertainty

            return {
                "kind": "measured",
                "residual": str(residual),
                "error": abs(residual),
                "pass": abs(residual) <= SIGMA_LIMIT
            }

        digits = "".join(
            ch for ch in str(
                recipe.get("expected_digits", "")
            )
            if ch.isdigit()
        )

        require(
            bool(digits),
            "Exact constant lacks reference digits."
        )

        exp = abs(ref).adjusted() if ref else 0

        step = Decimal(1).scaleb(
            exp - len(digits) + 1
        )

        prefix = Decimal(digits) * step

        if ref < 0:
            prefix = -prefix

        error = abs(value - prefix) / step

        classification = (
            "full" if error < 1
            else "almost" if error < 10
            else "fail"
        )

        return {
            "kind": "exact",
            "classification": classification,
            "error": error,
            "pass": error < 10
        }


def compare(original, baseline, candidate, changed):
    a = baseline["records"]
    b = candidate["records"]

    require(
        set(a) == set(b),
        "Numerical constant identities differ."
    )

    rows = []

    for recipe in original:
        cid = str(recipe["constant_id"])

        old = numerical_quality(recipe, a[cid])
        new = numerical_quality(recipe, b[cid])

        difference = (
            Decimal(b[cid]["computed_precise"])
            - Decimal(a[cid]["computed_precise"])
        )

        improved = new["error"] < old["error"]
        regressed = new["error"] > old["error"]

        rows.append({
            "id": cid,
            "oldNumber": a[cid]["recipe_number"],
            "newNumber": b[cid]["recipe_number"],
            "directChange": cid in changed,
            "numericalChange": str(difference),
            "before": old,
            "after": new,
            "improved": improved,
            "regressed": regressed,
            "newFailure": old["pass"] and not new["pass"],
        })

    return rows


def report(rows):
    measured = [
        r for r in rows
        if r["after"]["kind"] == "measured"
    ]

    exact = [
        r for r in rows
        if r["after"]["kind"] == "exact"
    ]

    print("\n=== NUMERICAL COMPARISON ===")

    for name, subset in [
        ("Measured", measured),
        ("Exact", exact)
    ]:
        before = sum(
            r["before"]["pass"] for r in subset
        )

        after = sum(
            r["after"]["pass"] for r in subset
        )

        print(
            f"{name} passing: "
            f"{before}/{len(subset)} -> "
            f"{after}/{len(subset)}"
        )

    print(
        "Maximum measured |sigma|:",
        f"{max(r['before']['error'] for r in measured):.6f}",
        "->",
        f"{max(r['after']['error'] for r in measured):.6f}"
    )

    print(
        "Improved:",
        sum(r["improved"] for r in rows)
    )

    print(
        "Regressed:",
        sum(r["regressed"] for r in rows)
    )

    print(
        "New acceptance failures:",
        sum(r["newFailure"] for r in rows)
    )

    print("\n=== AFFECTED CONSTANTS ===")

    for row in rows:
        if (
            not row["directChange"]
            and Decimal(row["numericalChange"]) == 0
        ):
            continue

        a = row["before"]
        b = row["after"]

        status = (
            "DIRECT"
            if row["directChange"]
            else "DOWNSTREAM"
        )

        if b["kind"] == "measured":
            before = Decimal(a["residual"])
            after = Decimal(b["residual"])

            comparison = (
                f"{before:+.6f} sigma -> "
                f"{after:+.6f} sigma"
            )
        else:
            comparison = (
                f"{a['classification']} -> "
                f"{b['classification']}; "
                f"last-digit error "
                f"{a['error']:.6g} -> "
                f"{b['error']:.6g}"
            )

        print(
            f"{row['oldNumber']:03} -> "
            f"{row['newNumber']:03} "
            f"{row['id']} | {status} | "
            f"{comparison}"
        )

    return all(
        r["after"]["pass"] for r in rows
    )


def self_test():
    result = compile_geometry(
        "-sqrt(14)*(18/V_5_2)"
    )

    require(
        "V_5_2" in result["denominator"],
        "Knot volume extraction failed."
    )

    require(
        "18" in result["numerator"],
        "Planck divisor extraction failed."
    )

    result = compile_geometry(
        "-32/!5"
    )

    require(
        "!5" in result["denominator"],
        "Derangement factor extraction failed."
    )

    result = compile_geometry(
        "253*C_U/9"
    )

    require(
        "C_U" in result["numerator"]
        and "9" in result["denominator"],
        "Named parameter extraction failed."
    )

    try:
        compile_geometry("unknown_function(2)")
    except ValueError:
        pass
    else:
        raise AssertionError(
            "Unsupported expression was accepted."
        )

    print("PASS: Executable geometry reconstruction.")
    print("PASS: Radical extraction.")
    print("PASS: Knot volume preservation.")
    print("PASS: Derangement preservation.")
    print("PASS: Unsupported expressions rejected.")


def main():
    parser = argparse.ArgumentParser()

    mode = parser.add_mutually_exclusive_group(
        required=True
    )

    mode.add_argument(
        "--self-test",
        action="store_true"
    )

    mode.add_argument(
        "--baseline",
        action="store_true"
    )

    mode.add_argument(
        "--clipboard",
        action="store_true"
    )

    mode.add_argument(
        "--transaction",
        type=Path
    )

    args = parser.parse_args()

    if args.self_test:
        self_test()
        return

    protected = {
        path: digest(path)
        for path in [
            RECIPES,
            SNAPSHOT,
            SYMBOLS,
            GENERATED
        ]
    }

    archive = (
        Path.home()
        / "physics-monastery-validations"
        / datetime.now().strftime(
            "%Y%m%d-%H%M%S-%f"
        )
    )

    archive.mkdir(parents=True)

    try:
        canonical = yaml.safe_load(
            RECIPES.read_text(encoding="utf-8")
        )

        original = canonical["constants"]

        existing = json.loads(
            SNAPSHOT.read_text(encoding="utf-8")
        )

        require(
            existing["sha256"] == canonical_hash(),
            "Current Explorer numerical snapshot is stale."
        )

        transaction = None
        proposed = None
        changed = set()
        structural = None

        if not args.baseline:
            raw = (
                subprocess.check_output(
                    ["pbpaste"],
                    text=True
                )
                if args.clipboard
                else args.transaction.read_text(
                    encoding="utf-8"
                )
            )

            transaction = json.loads(raw)

            (archive / "transaction.json").write_text(
                raw,
                encoding="utf-8"
            )

            proposed, changed = reconstruct(
                original,
                transaction
            )

            structural = verify_structure(
                original,
                proposed,
                transaction
            )

            coverage = planck_coverage(proposed)

            require(
                all(row["balanced"] for row in coverage),
                "Proposed poster violates Planck coverage."
            )

            structural["planck"] = coverage

            print("PASS: Complete poster layout verified.")
            print("PASS: Whole-group membership preserved.")
            print("PASS: Group root consistency verified.")
            print("PASS: Planck column coverage verified.")

        baseline = isolated_build(
            archive / "baseline"
        )

        require(
            set(existing["records"])
            == set(baseline["records"]),
            "Baseline identities differ from live snapshot."
        )

        for cid, record in baseline["records"].items():
            require(
                Decimal(record["computed_precise"])
                == Decimal(
                    existing["records"][cid]["computed_precise"]
                ),
                f"Baseline numerical mismatch: {cid}"
            )

        print(
            "\nPASS: Isolated baseline reproduces "
            "all 288 current numerical predictions."
        )

        if args.baseline:
            print(
                "PASS: Independent high-precision "
                "validation environment is operational."
            )

        else:
            candidate_data = copy.deepcopy(canonical)
            candidate_data["constants"] = proposed

            candidate = isolated_build(
                archive / "candidate",
                candidate_data
            )

            rows = compare(
                original,
                baseline,
                candidate,
                changed
            )

            accepted = report(rows)

            validation = {
                "schema": 1,
                "source_sha256": canonical_hash(),
                "candidate_sha256": candidate["sha256"],
                "structural": structural,
                "numerical_rebuild_complete": True,
                "acceptance_threshold_sigma": "5.5",
                "all_constants_accepted": accepted,
                "records": rows,
            }

            (archive / "validation-report.json").write_text(
                json.dumps(
                    validation,
                    ensure_ascii=False,
                    indent=2,
                    default=str
                ) + "\n",
                encoding="utf-8"
            )

            print("\n=== VALIDATION RESULT ===")

            if accepted:
                print(
                    "PASS: Complete poster satisfies "
                    "numerical acceptance criteria."
                )
            else:
                print(
                    "EXCEPTION: Complete poster rebuilt, "
                    "but numerical acceptance criteria "
                    "were not satisfied."
                )

            print(
                "No proposed changes have been adopted."
            )

    finally:
        for path, original_digest in protected.items():
            require(
                digest(path) == original_digest,
                f"Protected canonical file changed: {path}"
            )

        print(
            "\nPASS: Canonical recipes, symbols, "
            "and numerical snapshot unchanged."
        )

        print("VALIDATION ARCHIVE:", archive)


if __name__ == "__main__":
    main()
