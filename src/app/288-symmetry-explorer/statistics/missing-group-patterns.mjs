function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b) [a, b] = [b, a % b];

  return a || 1;
}

function rational(n, d = 1) {
  if (
    !Number.isSafeInteger(n) ||
    !Number.isSafeInteger(d) ||
    d === 0
  ) throw Error("Invalid rational");

  if (d < 0) {
    n = -n;
    d = -d;
  }

  const g = gcd(n, d);

  return [n/g, d/g];
}

function add(a, b) {
  return rational(
    a[0]*b[1] + b[0]*a[1],
    a[1]*b[1]
  );
}

function multiply(a, b) {
  return rational(
    a[0]*b[0],
    a[1]*b[1]
  );
}

function exponent(raw) {
  const value = Number(raw);

  if (!Number.isFinite(value)) {
    throw Error("Invalid power");
  }

  for (let d = 1; d <= 36; d++) {
    const n = Math.round(value*d);

    if (Math.abs(value - n/d) < 1e-14) {
      return rational(n, d);
    }
  }

  throw Error("Unsupported power");
}

function addFactor(map, token, power) {
  const result = add(
    map.get(token) || [0, 1],
    power
  );

  if (result[0] === 0) map.delete(token);
  else map.set(token, result);
}

function combine(a, b, direction = 1) {
  const result = new Map(a);

  for (const [token, power] of b) {
    addFactor(
      result,
      token,
      multiply(power, [direction, 1])
    );
  }

  return result;
}

function raise(map, power) {
  return new Map(
    [...map].map(([token, exp]) => [
      token,
      multiply(exp, power),
    ]).filter(([, exp]) => exp[0] !== 0)
  );
}

function primeFactors(n) {
  if (
    !Number.isSafeInteger(n) ||
    n < 1 || n > 1000000
  ) throw Error("Unsupported integer");

  const result = new Map();

  for (let p = 2; p*p <= n; p++) {
    while (n % p === 0) {
      addFactor(result, `#${p}`, [1, 1]);
      n /= p;
    }
  }

  if (n > 1) {
    addFactor(result, `#${n}`, [1, 1]);
  }

  return result;
}

export function symbolicFactors(expression) {
  try {
    const source = String(expression)
      .replace(/\s+/g, "")
      .replace(/\*\*/g, "^")
      .replace(/sqrt_(\d+)/g, "sqrt($1)");

    const tokens = source.match(
      /\d+(?:\.\d+)?|[\p{L}_][\p{L}\p{N}_]*|[()*\/^+-]/gu
    ) || [];

    if (tokens.join("") !== source) {
      return null;
    }

    let index = 0;

    function take(expected) {
      if (tokens[index++] !== expected) {
        throw Error("Unexpected token");
      }
    }

    function readPower() {
      const enclosed = tokens[index] === "(";

      if (enclosed) index++;

      let sign = 1;

      if (tokens[index] === "-") {
        index++;
        sign = -1;
      } else if (tokens[index] === "+") {
        index++;
      }

      let result = exponent(tokens[index++]);

      if (enclosed && tokens[index] === "/") {
        index++;

        const denominator =
          exponent(tokens[index++]);

        result = multiply(
          result,
          rational(
            denominator[1],
            denominator[0]
          )
        );
      }

      if (enclosed) take(")");

      return multiply(result, [sign, 1]);
    }

    function atom() {
      const token = tokens[index++];

      let result;

      if (token === "(") {
        result = product();
        take(")");
      } else if (token === "sqrt") {
        take("(");
        result = raise(product(), [1, 2]);
        take(")");
      } else if (token === "-") {
        result = atom();
      } else if (/^\d+$/.test(token || "")) {
        result = primeFactors(Number(token));
      } else if (
        /^[\p{L}_][\p{L}\p{N}_]*$/u.test(
          token || ""
        )
      ) {
        result = new Map([[token, [1, 1]]]);
      } else {
        throw Error("Unsupported expression");
      }

      if (tokens[index] === "^") {
        index++;
        result = raise(result, readPower());
      }

      return result;
    }

    function product() {
      let result = atom();

      while (
        tokens[index] === "*" ||
        tokens[index] === "/"
      ) {
        const operator = tokens[index++];

        result = combine(
          result,
          atom(),
          operator === "/" ? -1 : 1
        );
      }

      return result;
    }

    const result = product();

    return index === tokens.length
      ? result
      : null;

  } catch {
    return null;
  }
}

function coreKey(map) {
  const entries = [];

  for (const [token, power] of map) {
    let [n, d] = power;

    if (token.startsWith("#")) {
      n -= Math.floor(n/d)*d;
    }

    if (n) entries.push([token, n, d]);
  }

  return JSON.stringify(
    entries.sort((a, b) =>
      a[0].localeCompare(b[0])
    )
  );
}

function smallRational(map) {
  let numerator = 1;
  let denominator = 1;

  for (const [token, power] of map) {
    if (
      !token.startsWith("#") ||
      power[1] !== 1
    ) return null;

    const p = Number(token.slice(1));
    const n = power[0];

    if (n > 0) numerator *= p**n;
    else denominator *= p**(-n);

    if (
      numerator > 288 ||
      denominator > 288
    ) return null;
  }

  const [n, d] = rational(
    numerator, denominator
  );

  return d === 1 ? String(n) : `${n}/${d}`;
}

