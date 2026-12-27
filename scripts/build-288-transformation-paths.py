from pathlib import Path
from collections import defaultdict, deque
import json

folder = Path("constant_engine/analysis")

parsed = json.loads(
    (folder / "288-parsed-root-transforms.json").read_text()
)
bridges = json.loads(
    (folder / "288-cross-column-bridges.json").read_text()
)
coverage = json.loads(
    (folder / "288-complete-root-bridge-coverage.json").read_text()
)

hashes = {
    parsed["source_sha256"],
    bridges["source_sha256"],
    coverage["source_sha256"]
}

if len(hashes) != 1:
    raise SystemExit("STOP: Source versions differ.")

families = parsed["groups"]

if len(families) != 30:
    raise SystemExit("STOP: Expected exactly 30 families.")

expected_excluded = {
    34, 35, 36, 185, 186,
    192, 193, 194, 195, 196, 197, 198,
    219, 220, 221, 222, 223
}

if set(parsed["unlocked_targets_excluded"]) != expected_excluded:
    raise SystemExit("STOP: Unexpected unlocked targets.")

# This first graph treats syntactically identical
# expressions as the same node, ignoring whitespace.
# Algebraic simplification is NOT performed here.
def canonical(expression):
    return "".join(str(expression).split())

graph = defaultdict(list)
nodes = {}
family_nodes = []
edges = []

def expression_node(expression):
    key = "E:" + canonical(expression)
    nodes[key] = {
        "type": "expression",
        "expression": canonical(expression)
    }
    return key

def connect(a, b, cost, evidence):
    graph[a].append((b, cost, evidence))
    graph[b].append((a, cost, evidence))
    edges.append({
        "source": a,
        "target": b,
        "cost": cost,
        "evidence": evidence
    })

for index, family in enumerate(families):
    fid = f"F:{index + 1}"
    nodes[fid] = {
        "type": "family",
        "column": family["column"],
        "recipe_numbers": family["recipe_numbers"],
        "written_forms": family["written_forms"]
    }
    family_nodes.append(fid)

    for expression in family["written_forms"]:
        eid = expression_node(expression)
        connect(fid, eid, 0, {
            "type": "family_representation",
            "justification": "Recorded expression"
        })

registered = [
    {
        "lhs": item["lhs"],
        "rhs": item["rhs"],
        "kind": "quartic_or_algebraic",
        "derivation": item["derivation"],
        "condition": "See original bridge registry"
    }
    for item in bridges["bridges"]
]

registered += [
    {
        "lhs": item["lhs"],
        "rhs": item["rhs"],
        "kind": item["kind"],
        "derivation": item["derivation"],
        "condition": item["branch"]
    }
    for item in coverage["new_polar_bridges"]
]

assert len(registered) == 35

active_bridges = 0
trivial_bridges = 0

for item in registered:
    lhs = expression_node(item["lhs"])
    rhs = expression_node(item["rhs"])

    if lhs == rhs:
        trivial_bridges += 1
        continue

    connect(lhs, rhs, 1, {
        "type": "verified_registered_bridge",
        "kind": item["kind"],
        "derivation": item["derivation"],
        "condition": item["condition"]
    })
    active_bridges += 1

# Zero-cost family attachments, one-cost mathematical
# transformations. This is a 0-1 shortest-path search.
def shortest_paths(start):
    distance = {start: 0}
    previous = {}
    queue = deque([start])

    while queue:
        current = queue.popleft()

        for neighbor, cost, evidence in graph[current]:
            candidate = distance[current] + cost

            if (
                neighbor not in distance
                or candidate < distance[neighbor]
            ):
                distance[neighbor] = candidate
                previous[neighbor] = (
                    current, evidence
                )

                if cost == 0:
                    queue.appendleft(neighbor)
                else:
                    queue.append(neighbor)

    return distance, previous

def recover_path(start, end, previous):
    path = []
    current = end

    while current != start:
        parent, evidence = previous[current]

        if evidence["type"] == "verified_registered_bridge":
            path.append({
                "from": nodes[parent].get("expression"),
                "to": nodes[current].get("expression"),
                "derivation": evidence["derivation"],
                "condition": evidence["condition"],
                "kind": evidence["kind"]
            })

        current = parent

    return list(reversed(path))

results = []
connected_pairs = []
unreachable_pairs = 0

