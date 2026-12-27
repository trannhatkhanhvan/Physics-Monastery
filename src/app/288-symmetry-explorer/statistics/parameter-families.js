// Editable geometric family registry.
//
// A shared family does not, by itself, assert
// an exact algebraic identity between its members.

export const PLANCK_DIVISORS = [8, 18, 32, 35, 44];

export const GEOMETRIC_FAMILIES = [
  {
    id: "transform-space",
    label: "Transform-space geometry",
    members: PLANCK_DIVISORS.map(n => `4pi/${n}`),
    finite: true,
  },
  {
    id: "lemniscatic",
    label: "Lemniscatic geometry",
    members: ["s", "L", "L_1", "L_2", "C_U", "G_Ga"],
    finite: true,
  },
  {
    id: "hyperbolic",
    label: "Hyperbolic manifold geometry",
    members: ["G_Gi", "V_fe", "K"],
    finite: false,
  },
  {
    id: "dottie-laplace",
    label: "Dottie–Laplace geometry (provisional)",
    members: ["D_Do", "L_LL"],
    finite: true,
    provisional: true,
  },
  {
    id: "qrs",
    label: "QRS geometry",
    members: ["C_Q", "C_QA"],
    finite: true,
  },
  {
    id: "feigenbaum",
    label: "Period-doubling geometry",
    members: ["α_F", "δ_F"],
    finite: true,
  },
  {
    id: "zhe",
    label: "Zhe root geometry",
    members: [
      "zhe_1", "zhe_2", "zhe_3", "zhe_4",
      "zhe_theta", "zhe_r"
    ],
    finite: true,
  },
];

const ignored = new Set([
  "i", "sqrt", "log", "ln", "exp", "abs",
  "sin", "cos", "tan", "Gamma", "Γ",
]);

export function parameterNames(value) {
  const text = String(value ?? "");

  return [...new Set(
    (text.match(
      /(?<![\p{L}\p{N}_])[\p{L}_][\p{L}\p{N}_]*/gu
    ) || []).filter(token => !ignored.has(token))
  )];
}

export function geometryText(block) {
  if (!block) return "1";

  if (block.structure != null) {
    return String(block.structure);
  }

  const top = (block.numerator || []).join("*") || "1";
  const bottom = (block.denominator || []).join("*");

  return bottom ? `(${top})/(${bottom})` : top;
}

export function geometryParameters(block) {
  return parameterNames(geometryText(block));
}

export function familyIds(token, dictionary = GEOMETRIC_FAMILIES) {
  const result = dictionary.filter(
    family => family.members.includes(token)
  ).map(family => family.id);

  // Recognize knot-volume naming patterns.
  if (
    /^V_(?:fe|K\d+_\d+|\d+(?:_\d+|_a|a\d+))$/.test(token)
    && !result.includes("hyperbolic")
  ) {
    result.push("hyperbolic");
  }

  return result;
}

// This detects explicitly recognizable transform-space
// ratios, rather than attempting numerical identification.

export function transformMembers(block) {
  const found = new Set();

  // !5 is the derangement number 44,
  // not the factorial 5!.
  function normalize(value) {
    return String(value ?? "")
      .replace(/\s+/g, "")
      .replace(/π/g, "pi")
      .replace(/!5(?!\d)/g, "44");
  }

  const expressions = [
    geometryText(block),
    ...(block?.numerator || []),
    ...(block?.denominator || []),
  ];

  for (const expression of expressions) {
    const text = normalize(expression);

    for (const n of PLANCK_DIVISORS) {

      // Forward orientation: 4pi/n
      const forward = new RegExp(
        `(?:4\\*?pi|pi\\*?4)\\)?/\\(?${n}(?![0-9.])`
      );

      // Reciprocal orientation: n/(4pi)
      const reciprocal = new RegExp(
        `(?:^|[^\\w.])${n}\\)?/\\(?(?:4\\*?pi|pi\\*?4)(?![\\w.])`
      );

      if (forward.test(text) || reciprocal.test(text)) {
        found.add(`4pi/${n}`);
      }
    }
  }

  const numerator = (block?.numerator || []).map(normalize);
  const denominator = (block?.denominator || []).map(normalize);

  function hasFourPi(factors) {
    return (
      (
        factors.includes("4") &&
        factors.includes("pi")
      ) ||
      factors.some(factor =>
        /^(?:4\*?pi|pi\*?4)$/.test(
          factor.replace(/[()]/g, "")
        )
      )
    );
  }

  for (const n of PLANCK_DIVISORS) {
    const divisor = String(n);

    // Recognize the factorized forward representation.
    if (
      hasFourPi(numerator) &&
      denominator.includes(divisor)
    ) {
      found.add(`4pi/${n}`);
    }

    // Recognize the factorized reciprocal representation,
    // including !5 in the numerator.
    if (
      hasFourPi(denominator) &&
      numerator.includes(divisor)
    ) {
      found.add(`4pi/${n}`);
    }
  }

  return [...found];
}


