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

const recipes = inventory.recipes;
if (recipes.length !== 288) {
  throw new Error('Expected 288 equations.');
}

const targets = recipes.filter(
  r => locks[String(r.recipe_number)]?.right === false
);
if (targets.length !== 17) {
  throw new Error('Expected exactly 17 unlocked right sides.');
}

const normalize = x => String(x).replace(/\s+/g, '');
const number = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/;
const symbol = /^[\p{L}_][\p{L}\p{N}_]*$/u;
const simplePower =
  /^([\p{L}_][\p{L}\p{N}_]*)\^([-+]?(?:\d+(?:\.\d*)?|\.\d+))$/u;

const functions = new Set([
  'sqrt', 'log', 'ln', 'exp', 'sin', 'cos', 'tan',
  'sinh', 'cosh', 'tanh', 'Im', 'Re', 'Gamma',
  'gamma', 'zeta', 'abs'
]);

const nodes = new Map();
const appearances = [];
const expressionLinks = [];

function addNode(name) {
  if (!nodes.has(name)) {
    nodes.set(name, {
      symbol: name,
      recipes: new Set(),
      direct_recipes: new Set(),
      locations: []
    });
  }
  return nodes.get(name);
}

function inspectToken(raw, location) {
  const token = normalize(raw);
  if (!token || number.test(token)) return;

  let base = null;
  let power = null;
  let kind = 'compound';

  if (symbol.test(token)) {
    base = token;
    kind = 'direct';
  } else {
    const match = token.match(simplePower);
    if (match) {
      base = match[1];
      power = match[2];
      kind = 'power';
    }
  }

  if (base) {
    const node = addNode(base);
    node.recipes.add(location.recipe);
    node.direct_recipes.add(location.recipe);
    node.locations.push({
      ...location, token, kind, power
    });

    appearances.push({
      symbol: base,
      token,
      kind,
      power,
      ...location
    });

    if (kind === 'power') {
      expressionLinks.push({
        symbol: base,
        expression: token,
        relation: 'explicit_power_syntax',
        ...location
      });
    }

    return;
  }

  // For compound expressions, extract lexical mentions.
  // This is NOT an algebraic parser. Function names
  // followed by "(" are excluded from symbol mentions.
  const matches = [
    ...token.matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu)
  ];

  const mentioned = new Set();

  for (const match of matches) {
    const name = match[0];
    const tail = token.slice(match.index + name.length);

    if (functions.has(name) && tail.startsWith('(')) {
      continue;
    }

    mentioned.add(name);
  }

  for (const name of mentioned) {
    const node = addNode(name);
    node.recipes.add(location.recipe);
    node.locations.push({
      ...location,
      token,
      kind: 'compound_mention'
    });

    appearances.push({
      symbol: name,
      token,
      kind: 'compound_mention',
      ...location
    });

    expressionLinks.push({
      symbol: name,
      expression: token,
      relation: 'lexical_mention_only',
      ...location
    });
  }
}

for (const r of recipes) {
  const n = r.recipe_number;
  const rightLocked = locks[String(n)]?.right === true;
  const leftLocked = locks[String(n)]?.left === true;

  if (!leftLocked) {
    throw new Error(
      `Unexpected unlocked left side in recipe ${n}.`
    );
  }

  const fields = ['external_geometry'];

  // Never learn from an unlocked RHS.
  if (rightLocked) fields.push('inversion_geometry');

  for (const group of fields) {
    for (const side of ['numerator', 'denominator']) {
      for (const token of r.factor_groups[group][side]) {
        inspectToken(token, {
          recipe: n,
          group,
          side
        });
      }
    }
  }

  if (rightLocked && r.root_transform?.id != null) {
    inspectToken(r.root_transform.id, {
      recipe: n,
      group: 'root_transform',
      side: 'expression'
    });
  }
}

// Count how frequently two symbols appear in the
// same equation. Co-occurrence is NOT mathematical
// equivalence, dependency, or a proven identity.
const pairs = new Map();

for (const r of recipes) {
  const here = [...nodes.values()]
    .filter(node => node.recipes.has(r.recipe_number))
    .map(node => node.symbol)
    .sort();

  for (let i = 0; i < here.length; i++) {
    for (let j = i + 1; j < here.length; j++) {
      const key = JSON.stringify([here[i], here[j]]);
      if (!pairs.has(key)) pairs.set(key, []);
      pairs.get(key).push(r.recipe_number);
    }
  }
}

const jaccard = (a, b, shared) =>
  shared / (a.size + b.size - shared);

const edges = [...pairs].map(([key, recipes]) => {
  const [a, b] = JSON.parse(key);

  return {
    a,
    b,
    relationship: 'observed_cooccurrence',
    shared_recipe_count: recipes.length,
    shared_recipes: recipes,
    jaccard: Number(
      jaccard(
        nodes.get(a).recipes,
        nodes.get(b).recipes,
        recipes.length
      ).toFixed(5)
    ),
    mathematical_identity_verified: false
  };
}).sort((a, b) =>
  b.jaccard - a.jaccard ||
  b.shared_recipe_count - a.shared_recipe_count ||
  a.a.localeCompare(b.a) ||
  a.b.localeCompare(b.b)
);

