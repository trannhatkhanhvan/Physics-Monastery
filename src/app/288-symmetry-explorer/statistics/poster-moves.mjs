
// Canonical poster groups and bounded movement planning.
// All operations are hypothetical and read-only.

const compact = value =>
  String(value ?? "").replace(/\s+/g, "");

// Use the actual root ID and power evaluated by
// the numerical Constant Engine.

export function canonicalRootAction(root) {
  if (!root) return "";

  if (typeof root === "string") {
    return compact(root).replace(/\*\*/g, "^");
  }

  const id = compact(
    root.id || root.structure
  ).replace(/\*\*/g, "^");

  if (!id) return "";

  const power = root.power;

  if (
    power == null ||
    String(power).trim() === "" ||
    Number(power) === 1
  ) return id;

  const simple =
    /^[\p{L}_][\p{L}\p{N}_]*$/u.test(id);

  const exponent = compact(power);

  const formattedPower =
    /^-?\d+(?:\.\d+)?$/.test(exponent)
      ? exponent
      : `(${exponent})`;

  return (
    (simple ? id : `(${id})`) +
    "^" + formattedPower
  );
}

export function posterGroups(recipes) {
  const map = new Map();

  for (const recipe of recipes) {
    const column = Number(recipe.column);
    const island = String(recipe.island);
    const key = `${column}:${island}`;

    if (!map.has(key)) {
      map.set(key, {
        key,
        column,
        island,
        members: [],
      });
    }

    map.get(key).members.push(recipe);
  }

  return [...map.values()].map(group => {
    const members = [...group.members].sort(
      (a, b) =>
        Number(a.recipe_number) -
        Number(b.recipe_number)
    );

    const roots = [...new Set(
      members.map(recipe =>
        canonicalRootAction(
          recipe.root_transform
        )
      )
    )];

    return {
      ...group,
      members,
      roots,
      rootId: roots.length === 1
        ? roots[0]
        : null,
      size: members.length,
      numbers: members.map(
        recipe => Number(recipe.recipe_number)
      ),
    };
  }).sort(
    (a, b) =>
      a.column - b.column ||
      Number(a.island) - Number(b.island)
  );
}

export function posterAudit(groups) {
  const columns = Array(8).fill(0);

  for (const group of groups) {
    columns[group.column - 1] += group.size;
  }

  return {
    columns,
    polar: groups.filter(g => g.column <= 2).length,
    cartesian: groups.filter(g => g.column > 2).length,
    mixedRoots: groups.filter(g => !g.rootId).length,
    population: groups.reduce(
      (sum, g) => sum + g.size, 0
    ),
    balanced: columns.every(n => n === 36),
  };
}

// Actual observed roots permitted in each destination
// column. Additional compatible actions can be added
// after the column-specific root rules are formalized.

function columnRoots(groups, column) {
  return [...new Set(
    groups.filter(g =>
      g.column === column && g.rootId
    ).map(g => g.rootId)
  )];
}

function displacementSets(groups, size) {
  const results = [];

  function visit(start, selected, remaining) {
    if (remaining === 0) {
      results.push(selected);
      return;
    }

    if (selected.length === 3) return;

    for (let i = start; i < groups.length; i++) {
      const group = groups[i];

      if (group.size > remaining) continue;

      visit(
        i + 1,
        [...selected, group],
        remaining - group.size
      );
    }
  }

  visit(0, [], size);
  return results;
}

function assignment(group, column, rootId) {
  return {
    groupKey: group.key,
    from: group.column,
    to: column,
    oldRoot: group.rootId,
    rootId,
    size: group.size,
    numbers: group.numbers,
  };
}

