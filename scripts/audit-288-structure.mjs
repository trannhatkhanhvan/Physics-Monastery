import fs from 'node:fs';
import crypto from 'node:crypto';
import yaml from 'js-yaml';

const source = 'constant_engine/recipes/constants.yaml';
const output = 'constant_engine/analysis';
const raw = fs.readFileSync(source, 'utf8');
const data = yaml.load(raw);
const recipes = data?.constants;

if (!Array.isArray(recipes) || recipes.length !== 288) {
  throw new Error('Expected exactly 288 recipes.');
}

const byNumber = [...recipes].sort(
  (a, b) => Number(a.recipe_number) - Number(b.recipe_number)
);

if (byNumber.some((r, i) => Number(r.recipe_number) !== i + 1)) {
  throw new Error('Recipe numbering must be exactly 1–288.');
}

for (let column = 1; column <= 8; column++) {
  const count = byNumber.filter(
    r => Number(r.column) === column
  ).length;

  if (count !== 36) {
    throw new Error(`Column ${column} has ${count} recipes.`);
  }
}

const groups = [
  'external_geometry',
  'external_boundary',
  'inversion_geometry'
];

const normalize = value =>
  String(value).replace(/\s+/g, '');

const factors = (recipe, group, side) => {
  const value = recipe[group]?.[side];
  if (!Array.isArray(value)) {
    throw new Error(
      `Recipe ${recipe.recipe_number}: invalid ${group}.${side}`
    );
  }
  return value.map(String);
};

const factorKey = items =>
  JSON.stringify(items.map(normalize).sort());

const fractionSignature = (r, g) =>
  JSON.stringify([
    factorKey(factors(r, g, 'numerator')),
    factorKey(factors(r, g, 'denominator'))
  ]);

const reversedFractionSignature = (r, g) =>
  JSON.stringify([
    factorKey(factors(r, g, 'denominator')),
    factorKey(factors(r, g, 'numerator'))
  ]);

const rootKey = r => normalize(r.root_transform?.id ?? '');

const structureKey = r => JSON.stringify({
  factors: groups.map(g => fractionSignature(r, g)),
  root: rootKey(r),
  combine: r.combine ?? null
});

const rootFamily = column => ({
  1: 'theta powers',
  2: 'radial powers',
  3: 'two-root product',
  4: 'three-root products',
  5: 'two-root linear combinations',
  6: 'three-root linear combinations',
  7: 'two-root quadratic combinations',
  8: 'three-root quadratic combinations'
})[column];

const constantIds = new Set(
  recipes.map(r => String(r.constant_id))
);

// Conservative dependency detection:
// Only an exact factor name (possibly raised to a power)
// counts as a direct match. Compound expressions are
// preserved but are NOT silently decomposed.
const exactReference = token => {
  const text = normalize(token).replace(/^\+/, '');
  const base = text.replace(/\^[-+]?(?:\d+(?:\.\d+)?)$/, '');
  return constantIds.has(base) ? base : null;
};

const inventory = byNumber.map(r => {
  const factorGroups = Object.fromEntries(
    groups.map(group => [
      group,
      {
        numerator: factors(r, group, 'numerator'),
        denominator: factors(r, group, 'denominator')
      }
    ])
  );

  const dependencies = new Set();

  for (const group of groups) {
    for (const side of ['numerator', 'denominator']) {
      for (const token of factorGroups[group][side]) {
        const found = exactReference(token);
        if (found && found !== String(r.constant_id)) {
          dependencies.add(found);
        }
      }
    }
  }

  return {
    recipe_number: Number(r.recipe_number),
    constant_id: r.constant_id,
    display_name: r.display_name,
    column: Number(r.column),
    island: r.island,
    dimension: r.dimension,
    combine: r.combine ?? null,
    factor_groups: factorGroups,
    root_transform: r.root_transform,
    root_family: rootFamily(Number(r.column)),
    exact_token_references: [...dependencies].sort(),
    expected_kind: r.expected_kind,
    expected_value: r.expected_value
  };
});

const duplicateGroups = new Map();

for (const r of byNumber) {
  const key = structureKey(r);
  if (!duplicateGroups.has(key)) duplicateGroups.set(key, []);
  duplicateGroups.get(key).push(Number(r.recipe_number));
}

const identicalStructures = [...duplicateGroups.values()]
  .filter(numbers => numbers.length > 1);

const reciprocalCandidates = [];

for (let i = 0; i < byNumber.length; i++) {
  for (let j = i + 1; j < byNumber.length; j++) {
    const a = byNumber[i];
    const b = byNumber[j];

    if (rootKey(a) !== rootKey(b)) continue;

    const reversed = [
      'external_geometry',
      'external_boundary'
    ].every(group =>
      fractionSignature(a, group) ===
      reversedFractionSignature(b, group)
    );

    if (reversed) {
      reciprocalCandidates.push({
        recipes: [
          Number(a.recipe_number),
          Number(b.recipe_number)
        ],
        constant_ids: [a.constant_id, b.constant_id],
        verified_scope:
          'external geometry and external boundary only',
        complete_identity_proven: false
      });
    }
  }
}

