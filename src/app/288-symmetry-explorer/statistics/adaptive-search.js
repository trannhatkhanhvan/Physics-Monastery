
export const TOP_COUNT = 500;

export function columnParameters(
  recipes, column, geometryParameters
) {
  const counts = new Map();

  for (const recipe of recipes) {
    if (Number(recipe.column) !== Number(column)) continue;

    for (const token of geometryParameters(
      recipe.inversion_geometry
    )) {
      counts.set(token, (counts.get(token) || 0) + 1);
    }
  }

  return [...counts.keys()].sort(
    (a, b) => counts.get(b) - counts.get(a) ||
      a.localeCompare(b)
  );
}

export function extractionSeeds(tokens, library, missing) {
  const values = new Map(
    library.map(row => [row.token, Number(row.value)])
  );

  const seeds = [];

  const add = seed => {
    if (Number.isFinite(seed.value) && seed.value > 0) {
      seeds.push(seed);
    }
  };

  // Explicitly explore missing Planck divisors.
  for (const n of missing) {
    for (const power of [1, -1, 0.5, -0.5]) {
      const label = Math.abs(power) === 0.5
        ? `sqrt(${n})` : String(n);

      add({
        label,
        expression: power < 0 ? `1/(${label})` : label,
        value: n ** power,
        cost: 1,
        number: n,
        power,
        token: null,
      });
    }
  }

  // Hold each available local parameter fixed,
  // in the numerator and denominator in turn.
  for (const token of new Set(tokens)) {
    const value = values.get(token);

    if (!(value > 0)) continue;

    const label = token === "F*" ? "F" : token;

    for (const power of [1, -1]) {
      add({
        label,
        expression: power < 0 ? `1/(${label})` : label,
        value: value ** power,
        cost: 1,
        token,
        power,
      });
    }
  }

  return seeds;
}

// Mirror the existing closed-form engine's numerical
// grouping and preference-based representative selection.

export function mergeClosedFormBatch(
  retained,
  result,
  compareCandidatePreference
) {
  for (const candidate of [
    ...(result.candidates || []),
    ...(result.reserveCandidates || []),
  ]) {
    if (
      !Number.isFinite(candidate.value) ||
      !candidate.expression
    ) continue;

    const key = candidate.value.toPrecision(15);
    const previous = retained.get(key);

    if (!previous) {
      retained.set(key, candidate);
      continue;
    }

    const preferred =
      compareCandidatePreference(candidate, previous) < 0
        ? candidate
        : previous;

    const expressions = new Set([
      previous.expression,
      ...(previous.equivalentExpressions || []),
      candidate.expression,
      ...(candidate.equivalentExpressions || []),
    ]);

    expressions.delete(preferred.expression);

    retained.set(key, {
      ...preferred,
      equivalentExpressions: [...expressions],
    });
  }
}

export function rankedCandidates(retained, compare) {
  return [...retained.values()]
    .sort(compare)
    .slice(0, TOP_COUNT);
}

export function topListCertified(list, floor, rank) {
  if (!Number.isFinite(floor)) return true;
  if (list.length < TOP_COUNT) return false;

  // A discarded group's best possible rank must be
  // strictly worse than the final retained cutoff.
  return floor > rank(list[list.length - 1]) + 1e-10;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b) {
    [a, b] = [b, a % b];
  }

  return a;
}

function splitOuter(text, operator) {
  let depth = 0;
  let start = 0;
  const result = [];

  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")") depth--;

    if (text[i] === operator && depth === 0) {
      result.push(text.slice(start, i));
      start = i + 1;
    }
  }

  result.push(text.slice(start));

  return result;
}

function unwrap(text) {
  let value = text.trim();

  while (
    value.startsWith("(") &&
    value.endsWith(")")
  ) {
    let depth = 0;
    let complete = true;

    for (let i = 0; i < value.length; i++) {
      if (value[i] === "(") depth++;
      if (value[i] === ")") depth--;

      if (depth === 0 && i < value.length - 1) {
        complete = false;
        break;
      }
    }

    if (!complete) break;

    value = value.slice(1, -1);
  }

  return value;
}

// Detect elementary integer/radical cancellation
// against an explicitly extracted numerical divisor.

function cancelsNumericalSeed(seed, expression) {
  if (!seed.number) return false;

  const [top, ...bottom] = splitOuter(
    expression.replace(/^-/, ""), "/"
  );

  const sides = [
    { text: top, sign: 1 },
    ...bottom.map(text => ({ text, sign: -1 })),
  ];

  for (const side of sides) {
    for (const raw of splitOuter(unwrap(side.text), "*")) {
      const term = unwrap(raw);

      const integer = term.match(/^(\d+)(?:\^[\d.]+)?$/);

      const radical = term.match(
        /^sqrt_(\d+)$|^sqrt\((\d+)\)$/
      );

      const n = integer
        ? Number(integer[1])
        : radical
          ? Number(radical[1] || radical[2])
          : null;

      if (!n || gcd(n, seed.number) === 1) continue;

      if (
        side.sign !== Math.sign(seed.power) ||
        Math.abs(seed.power) === 0.5 ||
        radical
      ) return true;
    }
  }

  return false;
}

export function recombine(seed, candidate) {
  if (!seed) return candidate;

  if (cancelsNumericalSeed(seed, candidate.expression)) {
    return null;
  }

  const expression = candidate.expression === "1"
    ? seed.expression
    : `(${seed.expression})*(${candidate.expression})`;

  return {
    ...candidate,
    expression,
    value: seed.value * candidate.value,
    complexity: seed.cost + candidate.complexity,
  };
}

// The main closed-form engine normally requires a named
// geometric parameter. Once such a parameter has been
// held fixed, a purely rational remainder is also valid.

export function rationalRemainders(lower, upper) {
  const answers = [];

  for (let q = 1; q <= 288; q++) {
    const first = Math.max(1, Math.ceil(lower * q));
    const last = Math.min(288, Math.floor(upper * q));

    for (let p = first; p <= last; p++) {
      if (gcd(p, q) !== 1) continue;

      answers.push({
        expression: q === 1 ? String(p) : `${p}/(${q})`,
        value: p / q,
        complexity: Number(p !== 1) + Number(q !== 1),
      });
    }
  }

  return answers;
}

export function qualifies(proposal, sigma, complexity) {
  const completeCoverage =
    proposal.coverageBefore === 0
      ? proposal.coverageAfter === 0
      : proposal.coverageAfter === 5;

  return (
    completeCoverage &&
    proposal.planckDelta <= 0 &&
    proposal.familyDelta <= 0 &&
    proposal.maxResidual <= sigma &&
    proposal.complexity <= complexity
  );
}
