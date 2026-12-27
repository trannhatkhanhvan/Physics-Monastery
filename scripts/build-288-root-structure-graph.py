from pathlib import Path
from collections import defaultdict, deque
import ast
import json

directory = Path("constant_engine/analysis")

parsed = json.loads(
    (directory / "288-parsed-root-transforms.json").read_text()
)
paths = json.loads(
    (directory / "288-transformation-paths.json").read_text()
)

if parsed["source_sha256"] != paths["source_sha256"]:
    raise SystemExit("STOP: Source versions differ.")

families = parsed["groups"]

if len(families) != 30:
    raise SystemExit("STOP: Expected 30 root families.")

expected_unlocked = {
    34, 35, 36, 185, 186,
    192, 193, 194, 195, 196, 197, 198,
    219, 220, 221, 222, 223
}

if set(parsed["unlocked_targets_excluded"]) != expected_unlocked:
    raise SystemExit("STOP: Approved search permissions differ.")

root_names = {
    "zhe_1", "zhe_2", "zhe_3", "zhe_4",
    "zhe_r", "zhe_theta"
}

# These are structural concepts, not assertions
# that the expressions attached to them are equal.
concepts = {
    "real_root_pair": {
        "kind": "shared_root_construction",
        "roots": ["zhe_1", "zhe_2"]
    },
    "complex_conjugate_pair": {
        "kind": "shared_root_construction",
        "roots": ["zhe_3", "zhe_4"]
    }
}

def inspect_expression(expression):
    tree = ast.parse(
        expression.replace("^", "**"), mode="eval"
    )

    permitted = (
        ast.Expression, ast.BinOp, ast.UnaryOp,
        ast.Name, ast.Constant,
        ast.Add, ast.Sub, ast.Mult, ast.Pow,
        ast.UAdd, ast.USub, ast.Load
    )

    for node in ast.walk(tree):
        if not isinstance(node, permitted):
            raise ValueError(
                f"Unsupported syntax in {expression}: "
                f"{type(node).__name__}"
            )

    used = {
        node.id for node in ast.walk(tree)
        if isinstance(node, ast.Name)
    }

    unknown = used - root_names

    if unknown:
        raise ValueError(
            f"Unknown root symbols: {sorted(unknown)}"
        )

    return used

def structural_features(roots):
    features = set()

    if {"zhe_1", "zhe_2"} <= roots:
        features.add("real_root_pair")

    if {"zhe_3", "zhe_4"} <= roots:
        features.add("complex_conjugate_pair")

    # This is a shared geometric origin.
    # It does not equate radius and angle.
    if "zhe_r" in roots or "zhe_theta" in roots:
        features.add("complex_conjugate_pair")

    return features

nodes = {}
adjacency = defaultdict(list)
edges = []

def add_edge(a, b, relation, justification):
    if a == b:
        return

    entry = {
        "source": a,
        "target": b,
        "relation": relation,
        "justification": justification,
        "asserts_equality": False
    }

    edges.append(entry)
    adjacency[a].append((b, entry))
    adjacency[b].append((a, entry))

for name, item in concepts.items():
    nodes["C:" + name] = {
        "kind": "geometric_concept",
        **item
    }

for name in sorted(root_names):
    nodes["R:" + name] = {
        "kind": "root_symbol",
        "symbol": name
    }

for index, family in enumerate(families, 1):
    fid = f"F:{index}"
    forms = family["written_forms"]

    supports = [inspect_expression(form) for form in forms]

    if not supports:
        raise AssertionError(f"Empty family {index}")

    if any(s != supports[0] for s in supports[1:]):
        raise AssertionError(
            f"Inconsistent root constituents in family {index}"
        )

    roots = supports[0]
    features = structural_features(roots)

    nodes[fid] = {
        "kind": "equation_family",
        "column": family["column"],
        "recipes": family["recipe_numbers"],
        "forms": forms,
        "root_support": sorted(roots),
        "geometric_concepts": sorted(features)
    }

    for name in sorted(roots):
        add_edge(
            fid,
            "R:" + name,
            "contains_root_symbol",
            "Root occurs in the parsed expression"
        )

    for name in sorted(features):
        add_edge(
            fid,
            "C:" + name,
            "uses_geometric_construction",
            "Uses the indicated root pair or its polar coordinates"
        )

family_ids = [f"F:{i}" for i in range(1, 31)]

def shortest_structural_path(start, goal):
    queue = deque([start])
    previous = {start: None}
    evidence = {}

    while queue:
        current = queue.popleft()

        if current == goal:
            break

        for neighbor, edge in adjacency[current]:
            if neighbor not in previous:
                previous[neighbor] = current
                evidence[neighbor] = edge
                queue.append(neighbor)

    if goal not in previous:
        return None

    steps = []
    current = goal

    while previous[current] is not None:
        steps.append({
            "from": previous[current],
            "to": current,
            "relation": evidence[current]["relation"],
            "justification": evidence[current]["justification"]
        })
        current = previous[current]

    steps.reverse()
    return steps