export function validateMove(groups, moves) {
  const populations = posterAudit(groups).columns.slice();
  const seen = new Set();

  for (const move of moves) {
    const group = groups.find(
      g => g.key === move.groupKey
    );

    if (
      !group ||
      seen.has(group.key) ||
      group.column !== move.from ||
      group.size !== move.size ||
      move.to < 1 ||
      move.to > 8 ||
      !columnRoots(groups, move.to).includes(move.rootId)
    ) return false;

    if (
      (move.from <= 2) !== (move.to <= 2)
    ) return false;

    seen.add(group.key);

    populations[move.from - 1] -= group.size;
    populations[move.to - 1] += group.size;
  }

  return populations.every(n => n === 36);
}

export function generateMoves(groups, selectedKey) {
  const group = groups.find(
    g => g.key === selectedKey
  );

  if (!group?.rootId) return [];

  const results = [];

  function add(moves) {
    if (!validateMove(groups, moves)) return;

    const rootChanges = moves.reduce(
      (sum, move) =>
        sum + (
          move.oldRoot !== move.rootId
            ? move.size
            : 0
        ),
      0
    );

    const displaced = moves.slice(1).reduce(
      (sum, move) => sum + move.size,
      0
    );

    results.push({
      key: JSON.stringify(moves.map(
        m => [m.groupKey, m.to, m.rootId]
      )),
      moves,
      rootChanges,
      displaced,
      type: rootChanges
        ? "Different-root"
        : "Same-root",
      description:
        `C${group.column} G${group.island}` +
        ` → C${moves[0].to}` +
        ` · ${displaced} displaced` +
        ` · ${rootChanges} root changes` +
        ` · ${moves[0].rootId}` +
        (moves.length > 1
          ? ` · Exchange ${moves.slice(1)
              .map(m => m.groupKey).join(" + ")}`
          : ""),
    });
  }

  // Alternative roots without changing column population.
  for (const root of columnRoots(groups, group.column)) {
    if (root !== group.rootId) {
      add([assignment(group, group.column, root)]);
    }
  }

  // Balanced whole-group exchanges between columns.
  for (let destination = 1; destination <= 8; destination++) {
    if (destination === group.column) continue;

    if (
      (destination <= 2) !==
      (group.column <= 2)
    ) continue;

    const available = groups.filter(
      g => g.column === destination
    );

    for (const displaced of displacementSets(
      available, group.size
    )) {
      for (const root of columnRoots(
        groups, destination
      )) {
        // Initial assignment: displaced groups inherit
        // the root vacated by the original group.
        add([
          assignment(group, destination, root),
          ...displaced.map(g =>
            assignment(
              g, group.column, group.rootId
            )
          ),
        ]);
      }
    }
  }

  return results.sort(
    (a, b) =>
      a.rootChanges - b.rootChanges ||
      a.displaced - b.displaced ||
      a.moves.length - b.moves.length
  );
}

// Small exact rational multipliers.
// Their numerical compatibility is tested against the
// full intersection of the member uncertainty intervals.

const ratios = [];

for (let numerator = 1; numerator <= 8; numerator++) {
  for (let denominator = 1; denominator <= 8; denominator++) {
    const value = numerator / denominator;

    if (ratios.some(r => r.value === value)) continue;

    ratios.push({
      value,
      expression:
        denominator === 1
          ? String(numerator)
          : `${numerator}/${denominator}`,
      cost:
        Number(numerator !== 1) +
        Number(denominator !== 1),
    });
  }
}


for (let n = 9; n <= 44; n++) {
  for (const ratio of [
    {
      value: n,
      expression: String(n),
      cost: String(n).length,
    },
    {
      value: 1 / n,
      expression: `1/${n}`,
      cost: String(n).length,
    },
  ]) {
    if (!ratios.some(r => r.value === ratio.value)) {
      ratios.push(ratio);
    }
  }
}

ratios.sort(
  (a, b) => a.cost - b.cost ||
    Math.abs(a.value - 1) -
    Math.abs(b.value - 1)
);

