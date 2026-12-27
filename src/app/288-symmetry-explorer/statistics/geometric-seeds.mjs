
// Bounded discovery of reusable geometric factors.
// Uses only known closed-form library values.
// No execution of arbitrary mathematical source code.

export const COMPOUND_SEED_LIMIT = 24;

function unwrap(raw) {
  let text = String(raw).trim();

  while (
    text.startsWith("(") &&
    text.endsWith(")")
  ) {
    let depth = 0;
    let complete = true;

    for (let i = 0; i < text.length; i++) {
      if (text[i] === "(") depth++;
      if (text[i] === ")") depth--;

      if (
        depth === 0 &&
        i < text.length - 1
      ) {
        complete = false;
        break;
      }
    }

    if (!complete) break;

    text = text.slice(1, -1);
  }

  return text;
}

function splitProducts(text) {
  const pieces = [];
  let depth = 0;
  let start = 0;
  let operator = "*";

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === "(") depth++;
    if (ch === ")") depth--;

    if (
      depth === 0 &&
      (ch === "*" || ch === "/")
    ) {
      pieces.push({
        operator,
        text: text.slice(start, i),
      });

      operator = ch;
      start = i + 1;
    }
  }

  pieces.push({
    operator,
    text: text.slice(start),
  });

  return pieces;
}

function exponentValue(raw) {
  const text = unwrap(raw);

  if (/^[+-]?\d+(?:\.\d+)?$/.test(text)) {
    return Number(text);
  }

  const match = text.match(
    /^([+-]?\d+)\/(\d+)$/
  );

  return match && Number(match[2])
    ? Number(match[1]) / Number(match[2])
    : NaN;
}

function result(value, tokens = [], cost = 0) {
  return Number.isFinite(value)
    ? {
        value,
        tokens: [...new Set(tokens)],
        cost,
      }
    : null;
}

function combine(a, b, operator) {
  if (!a || !b) return null;

  return result(
    operator === "/"
      ? a.value / b.value
      : a.value * b.value,
    [...a.tokens, ...b.tokens],
    a.cost + b.cost
  );
}

export function evaluateFactor(raw, library) {
  const values = new Map();

  for (const entry of library) {
    const value = Number(entry.value);

    if (Number.isFinite(value)) {
      values.set(entry.token, value);
    }
  }

  function parse(input) {
    const text = unwrap(input);

    if (!text) return null;

    if (values.has(text)) {
      return result(
        values.get(text),
        [text],
        1
      );
    }

    if (text === "!5") {
      return result(44, [], 1);
    }

    if (
      /^[+-]?\d+(?:\.\d+)?$/.test(text)
    ) {
      const value = Number(text);

      return result(
        value,
        [],
        Math.abs(value) === 1
          ? 0
          : text.replace(/[^0-9]/g, "").length
      );
    }

    // Reject additive expressions. Their factors
    // require a separate symbolic search.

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

    const pieces = splitProducts(text);

    if (pieces.length > 1) {
      let answer = result(1);

      for (const piece of pieces) {
        answer = combine(
          answer,
          parse(piece.text),
          piece.operator
        );

        if (!answer) return null;
      }

      return answer;
    }

    if (text.startsWith("-")) {
      const inner = parse(text.slice(1));

      return inner
        ? result(
            -inner.value,
            inner.tokens,
            inner.cost
          )
        : null;
    }

    depth = 0;

    // Recognize powers before function wrappers.

    for (let i = 0; i < text.length; i++) {
      if (text[i] === "(") depth++;
      if (text[i] === ")") depth--;

      if (depth === 0 && text[i] === "^") {
        const base = parse(text.slice(0, i));
        const exponent = exponentValue(
          text.slice(i + 1)
        );

        if (
          !base ||
          !Number.isFinite(exponent)
        ) return null;

        return result(
          base.value ** exponent,
          base.tokens,
          base.cost + Number(exponent !== 1)
        );
      }
    }

    if (
      text.startsWith("sqrt(") &&
      text.endsWith(")")
    ) {
      const inner = parse(
        text.slice(5, -1)
      );

      return inner
        ? result(
            Math.sqrt(inner.value),
            inner.tokens,
            inner.cost + 1
          )
        : null;
    }

    return null;
  }

  return parse(
    String(raw)
      .replace(/\s+/g, "")
      .replace(/\*\*/g, "^")
  );
}

