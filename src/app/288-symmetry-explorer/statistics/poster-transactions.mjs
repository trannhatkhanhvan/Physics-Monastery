
// Complete hypothetical poster transactions.
// Canonical recipe files are never modified here.

import {
  posterGroups,
  posterAudit,
  validateMove,
  canonicalRootAction,
} from "./poster-moves.mjs";

export const BEAM_WIDTH = 32;
export const OPTIONS_PER_COMPONENT = 16;
export const COMPLETE_PROPOSAL_LIMIT = 12;

const compact = value =>
  String(value ?? "").replace(/\s+/g, "");

function requiredNumbers(plan) {
  return [...new Set(
    plan.moves.flatMap(move => move.numbers)
  )].sort((a, b) => a - b);
}

function sameNumbers(a, b) {
  if (a.length !== b.length) return false;

  const A = [...a].sort((x, y) => x - y);
  const B = [...b].sort((x, y) => x - y);

  return A.every((value, i) => value === B[i]);
}

export function candidateSignature(candidate) {
  return JSON.stringify(
    (candidate.changes || [])
      .map(change => [
        Number(change.number),
        compact(change.proposed),
        compact(change.root),
      ])
      .sort((a, b) => a[0] - b[0])
  );
}

export function componentOptions(
  job, sigmaLimit, pinned = null
) {
  const expected = job.group.members.map(
    member => member.number
  );

  const candidates = [];

  for (const proposal of job.proposals.values()) {
    candidates.push(
      proposal,
      ...(proposal.wallAlternatives || [])
    );
  }

  const unique = new Map();

  const selected = (
    Array.isArray(pinned)
      ? pinned
      : pinned ? [pinned] : []
  ).filter(
    option => option.targetKey === job.group.key
  );

  const required = new Set(
    selected.map(candidateSignature)
  );

  for (const option of selected) {
    if (option.certifiedList) {
      candidates.push(option);
    }
  }

  for (const candidate of candidates) {
    if (
      !candidate.certifiedList ||
      !Array.isArray(candidate.changes) ||
      !sameNumbers(
        expected,
        candidate.changes.map(change => change.number)
      ) ||
      candidate.changes.some(change =>
        !change.proposed ||
        !Number.isFinite(change.residual) ||
        Math.abs(change.residual) > sigmaLimit
      )
    ) continue;

    const key = JSON.stringify(
      candidate.changes.map(change => [
        change.number,
        compact(change.proposed),
        compact(change.root),
      ])
    );

    if (
      required.size > 0 &&
      !required.has(candidateSignature(candidate))
    ) continue;

    const previous = unique.get(key);

    if (
      !previous ||
      candidate.complexity < previous.complexity
    ) unique.set(key, candidate);
  }

  return [...unique.values()].sort(
    (a, b) =>
      (b.familyGain || 0) - (a.familyGain || 0) ||
      (b.familyGapGain || 0) -
        (a.familyGapGain || 0) ||
      (a.familyDelta || 0) - (b.familyDelta || 0) ||
      (a.parameterDelta || 0) - (b.parameterDelta || 0) ||
      a.complexity - b.complexity ||
      a.maxResidual - b.maxResidual
  ).slice(
    0,
    required.size
      ? Math.max(required.size, OPTIONS_PER_COMPONENT)
      : OPTIONS_PER_COMPONENT
  );
}

function hypotheticalLayout(groups, plan) {
  const assignments = new Map(
    plan.moves.map(move => [
      move.groupKey, move
    ])
  );

  const blocks = [];

  for (const group of groups) {
    if (
      plan.merge &&
      group.key === plan.merge.sourceKey
    ) continue;

    const move = assignments.get(group.key);

    let members = [...group.members];

    if (
      plan.merge &&
      group.key === plan.merge.targetKey
    ) {
      const source = groups.find(
        g => g.key === plan.merge.sourceKey
      );

      members = [
        ...members,
        ...source.members,
      ];
    }

    blocks.push({
      key: group.key,
      oldColumn: group.column,
      oldIsland: Number(group.island),
      column: move?.to ?? group.column,
      members,
    });
  }

  const layout = [];

  for (let column = 1; column <= 8; column++) {
    const current = blocks.filter(
      block => block.column === column
    ).sort(
      (a, b) =>
        Number(b.oldColumn === column) -
          Number(a.oldColumn === column) ||
        a.oldColumn - b.oldColumn ||
        a.oldIsland - b.oldIsland
    );

    let slot = 0;

    for (
      let island = 0;
      island < current.length;
      island++
    ) {
      for (const recipe of current[island].members) {
        slot++;

        layout.push({
          id: String(recipe.constant_id),
          oldNumber: Number(recipe.recipe_number),
          newNumber: (column - 1) * 36 + slot,
          column,
          island: island + 1,
        });
      }
    }

    if (slot !== 36) {
      throw new Error(
        `Column ${column} contains ${slot} constants`
      );
    }
  }

  if (
    layout.length !== 288 ||
    new Set(layout.map(row => row.id)).size !== 288 ||
    new Set(layout.map(row => row.newNumber)).size !== 288
  ) {
    throw new Error(
      "Invalid hypothetical poster layout"
    );
  }

  return layout;
}