relationships = []
unreachable = []

for i, a in enumerate(family_ids):
    for b in family_ids[i+1:]:
        path = shortest_structural_path(a, b)

        if path is None:
            unreachable.append([a, b])
            continue

        common_roots = sorted(
            set(nodes[a]["root_support"]) &
            set(nodes[b]["root_support"])
        )

        common_concepts = sorted(
            set(nodes[a]["geometric_concepts"]) &
            set(nodes[b]["geometric_concepts"])
        )

        relationships.append({
            "source": a,
            "target": b,
            "shared_root_symbols": common_roots,
            "shared_geometric_concepts": common_concepts,
            "structural_path_length": len(path),
            "structural_path": path,
            "identity_proven_by_this_path": False
        })

assert len(relationships) + len(unreachable) == 435

# The old graph records equality bridges, while
# the new graph records structural relatedness.
# Their path lengths must never be mixed.
result = {
    "schema": 1,
    "source_sha256": parsed["source_sha256"],
    "graph_type": "typed_structural_relationships",
    "exact_identity_graph": {
        "source_file": "288-transformation-paths.json",
        "connected_family_pairs":
            paths["summary"]["connected_family_pairs"]
    },
    "summary": {
        "root_families": 30,
        "structurally_connected_family_pairs":
            len(relationships),
        "structurally_unreachable_family_pairs":
            len(unreachable),
        "total_possible_pairs": 435
    },
    "nodes": nodes,
    "edges": edges,
    "relationships": relationships,
    "unreachable": unreachable,
    "rules": {
        "shared_root_does_not_imply_equality": True,
        "shared_geometric_concept_does_not_imply_equality": True,
        "structural_path_is_not_a_derivation": True,
        "mathematical_identity_graph_remains_separate": True,
        "automatic_rewriting": False,
        "unlocked_rhs_training": False
    }
}

output = directory / "288-root-structure-graph.json"
report = directory / "288-root-structure-graph.md"

if output.exists() or report.exists():
    raise SystemExit(
        "STOP: Structural graph outputs already exist."
    )

lines = [
    "# Typed root-structure graph",
    "",
    f"Root families: 30",
    f"Possible family pairs: 435",
    f"Structurally connected pairs: {len(relationships)}",
    f"Structurally unreachable pairs: {len(unreachable)}",
    "Previously connected exact-identity pairs: "
    + str(paths["summary"]["connected_family_pairs"]),
    "",
    "Structural relationships are not mathematical equalities.",
    "",
    "## Family relationships",
    ""
]

for fid in family_ids:
    node = nodes[fid]

    connected = [
        r for r in relationships
        if r["source"] == fid or r["target"] == fid
    ]

    lines.extend([
        f"### Family {fid[2:]} — Column {node['column']}",
        "",
        "Forms: " + "; ".join(
            f"`{form}`" for form in node["forms"]
        ),
        "Root constituents: "
        + (", ".join(node["root_support"]) or "(none)"),
        "Geometric constructions: "
        + (", ".join(node["geometric_concepts"]) or "(none)"),
        f"Structurally reachable families: {len(connected)}",
        ""
    ])

    # Show nearby relationships first, with their evidence.
    connected.sort(
        key=lambda r: (
            r["structural_path_length"],
            r["source"],
            r["target"]
        )
    )

    for item in connected[:5]:
        other = (
            item["target"] if item["source"] == fid
            else item["source"]
        )

        lines.append(
            f"- {other}: "
            f"{item['structural_path_length']} structural steps; "
            f"shared roots={item['shared_root_symbols']}; "
            f"shared geometry={item['shared_geometric_concepts']}"
        )

    lines.append("")

lines.extend([
    "## Interpretation",
    "",
    "An equality path is a mathematical derivation.",
    "A structural path is evidence of shared construction.",
    "They are different graph relations.",
    "",
    "No automatic rewriting or candidate generation occurred.",
    "No equations, locks, or website files were modified.",
    ""
])

output.write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8"
)
report.write_text("\n".join(lines), encoding="utf-8")

print("PASS: 30 families structurally indexed")
print("PASS: 435 possible family pairs examined")
print("Structurally connected pairs:", len(relationships))
print("Structurally unreachable pairs:", len(unreachable))
print(
    "Exact-identity pairs remain:",
    paths["summary"]["connected_family_pairs"]
)
print("PASS: Equality and structural paths kept separate")
print("PASS: All 17 unlocked right sides excluded")
print("PASS: No recipes or lock settings changed")
print("Created:", output)
print("Created:", report)