for i, start in enumerate(family_nodes):
    distance, previous = shortest_paths(start)
    neighbors = []

    for j, end in enumerate(family_nodes):
        if i == j:
            continue

        if end not in distance:
            if j > i:
                unreachable_pairs += 1
            continue

        steps = distance[end]
        path = recover_path(start, end, previous)

        neighbors.append({
            "family": j + 1,
            "column": nodes[end]["column"],
            "steps": steps,
            "path": path
        })

        if j > i:
            connected_pairs.append({
                "source_family": i + 1,
                "target_family": j + 1,
                "steps": steps,
                "path": path
            })

    neighbors.sort(
        key=lambda item: (
            item["steps"],
            item["column"],
            item["family"]
        )
    )

    results.append({
        "family": i + 1,
        "column": nodes[start]["column"],
        "recipes": nodes[start]["recipe_numbers"],
        "forms": nodes[start]["written_forms"],
        "reachable_families": len(neighbors),
        "neighbors": neighbors
    })

assert (
    len(connected_pairs) + unreachable_pairs
    == 30 * 29 // 2
)

# Connected components include expression nodes as
# well as families; count only components containing
# at least one locked equation family.
seen = set()
components = []

for start in family_nodes:
    if start in seen:
        continue

    stack = [start]
    members = []

    while stack:
        node = stack.pop()

        if node in seen:
            continue

        seen.add(node)

        if node.startswith("F:"):
            members.append(int(node.split(":")[1]))

        for neighbor, _, _ in graph[node]:
            if neighbor not in seen:
                stack.append(neighbor)

    components.append(sorted(members))

components.sort(key=lambda x: (-len(x), x[0]))

result = {
    "schema": 1,
    "source_sha256": parsed["source_sha256"],
    "method": (
        "0-1 shortest paths across recorded expressions "
        "and registered mathematical bridges"
    ),
    "scope": {
        "automatic_rewriting": False,
        "syntactic_normalization_only": True,
        "no_unregistered_identities": True,
        "unlocked_right_sides_excluded": sorted(expected_excluded)
    },
    "summary": {
        "families": 30,
        "registered_bridges": len(registered),
        "nontrivial_bridges": active_bridges,
        "trivial_bridges_skipped": trivial_bridges,
        "connected_family_pairs": len(connected_pairs),
        "unreachable_family_pairs": unreachable_pairs,
        "connected_components": len(components)
    },
    "components": components,
    "family_results": results,
    "connected_pairs": connected_pairs
}

output = folder / "288-transformation-paths.json"
report = folder / "288-transformation-paths.md"

lines = [
    "# Mathematical transformation paths",
    "",
    f"- Root families: 30",
    f"- Registered bridges: {len(registered)}",
    f"- Nontrivial bridges: {active_bridges}",
    f"- Trivial bridges excluded: {trivial_bridges}",
    f"- Connected family pairs: {len(connected_pairs)}",
    f"- Unreachable pairs: {unreachable_pairs}",
    f"- Connected components: {len(components)}",
    "",
    "## Connected components",
    ""
]

for index, component in enumerate(components, 1):
    cols = sorted({
        nodes[family_nodes[n-1]]["column"]
        for n in component
    })

    lines.append(
        f"- Component {index}: "
        f"{len(component)} families; "
        f"columns {cols}; "
        f"family IDs {component}"
    )

lines += [
    "",
    "## Reachability by family",
    ""
]

for item in results:
    lines.append(
        f"- Family {item['family']} "
        f"(column {item['column']}): "
        f"{item['reachable_families']} other families reachable"
    )

lines += [
    "",
    "## Example shortest documented paths",
    ""
]

for pair in sorted(
    connected_pairs,
    key=lambda item: (
        item["steps"],
        item["source_family"],
        item["target_family"]
    )
)[:15]:
    lines.append(
        f"### Family {pair['source_family']} to "
        f"{pair['target_family']} — "
        f"{pair['steps']} transformation(s)"
    )
    lines.append("")

    for step in pair["path"]:
        lines.append(
            f"- `{step['from']}` → `{step['to']}`"
        )
        lines.append(
            f"  - Justification: {step['derivation']}"
        )
        lines.append(
            f"  - Condition: {step['condition']}"
        )

    lines.append("")

lines += [
    "## Limitations",
    "",
    "Unreachable means no path in the current registry,",
    "not mathematical unrelatedness.",
    "Path length counts registered transformations.",
    "It is not yet a calibrated geometric-distance metric.",
    "No equations have been changed.",
    ""
]

output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)
report.write_text(
    "\n".join(lines), encoding="utf-8"
)

print("PASS: 30 root families indexed")
print(f"PASS: {len(registered)} bridge records examined")
print(f"Nontrivial bridges: {active_bridges}")
print(f"Connected family pairs: {len(connected_pairs)}")
print(f"Unreachable family pairs: {unreachable_pairs}")
print(f"Connected components: {len(components)}")
print("PASS: Shortest documented derivation paths recorded")
print("PASS: No unverified identities added")
print("PASS: 17 unlocked sides excluded")
print("PASS: No recipes or locks modified")
print("Created:", output)
print("Created:", report)