function constructPoster(
  recipes,
  groups,
  plan,
  changes,
  permissions
) {
  if (plan.inPlace) {
    if (
      plan.merge ||
      plan.moves.length !== 1 ||
      plan.moves[0].from !== plan.moves[0].to
    ) {
      throw new Error("Invalid in-place investigation");
    }

    const move = plan.moves[0];

    const group = groups.find(
      group => group.key === move.groupKey
    );

    if (
      !group ||
      Number(group.column) !== Number(move.from) ||
      !sameNumbers(group.numbers, move.numbers)
    ) {
      throw new Error(
        "In-place investigation does not preserve the group"
      );
    }
  } else if (!validateMove(groups, plan.moves)) {
    throw new Error("Unbalanced move plan");
  }

  const expected = requiredNumbers(plan);

  if (
    !sameNumbers(
      expected,
      changes.map(change => change.number)
    )
  ) {
    throw new Error(
      "Not every affected equation has exactly one solution"
    );
  }

  const recipeByNumber = new Map(
    recipes.map(recipe => [
      Number(recipe.recipe_number), recipe
    ])
  );

  const requiredRoots = new Map();

  for (const move of plan.moves) {
    const group = groups.find(
      g => g.key === move.groupKey
    );

    if (
      !group ||
      !sameNumbers(group.numbers, move.numbers)
    ) {
      throw new Error("Group membership changed");
    }

    for (const number of move.numbers) {
      requiredRoots.set(
        number, compact(move.rootId)
      );
    }
  }

  for (const change of changes) {
    const recipe = recipeByNumber.get(
      change.number
    );

    if (
      !recipe ||
      String(recipe.constant_id) !==
        String(change.id)
    ) {
      throw new Error("Constant identity mismatch");
    }

    if (
      permissions[String(change.number)]?.right !== false
    ) {
      throw new Error(
        `Recipe ${change.number} is locked`
      );
    }

    if (
      compact(change.root) !==
        requiredRoots.get(change.number)
    ) {
      throw new Error(
        `Recipe ${change.number} has an incorrect root`
      );
    }
  }

  const layout = plan.inPlace
    ? recipes.map(recipe => ({
        id: String(recipe.constant_id),
        oldNumber: Number(recipe.recipe_number),
        newNumber: Number(recipe.recipe_number),
        column: Number(recipe.column),
        island: Number(recipe.island),
      }))
    : hypotheticalLayout(groups, plan);

  const changeByNumber = new Map(
    changes.map(change => [
      change.number, change
    ])
  );

  const hypothetical = layout.map(row => {
    const recipe = recipeByNumber.get(
      row.oldNumber
    );

    const change = changeByNumber.get(
      row.oldNumber
    );

    if (
      plan.inPlace &&
      change &&
      canonicalRootAction(recipe.root_transform)
        !== change.root
    ) {
      throw new Error(
        "Changing the root requires an explicit movement plan"
      );
    }

    const updated = {
      ...recipe,
      recipe_number: row.newNumber,
      column: String(row.column),
      island: String(row.island),
    };

    if (change) {
      updated.inversion_geometry = {
        numerator: [],
        denominator: [],
        structure: change.proposed,
      };

      updated.root_transform =
        canonicalRootAction(recipe.root_transform)
          === change.root
          ? recipe.root_transform
          : {
              id: change.root,
              structure: change.root,
            };
    }

    return updated;
  });

  const after = posterAudit(
    posterGroups(hypothetical)
  );

  const before = posterAudit(groups);

  if (
    !after.balanced ||
    after.population !== 288 ||
    after.mixedRoots !== 0 ||
    after.polar !== before.polar ||
    after.cartesian !==
      before.cartesian - Number(Boolean(plan.merge))
  ) {
    throw new Error(
      "Combined poster failed the group structure audit"
    );
  }

  return {
    hypothetical,
    layout,
    before,
    after,
  };
}

function beamCompare(a, b) {
  return (
    (b.completionProxy || 0) -
      (a.completionProxy || 0) ||
    (b.gapProxy || 0) -
      (a.gapProxy || 0) ||
    a.familyProxy - b.familyProxy ||
    a.parameterProxy - b.parameterProxy ||
    a.complexity - b.complexity ||
    a.maxResidual - b.maxResidual
  );
}

