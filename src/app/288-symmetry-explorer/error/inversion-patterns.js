// Multiplicative inversion symmetry discovery.

import geometry from './pattern-geometry.json';

export const PATTERN_SIGMA_LIMIT = 5.2;

export const IPT_RHO = Number(geometry.rho);

const HALF_RHO = Number(geometry.halfRho);

const INVERSE_HALF_RHO =
  Number(geometry.inverseHalfRho);

export const PATTERN_TRANSFORMS = [
  {
    id: 'identity',
    label: 'Identity',
    k: 1,
    color: '#efc76b',
    category: 'elementary',
    complexity: 0
  },
  {
    id: 'negative',
    label: '−1',
    k: -1,
    color: '#b398e9',
    category: 'elementary',
    complexity: 1
  },
  {
    id: 'double',
    label: '×2',
    k: 2,
    color: '#62c9bc',
    category: 'elementary',
    complexity: 1
  },
  {
    id: 'half',
    label: '÷2',
    k: 0.5,
    color: '#69a7ef',
    category: 'elementary',
    complexity: 1
  },
  {
    id: 'quadruple',
    label: '×4',
    k: 4,
    color: '#e19d6c',
    category: 'elementary',
    complexity: 2
  },
  {
    id: 'quarter',
    label: '÷4',
    k: 0.25,
    color: '#e3899d',
    category: 'elementary',
    complexity: 2
  },
  {
    id: 'negative-double',
    label: '×(−2)',
    k: -2,
    color: '#ad91dc',
    category: 'elementary',
    complexity: 2
  },
  {
    id: 'negative-half',
    label: '÷(−2)',
    k: -0.5,
    color: '#c2a4f0',
    category: 'elementary',
    complexity: 2
  },
  {
    id: 'ipt-half-rho',
    label: '×ρ/2',
    k: HALF_RHO,
    color: '#59d6c8',
    category: 'ipt',
    complexity: 3
  },
  {
    id: 'ipt-negative-half-rho',
    label: '×(−ρ/2)',
    k: -HALF_RHO,
    color: '#ed9cae',
    category: 'ipt',
    complexity: 4
  },
  {
    id: 'ipt-inverse-half-rho',
    label: '×2/ρ',
    k: INVERSE_HALF_RHO,
    color: '#91baff',
    category: 'ipt',
    complexity: 3
  },
  {
    id: 'ipt-negative-inverse-half-rho',
    label: '×(−2/ρ)',
    k: -INVERSE_HALF_RHO,
    color: '#efb080',
    category: 'ipt',
    complexity: 4
  }
];

export const DEFAULT_PATTERN_TRANSFORMS =
  PATTERN_TRANSFORMS.map(transform => transform.id);

export const GROUP_EXTENSION_TRANSFORMS = [
  ...PATTERN_TRANSFORMS,
  {
    id: 'triple',
    label: '×3',
    k: 3,
    color: '#d6aa65',
    complexity: 1
  },
  {
    id: 'third',
    label: '÷3',
    k: 1 / 3,
    color: '#d6aa65',
    complexity: 1
  }
];