export function compareGroupExpressions(
  a, b, requiredToken
) {
  const A = typeof a === "string"
    ? symbolicFactors(a) : a;

  const B = typeof b === "string"
    ? symbolicFactors(b) : b;

  if (!A || !B) return null;

  const ratio = smallRational(
    combine(B, A, -1)
  );

  if (ratio) return {
    kind: ratio === "1"
      ? "Identical geometric magnitude"
      : "Exact symbolic multiple",
    description: `B = (${ratio}) A`,
    factor: ratio,
    strength: ratio === "1" ? 4 : 3,
  };

  const reciprocal = smallRational(
    combine(B, A)
  );

  if (reciprocal) return {
    kind: "Exact symbolic reciprocal",
    description: `B = (${reciprocal}) / A`,
    factor: reciprocal,
    strength: 3,
  };

  const shared = [...A.keys()].filter(token =>
    !token.startsWith("#") &&
    token !== requiredToken &&
    B.has(token) &&
    Math.sign(A.get(token)[0]) ===
      Math.sign(B.get(token)[0])
  );

  return shared.length ? {
    kind: "Additional shared geometric factors",
    description: shared.join(", "),
    strength: 1,
  } : null;
}

function preference(a, b) {
  return (
    Number(Boolean(b.certifiedList)) -
      Number(Boolean(a.certifiedList)) ||
    a.complexity - b.complexity ||
    a.maxResidual - b.maxResidual
  );
}

function indexCandidates(options, requiredToken) {
  const direct = new Map();
  const inverse = new Map();
  const shared = new Map();
  const items = [];

  function put(map, key, item) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }

  for (const option of options) {
    const map = symbolicFactors(option.expression);

    if (!map) continue;

    const item = {
      option,
      map,
      core: coreKey(map),
    };

    items.push(item);

    put(direct, item.core, item);

    put(
      inverse,
      coreKey(raise(map, [-1, 1])),
      item
    );

    for (const token of map.keys()) {
      if (
        !token.startsWith("#") &&
        token !== requiredToken
      ) {
        put(shared, token, item);
      }
    }
  }

  return {direct, inverse, shared, items};
}

export function findGroupPatterns(
  proposals, tasks, requiredToken, limit = 60
) {
  const results = [];
  const seen = new Set();

  function record(side, options, relations, total) {
    const key = JSON.stringify(
      options.map(option => [
        option.targetKey,
        option.expression,
      ]).sort((a, b) =>
        a[0].localeCompare(b[0])
      )
    );

    if (seen.has(key)) return;

    seen.add(key);

    results.push({
      key,
      side,
      options,
      relations,
      coverage: options.length,
      eligibleTargets: total,
      strength: Math.min(
        ...relations.map(r => r.strength)
      ),
      certified: options.every(
        option => option.certifiedList
      ),
      complexity: options.reduce(
        (sum, o) => sum + o.complexity, 0
      ),
      maxResidual: Math.max(
        ...options.map(o => o.maxResidual)
      ),
    });
  }

  for (const side of ["left", "right"]) {
    const targets = tasks.filter(
      task => task.side === side
    );

    if (targets.length < 2) continue;

    const indexes = targets.map(task =>
      indexCandidates(
        proposals.filter(
          option => option.targetKey === task.key
        ).flatMap(option => [
          option,
          ...(option.wallAlternatives || []),
        ]).sort(preference),
        requiredToken
      )
    );

    for (let i = 0; i < indexes.length; i++) {
      for (const anchor of indexes[i].items) {
        const options = [anchor.option];
        const relations = [];

        for (let j = i+1; j < indexes.length; j++) {
          const other = indexes[j];

          let best = null;

          function consider(pool) {
            for (const item of new Set(pool)) {
              const relation =
                compareGroupExpressions(
                  anchor.map,
                  item.map,
                  requiredToken
                );

              if (!relation) continue;

              if (
                !best ||
                relation.strength > best.strength ||
                (
                  relation.strength === best.strength &&
                  preference(
                    item.option, best.option
                  ) < 0
                )
              ) {
                best = {
                  ...relation,
                  option: item.option,
                  from: anchor.option.changes[0].number,
                  to: item.option.changes[0].number,
                };
              }
            }
          }

          consider([
            ...(other.direct.get(anchor.core) || []),
            ...(other.inverse.get(anchor.core) || []),
          ]);

          if (!best || best.strength < 3) {
            const secondary = [];

            for (const token of anchor.map.keys()) {
              if (token === requiredToken) continue;

              secondary.push(
                ...(other.shared.get(token) || [])
                  .slice(0, 8)
              );
            }

            consider(secondary);
          }

          if (!best) continue;

          options.push(best.option);
          relations.push(best);

          record(
            side,
            [anchor.option, best.option],
            [best],
            targets.length
          );
        }

        if (options.length > 2) {
          record(
            side,
            options,
            relations,
            targets.length
          );
        }
      }
    }
  }

  return results.sort((a, b) =>
    Number(b.coverage === b.eligibleTargets) -
      Number(a.coverage === a.eligibleTargets) ||
    b.strength - a.strength ||
    b.coverage - a.coverage ||
    Number(b.certified) - Number(a.certified) ||
    a.complexity - b.complexity ||
    a.maxResidual - b.maxResidual
  ).slice(0, limit);
}