const catalog = [...nodes.values()].map(node => ({
  symbol: node.symbol,
  recipe_count: node.recipes.size,
  direct_recipe_count: node.direct_recipes.size,
  recipes: [...node.recipes].sort((a, b) => a - b),
  appearances: node.locations
})).sort((a, b) => a.symbol.localeCompare(b.symbol));

// For target reports, use ONLY the allowed external
// geometry, not the existing target inversion geometry.
const targetReports = targets.map(r => {
  const targetTokens = [
    ...r.factor_groups.external_geometry.numerator,
    ...r.factor_groups.external_geometry.denominator
  ];

  const targetAppearances = appearances.filter(
    a => a.recipe === r.recipe_number &&
      a.group === 'external_geometry'
  );

  const symbols = [...new Set(
    targetAppearances.map(a => a.symbol)
  )].sort();

  const neighbors = edges
    .filter(e =>
      symbols.includes(e.a) || symbols.includes(e.b)
    )
    .map(e => ({
      other: symbols.includes(e.a) ? e.b : e.a,
      connected_to: symbols.includes(e.a) ? e.a : e.b,
      jaccard: e.jaccard,
      shared_recipe_count: e.shared_recipe_count,
      evidence: e.shared_recipes
    }))
    .filter(e => !symbols.includes(e.other))
    .sort((a, b) =>
      b.jaccard - a.jaccard ||
      b.shared_recipe_count - a.shared_recipe_count
    )
    .slice(0, 12);

  return {
    recipe: r.recipe_number,
    constant_id: r.constant_id,
    external_geometry_tokens: targetTokens,
    recognized_symbols: symbols,
    associated_symbols: neighbors,
    target_rhs_inspected: false
  };
});

const result = {
  schema: 1,
  source_sha256: inventory.source_sha256,
  method: 'Exact tokens, explicit powers, lexical mentions, cooccurrence',
  verified_mathematical_identities: [],
  notes: [
    'An explicit power is recorded syntactically, not numerically evaluated.',
    'A compound mention does not establish algebraic factorization.',
    'Cooccurrence does not establish mathematical identity.',
    'All 17 unlocked RHS expressions and root transforms are excluded.',
    'External boundary factors are excluded from this geometric graph.'
  ],
  summary: {
    geometric_symbol_nodes: catalog.length,
    cooccurrence_edges: edges.length,
    expression_links: expressionLinks.length,
    locked_rhs_training_examples: 271,
    target_count: targetReports.length
  },
  symbols: catalog,
  expression_links: expressionLinks,
  cooccurrence_edges: edges,
  targets: targetReports
};

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
  `${dir}/288-geometric-relationships.json`,
  JSON.stringify(result, null, 2) + '\n'
);

const lines = [
  '# Geometric constant relationships',
  '',
  `Source SHA-256: \`${inventory.source_sha256}\``,
  '',
  `- Recognized symbolic nodes: ${catalog.length}`,
  `- Observed co-occurrence edges: ${edges.length}`,
  `- Expression-to-symbol links: ${expressionLinks.length}`,
  '- Verified identities: 0 (not yet imported)',
  '- Unlocked RHS expressions excluded: 17',
  '',
  '## Most connected symbol pairs',
  ''
];

for (const edge of edges.slice(0, 25)) {
  lines.push(
    `- ${edge.a} ↔ ${edge.b}: ` +
    `${edge.shared_recipe_count} shared recipes; ` +
    `Jaccard ${edge.jaccard}`
  );
}

lines.push('', '## The 17 targets', '');

for (const target of targetReports) {
  lines.push(
    `### Recipe ${target.recipe}: ${target.constant_id}`,
    '',
    `External geometry: ${
      target.external_geometry_tokens.join(', ') || '(empty)'
    }`,
    `Recognized symbols: ${
      target.recognized_symbols.join(', ') || '(none)'
    }`,
    ''
  );

  for (const neighbor of target.associated_symbols.slice(0, 5)) {
    lines.push(
      `- ${neighbor.connected_to} ↔ ${neighbor.other}: ` +
      `${neighbor.shared_recipe_count} shared recipes`
    );
  }

  lines.push('');
}

lines.push(
  '## Limitations',
  '',
  'All current edges are syntactic or observational.',
  'No reciprocal, algebraic, or functional identities are inferred.',
  'Compound expressions still require a real symbolic parser.',
  ''
);

fs.writeFileSync(
  `${dir}/288-geometric-relationships.md`,
  lines.join('\n')
);

console.log('PASS: Geometric constant inventory created');
console.log(`Symbols: ${catalog.length}`);
console.log(`Co-occurrence connections: ${edges.length}`);
console.log(`Expression links: ${expressionLinks.length}`);
console.log('PASS: All 17 unlocked RHS expressions excluded');
console.log('PASS: No mathematical identities invented');
console.log('PASS: No equations or lock settings modified');
console.log(
  'Created: constant_engine/analysis/288-geometric-relationships.json'
);
console.log(
  'Created: constant_engine/analysis/288-geometric-relationships.md'
);
