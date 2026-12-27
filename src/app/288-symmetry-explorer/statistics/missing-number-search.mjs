import {
  canonicalRootAction
} from "./poster-moves.mjs";


function validNumber(value) {
  if (
    value == null ||
    String(value).trim() === ""
  ) return NaN;

  return Number(value);
}

export function selectableMissingNumbers(library) {
  return library.filter(row =>
    /^[\p{L}_][\p{L}\p{N}_]*$/u.test(row.token) &&
    Number.isFinite(Number(row.value)) &&
    Number(row.value) !== 0
  );
}

export function requiredNumberSeeds(
  token, library, anchors = []
) {
  const row = library.find(r => r.token === token);

  if (!row) return [];

  const raw = Number(row.value);

  if (!Number.isFinite(raw) || raw === 0) {
    return [];
  }

  const base = raw < 0
    ? `(-${token})`
    : token;

  const magnitude = Math.abs(raw);

  const seeds = [
    1, -1, 0.5, -0.5, 2, -2
  ].map(power => {
    const positive = Math.abs(power);

    const term =
      positive === 0.5
        ? `sqrt(${base})`
        : positive === 2
          ? `(${base})^2`
          : base;

    const expression = power < 0
      ? `1/(${term})`
      : term;

    return {
      token,
      tokens: [token],
      power,
      expression,
      label: expression,
      value: magnitude ** power,
      cost: positive === 1 ? 1 : 2,
    };
  });

  const compound = [];
  const seen = new Set();

  for (const anchor of anchors) {
    const names = [
      ...new Set([
        ...(anchor.tokens || []),
        ...(anchor.token ? [anchor.token] : []),
      ]),
    ];

    if (
      names.includes(token) ||
      !Number.isFinite(anchor.value) ||
      anchor.value <= 0 ||
      !anchor.expression ||
      seen.has(anchor.expression)
    ) continue;

    seen.add(anchor.expression);

    for (const seed of seeds.slice(0, 2)) {
      const expression =
        `(${seed.expression})*(${anchor.expression})`;

      compound.push({
        ...seed,
        expression,
        label: expression,
        value: seed.value * anchor.value,
        cost: seed.cost + (anchor.cost || 1),
        tokens: [token, ...names],
        compound: true,
      });
    }

    // Bound the initial compound-anchor search.
    if (compound.length >= 8) break;
  }

  return [...seeds, ...compound].filter(seed =>
    Number.isFinite(seed.value) &&
    seed.value > 0
  );
}

export function missingNumberTasks({
  recipes,
  numerical,
  permissions,
  token,
  left,
  right,
  sigmaLimit,
}) {
  const tasks = [];
  const unavailable = [];

  if (!token) return { tasks, unavailable };

  for (const recipe of recipes) {
    const number = Number(recipe.recipe_number);
    const id = recipe.constant_id;
    const column = Number(recipe.column);

    const record = numerical[id];

    const rootId = canonicalRootAction(
      recipe.root_transform
    );

    for (const side of ["left", "right"]) {
      if (side === "left" && !left) continue;
      if (side === "right" && !right) continue;

      if (
        permissions[String(number)]?.[side]
          !== false
      ) continue;

      let center;
      let sigma;
      let phase = 0;
      let fixedGeometry = null;
      let error;

      if (!record) {
        error = "Numerical record unavailable";
      } else if (side === "left") {
        const target =
          record.external_geometry_target;

        center = validNumber(target?.center);
        sigma = validNumber(target?.sigma);

        fixedGeometry = target?.fixed_geometry;

        error = target?.error;
      } else {
        const axis = record.root_axis;

        if (axis === "real") {
          center = validNumber(record.internal_real);
        } else if (axis === "imaginary") {
          center = validNumber(record.internal_imag);
          phase = 1;
        } else {
          error = "General complex target";
        }

        sigma = validNumber(
          record.internal_uncertainty
        );
      }

      if (
        error ||
        !Number.isFinite(center) ||
        !Number.isFinite(sigma) ||
        sigma <= 0 ||
        center === 0
      ) {
        unavailable.push({
          number,
          id,
          side,
          reason: error || "Unusable numerical target",
        });

        continue;
      }

      const magnitude = Math.abs(center);
      const delta = sigmaLimit * sigma;

      tasks.push({
        key: `missing:${side}:${number}`,
        description:
          `C${column} G${recipe.island} · ` +
          `${number} ${id} · ` +
          (
            side === "left"
              ? "External geometry"
              : "Inversion geometry"
          ),
        column,
        posterGroup: `${column}:${recipe.island}`,
        rootId,
        members: [{ number, id, rootId }],
        requiredNumbers: [number],
        side,
        requiredToken: token,
        fixedGeometry,
        signedCenter: center,
        targetSigma: sigma,
        phase,
        center: magnitude,
        lower: Math.max(0, magnitude - delta),
        upper: magnitude + delta,
        partial: true,
      });
    }
  }

  return { tasks, unavailable };
}


