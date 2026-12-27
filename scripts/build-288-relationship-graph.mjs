import fs from 'node:fs';

const directory = 'constant_engine/analysis';
const input = `${directory}/288-structural-inventory.json`;
const output = `${directory}/288-relationship-graph.json`;
const reportPath = `${directory}/288-relationship-report.md`;

const audit = JSON.parse(fs.readFileSync(input, 'utf8'));
const recipes = audit.recipes;

if (!Array.isArray(recipes) || recipes.length !== 288) {
  throw new Error('Expected a complete 288-recipe inventory.');
}

const groups = [
  'external_geometry',
  'external_boundary',
  'inversion_geometry'
];

const normalize = token =>
  String(token).replace(/\s+/g, '');

const sorted = tokens =>
  tokens.map(normalize).sort();

const same = (a, b) =>
  JSON.stringify(a) === JSON.stringify(b);

const fraction = (recipe, group) => {
  const value = recipe.factor_groups?.[group];

  if (
    !Array.isArray(value?.numerator) ||
    !Array.isArray(value?.denominator)
  ) {
    throw new Error(
      `Missing ${group} in recipe ${recipe.recipe_number}`
    );
  }

  return {
    numerator: sorted(value.numerator),
    denominator: sorted(value.denominator)
  };
};

const nonempty = f =>
  f.numerator.length + f.denominator.length > 0;

const sameFraction = (a, b) =>
  same(a.numerator, b.numerator) &&
  same(a.denominator, b.denominator);

const inverseFraction = (a, b) =>
  same(a.numerator, b.denominator) &&
  same(a.denominator, b.numerator);

const nontrivialInverse = (a, b) =>
  nonempty(a) &&
  nonempty(b) &&
  !sameFraction(a, b) &&
  inverseFraction(a, b);

const graph = {
  schema: 1,
  source_sha256: audit.source_sha256,
  interpretation: {
    exact_factor_match:
      'Identical recorded numerator/denominator factors within one group',
    reversed_factors:
      'Numerator and denominator factors exchanged within one group',
    identical_recipe_structure:
      'Identical three factor groups, root expression, and combine field',
    root_transform_match:
      'Same recorded root-transform expression',
    mathematical_identity:
      'NOT established by these structural tests'
  },
  nodes: recipes.map(r => ({
    recipe_number: r.recipe_number,
    constant_id: r.constant_id,
    column: r.column,
    island: r.island,
    dimension: r.dimension,
    root_transform: r.root_transform?.id ?? null,
    dependencies: r.exact_token_references ?? []
  })),
  edges: []
};

const edgeCounts = {
  identical_structures: 0,
  factor_group_matches: 0,
  reversed_factor_groups: 0
};

for (let i = 0; i < recipes.length; i++) {
  for (let j = i + 1; j < recipes.length; j++) {
    const a = recipes[i];
    const b = recipes[j];

    const evidence = [];

    for (const group of groups) {
      const fa = fraction(a, group);
      const fb = fraction(b, group);

      // Empty groups do not count as matching evidence.
      if (!nonempty(fa) || !nonempty(fb)) continue;

      if (sameFraction(fa, fb)) {
        evidence.push({
          kind: 'exact_factor_match',
          group
        });
        edgeCounts.factor_group_matches++;
      } else if (nontrivialInverse(fa, fb)) {
        evidence.push({
          kind: 'reversed_factors',
          group
        });
        edgeCounts.reversed_factor_groups++;
      }
    }

    const rootsMatch =
      normalize(a.root_transform?.id ?? '') ===
      normalize(b.root_transform?.id ?? '');

    const sameCombine =
      (a.combine ?? null) === (b.combine ?? null);

    const identical =
      rootsMatch &&
      sameCombine &&
      groups.every(group =>
        sameFraction(
          fraction(a, group),
          fraction(b, group)
        )
      );

    if (identical) {
      evidence.push({
        kind: 'identical_recipe_structure'
      });
      edgeCounts.identical_structures++;
    }

    if (evidence.length === 0) continue;

    graph.edges.push({
      source: a.recipe_number,
      target: b.recipe_number,
      evidence,
      context: {
        same_root_transform: rootsMatch,
        same_dimension:
          String(a.dimension) === String(b.dimension),
        same_combine: sameCombine,
        same_column: a.column === b.column
      },
      identity_proven: false
    });
  }
}

if (graph.nodes.length !== 288) {
  throw new Error('Node count mismatch.');
}

if (
  graph.edges.some(edge =>
    edge.source >= edge.target ||
    edge.evidence.length === 0
  )
) {
  throw new Error('Invalid graph edge.');
}

graph.summary = {
  nodes: graph.nodes.length,
  edges: graph.edges.length,
  ...edgeCounts
};

fs.writeFileSync(
  output,
  JSON.stringify(graph, null, 2) + '\n'
);

const examples = graph.edges.filter(edge =>
  edge.evidence.some(e => e.kind === 'reversed_factors')
);

const lines = [
  '# 288-equation relationship graph',
  '',
  `Source SHA-256: \`${graph.source_sha256}\``,
  '',
  `- Nodes: ${graph.summary.nodes}`,
  `- Evidence-bearing edges: ${graph.summary.edges}`,
  `- Identical-structure pairs: ${edgeCounts.identical_structures}`,
  `- Individual factor-group matches: ${edgeCounts.factor_group_matches}`,
  `- Reversed nonempty factor groups: ${edgeCounts.reversed_factor_groups}`,
  '',
  '## Interpretation rules',
  '',
  '- Empty factor groups do not create evidence.',
  '- Factor order is ignored within a numerator or denominator.',
  '- Numerator and denominator are never conflated.',
  '- External geometry, boundary, and inversion geometry remain separate.',
  '- A reversed factor group is not automatically a reciprocal equation.',
  '- Matching root expressions do not prove matching physical quantities.',
  '- No graph edge is labeled a proven mathematical identity.',
  '',
  '## Examples with reversed factors',
  ''
];

for (const edge of examples.slice(0, 30)) {
  const reversed = edge.evidence
    .filter(e => e.kind === 'reversed_factors')
    .map(e => e.group);

  lines.push(
    `- ${edge.source} ↔ ${edge.target}: ` +
    reversed.join(', ')
  );
}

lines.push(
  '',
  'Full pairwise evidence is in `288-relationship-graph.json`.',
  ''
);

fs.writeFileSync(reportPath, lines.join('\n'));

console.log('PASS: 288 structural nodes');
console.log(`Evidence-bearing edges: ${graph.edges.length}`);
console.log(
  `Identical-structure pairs: ${edgeCounts.identical_structures}`
);
console.log(
  `Nonempty reversed groups: ${edgeCounts.reversed_factor_groups}`
);
console.log('PASS: Empty-group matches excluded');
console.log('PASS: No unproved identities asserted');
console.log(`Created: ${output}`);
console.log(`Created: ${reportPath}`);
