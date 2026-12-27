from pathlib import Path
from collections import Counter
import hashlib
import json
import yaml

ROOT = Path(__file__).resolve().parents[2]
SOURCES = [
    ROOT / "constant_engine/recipes/constants.yaml",
    ROOT / "constant_engine/recipes.yaml",
]
OUTPUT = ROOT / "src/app/288-symmetry-explorer/recipes.json"

sources = [p for p in SOURCES if p.is_file()]
if not sources:
    raise SystemExit("STOP: no recipe YAML found")

# Prefer the canonical recipes directory.
source = sources[0]
raw = source.read_text()
data = yaml.safe_load(raw)

def find_recipe_collections(node, location="root"):
    """Find numbered recipe lists in the loaded YAML."""
    matches = []

    if isinstance(node, list):
        if node and all(
            isinstance(item, dict)
            and "recipe_number" in item
            for item in node
        ):
            matches.append((location, node))
        else:
            for index, item in enumerate(node):
                matches.extend(
                    find_recipe_collections(
                        item, f"{location}[{index}]"
                    )
                )

    elif isinstance(node, dict):
        for key, value in node.items():
            matches.extend(
                find_recipe_collections(
                    value, f"{location}.{key}"
                )
            )

    return matches


collections = find_recipe_collections(data)

complete = [
    (location, items)
    for location, items in collections
    if len(items) == 288
]

if len(complete) != 1:
    print("YAML structure:", type(data).__name__)
    if isinstance(data, dict):
        print("Top-level keys:", list(data.keys()))

    print(
        "Detected recipe collections:",
        [(location, len(items))
         for location, items in collections]
    )

    raise SystemExit(
        "STOP: expected exactly one collection "
        "of 288 numbered recipes"
    )

location, recipes = complete[0]
print(f"PASS: located recipes at {location}")

if len(recipes) != 288:
    raise SystemExit(
        f"STOP: expected 288 recipes, found {len(recipes)}"
    )

numbers = [int(r["recipe_number"]) for r in recipes]
if sorted(numbers) != list(range(1, 289)):
    raise SystemExit("STOP: recipe numbers must be 1..288")

columns = Counter(str(r.get("column", "")) for r in recipes)
expected = {str(i): 36 for i in range(1, 9)}
if columns != expected:
    raise SystemExit(
        f"STOP: unexpected column layout: {dict(columns)}"
    )

required = [
    "external_geometry",
    "external_boundary",
    "inversion_geometry",
    "root_transform",
]

for recipe in recipes:
    for key in required:
        if key not in recipe:
            raise SystemExit(
                f"STOP: recipe {recipe['recipe_number']} "
                f"missing {key}"
            )

# Preserve the complete parsed recipes.
# Numbers are not evaluated or rounded by this exporter.
payload = {
    "schema": 1,
    "source": str(source.relative_to(ROOT)),
    "sha256": hashlib.sha256(raw.encode()).hexdigest(),
    "count": len(recipes),
    "columns": dict(sorted(columns.items())),
    "recipes": sorted(
        recipes,
        key=lambda r: int(r["recipe_number"])
    ),
}

OUTPUT.write_text(
    json.dumps(payload, ensure_ascii=False, indent=2)
    + "\n"
)

print(f"PASS: imported {len(recipes)} recipes")
print(f"PASS: eight columns, 36 recipes each")
print(f"PASS: four geometric/boundary layers present")
print(f"PASS: original YAML unchanged")
print(f"SUCCESS: {OUTPUT.relative_to(ROOT)}")