function subexpressions(raw) {
  const found = new Set();

  function visit(input) {
    const text = unwrap(input);

    if (!text || found.has(text)) return;

    found.add(text);

    const pieces = splitProducts(text);

    if (pieces.length > 1) {
      for (const piece of pieces) {
        visit(piece.text);
      }

      // Extract contiguous multiplicative terms,
      // preserving numerator/denominator direction.

      for (let start = 0; start < pieces.length; start++) {
        for (
          let end = start + 1;
          end < Math.min(
            pieces.length,
            start + 4
          );
          end++
        ) {
          const chunk = pieces.slice(
            start, end + 1
          );

          const expression = chunk.map(
            (part, index) =>
              index === 0
                ? part.operator === "/"
                  ? `1/(${part.text})`
                  : part.text
                : part.operator + part.text
          ).join("");

          found.add(expression);
        }
      }
    }

    if (
      text.startsWith("sqrt(") &&
      text.endsWith(")")
    ) {
      visit(text.slice(5, -1));
    }
  }

  visit(
    String(raw)
      .replace(/\s+/g, "")
      .replace(/\*\*/g, "^")
  );

  return [...found];
}

export function compoundSeeds({
  recipes,
  groupNumbers,
  column,
  library,
  geometryText,
  limit = COMPOUND_SEED_LIMIT,
}) {
  const members = new Set(
    groupNumbers.map(Number)
  );

  const candidates = new Map();

  for (const recipe of recipes) {
    const number = Number(
      recipe.recipe_number
    );

    const local = members.has(number);

    if (
      !local &&
      Number(recipe.column) !== Number(column)
    ) continue;

    // Only geometric factors are admitted.
    // Dimensional boundaries are kept separate.

    for (const layer of [
      "external_geometry",
      "inversion_geometry",
    ]) {
      const expression = geometryText(
        recipe[layer]
      );

      for (const part of subexpressions(expression)) {
        const evaluated = evaluateFactor(
          part, library
        );

        if (
          !evaluated ||
          !evaluated.tokens.length ||
          evaluated.cost < 2 ||
          evaluated.cost > 6 ||
          Math.abs(evaluated.value) < 1e-20 ||
          Math.abs(evaluated.value) > 1e20
        ) continue;

        const magnitude = Math.abs(
          evaluated.value
        );

        const positiveExpression =
          evaluated.value < 0
            ? `-(${part})`
            : part;

        for (const inverse of [false, true]) {
          const value = inverse
            ? 1 / magnitude
            : magnitude;

          if (Math.abs(value - 1) < 1e-14) {
            continue;
          }

          const expression = inverse
            ? `1/(${positiveExpression})`
            : positiveExpression;

          const key = expression.replace(
            /\s+/g, ""
          );

          if (!candidates.has(key)) {
            candidates.set(key, {
              label: expression,
              expression,
              value,
              cost: evaluated.cost,
              tokens: evaluated.tokens,
              token: null,
              compound: true,
              groupMembers: new Set(),
              columnMembers: new Set(),
              layers: new Set(),
            });
          }

          const candidate = candidates.get(key);

          candidate.columnMembers.add(number);
          candidate.layers.add(layer);

          if (local) {
            candidate.groupMembers.add(number);
          }
        }
      }
    }
  }

  return [...candidates.values()].sort(
    (a, b) =>
      b.groupMembers.size -
        a.groupMembers.size ||
      b.layers.size - a.layers.size ||
      b.columnMembers.size -
        a.columnMembers.size ||
      a.cost - b.cost
  ).slice(0, limit).map(candidate => ({
    ...candidate,
    groupMembers: candidate.groupMembers.size,
    columnMembers: candidate.columnMembers.size,
    layers: [...candidate.layers],
  }));
}