export function sharedTarget(rows, sigmaLimit) {
  if (!rows.length) return null;

  const first = rows[0];

  let lower = Math.max(
    0,
    Math.abs(first.center) -
      sigmaLimit * first.sigma
  );

  let upper =
    Math.abs(first.center) +
    sigmaLimit * first.sigma;

  const members = [{
    ...first,
    searchSign: first.center < 0 ? -1 : 1,
    patternFactor: 1,
    patternExpression: "1",
    patternCost: 0,
  }];

  for (const row of rows.slice(1)) {
    const low = Math.max(
      0,
      Math.abs(row.center) -
        sigmaLimit * row.sigma
    );

    const high =
      Math.abs(row.center) +
      sigmaLimit * row.sigma;

    const ratio = ratios.find(r =>
      Math.max(lower, low / r.value) <
      Math.min(upper, high / r.value)
    );

    if (!ratio) return null;

    lower = Math.max(lower, low / ratio.value);
    upper = Math.min(upper, high / ratio.value);

    members.push({
      ...row,
      searchSign: row.center < 0 ? -1 : 1,
      patternFactor: ratio.value,
      patternExpression: ratio.expression,
      patternCost: ratio.cost,
    });
  }

  if (!(upper > lower)) return null;

  return {
    members,
    lower,
    upper,
    center: (lower + upper) / 2,
  };
}

function retarget(row, rootId, actions) {
  if (row.rootId === rootId) return row;

  const action = actions.find(
    item => compact(item.id) === rootId
  );

  if (!action) return null;

  if (action.kind === "real") {
    return {
      ...row,
      rootId,
      rootReal: action.value,
      rootImag: "0",
      rootAxis: "real",
    };
  }

  if (action.kind === "imaginary") {
    return {
      ...row,
      rootId,
      rootReal: "0",
      rootImag: action.imagValue,
      rootAxis: "imaginary",
    };
  }

  // No projection of unsupported complex actions.
  return null;
}

export function groupSearchTasks({
  groups,
  rows,
  actions,
  normalize,
  sigmaLimit,
  plan = null,
}) {
  const byNumber = new Map(
    rows.map(row => [row.number, row])
  );

  if (plan?.merge) {
    const numbers = [...new Set(
      plan.moves.flatMap(move => move.numbers)
    )];

    const inputs = numbers.map(number => {
      const row = byNumber.get(number);

      return row
        ? retarget(
            row, plan.merge.rootId, actions
          )
        : null;
    });

    const normalized = normalize(
      inputs.filter(Boolean)
    );

    if (normalized.length !== numbers.length) {
      return [];
    }

    const shared = sharedTarget(
      normalized, sigmaLimit
    );

    if (!shared) return [];

    return [{
      ...shared,
      key: plan.key,
      description: plan.description,
      column: plan.merge.column,
      rootId: plan.merge.rootId,
      posterGroup: plan.merge.sourceKey,
      requiredNumbers: numbers,
      movePlan: plan,
      repair: false,
      partial: false,
    }];
  }

  const assignments = plan
    ? plan.moves
    : groups.filter(g => g.rootId).map(g =>
        assignment(g, g.column, g.rootId)
      );

  const tasks = [];

  for (const move of assignments) {
    const group = groups.find(
      g => g.key === move.groupKey
    );

    const inputs = group.numbers.map(number => {
      const row = byNumber.get(number);

      if (!row) return null;

      // No explicit movement plan:
      // retain the actual canonical root and its
      // existing high-precision numerical value.

      if (!plan) {
        return row.rootId === move.rootId
          ? row
          : null;
      }

      // Root retargeting is permitted only through
      // an explicitly selected movement plan.

      return retarget(
        row, move.rootId, actions
      );
    });

    if (!plan && inputs.some(row => !row)) {
      continue;
    }

    const normalized = normalize(
      inputs.filter(Boolean)
    );

    const description =
      `C${group.column} G${group.island}` +
      (plan ? ` → C${move.to}` : "");

    const requiredNumbers = plan
      ? [...new Set(plan.moves.flatMap(m => m.numbers))]
      : group.numbers;

    const shared =
      normalized.length === group.size
        ? sharedTarget(normalized, sigmaLimit)
        : null;

    const common = {
      column: move.to,
      rootId: move.rootId,
      posterGroup: group.key,
      requiredNumbers,
      movePlan: plan,
      repair: false,
    };

    if (shared) {
      tasks.push({
        ...common,
        ...shared,
        key: `${group.key}:shared`,
        description: `${description} · ${group.size} members`,
        partial: false,
      });

      continue;
    }

    // Non-proportional groups still receive closed-form
    // searches, but member candidates are not treated as
    // complete group solutions.
    for (const row of normalized) {
      const target = sharedTarget([row], sigmaLimit);

      if (!target) continue;

      tasks.push({
        ...common,
        ...target,
        key: `${group.key}:member:${row.number}`,
        description:
          `${description} · ${row.id} · partial`,
        partial: group.size > 1,
      });
    }
  }

  return tasks;
}

