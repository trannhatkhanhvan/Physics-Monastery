// Canonical dimensional basis:
// Mass, Length, Time, Charge, Temperature,
// Amount of substance, Luminous intensity.

export const BASIS = [
  'M', 'L', 'T', 'Q', 'Θ', 'N', 'Jᵥ'
];

const ZERO = [0, 0, 0, 0, 0, 0, 0];

const UNITS = {
  '1': ZERO,

  kg:  [1, 0, 0, 0, 0, 0, 0],
  u:   [1, 0, 0, 0, 0, 0, 0],

  m:   [0, 1, 0, 0, 0, 0, 0],
  fm:  [0, 1, 0, 0, 0, 0, 0],

  s:   [0, 0, 1, 0, 0, 0, 0],
  C:   [0, 0, 0, 1, 0, 0, 0],
  K:   [0, 0, 0, 0, 1, 0, 0],
  mol: [0, 0, 0, 0, 0, 1, 0],

  cd:  [0, 0, 0, 0, 0, 0, 1],
  lm:  [0, 0, 0, 0, 0, 0, 1],

  sr: ZERO,
  cycle: ZERO,
  cycles: ZERO,

  c:   [0, 1,-1, 0, 0, 0, 0],

  Hz:  [0, 0,-1, 0, 0, 0, 0],
  MHz: [0, 0,-1, 0, 0, 0, 0],

  J:   [1, 2,-2, 0, 0, 0, 0],
  eV:  [1, 2,-2, 0, 0, 0, 0],
  MeV: [1, 2,-2, 0, 0, 0, 0],
  GeV: [1, 2,-2, 0, 0, 0, 0],
  E_h: [1, 2,-2, 0, 0, 0, 0],

  W:   [1, 2,-3, 0, 0, 0, 0],
  N:   [1, 1,-2, 0, 0, 0, 0],

  A:   [0, 0,-1, 1, 0, 0, 0],
  V:   [1, 2,-2,-1, 0, 0, 0],
  F:   [-1,-2,2, 2, 0, 0, 0],
  H:   [1, 2, 0,-2, 0, 0, 0],
  T:   [1, 0,-1,-1, 0, 0, 0],

  Ohm: [1, 2,-1,-2, 0, 0, 0],
  'Ω': [1, 2,-1,-2, 0, 0, 0],

  S:   [-1,-2,1, 2, 0, 0, 0],
  Wb:  [1, 2,-1,-1, 0, 0, 0]
};

// Resolve the intended meaning of the three
// ambiguous unit expressions in the recipes.

const NOTATION = {
  '1/s*T': '1/(s*T)',
  '1/m*T': '1/(m*T)',
  'J/mol*K': 'J/(mol*K)'
};

function add(a, b, sign = 1) {
  return a.map((x, i) => x + sign * b[i]);
}

function multiply(a, exponent) {
  return a.map(x => x * exponent);
}

export function dimensionVector(raw) {
  let expression = String(raw ?? '').trim();

  if (expression === '' || expression === '-') {
    return [...ZERO];
  }

  expression = NOTATION[expression] ?? expression;

  expression = expression
    .replace(/\s*([*/^()])\s*/g, '$1')
    .replace(/\s+/g, '*');

  const tokens = expression.match(
    /[A-Za-z_Ω]+|\d+|[*/^()+-]/g
  ) || [];

  if (tokens.join('') !== expression) {
    throw new Error(
      `Unsupported dimension expression: ${raw}`
    );
  }

  let cursor = 0;

  function consume(expected) {
    const token = tokens[cursor++];

    if (expected !== undefined && token !== expected) {
      throw new Error(
        `Expected ${expected} in ${raw}`
      );
    }

    return token;
  }

  function atom() {
    let vector;

    if (tokens[cursor] === '(') {
      consume('(');
      vector = product();
      consume(')');
    } else {
      const unit = consume();

      if (!Object.hasOwn(UNITS, unit)) {
        throw new Error(
          `Unknown unit ${unit} in ${raw}`
        );
      }

      vector = [...UNITS[unit]];
    }

    if (tokens[cursor] === '^') {
      consume('^');

      let sign = 1;

      if (
        tokens[cursor] === '-' ||
        tokens[cursor] === '+'
      ) {
        sign = consume() === '-' ? -1 : 1;
      }

      const token = consume();

      if (!/^\d+$/.test(token ?? '')) {
        throw new Error(
          `Invalid dimension exponent in ${raw}`
        );
      }

      vector = multiply(vector, sign * Number(token));
    }

    return vector;
  }

  function product() {
    let vector = atom();

    while (
      tokens[cursor] === '*' ||
      tokens[cursor] === '/'
    ) {
      const operation = consume();
      const next = atom();

      vector = add(
        vector,
        next,
        operation === '/' ? -1 : 1
      );
    }

    return vector;
  }

  const result = product();

  if (cursor !== tokens.length) {
    throw new Error(
      `Unconsumed dimension tokens in ${raw}`
    );
  }

  return result.map(x => x === 0 ? 0 : x);
}

export function dimensionRadiusSquared(vector) {
  return vector.reduce(
    (sum, exponent) => sum + exponent ** 2,
    0
  );
}

export function dimensionKey(vector) {
  return vector.join(',');
}

// Reciprocal dimensions share an unoriented
// lattice axis. Choose the representative whose
// first nonzero exponent is positive.

function canonicalAxis(vector) {
  const first = vector.find(x => x !== 0) ?? 0;

  return first < 0
    ? multiply(vector, -1)
    : [...vector];
}

function compareVectors(a, b) {
  for (let i = 0; i < BASIS.length; i++) {
    if (a[i] !== b[i]) {
      return b[i] - a[i];
    }
  }

  return 0;
}

export function compareDimensionalVectors(a, b) {
  // First: radial shells around the origin.

  const radialDifference =
    dimensionRadiusSquared(a) -
    dimensionRadiusSquared(b);

  if (radialDifference !== 0) {
    return radialDifference;
  }

  // Second: group reciprocal vectors along
  // their shared unoriented lattice axis.

  const axisDifference = compareVectors(
    canonicalAxis(a),
    canonicalAxis(b)
  );

  if (axisDifference !== 0) {
    return axisDifference;
  }

  // Third: separate positive and negative
  // orientations, keeping them adjacent.

  return compareVectors(a, b);
}

export function formatDimension(vector) {
  const superscript = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹'
  };

  const terms = [];

  vector.forEach((exponent, i) => {
    if (exponent === 0) return;

    const power = exponent === 1
      ? ''
      : String(exponent)
          .split('')
          .map(x => superscript[x])
          .join('');

    terms.push(BASIS[i] + power);
  });

  return terms.join(' ') || '1';
}