const columnRoots = {};

for (let column = 1; column <= 8; column++) {
  const counts = new Map();

  for (const r of byNumber) {
    if (Number(r.column) !== column) continue;
    const key = rootKey(r);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  columnRoots[column] = Object.fromEntries(
    [...counts.entries()].sort(
      (a, b) => a[0].localeCompare(b[0])
    )
  );
}

const combineCounts = {};

for (const r of byNumber) {
  const combine = r.combine ?? '(unspecified)';
  combineCounts[combine] =
    (combineCounts[combine] ?? 0) + 1;
}

const approvedLockFile =
  'src/app/288-symmetry-explorer/approved-side-lock-defaults.json';

let lockSummary = {
  status: 'Approved lock file not found',
  unlocked: []
};

if (fs.existsSync(approvedLockFile)) {
  const locks = JSON.parse(
    fs.readFileSync(approvedLockFile, 'utf8')
  );

  const keys = Object.keys(locks);

  if (
    keys.length !== 288 ||
    byNumber.some(r => {
      const entry = locks[String(r.recipe_number)];
      return !entry ||
        typeof entry.left !== 'boolean' ||
        typeof entry.right !== 'boolean';
    })
  ) {
    throw new Error('Approved lock file is incomplete.');
  }

  const unlocked = [];

  for (const r of byNumber) {
    const n = Number(r.recipe_number);
    const entry = locks[String(n)];

    for (const side of ['left', 'right']) {
      if (!entry[side]) unlocked.push({ recipe: n, side });
    }
  }

  lockSummary = {
    status: 'Loaded approved lock defaults',
    locked_sides: 576 - unlocked.length,
    unlocked
  };
}

const report = {
  schema: 1,
  input: source,
  source_sha256: crypto
    .createHash('sha256')
    .update(raw)
    .digest('hex'),
  rules: {
    factor_order: 'Preserved in inventory',
    factor_groups: 'Never flattened or combined',
    root_expressions: 'Recorded, not evaluated',
    dependencies:
      'Conservative exact-token matches only',
    reciprocal_candidates:
      'External factors reversed; no complete identity asserted'
  },
  counts: {
    recipes: inventory.length,
    columns: 8,
    recipes_per_column: 36,
    identical_structure_groups: identicalStructures.length,
    reciprocal_candidates: reciprocalCandidates.length
  },
  combine_counts: combineCounts,
  root_patterns_by_column: columnRoots,
  identical_structures: identicalStructures,
  reciprocal_candidates: reciprocalCandidates,
  approved_locks: lockSummary,
  recipes: inventory
};

fs.mkdirSync(output, { recursive: true });

fs.writeFileSync(
  `${output}/288-structural-inventory.json`,
  JSON.stringify(report, null, 2) + '\n'
);

const lines = [
  '# 288-equation structural inventory',
  '',
  `Source SHA-256: \`${report.source_sha256}\``,
  '',
  '## Validation',
  '',
  '- 288 recipes; 36 in each of eight columns',
  `- ${identicalStructures.length} identical-structure groups`,
  `- ${reciprocalCandidates.length} external reciprocal candidates`,
  '- Factor groups and signs preserved, not simplified',
  '- Root expressions recorded without assuming identities',
  '',
  '## Root transforms by column',
  ''
];

for (let col = 1; col <= 8; col++) {
  lines.push(`### Column ${col}`);
  lines.push('');

  for (const [root, count] of Object.entries(columnRoots[col])) {
    lines.push(`- \`${root}\`: ${count}`);
  }

  lines.push('');
}

lines.push('## Identical structures', '');

for (const group of identicalStructures) {
  lines.push(`- Recipes ${group.join(', ')}`);
}

lines.push('', '## External reciprocal candidates', '');

for (const pair of reciprocalCandidates) {
  lines.push(
    `- Recipes ${pair.recipes.join(' and ')}: ` +
    `${pair.constant_ids.join(' / ')}`
  );
}

lines.push(
  '',
  'These are candidates, not verified full identities.',
  '',
  '## Approved search permissions',
  '',
  `Status: ${lockSummary.status}`,
  ''
);

for (const item of lockSummary.unlocked) {
  lines.push(`- Recipe ${item.recipe}: ${item.side} unlocked`);
}

lines.push(
  '',
  '## Complete equation records',
  '',
  'All 288 full records are in `288-structural-inventory.json`.',
  ''
);

fs.writeFileSync(
  `${output}/288-structural-report.md`,
  lines.join('\n')
);

console.log('PASS: 288 validated recipes');
console.log('PASS: 36 recipes in each of 8 columns');
console.log(
  `Identical structure groups: ${identicalStructures.length}`
);
console.log(
  `External reciprocal candidates: ${reciprocalCandidates.length}`
);
console.log(`Approved lock status: ${lockSummary.status}`);
console.log(`Unlocked layers: ${lockSummary.unlocked.length}`);
console.log(
  'Created: constant_engine/analysis/288-structural-inventory.json'
);
console.log(
  'Created: constant_engine/analysis/288-structural-report.md'
);
