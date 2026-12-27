#!/usr/bin/env python3
import ast
import csv
import json
import re
from pathlib import Path
import mpmath as mp

mp.mp.dps = 90

root = Path(__file__).resolve().parents[2]
recipes_path = root / "constant_engine/recipes/constants.yaml"
symbols_path = root / "constant_engine/symbols/symbols.csv"
output_path = root / "src/app/private/wolfram/root-actions.json"

if not recipes_path.is_file() or not symbols_path.is_file():
    raise SystemExit("STOP: Engine recipes or symbols CSV missing.")

recipes = recipes_path.read_text(encoding="utf-8")
source_actions = re.findall(
    r'root_transform:\s*\{\s*id:\s*"([^"]+)"',
    recipes
)

if len(source_actions) != 288:
    raise SystemExit(
        f"STOP: Expected 288 root transforms; found {len(source_actions)}."
    )

names = {}

with symbols_path.open(encoding="utf-8-sig", newline="") as f:
    for row in csv.DictReader(f):
        if not row["token"].startswith("zhe_"):
            continue

        s = row["value"].strip()
        match = re.fullmatch(
            r'([+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?)'
            r'([+-](?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?)j',
            s
        )

        names[row["token"]] = (
            mp.mpc(mp.mpf(match.group(1)), mp.mpf(match.group(2)))
            if match else mp.mpc(mp.mpf(s))
        )

required = {
    "zhe_1", "zhe_2", "zhe_3",
    "zhe_4", "zhe_r", "zhe_theta"
}

if not required.issubset(names):
    raise SystemExit("STOP: Root symbols missing from symbols.csv.")


def evaluate(source):
    expression = ast.parse(
        source.replace("^", "**"),
        mode="eval"
    )

    def walk(n):
        if isinstance(n, ast.Expression):
            return walk(n.body)

        if isinstance(n, ast.Constant) and type(n.value) in (int, float):
            return mp.mpf(str(n.value))

        if isinstance(n, ast.Name) and n.id in names:
            return names[n.id]

        if isinstance(n, ast.UnaryOp) and isinstance(
            n.op, (ast.UAdd, ast.USub)
        ):
            v = walk(n.operand)
            return -v if isinstance(n.op, ast.USub) else v

        if (
            isinstance(n, ast.Call)
            and isinstance(n.func, ast.Name)
            and n.func.id in ("Re", "Im")
            and len(n.args) == 1
            and not n.keywords
        ):
            value = walk(n.args[0])

            if n.func.id == "Re":
                return mp.re(value)

            return mp.im(value)

        if isinstance(n, ast.BinOp):
            a, b = walk(n.left), walk(n.right)

            if isinstance(n.op, ast.Add):
                return a + b
            if isinstance(n.op, ast.Sub):
                return a - b
            if isinstance(n.op, ast.Mult):
                return a * b
            if isinstance(n.op, ast.Div):
                return a / b
            if isinstance(n.op, ast.Pow):
                return a ** b

        raise ValueError(f"Unsupported root expression: {source}")

    return walk(expression)


def pretty(s):
    s = s.replace("zhe_theta", "жθ").replace("zhe_r", "жᵣ")

    for digit, sub in [
        ("1", "₁"), ("2", "₂"), ("3", "₃"), ("4", "₄")
    ]:
        s = s.replace("zhe_" + digit, "ж" + sub)

    for digit, sup in [
        ("2", "²"), ("3", "³"), ("4", "⁴"),
        ("6", "⁶"), ("8", "⁸")
    ]:
        s = s.replace("^" + digit, sup)

    return re.sub(
        r"\s*([+*-])\s*",
        lambda m: " " + {
            "+": "+", "-": "−", "*": "·"
        }[m.group(1)] + " ",
        s
    )


def group(expr):
    if "zhe_r" in expr or "zhe_theta" in expr:
        return "Polar powers"

    if ("+" in expr or "-" in expr) and "^2" in expr:
        return "Quadrances"

    if "+" in expr or "-" in expr:
        return "Root sums and differences"

    return "Root products"



# =====================================================
# CLOSED-FORM ADMISSIBLE TRIPLE-PRODUCT COMPLETION
#
# Explicit generation mode.
# Preserve existing IDs, indices and numerical values.
# Admit only real or purely imaginary root actions.
# =====================================================