export function searchPermissions() {
  try {
    return JSON.parse(
      localStorage.getItem(
        "288-symmetry-side-locks-v7"
      ) || "{}"
    );
  } catch {
    return {};
  }
}

export function taskUnlocked(task, permissions) {
  return task.requiredNumbers.every(number =>
    permissions[String(number)]?.right === false
  );
}


// INVERSION AFFINITY
// Numerical compatibility is evidence for a possible
// relationship, not proof of an exact identity.

function validInversion(row) {
  return row &&
    Number.isFinite(row.center) &&
    Number.isFinite(row.sigma) &&
    row.sigma > 0;
}

export function inversionAffinity(a, b, sigmaLimit) {
  if (
    !validInversion(a) ||
    !validInversion(b)
  ) return null;

  const A = Math.abs(a.center);
  const B = Math.abs(b.center);

  if (!(B > 0)) return null;

  const lowerA = Math.max(
    0, A - sigmaLimit * a.sigma
  );

  const upperA =
    A + sigmaLimit * a.sigma;

  const lowerB = Math.max(
    0, B - sigmaLimit * b.sigma
  );

  const upperB =
    B + sigmaLimit * b.sigma;

  const matches = [];

  for (const ratio of ratios) {
    const lower = Math.max(
      lowerA,
      ratio.value * lowerB
    );

    const upper = Math.min(
      upperA,
      ratio.value * upperB
    );

    if (upper < lower) continue;

    const residual =
      Math.abs(A - ratio.value * B) /
      (a.sigma + ratio.value * b.sigma);

    matches.push({
      ratio: ratio.value,
      expression: ratio.expression,
      complexity: ratio.cost,
      residual,
      equal: ratio.value === 1,
      sourceMagnitude: A,
      targetMagnitude: B,
      oppositeSigns:
        Math.sign(a.center) !== Math.sign(b.center),
    });
  }

  matches.sort(
    (a, b) =>
      Number(b.equal) - Number(a.equal) ||
      a.complexity - b.complexity ||
      a.residual - b.residual
  );

  if (!matches.length) return null;

  return {
    ...matches[0],
    alternatives: matches.slice(1),
  };
}