export function findInversionPatterns(
  rows,
  enabled = DEFAULT_PATTERN_TRANSFORMS,
  signed = true,
  sigmaLimit = PATTERN_SIGMA_LIMIT,
  seed = null
) {
  const seedIds = new Set(
    seed?.members.map(row => row.number) || []
  );

  const transforms = (
    seed
      ? GROUP_EXTENSION_TRANSFORMS
      : PATTERN_TRANSFORMS
  ).filter(t =>
    t.id === 'identity' || enabled.includes(t.id)
  );

  if (transforms.length < 2) return [];

  const entries = [];

  for (const row of rows) {
    if (
      !Number.isFinite(row.center) ||
      !Number.isFinite(row.sigma) ||
      row.sigma <= 0
    ) continue;

    const target = signed
      ? row.center
      : Math.abs(row.center);

    for (const transform of transforms) {
      // Reflection is redundant in magnitude mode.
      if (!signed && transform.k < 0) continue;

      const k = transform.k;

      if (
        seed &&
        (seedIds.has(row.number) !== (k === 1))
      ) continue;
      const center = target / k;
      const sigma = row.sigma / Math.abs(k);

      const lower = center - sigmaLimit * sigma;
      const upper = center + sigmaLimit * sigma;

      if (
        seed &&
        (lower > seed.upper || upper < seed.lower)
      ) continue;

      if (
        !Number.isFinite(lower) ||
        !Number.isFinite(upper) ||
        !Number.isFinite(sigma) ||
        sigma <= 0
      ) continue;

      entries.push({
        row,
        target,
        transform,
        k,
        center,
        sigma,
        lower,
        upper
      });
    }
  }

  // Sweep the transformed interval boundaries.
  // The active set is constant between consecutive boundaries.
  const events = new Map();

  function eventAt(x) {
    if (!events.has(x)) {
      events.set(x, { starts: [], ends: [] });
    }

    return events.get(x);
  }

  for (const entry of entries) {
    eventAt(entry.lower).starts.push(entry);
    eventAt(entry.upper).ends.push(entry);
  }

  const boundaries = [...events.keys()].sort((a, b) => a - b);
  const active = new Set();
  const families = new Map();
  const assignmentsSeen = new Set();

  function inspect(probe) {
    // An equation contributes only one assignment.
    // Prefer the assignment with the smallest residual.
    const assignments = new Map();

    for (const entry of active) {
      const residual = Math.abs(
        (probe - entry.center) / entry.sigma
      );

      const previous = assignments.get(entry.row.number);

      if (!previous || residual < previous.residual) {
        assignments.set(entry.row.number, {
          entry,
          residual
        });
      }
    }

    if (assignments.size < 2) return;

    if (
      seed &&
      [...seedIds].some(id => !assignments.has(id))
    ) return;

    const members = [...assignments.values()]
      .map(item => item.entry)
      .sort((a, b) => a.row.number - b.row.number);

    const factors = new Set(members.map(m => m.k));

    // Leave pure identity groups to the Groups engine.
    if (factors.size < 2) return;

    const assignmentKey = members.map(m =>
      m.row.number + ':' + m.k
    ).join(',');

    if (assignmentsSeen.has(assignmentKey)) return;
    assignmentsSeen.add(assignmentKey);

    const lower = Math.max(...members.map(m => m.lower));
    const upper = Math.min(...members.map(m => m.upper));

    if (lower > upper) return;

    // Fit the shared fundamental inversion number.
    // Relative weights prevent unnecessary overflow.
    const tightest = members.reduce((a, b) =>
      a.sigma <= b.sigma ? a : b
    );

    let weightSum = 0;
    let weightedOffset = 0;

    for (const member of members) {
      const weight = (tightest.sigma / member.sigma) ** 2;

      weightSum += weight;
      weightedOffset += weight *
        (member.center - tightest.center);
    }

    const weightedMean =
      tightest.center + weightedOffset / weightSum;

    const base = Math.min(
      upper,
      Math.max(lower, weightedMean)
    );

    const results = members.map(member => {
      const predicted = member.k * base;

      return {
        ...member.row,
        center: member.target,
        transform: member.transform,
        k: member.k,
        predicted,
        residual:
          (predicted - member.target) / member.row.sigma,
        normalizedSigma: member.sigma
      };
    });

    const maxResidual = Math.max(
      ...results.map(row => Math.abs(row.residual))
    );

    // Reject solutions that fail the original,
    // untransformed equation constraints.
    if (maxResidual > sigmaLimit + 1e-7) return;

    const chiSquared = results.reduce(
      (sum, row) => sum + row.residual ** 2,
      0
    );

    // Canonical representation:
    // equivalent relative assignments receive the same key.
    //
    // For example:
    // (a, 2a) and (a/2, a) describe the same relationship
    // after rescaling their underlying parameter.
    const reference = members[0].k;

    const key = members.map(member =>
      member.row.number + ':' +
      (member.k / reference).toPrecision(12)
    ).join(',');

    const complexity = members.reduce(
      (sum, member) =>
        sum + member.transform.complexity,
      0
    );

    const candidate = {
      key,
      base,
      lower,
      upper,
      members: results,
      factors: [...factors],
      chiSquared,
      maxResidual,
      complexity,
      lowerConstraints: members
        .filter(m => m.lower === lower)
        .map(m => m.row.number),
      upperConstraints: members
        .filter(m => m.upper === upper)
        .map(m => m.row.number)
    };

    const previous = families.get(key);

    // Prefer simpler equivalent parameterizations.
    if (
      !previous ||
      candidate.complexity < previous.complexity ||
      (
        candidate.complexity === previous.complexity &&
        candidate.chiSquared < previous.chiSquared
      )
    ) {
      families.set(key, candidate);
    }
  }

  for (let i = 0; i < boundaries.length; i++) {
    const x = boundaries[i];
    const event = events.get(x);

    for (const entry of event.starts) {
      active.add(entry);
    }

    // Closed intervals include their endpoints.
    inspect(x);

    for (const entry of event.ends) {
      active.delete(entry);
    }

    if (i + 1 < boundaries.length && active.size > 0) {
      const next = boundaries[i + 1];
      inspect(x + (next - x) / 2);
    }
  }

  return [...families.values()].sort((a, b) =>
    b.members.length - a.members.length ||
    a.complexity - b.complexity ||
    a.chiSquared - b.chiSquared
  );
}