function completeCompare(a, b) {
  return (
    Number(b.structuralPass) -
      Number(a.structuralPass) ||
    Number(a.partialPattern) -
      Number(b.partialPattern) ||
    Math.abs(a.after.cartesian - 44) -
      Math.abs(b.after.cartesian - 44) ||
    (b.metrics.familyGain || 0) -
      (a.metrics.familyGain || 0) ||
    (b.metrics.familyGapGain || 0) -
      (a.metrics.familyGapGain || 0) ||
    a.metrics.familyCount -
      b.metrics.familyCount ||
    a.metrics.targetDistance -
      b.metrics.targetDistance ||
    a.complexity - b.complexity ||
    a.maxResidual - b.maxResidual
  );
}

export function assembleTransactions({
  recipes,
  groups,
  plan,
  jobs,
  permissions,
  sigmaLimit,
  evaluate,
  pinned = null,
}) {
  if (!plan) {
    return {
      status: "No movement plan selected.",
      proposals: [],
    };
  }

  const expected = requiredNumbers(plan);

  const represented = jobs.flatMap(
    job => job.group.members.map(
      member => member.number
    )
  );

  if (!sameNumbers(expected, represented)) {
    return {
      status:
        "Incomplete search coverage. " +
        "Run every target in the selected move.",
      proposals: [],
    };
  }

  const choices = jobs.map(
    job => componentOptions(job, sigmaLimit, pinned)
  );

  if (choices.some(list => !list.length)) {
    return {
      status:
        (pinned
          ? "Waiting for the selected expression and compatible certified group candidates. "
          : "At least one component has no certified candidate. ") +
        "No complete transaction can yet be constructed.",
      proposals: [],
    };
  }

  let beam = [{
    changes: [],
    components: [],
    completionProxy: 0,
    gapProxy: 0,
    familyProxy: 0,
    parameterProxy: 0,
    complexity: 0,
    maxResidual: 0,
    partialPattern: false,
  }];

  for (let i = 0; i < jobs.length; i++) {
    const expanded = [];

    for (const previous of beam) {
      for (const candidate of choices[i]) {
        expanded.push({
          changes: [
            ...previous.changes,
            ...candidate.changes,
          ],
          components: [
            ...previous.components,
            jobs[i].group.key,
          ],
          completionProxy:
            previous.completionProxy +
            (candidate.familyGain || 0),

          gapProxy:
            previous.gapProxy +
            (candidate.familyGapGain || 0),

          familyProxy:
            previous.familyProxy +
            (candidate.familyDelta || 0),
          parameterProxy:
            previous.parameterProxy +
            (candidate.parameterDelta || 0),
          complexity:
            previous.complexity +
            candidate.complexity,
          maxResidual: Math.max(
            previous.maxResidual,
            candidate.maxResidual
          ),
          partialPattern:
            previous.partialPattern ||
            Boolean(jobs[i].group.partial),
        });
      }
    }

    beam = expanded.sort(
      beamCompare
    ).slice(0, BEAM_WIDTH);
  }

  const proposals = [];
  const failures = [];

  for (const candidate of beam) {
    try {
      const built = constructPoster(
        recipes,
        groups,
        plan,
        candidate.changes,
        permissions
      );

      const metrics = evaluate(
        built.hypothetical
      );

      proposals.push({
        ...candidate,
        plan,
        layout: built.layout,
        before: built.before,
        after: built.after,
        metrics,
        structuralPass:
          metrics.planckBalanced &&
          built.after.polar === 14 &&
          Math.abs(built.after.cartesian - 44) <=
            Math.abs(built.before.cartesian - 44) &&
          !candidate.partialPattern,
        numericalValidation: "pending",
      });

    } catch (error) {
      failures.push(error.message);
    }
  }

  return {
    status: proposals.length
      ? `${proposals.length} complete transactions assembled`
      : failures[0] ||
        "No complete transaction",
    failures,
    proposals: proposals.sort(
      completeCompare
    ).slice(0, COMPLETE_PROPOSAL_LIMIT),
  };
}

export function validationPayload(
  proposal, sourceHash
) {
  if (
    !proposal.structuralPass ||
    !/^[a-f0-9]{64}$/.test(sourceHash || "")
  ) {
    throw new Error(
      "Proposal is not ready for independent validation"
    );
  }

  return {
    schema: 1,
    kind: "poster-transaction",
    recipe_sha256: sourceHash,
    plan: proposal.plan,
    changes: proposal.changes.map(change => ({
      oldNumber: change.number,
      constant_id: change.id,
      oldGeometry: change.old,
      oldRoot: change.oldRoot,
      inversion_geometry: change.proposed,
      root_transform: change.root,
    })),
    layout: proposal.layout,
    preliminaryMetrics: proposal.metrics,
  };
}