// PLANCK_DIVISOR_RECOGNITION_V1
//
// Detect explicit numerical factor bases.
// Do not confuse symbol subscripts or numerical
// exponents with geometric factor bases.

function explicitDivisorBases(expression) {
  const tokens = String(expression ?? "").match(
    /!5(?![\p{L}\p{N}_])|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[\p{L}_][\p{L}\p{N}\p{M}_]*|\*\*|[^\s]/gu
  ) || [];

  const found = new Set();

  function skipParentheses(index) {
    let depth = 0;

    while (index < tokens.length) {
      const token = tokens[index++];

      if (token === "(") depth++;
      if (token === ")") depth--;

      if (depth === 0) break;
    }

    return index;
  }

  for (let i = 0; i < tokens.length;) {
    const token = tokens[i++];

    // Skip the exponent itself, not its base.
    if (token === "^" || token === "**") {
      while (
        tokens[i] === "+" ||
        tokens[i] === "-" ||
        tokens[i] === "−"
      ) i++;

      if (tokens[i] === "(") {
        i = skipParentheses(i);
      } else {
        i++;

        // Also skip function arguments belonging
        // to an exponent, e.g. x^sqrt(18).
        if (tokens[i] === "(") {
          i = skipParentheses(i);
        }
      }

      continue;
    }

    if (token === "!5") {
      found.add(44);
      continue;
    }

    if (
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(token)
    ) {
      const number = Number(token);

      if (PLANCK_DIVISORS.includes(number)) {
        found.add(number);
      }
    }
  }

  return [...found];
}

export function planckDivisorEvidence(block) {
  const evidence = {};

  if (!block) return evidence;

  function record(expression, side, fallback = false) {
    const text = String(expression);

    for (const number of explicitDivisorBases(text)) {
      const key = String(number);

      if (fallback && evidence[key]?.length) continue;

      if (!evidence[key]) evidence[key] = [];

      if (!evidence[key].some(item =>
        item.expression === text && item.side === side
      )) {
        evidence[key].push({
          expression: text,
          side,
        });
      }
    }
  }

  for (const side of ["numerator", "denominator"]) {
    for (const factor of block[side] || []) {
      record(factor, side);
    }
  }

  // Supplement the factor arrays with the complete
  // expression when a divisor appears only there.
  if (block.structure) {
    record(block.structure, "structure", true);
  }

  return evidence;
}

export function planckDivisorMembers(block) {
  return Object.keys(planckDivisorEvidence(block))
    .map(Number);
}

export function planckColumnCoverage(recipes) {
  const columns = Array.from(
    { length: 8 },
    (_, i) => ({
      column: i + 1,
      members: Object.fromEntries(
        PLANCK_DIVISORS.map(number => [number, []])
      ),
    })
  );

  for (const recipe of recipes) {
    const row = columns[Number(recipe.column) - 1];

    if (!row) continue;

    const external = planckDivisorEvidence(
      recipe.external_geometry
    );

    const internal = planckDivisorEvidence(
      recipe.inversion_geometry
    );

    for (const divisor of PLANCK_DIVISORS) {
      const outside = external[divisor] || [];
      const inside = internal[divisor] || [];

      if (!outside.length && !inside.length) continue;

      row.members[divisor].push({
        number: Number(recipe.recipe_number),
        id: recipe.constant_id,
        external: outside,
        internal: inside,
      });
    }
  }

  return columns.map(row => {
    const used = PLANCK_DIVISORS.filter(
      number => row.members[number].length > 0
    );

    return {
      ...row,
      used,
      missing: PLANCK_DIVISORS.filter(
        number => !used.includes(number)
      ),
      coverage: used.length,
      balanced: used.length === 0 ||
                used.length === PLANCK_DIVISORS.length,
    };
  });
}