def complete_closed_form_triples():

    destination = (
        root
        / "src/app/closed-forms/_components/root-actions.json"
    )

    existing = json.loads(
        destination.read_text(encoding="utf-8")
    )

    ids = {entry["id"] for entry in existing}

    if len(ids) != len(existing):
        raise ValueError("Duplicate existing root IDs.")

    families = (
        (1, 3, 4),
        (2, 3, 4),
        (1, 2, 3),
        (1, 2, 4),
    )

    subscripts = "₀₁₂₃₄₅₆₇₈₉"
    superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹"

    additions = []
    excluded = []

    print("\n=== TRIPLE-PRODUCT AXIS AUDIT ===")

    for selected in families:

        # The 234 family is limited to powers 1 and 2.
        # Higher powers exceed our useful search scale.
        max_power = 2 if selected == (2, 3, 4) else 8

        for power in range(1, max_power + 1):

            expression = "*".join(
                f"zhe_{j}" +
                (f"^{power}" if power > 1 else "")
                for j in selected
            )

            value = evaluate(expression)

            scale = abs(value)

            if scale == 0:
                print("EXCLUDED: Zero action", expression)
                continue

            tolerance = scale * mp.mpf("1e-55")

            label = " · ".join(
                "ж" + subscripts[j] +
                (superscripts[power] if power > 1 else "")
                for j in selected
            )

            entry = {
                "id": expression,
                "label": label,
                "group": "Root products",
            }

            if abs(value.imag) <= tolerance:

                entry.update({
                    "value": mp.nstr(value.real, 65),
                    "kind": "real",
                })

            elif abs(value.real) <= tolerance:

                entry.update({
                    "value": None,
                    "imagValue": mp.nstr(value.imag, 65),
                    "kind": "imaginary",
                })

            else:

                excluded.append(expression)

                print(
                    f"EXCLUDED: {expression} | "
                    f"complex | {mp.nstr(value, 14)}"
                )

                continue

            if expression in ids:

                previous = next(
                    item for item in existing
                    if item["id"] == expression
                )

                if previous["kind"] != entry["kind"]:
                    raise ValueError(
                        f"Existing axis mismatch: {expression}"
                    )

                field = (
                    "imagValue"
                    if entry["kind"] == "imaginary"
                    else "value"
                )

                old = mp.mpf(previous[field])
                new = mp.mpf(entry[field])

                if abs(old-new) > (
                    mp.mpf("1e-48") * abs(new)
                ):
                    raise ValueError(
                        f"Existing numerical mismatch: "
                        f"{expression}"
                    )

                print(
                    f"EXISTING: {expression} | "
                    f"{entry['kind']}"
                )

                continue

            additions.append(entry)
            ids.add(expression)

            print(
                f"ADDED: {expression} | "
                f"{entry['kind']} | "
                f"{mp.nstr(value, 18)}"
            )

    updated = existing + additions

    assert updated[:len(existing)] == existing

    assert len({
        entry["id"] for entry in updated
    }) == len(updated)

    print("\n=== ROOT VOCABULARY SUMMARY ===")
    print("Triple products examined: 26")
    print("Off-axis actions excluded:", len(excluded))
    print("Existing dropdown entries:", len(existing))
    print("New dropdown entries:", len(additions))
    print("Total dropdown entries:", len(updated))

    temporary = destination.with_name(
        destination.name + ".tmp"
    )

    temporary.write_text(
        json.dumps(
            updated,
            ensure_ascii=False,
            indent=2
        ) + "\n",
        encoding="utf-8"
    )

    temporary.replace(destination)

    print("PASS: Existing IDs and indices preserved.")
    print("PASS: Existing numerical values preserved.")
    print("UPDATED:", destination)


import sys

if "--closed-forms-triples" in sys.argv:

    complete_closed_form_triples()
    raise SystemExit(0)



# =====================================================
# CANONICAL TRIPLE-ROOT PROJECTIONS
#
# Only columns 4, 6 and 8.
#
# Re and Im are both signed real scalar actions.
# Preserve the parent matrix expression.
# =====================================================

