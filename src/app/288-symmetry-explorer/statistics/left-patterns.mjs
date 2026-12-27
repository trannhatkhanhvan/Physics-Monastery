
// Structural comparison of external geometry and boundary.
// A shared power direction is not an assertion that two
// complete physical equations are equal.

const PLANCK = [
  "l_p", "t_p", "m_p", "q_p", "T_p"
];

export function expressionText(block) {
  if (block?.structure != null) {
    return String(block.structure);
  }

  const numerator =
    (block?.numerator || []).join("*") || "1";

  const denominator =
    (block?.denominator || []).join("*");

  return denominator
    ? `(${numerator})/(${denominator})`
    : numerator;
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

      if (
        depth === 0 &&
        i < value.length - 1
      ) {
        complete = false;
        break;
      }
    }

    if (!complete) break;

    value = value.slice(1, -1);
  }

  return value;
}

function empty() {
  return Object.fromEntries(
    PLANCK.map(symbol => [symbol, 0])
  );
}

function scale(vector, exponent) {
  return Object.fromEntries(
    PLANCK.map(symbol => [
      symbol,
      vector[symbol] * exponent,
    ])
  );
}

function containsPlanck(text) {
  return PLANCK.some(symbol =>
    new RegExp(
      `(?<![\\p{L}\\p{N}_])${symbol}` +
      `(?![\\p{L}\\p{N}_])`,
      "u"
    ).test(text)
  );
}

function exponentValue(raw) {
  const text = unwrap(raw);

  if (/^[+-]?\d+(?:\.\d+)?$/.test(text)) {
    return Number(text);
  }

  const fraction = text.match(
    /^([+-]?\d+)\/(\d+)$/
  );

  if (fraction && Number(fraction[2]) !== 0) {
    return Number(fraction[1]) /
      Number(fraction[2]);
  }

  return NaN;
}

function parse(raw) {
  const value = unwrap(raw);

  if (!value) return empty();

  // Split multiplication and division at the
  // outermost level only.

  const pieces = [];
  const directions = [];

  let depth = 0;
  let start = 0;
  let direction = 1;

  for (let i = 0; i < value.length; i++) {
    const character = value[i];

    if (character === "(") depth++;
    if (character === ")") depth--;

    if (
      depth === 0 &&
      (character === "*" || character === "/")
    ) {
      pieces.push(value.slice(start, i));
      directions.push(direction);

      direction = character === "/" ? -1 : 1;
      start = i + 1;
    }
  }

  if (pieces.length) {
    pieces.push(value.slice(start));
    directions.push(direction);

    const result = empty();

    for (let i = 0; i < pieces.length; i++) {
      const vector = parse(pieces[i]);

      if (!vector) return null;

      for (const symbol of PLANCK) {
        result[symbol] +=
          directions[i] * vector[symbol];
      }
    }

    return result;
  }

  if (
    value.startsWith("-") ||
    value.startsWith("+")
  ) return parse(value.slice(1));

  // Recognize square roots.

  if (
    value.startsWith("sqrt(") &&
    value.endsWith(")")
  ) {
    const vector = parse(value.slice(5, -1));

    return vector ? scale(vector, 0.5) : null;
  }

  // Recognize numerical powers of symbols or
  // complete multiplicative expressions.

  depth = 0;

  for (let i = 0; i < value.length; i++) {
    if (value[i] === "(") depth++;
    if (value[i] === ")") depth--;

    if (depth === 0 && value[i] === "^") {
      const exponent = exponentValue(
        value.slice(i + 1)
      );

      if (!Number.isFinite(exponent)) {
        return containsPlanck(value)
          ? null : empty();
      }

      const vector = parse(value.slice(0, i));

      return vector
        ? scale(vector, exponent)
        : null;
    }
  }

  if (PLANCK.includes(value)) {
    return {
      ...empty(),
      [value]: 1,
    };
  }

  // Treat other parameters and unit conversions
  // as separate factors. Do not expand unsupported
  // nonlinear expressions involving Planck powers.

  if (containsPlanck(value)) return null;

  return empty();
}

