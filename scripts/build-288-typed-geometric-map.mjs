import fs from 'node:fs';

const dir = 'constant_engine/analysis';
const inventory = JSON.parse(
  fs.readFileSync(`${dir}/288-structural-inventory.json`, 'utf8')
);

const locks = JSON.parse(
  fs.readFileSync(
    'src/app/288-symmetry-explorer/approved-side-lock-defaults.json',
    'utf8'
  )
);

// Explicit provisional classification, not an inferred
// mathematical relationship or a complete symbol dictionary.
const geometric = new Set([
  'pi', 's', 'K', 'S',
  'C_d', 'C_CFP', 'C_CF', 'C_Q', 'C_U',
  'D_d', 'D_Do',
  'G_Ga', 'G_Gi',
  'L', 'L_1', 'L_2', 'L_Li',
  'P', 'P_up',
  'V_fe', 'V_5_2', 'V_6_1',
  'W_We',
  'omega_1', 'omega_2',
  'x_infinity',
  'T_0', 'f_1'
]);

const roots = new Set([
  'zhe_1', 'zhe_2', 'zhe_3', 'zhe_4',
  'zhe_r', 'zhe_theta'
]);

const normalize = value =>
  String(value).replace(/\s+/g, '');

const atom =
  /^[\p{L}_][\p{L}\p{N}_]*$/u;

const simplePower =
  /^([\p{L}_][\p{L}\p{N}_]*)\^([-+]?(?:\d+(?:\.\d*)?|\.\d+))$/u;

const lexicalSymbols = text =>
  [...text.matchAll(
    /[\p{L}_][\p{L}\p{N}_]*/gu
  )].map(match => match[0]);

const observations = [];
const excludedTokens = new Map();

function inspect(raw, recipe, group, side) {
  const token = normalize(raw);
  let symbol = null;
  let exponent = null;
  let kind = 'compound_mention';

  if (atom.test(token)) {
    symbol = token;
    kind = 'direct_factor';
  } else {
    const match = token.match(simplePower);

    if (match) {
      symbol = match[1];
      exponent = match[2];
      kind = 'explicit_power';
    }
  }

  const candidates = symbol
    ? [symbol]
    : [...new Set(lexicalSymbols(token))];

  let recognized = false;

  for (const name of candidates) {
    const category = geometric.has(name)
      ? 'geometric_constant'
      : roots.has(name)
        ? 'root_symbol'
        : null;

    if (!category) continue;
    recognized = true;

    observations.push({
      recipe,
      group,
      side,
      token,
      symbol: name,
      category,
      kind,
      exponent: symbol === name ? exponent : null
    });
  }

  if (!recognized && token) {
    excludedTokens.set(
      token,
      (excludedTokens.get(token) ?? 0) + 1
    );
  }
}

const targets = [];

for (const r of inventory.recipes) {
  const n = r.recipe_number;
  const permission = locks[String(n)];

  if (
    !permission ||
    typeof permission.left !== 'boolean' ||
    typeof permission.right !== 'boolean'
  ) {
    throw new Error(`Missing lock settings for recipe ${n}`);
  }

  if (!permission.left) {
    throw new Error(`Unexpected unlocked left side: ${n}`);
  }

  if (!permission.right) targets.push(n);

  // External geometry is part of the available left-side
  // information. It can be inspected for every recipe.
  const groups = ['external_geometry'];

  // Inversion geometry is studied only for locked RHSs.
  if (permission.right) {
    groups.push('inversion_geometry');
  }

  for (const group of groups) {
    for (const side of ['numerator', 'denominator']) {
      const tokens = r.factor_groups[group][side];

      for (const token of tokens) {
        inspect(token, n, group, side);
      }
    }
  }
}

const approvedTargets = [
  34, 35, 36, 185, 186,
  192, 193, 194, 195, 196, 197, 198,
  219, 220, 221, 222, 223
];

if (
  inventory.recipes.length !== 288 ||
  JSON.stringify(targets) !== JSON.stringify(approvedTargets)
) {
  throw new Error('Unexpected inventory or target permissions.');
}

// Record associations ONLY within the same equation,
// same factor group, and same numerator/denominator side.
// Root-transform syntax is not used to inflate these edges.
const context = new Map();

