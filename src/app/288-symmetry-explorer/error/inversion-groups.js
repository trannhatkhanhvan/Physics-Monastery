// Inversion symmetry discovery.
// This threshold is deliberately independent of the
// constant engine's provisional 5.5-sigma threshold.

export const GROUP_SIGMA_LIMIT = 5.2;

export function findInversionGroups(
  rows,
  signed = false,
  sigmaLimit = GROUP_SIGMA_LIMIT
) {
  const intervals = rows
    .filter(row =>
      Number.isFinite(row.center) &&
      Number.isFinite(row.sigma) &&
      row.sigma > 0
    )
    .map(row => {
      const center = signed
        ? row.center
        : Math.abs(row.center);

      const delta = sigmaLimit * row.sigma;

      return {
        ...row,
        center,
        lower: center - delta,
        upper: center + delta
      };
    })
    .filter(row =>
      Number.isFinite(row.lower) &&
      Number.isFinite(row.upper)
    );

  // Every maximal interval intersection can be found
  // at the largest lower endpoint of its members.
  const candidates = new Map();

  for (const anchor of intervals) {
    const x = anchor.lower;

    const members = intervals
      .filter(row => row.lower <= x && row.upper >= x)
      .sort((a, b) => a.number - b.number);

    if (members.length < 2) continue;

    const ids = members.map(row => row.number);
    const key = ids.join(',');

    if (!candidates.has(key)) {
      candidates.set(key, {
        key,
        ids,
        idSet: new Set(ids),
        members
      });
    }
  }

  // Retain maximal groups, not redundant subsets.
  const ordered = [...candidates.values()]
    .sort((a, b) => b.members.length - a.members.length);

  const maximal = [];

  for (const candidate of ordered) {
    const contained = maximal.some(group =>
      candidate.ids.every(id => group.idSet.has(id))
    );

    if (!contained) maximal.push(candidate);
  }

  const groups = maximal.map(group => {
    const members = group.members;

    const lower = Math.max(
      ...members.map(row => row.lower)
    );

    const upper = Math.min(
      ...members.map(row => row.upper)
    );

    // Relative weights avoid overflow when uncertainties
    // span many orders of magnitude.
    const minSigma = Math.min(
      ...members.map(row => row.sigma)
    );

    let weightSum = 0;
    let weightedOffset = 0;

    const origin = members.reduce(
      (a, b) => a.sigma <= b.sigma ? a : b
    ).center;

    for (const row of members) {
      const weight = (minSigma / row.sigma) ** 2;

      weightSum += weight;
      weightedOffset += weight * (row.center - origin);
    }

    const weightedMean =
      origin + weightedOffset / weightSum;

    const center = Math.min(
      upper,
      Math.max(lower, weightedMean)
    );

    const results = members.map(row => ({
      ...row,
      residual: (center - row.center) / row.sigma
    }));

    const chiSquared = results.reduce(
      (sum, row) => sum + row.residual ** 2,
      0
    );

    return {
      key: group.key,
      members: results,
      lower,
      upper,
      center,
      width: upper - lower,
      chiSquared,
      maxResidual: Math.max(
        ...results.map(row => Math.abs(row.residual))
      )
    };
  });

  return groups.sort((a, b) =>
    b.members.length - a.members.length ||
    a.chiSquared - b.chiSquared ||
    a.center - b.center
  );
}