export function planckPowerVector(block) {
  const text = expressionText(block)
    .replace(/\s+/g, "")
    .replace(/\*\*/g, "^");

  // Additive or nonlinear Planck expressions are not
  // safely represented as a single power vector.

  // Reject top-level sums before multiplicative parsing.
  let depth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === "(") depth++;
    if (ch === ")") depth--;

    if (
      depth === 0 &&
      i > 0 &&
      (ch === "+" || ch === "-") &&
      !["_", "^", "e", "E"].includes(text[i - 1])
    ) return null;
  }

  return parse(text);
}

export function powerDirection(vector) {
  if (!vector) return null;

  const values = PLANCK.map(
    symbol => vector[symbol]
  );

  const first = values.find(
    value => Math.abs(value) > 1e-12
  );

  if (first == null) return null;

  // Dividing by the first nonzero signed exponent
  // identifies both powers and reciprocal structures.

  return values.map(value =>
    Number((value / first).toPrecision(12))
  ).join(",");
}

function geometryParameters(recipe) {
  const text = expressionText(
    recipe.external_geometry
  );

  return new Set(
    (text.match(
      /(?<![\p{L}\p{N}_])[\p{L}_][\p{L}\p{N}_]*/gu
    ) || []).filter(token =>
      ![
        "sqrt", "log", "ln", "exp",
        "sin", "cos", "tan",
      ].includes(token)
    )
  );
}

export function leftProfile(group) {
  return group.members.map(recipe => {
    const vector = planckPowerVector(
      recipe.external_boundary
    );

    return {
      number: Number(recipe.recipe_number),
      id: recipe.constant_id,
      vector,
      direction: powerDirection(vector),
      geometry: geometryParameters(recipe),
    };
  });
}

export function compareLeft(a, b) {
  const left = leftProfile(a);
  const right = leftProfile(b);

  const directionsA = new Set(
    left.map(r => r.direction).filter(Boolean)
  );

  const directionsB = new Set(
    right.map(r => r.direction).filter(Boolean)
  );

  const matchedA = left.filter(row =>
    row.direction &&
    directionsB.has(row.direction)
  ).length;

  const matchedB = right.filter(row =>
    row.direction &&
    directionsA.has(row.direction)
  ).length;

  const boundaryCoverage = Math.min(
    matchedA / Math.max(1, left.length),
    matchedB / Math.max(1, right.length)
  );

  const parametersA = new Set(
    left.flatMap(r => [...r.geometry])
  );

  const parametersB = new Set(
    right.flatMap(r => [...r.geometry])
  );

  const sharedGeometry = [...parametersA].filter(
    token => parametersB.has(token)
  );

  const union = new Set([
    ...parametersA,
    ...parametersB,
  ]);

  const geometryOverlap = union.size
    ? sharedGeometry.length / union.size
    : 0;

  return {
    boundaryCoverage,
    matchedA,
    matchedB,
    populationA: left.length,
    populationB: right.length,
    sharedGeometry,
    geometryOverlap,
    unsupportedA: left.filter(
      r => r.vector == null
    ).length,
    unsupportedB: right.filter(
      r => r.vector == null
    ).length,
  };
}

export function discoverLeftAffinities(
  groups,
  sourceKey
) {
  const source = groups.find(
    g => g.key === sourceKey
  );

  if (!source) return [];

  return groups.filter(
    group =>
      group.key !== sourceKey &&
      (group.column <= 2) ===
      (source.column <= 2)
  ).map(group => ({
    sourceKey,
    targetKey: group.key,
    targetColumn: group.column,
    targetIsland: group.island,
    targetRoot: group.rootId,
    ...compareLeft(source, group),
  })).filter(
    row =>
      row.boundaryCoverage > 0 ||
      row.sharedGeometry.length > 0
  ).sort(
    (a, b) =>
      b.boundaryCoverage -
        a.boundaryCoverage ||
      b.geometryOverlap - a.geometryOverlap
  );
}
