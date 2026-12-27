import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import yaml from 'js-yaml';

// The canonical YAML is the only recipe data source.
// This function runs on the Next.js server.
export function loadSymmetrySnapshot() {
  const source = 'constant_engine/recipes/constants.yaml';
  const filename = path.join(process.cwd(), source);
  const raw = fs.readFileSync(filename, 'utf8');
  const document = yaml.load(raw);
  const recipes = document?.constants;

  if (!Array.isArray(recipes) || recipes.length !== 288) {
    throw new Error(
      'Symmetry Explorer requires exactly 288 recipes'
    );
  }

  const ids = recipes.map(r => Number(r.recipe_number));

  if (new Set(ids).size !== 288 ||
      ids.some(n => !Number.isInteger(n) || n < 1 || n > 288)) {
    throw new Error('Invalid 288-recipe numbering');
  }

  const required = [
    'constant_id',
    'external_geometry',
    'external_boundary',
    'inversion_geometry',
    'root_transform'
  ];

  for (const recipe of recipes) {
    for (const field of required) {
      if (!(field in recipe)) {
        throw new Error(
          `Recipe ${recipe.recipe_number} missing ${field}`
        );
      }
    }
  }

  const columns = {};

  for (let column = 1; column <= 8; column++) {
    const count = recipes.filter(
      r => Number(r.column) === column
    ).length;

    if (count !== 36) {
      throw new Error(
        `Column ${column} contains ${count} recipes`
      );
    }

    columns[String(column)] = count;
  }

  return {
    schema: 1,
    source,
    sha256: crypto
      .createHash('sha256')
      .update(raw)
      .digest('hex'),
    count: 288,
    columns,
    recipes: [...recipes].sort(
      (a, b) => Number(a.recipe_number) - Number(b.recipe_number)
    )
  };
}