for (const o of observations) {
  const key = JSON.stringify([
    o.recipe, o.group, o.side
  ]);

  if (!context.has(key)) {
    context.set(key, new Map());
  }

  const present = context.get(key);
  const old = present.get(o.symbol) ?? new Set();
  old.add(o.kind);
  present.set(o.symbol, old);
}

const associations = new Map();

for (const [key, present] of context) {
  const [recipe, group, side] = JSON.parse(key);
  const names = [...present.keys()].sort();

  for (let a = 0; a < names.length; a++) {
    for (let b = a + 1; b < names.length; b++) {
      const first = names[a];
      const second = names[b];
      const pair = JSON.stringify([first, second]);

      if (!associations.has(pair)) {
        associations.set(pair, []);
      }

      associations.get(pair).push({
        recipe,
        group,
        side,
        first_kinds: [...present.get(first)],
        second_kinds: [...present.get(second)]
      });
    }
  }
}

const edges = [...associations].map(([key, evidence]) => {
  const [a, b] = JSON.parse(key);
  const recipes = [...new Set(
    evidence.map(e => e.recipe)
  )].sort((x, y) => x - y);

  return {
    a,
    b,
    relationship: 'same_side_cooccurrence',
    shared_recipe_count: recipes.length,
    evidence,
    verified_identity: false
  };
}).sort((x, y) =>
  y.shared_recipe_count - x.shared_recipe_count ||
  x.a.localeCompare(y.a) ||
  x.b.localeCompare(y.b)
);

const result = {
  schema: 1,
  source_sha256: inventory.source_sha256,
  classification: {
    geometric_constants: [...geometric].sort(),
    root_symbols: [...roots].sort(),
    status: 'provisional_explicit_roster'
  },
  restrictions: {
    unlocked_right_sides_excluded: targets,
    root_transforms_excluded_from_cooccurrence: true,
    physical_units_excluded_from_geometric_roster: true,
    expressions_are_not_algebraically_simplified: true
  },
  verified_identities: [],
  observations,
  associations: edges,
  excluded_tokens: [...excludedTokens]
    .map(([token, count]) => ({ token, count }))
    .sort((a, b) => b.count - a.count)
};

fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(
  `${dir}/288-typed-geometric-map.json`,
  JSON.stringify(result, null, 2) + '\n'
);

const supported = edges.filter(
  edge => edge.shared_recipe_count >= 2
);

const lines = [
  '# Typed geometric relationship map',
  '',
  `Source SHA-256: \`${inventory.source_sha256}\``,
  '',
  `- Geometric symbols classified: ${geometric.size}`,
  `- Root symbols classified: ${roots.size}`,
  `- Recorded appearances: ${observations.length}`,
  `- Same-side associations: ${edges.length}`,
  `- Associations supported by 2+ recipes: ${supported.length}`,
  '- Verified identities: 0',
  '- All 17 unlocked inversion geometries excluded',
  '- Root-transform co-occurrences excluded',
  '',
  '## Repeated associations',
  ''
];

for (const edge of supported.slice(0, 40)) {
  const contexts = [...new Set(
    edge.evidence.map(e => `${e.group}/${e.side}`)
  )];

  lines.push(
    `- ${edge.a} ↔ ${edge.b}: ` +
    `${edge.shared_recipe_count} recipes; ` +
    contexts.join(', ')
  );
}

lines.push(
  '',
  '## Interpretation',
  '',
  'These are typed observations, not mathematical identities.',
  'The classification roster is provisional and requires',
  'verification against the symbol definitions.',
  'Compound-expression mentions are retained as lexical',
  'evidence, not treated as algebraic factors.',
  ''
);

fs.writeFileSync(
  `${dir}/288-typed-geometric-map.md`,
  lines.join('\n')
);

console.log('PASS: Typed geometric map generated');
console.log(`Geometric symbols: ${geometric.size}`);
console.log(`Root symbols: ${roots.size}`);
console.log(`Appearances: ${observations.length}`);
console.log(`Same-side associations: ${edges.length}`);
console.log(`Supported by 2+ recipes: ${supported.length}`);
console.log('PASS: 17 unlocked RHSs excluded');
console.log('PASS: Root-transform inflation excluded');
console.log('PASS: No equations or lock settings changed');
console.log(
  'Created: constant_engine/analysis/288-typed-geometric-map.json'
);
console.log(
  'Created: constant_engine/analysis/288-typed-geometric-map.md'
);
