import fs from 'node:fs';

const directory = 'constant_engine/analysis';
const inventoryPath =
  `${directory}/288-structural-inventory.json`;
const locksPath =
  'src/app/288-symmetry-explorer/approved-side-lock-defaults.json';

const inventory = JSON.parse(
  fs.readFileSync(inventoryPath, 'utf8')
);

const locks = JSON.parse(
  fs.readFileSync(locksPath, 'utf8')
);

const recipes = inventory.recipes;

if (!Array.isArray(recipes) || recipes.length !== 288) {
  throw new Error('Incomplete structural inventory.');
}

const expectedTargets = [
  34, 35, 36, 185, 186,
  192, 193, 194, 195, 196, 197, 198,
  219, 220, 221, 222, 223
];

const targets = recipes.filter(r =>
  locks[String(r.recipe_number)]?.right === false
);

const references = recipes.filter(r =>
  locks[String(r.recipe_number)]?.right === true
);

if (
  targets.length !== 17 ||
  references.length !== 271 ||
  targets.some((r, i) =>
    r.recipe_number !== expectedTargets[i]
  )
) {
  throw new Error(
    'Lock configuration differs from the approved 17 targets.'
  );
}

const groups = [
  'external_geometry',
  'external_boundary'
];

const sides = ['numerator', 'denominator'];

const normalize = value =>
  String(value).replace(/\s+/g, '');

const tokens = (recipe, group, side) =>
  (recipe.factor_groups?.[group]?.[side] ?? [])
    .map(normalize);

// Document frequency counts each factor at most once
// per equation and per structural group.
const frequencies = new Map();

for (const group of groups) {
  for (const recipe of recipes) {
    const seen = new Set([
      ...tokens(recipe, group, 'numerator'),
      ...tokens(recipe, group, 'denominator')
    ]);

    for (const token of seen) {
      const key = `${group}:${token}`;
      frequencies.set(
        key,
        (frequencies.get(key) ?? 0) + 1
      );
    }
  }
}

const weight = (group, token) => {
  const frequency =
    frequencies.get(`${group}:${token}`) ?? 0;

  return 1 + Math.log(
    (recipes.length + 1) / (frequency + 1)
  );
};

const counts = values => {
  const result = new Map();
  for (const value of values) {
    result.set(value, (result.get(value) ?? 0) + 1);
  }
  return result;
};

// Multiset intersection: repeated factors are counted
// according to their multiplicity, never more.
const intersection = (a, b) => {
  const ca = counts(a);
  const cb = counts(b);
  const shared = [];

  for (const [token, count] of ca) {
    const n = Math.min(count, cb.get(token) ?? 0);
    for (let i = 0; i < n; i++) {
      shared.push(token);
    }
  }

  return shared.sort();
};

const sorted = values => [...values].sort();

const equalMultiset = (a, b) =>
  JSON.stringify(sorted(a)) ===
  JSON.stringify(sorted(b));

const nonempty = (recipe, group) =>
  sides.some(side =>
    tokens(recipe, group, side).length > 0
  );

const compare = (target, reference) => {
  const evidence = [];
  let score = 0;

  for (const group of groups) {
    const tNum = tokens(target, group, 'numerator');
    const tDen = tokens(target, group, 'denominator');
    const rNum = tokens(reference, group, 'numerator');
    const rDen = tokens(reference, group, 'denominator');

    for (const side of sides) {
      const shared = intersection(
        tokens(target, group, side),
        tokens(reference, group, side)
      );

      if (shared.length) {
        const contribution = shared.reduce(
          (sum, token) => sum + weight(group, token),
          0
        );

        score += contribution;

        evidence.push({
          kind: 'shared_factors',
          group,
          side,
          factors: shared,
          score: Number(contribution.toFixed(3))
        });
      }
    }

    if (
      nonempty(target, group) &&
      nonempty(reference, group) &&
      equalMultiset(tNum, rNum) &&
      equalMultiset(tDen, rDen)
    ) {
      score += 6;
      evidence.push({
        kind: 'identical_complete_group',
        group
      });
    }

    if (
      nonempty(target, group) &&
      nonempty(reference, group) &&
      equalMultiset(tNum, rDen) &&
      equalMultiset(tDen, rNum) &&
      !(
        equalMultiset(tNum, rNum) &&
        equalMultiset(tDen, rDen)
      )
    ) {
      score += 4;
      evidence.push({
        kind: 'reversed_complete_group',
        group
      });
    }
  }

  if (target.column === reference.column) {
    score += 3;
    evidence.push({ kind: 'same_column' });
  }

  if (
    target.column === reference.column &&
    String(target.island) === String(reference.island)
  ) {
    score += 2;
    evidence.push({ kind: 'same_column_and_island' });
  }

  if (
    target.dimension &&
    String(target.dimension) === String(reference.dimension)
  ) {
    score += 2;
    evidence.push({ kind: 'same_recorded_dimension' });
  }

  return {
    recipe_number: reference.recipe_number,
    constant_id: reference.constant_id,
    column: reference.column,
    island: reference.island,
    score: Number(score.toFixed(3)),
    evidence
  };
};