def projected_triple_actions():

    actions = []

    subscripts = "₀₁₂₃₄₅₆₇₈₉"
    superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹"

    def root_token(index, power):

        return (
            f"zhe_{index}"
            + (
                f"^{power}"
                if power != 1
                else ""
            )
        )

    def root_label(index, power):

        return (
            "ж" + subscripts[index]
            + (
                superscripts[power]
                if power != 1
                else ""
            )
        )

    def add_pair(
        column,
        parent,
        parent_label,
        group_name,
        power
    ):

        parent_value = evaluate(parent)

        for projection in ("Re", "Im"):

            expression = (
                f"{projection}({parent})"
            )

            value = evaluate(expression)

            expected = (
                mp.re(parent_value)
                if projection == "Re"
                else mp.im(parent_value)
            )

            assert value == expected

            assert mp.im(value) == 0

            if not mp.isfinite(value):
                raise ValueError(
                    f"Nonfinite projection: {expression}"
                )

            if value == 0:
                raise ValueError(
                    f"Zero projection: {expression}"
                )

            actions.append({
                "id": expression,
                "label": (
                    f"{projection}({parent_label})"
                ),
                "group": group_name,
                "kind": "real",
                "value": mp.nstr(value, 65),
                "column": column,
                "projection": projection,
                "parentExpression": parent,
                "matrixPower": power,
                "rootPartCount": 3,
            })

    # Column 4:
    # Project AFTER taking the triple-product power.

    for power in range(1, 9):

        parent = "*".join(
            root_token(j, power)
            for j in (1, 2, 3)
        )

        label = " · ".join(
            root_label(j, power)
            for j in (1, 2, 3)
        )

        add_pair(
            4,
            parent,
            label,
            "Root products",
            power
        )

    # Columns 6 and 8:
    # Project the linear and quadratic triple traces.

    for column, power, group_name in (
        (6, 1, "Root sums and differences"),
        (8, 2, "Quadrances"),
    ):

        for j in (1, 2):

            parent = (
                root_token(j, power)
                + "+"
                + root_token(3, power)
                + "-"
                + root_token(4, power)
            )

            label = (
                root_label(j, power)
                + " + "
                + root_label(3, power)
                + " − "
                + root_label(4, power)
            )

            add_pair(
                column,
                parent,
                label,
                group_name,
                power
            )

    assert len(actions) == 24

    assert len({
        item["id"] for item in actions
    }) == 24

    return actions


def append_projected_triples(entries):
    """
    Direct-root search vocabulary.

    Projected actions remain archived in the
    symmetry engine but are not searched.

    Include both first-order polar actions.
    """

    result = [
        item for item in entries
        if item.get("projection") not in ("Re", "Im")
    ]

    known = {item["id"] for item in result}

    for identifier in ("zhe_theta", "zhe_r"):

        if identifier in known:
            continue

        value = evaluate(identifier)

        assert abs(value.imag) < mp.mpf("1e-55")

        result.append({
            "id": identifier,
            "label": pretty(identifier),
            "group": group(identifier),
            "value": mp.nstr(value.real, 65),
            "kind": "real"
        })

    return result


if "--closed-forms-projections" in __import__("sys").argv:

    destination = (
        root
        / "src/app/closed-forms/_components/root-actions.json"
    )

    existing = json.loads(
        destination.read_text(encoding="utf-8")
    )

    updated = append_projected_triples(existing)

    assert updated[:len(existing)] == existing

    temporary = destination.with_name(
        destination.name + ".tmp"
    )

    temporary.write_text(
        json.dumps(
            updated,
            ensure_ascii=False,
            indent=2
        ) + "\n",
        encoding="utf-8"
    )

    temporary.replace(destination)

    print("\n=== PROJECTED TRIPLE ACTIONS ===")

    print("Existing options:", len(existing))
    print("Added options:", len(updated)-len(existing))
    print("Total options:", len(updated))

    print("PASS: Existing root indices preserved.")
    print("PASS: Existing numerical values preserved.")

    raise SystemExit(0)


normalized = {}

for expression in source_actions:
    key = re.sub(r"\s+", "", expression)
    normalized.setdefault(key, expression)

group_order = [
    "Polar powers",
    "Quadrances",
    "Root sums and differences",
    "Root products"
]

options = []

for key, expression in sorted(
    normalized.items(),
    key=lambda item: (
        group_order.index(group(item[1])),
        item[0]
    )
):
    value = evaluate(expression)
    tolerance = mp.mpf("1e-55") * max(mp.mpf(1), abs(value))

    base = {
        "id": key,
        "label": pretty(expression),
        "group": group(expression)
    }

    if abs(value.imag) <= tolerance:
        options.append({
            **base,
            "value": mp.nstr(value.real, 65),
            "kind": "real"
        })

    elif abs(value.real) <= tolerance:
        options.append({
            **base,
            "label": base["label"] + " (imaginary)",
            "value": None,
            "kind": "imaginary"
        })

        for prefix, sign in [("i × ", -1), ("−i × ", 1)]:
            options.append({
                "id": (
                    "i*" if sign == -1 else "-i*"
                ) + "(" + key + ")",
                "label": prefix + "(" + base["label"] + ")",
                "group": base["group"],
                "value": mp.nstr(sign * value.imag, 65),
                "kind": "real"
            })

    else:
        options.append({
            **base,
            "label": base["label"] + " (complex)",
            "value": None,
            "kind": "complex"
        })

options = append_projected_triples(options)

output_path.parent.mkdir(parents=True, exist_ok=True)
temporary = output_path.with_name(output_path.name + ".tmp")

temporary.write_text(
    json.dumps(options, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8"
)
temporary.replace(output_path)

print(f"PASS: {len(source_actions)} recipes inspected.")
print(f"PASS: {len(normalized)} distinct root actions.")
print(f"PASS: {len(options)} dropdown options.")
print("UPDATED:", output_path)