export function discoverAffinities(
  groups,
  rows,
  sourceKey,
  sigmaLimit
) {
  const source = groups.find(
    group => group.key === sourceKey
  );

  if (!source?.rootId) return [];

  const byNumber = new Map(
    rows.map(row => [row.number, row])
  );

  const sourceRows = source.numbers.map(
    number => byNumber.get(number)
  ).filter(validInversion);

  const results = [];

  for (const target of groups) {
    if (
      target.key === source.key ||
      !target.rootId
    ) continue;

    // Preserve the distinction between polar and
    // Cartesian group populations during this pass.

    if (
      (target.column <= 2) !==
      (source.column <= 2)
    ) continue;

    const targetRows = target.numbers.map(
      number => byNumber.get(number)
    ).filter(validInversion);

    const pairs = [];
    const covered = new Set();

    for (const a of sourceRows) {
      for (const b of targetRows) {
        const match = inversionAffinity(
          a, b, sigmaLimit
        );

        if (!match) continue;

        covered.add(a.number);

        pairs.push({
          sourceNumber: a.number,
          sourceId: a.id,
          targetNumber: b.number,
          targetId: b.id,
          ...match,
        });
      }
    }

    if (!pairs.length) continue;

    // Pairwise matches alone do not establish a
    // consistent common representation.

    const combined = (
      sourceRows.length === source.size &&
      targetRows.length === target.size
    )
      ? sharedTarget(
          [...sourceRows, ...targetRows],
          sigmaLimit
        )
      : null;

    results.push({
      sourceKey: source.key,
      targetKey: target.key,
      targetColumn: target.column,
      targetIsland: target.island,
      targetRoot: target.rootId,
      sourceSize: source.size,
      covered: covered.size,
      equalMatches: pairs.filter(
        pair => pair.equal
      ).length,
      sameRoot: source.rootId === target.rootId,
      commonPattern: Boolean(combined),
      pairs,
    });
  }

  return results.sort(
    (a, b) =>
      Number(b.commonPattern) -
        Number(a.commonPattern) ||
      b.covered - a.covered ||
      b.equalMatches - a.equalMatches ||
      Number(b.sameRoot) - Number(a.sameRoot)
  );
}

// Same-column group consolidation candidates.
// Membership remains hypothetical until the complete
// numerical and structural validation is performed.

export function consolidationPlans(groups, affinities) {
  const plans = [];

  for (const match of affinities) {
    if (!match.commonPattern) continue;

    const source = groups.find(
      g => g.key === match.sourceKey
    );

    const target = groups.find(
      g => g.key === match.targetKey
    );

    if (!source || !target) continue;
    if (source.column !== target.column) continue;
    if (source.column <= 2) continue;

    // Avoid mirrored duplicates of same-root plans.
    if (
      source.rootId === target.rootId &&
      Number(source.island) > Number(target.island)
    ) continue;

    const moves = [
      assignment(
        source, target.column, target.rootId
      ),
      assignment(
        target, target.column, target.rootId
      ),
    ];

    if (!validateMove(groups, moves)) continue;

    const sameRoot =
      source.rootId === target.rootId;

    plans.push({
      key: `merge:${source.key}:${target.key}`,
      type: sameRoot
        ? "Same-root consolidation"
        : "Different-root consolidation",
      description:
        `C${source.column} G${source.island}` +
        ` + G${target.island}` +
        ` · ${source.size + target.size} constants`,
      rootChanges: sameRoot ? 0 : source.size,
      displaced: 0,
      leftEvidence: match.leftEvidence || null,
      moves,
      merge: {
        sourceKey: source.key,
        targetKey: target.key,
        rootId: target.rootId,
        column: target.column,
      },
    });
  }

  return plans;
}

// Give priority to an incoming group's numerical
// affinity with groups remaining in its destination.

export function rankMoves(plans, affinities) {
  return plans.map(plan => {
    const primary = plan.moves[0];

    const displaced = new Set(
      plan.moves.slice(1).map(m => m.groupKey)
    );

    const compatible = affinities.filter(
      match =>
        match.targetColumn === primary.to &&
        match.targetRoot === primary.rootId &&
        !displaced.has(match.targetKey)
    );

    const best = compatible[0];

    return {
      ...plan,
      affinityCoverage: best?.covered || 0,
      affinityTarget: best?.targetKey || null,
      affinityCommon: Boolean(
        best?.commonPattern
      ),
      leftEvidence: best?.leftEvidence || null,
    };
  }).sort(
    (a, b) =>
      Number(b.affinityCommon) -
        Number(a.affinityCommon) ||
      b.affinityCoverage -
        a.affinityCoverage ||
      (b.leftEvidence?.boundaryCoverage || 0) -
        (a.leftEvidence?.boundaryCoverage || 0) ||
      (b.leftEvidence?.geometryOverlap || 0) -
        (a.leftEvidence?.geometryOverlap || 0) ||
      a.rootChanges - b.rootChanges ||
      a.displaced - b.displaced
  );
}