const results = targets.map(target => {
  // Only the target's LEFT-SIDE factor groups
  // and classification metadata are inspected.
  // Do not use target.inversion_geometry,
  // target.root_transform, or target.combine.
  const related = references
    .map(reference => compare(target, reference))
    .filter(result => result.score > 0)
    .sort((a, b) =>
      b.score - a.score ||
      a.recipe_number - b.recipe_number
    );

  const sameColumnLocked = references.filter(
    reference => reference.column === target.column
  );

  const rootCounts = new Map();

  for (const reference of sameColumnLocked) {
    const root = String(
      reference.root_transform?.id ?? '(unspecified)'
    );

    rootCounts.set(
      root,
      (rootCounts.get(root) ?? 0) + 1
    );
  }

  return {
    target_recipe: target.recipe_number,
    constant_id: target.constant_id,
    column: target.column,
    island: target.island,
    dimension: target.dimension,
    unlocked_side: 'right',
    target_rhs_inspected: false,
    target_external_geometry:
      target.factor_groups.external_geometry,
    target_external_boundary:
      target.factor_groups.external_boundary,
    root_patterns_among_locked_column_examples:
      Object.fromEntries(rootCounts),
    most_related_locked_examples: related.slice(0, 10)
  };
});

const output = {
  schema: 1,
  inventory_sha256: inventory.source_sha256,
  method:
    'IDF-weighted external factor matching with column, island and dimension context',
  mathematical_identities_proven: 0,
  target_rhs_inspected: false,
  reference_equations: references.length,
  unlocked_targets: targets.length,
  results
};

fs.writeFileSync(
  `${directory}/288-target-pattern-analysis.json`,
  JSON.stringify(output, null, 2) + '\n'
);

const lines = [
  '# Pattern analysis of the 17 unlocked equation sides',
  '',
  `Source SHA-256: \`${inventory.source_sha256}\``,
  '',
  '- Training examples: 271 equations with locked right sides',
  '- Targets: 17 equations with unlocked right sides',
  '- Target right-hand sides are excluded from comparison',
  '- Scores are heuristic similarity scores, not probabilities',
  '- No mathematical identities are asserted',
  '',
];

for (const result of results) {
  lines.push(
    `## Recipe ${result.target_recipe}: ${result.constant_id}`,
    '',
    `Column ${result.column}, island ${result.island}`,
    '',
    '### Root patterns in locked equations of this column',
    ''
  );

  for (const [root, count] of Object.entries(
    result.root_patterns_among_locked_column_examples
  )) {
    lines.push(`- \`${root}\`: ${count}`);
  }

  lines.push(
    '',
    '### Closest locked structural examples',
    ''
  );

  for (const example of result.most_related_locked_examples.slice(0, 5)) {
    const evidence = example.evidence.map(item => {
      if (item.kind === 'shared_factors') {
        return `${item.group}/${item.side}: ` +
          item.factors.join(', ');
      }
      return item.kind.replaceAll('_', ' ');
    });

    lines.push(
      `- Recipe ${example.recipe_number} ` +
      `(${example.constant_id}), score ${example.score}: ` +
      evidence.join('; ')
    );
  }

  lines.push('');
}

lines.push(
  '---',
  '',
  'These relationships identify existing examples to study.',
  'They do not establish the correct inversion geometry.',
  ''
);

fs.writeFileSync(
  `${directory}/288-target-pattern-report.md`,
  lines.join('\n')
);

console.log('PASS: 271 locked reference equations');
console.log('PASS: 17 unlocked targets');
console.log('PASS: Target right-hand sides excluded');
console.log('PASS: Factor rarity weighting applied');
console.log('PASS: Column and island distinctions preserved');
console.log('PASS: No equations or permissions changed');
console.log(
  'Created: constant_engine/analysis/288-target-pattern-analysis.json'
);
console.log(
  'Created: constant_engine/analysis/288-target-pattern-report.md'
);