export function posterParameterNames(value) {
  let expression = String(value ?? "")
    .normalize("NFC")
    .replace(/\s+/g, "")
    .replace(/\*\*/g, "^");

  // Normalize known alternative representations
  // before extracting complete named identifiers.

  const aliases = [
    [
      /(?<![\p{L}\p{N}_])(?:e\^(?:\((?:pi|π)\)|pi|π)|exp\((?:pi|π)\))(?![\p{L}\p{N}_^])/gu,
      "e_pi",
    ],
    [
      /(?<![\p{L}\p{N}_])(?:e\^(?:\((?:gamma|γ)\)|gamma|γ)|exp\((?:gamma|γ)\))(?![\p{L}\p{N}_^])/gu,
      "e_gamma",
    ],
    [
      /(?<![\p{L}\p{N}_])(?:zeta|ζ)\(2\)/gu,
      "zeta_2",
    ],
    [
      /(?<![\p{L}\p{N}_])(?:zeta|ζ)\(3\)/gu,
      "zeta_3",
    ],
    [
      /(?<![\p{L}\p{N}_])P\*(?=$|[)/^])/gu,
      "rho_prime",
    ],
  ];

  for (const [pattern, replacement] of aliases) {
    expression = expression.replace(
      pattern,
      replacement
    );
  }

  return [...new Set(
    expression.match(
      /(?<![\p{L}\p{N}_])[\p{L}_][\p{L}\p{N}_]*/gu
    ) || []
  )];
}

export function posterNumberInventory(recipes) {
  const inventory = new Map();

  const layers = [
    "external_geometry",
    "external_boundary",
    "inversion_geometry",
    "root_transform",
  ];

  for (const recipe of recipes) {
    for (const layer of layers) {
      const block = recipe[layer];

      if (!block) continue;

      const expressions = [];

      if (typeof block === "string") {
        expressions.push(block);
      } else {
        expressions.push(
          ...(block.numerator || []),
          ...(block.denominator || [])
        );

        if (block.structure != null) {
          expressions.push(block.structure);
        }

        if (layer === "root_transform") {
          if (block.id != null) {
            expressions.push(block.id);
          }
          if (block.power != null) {
            expressions.push(block.power);
          }
        }
      }

      const names = new Set(
        expressions.flatMap(posterParameterNames)
      );

      for (const token of names) {
        if (!inventory.has(token)) {
          inventory.set(token, []);
        }

        inventory.get(token).push({
          number: Number(recipe.recipe_number),
          id: recipe.constant_id,
          column: Number(recipe.column),
          island: recipe.island,
          layer,
        });
      }
    }
  }

  return inventory;
}



export function familyCompletionScore(
  before,
  after,
  dictionary
) {
  const rows = [];

  for (const family of dictionary) {
    if (
      !family.finite ||
      family.id === "transform-space" ||
      family.members.length < 2
    ) continue;

    const members = [...new Set(family.members)];

    const previous = members.filter(
      token => before.has(token)
    );

    const next = members.filter(
      token => after.has(token)
    );

    const total = members.length;

    const beforeComplete =
      Number(previous.length === total);

    const afterComplete =
      Number(next.length === total);

    // An entirely unused family does not represent
    // an unresolved poster obligation.

    const beforeGap = previous.length
      ? total - previous.length : 0;

    const afterGap = next.length
      ? total - next.length : 0;

    rows.push({
      id: family.id,
      label: family.label,
      provisional: Boolean(family.provisional),
      before: previous.length,
      after: next.length,
      total,
      completionGain:
        afterComplete - beforeComplete,
      gapGain: beforeGap - afterGap,
      missingBefore: members.filter(
        token => !before.has(token)
      ),
      missingAfter: members.filter(
        token => !after.has(token)
      ),
    });
  }

  return {
    familyGain: rows.reduce(
      (sum, row) => sum + row.completionGain,
      0
    ),

    familyGapGain: rows.reduce(
      (sum, row) => sum + row.gapGain,
      0
    ),

    completion: rows.filter(row =>
      row.before !== row.after
    ),
  };
}

export function missingFamilyPriority(
  token,
  present,
  dictionary
) {
  if (present.has(token)) return 0;

  return dictionary.filter(family =>
    family.finite &&
    family.id !== "transform-space" &&
    family.members.includes(token) &&
    family.members.some(member =>
      present.has(member)
    )
  ).length;
}

export function posterNamesAfterChanges(
  inventory,
  changes
) {
  const replaced = new Set();

  for (const change of changes) {
    const layer = change.layer ||
      "inversion_geometry";

    replaced.add(
      `${Number(change.number)}:${layer}`
    );

    if (
      change.root != null &&
      change.oldRoot !== change.root
    ) {
      replaced.add(
        `${Number(change.number)}:root_transform`
      );
    }
  }

  const names = new Set();

  for (const [token, occurrences] of inventory) {
    if (occurrences.some(row =>
      !replaced.has(
        `${Number(row.number)}:${row.layer}`
      )
    )) names.add(token);
  }

  for (const change of changes) {
    for (const token of posterParameterNames(
      change.proposed
    )) {
      names.add(token);
    }

    if (change.root != null) {
      for (const token of posterParameterNames(
        change.root
      )) {
        names.add(token);
      }
    }
  }

  return names;
}
