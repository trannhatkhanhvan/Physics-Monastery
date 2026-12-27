// Root-normalized symmetry discovery.
//
// The real and imaginary internal coordinates are retained
// as distinct orientations of a shared real parameter.
//
// Real root:       G = x / Re(R)
// Imaginary root:  G = -i*x / Im(R)

import {
  findInversionPatterns,
  PATTERN_TRANSFORMS,
  DEFAULT_PATTERN_TRANSFORMS,
  PATTERN_SIGMA_LIMIT
} from './inversion-patterns';

import {
  findInversionGroups
} from './inversion-groups';

export function normalizeInversionRows(rows) {
  const normalized = [];

  for (const row of rows) {
    if (
      !Number.isFinite(row.center) ||
      !Number.isFinite(row.sigma) ||
      row.sigma <= 0 ||
      row.rootReal == null ||
      row.rootImag == null
    ) continue;

    const real = Number(row.rootReal);
    const imag = Number(row.rootImag);

    if (
      !Number.isFinite(real) ||
      !Number.isFinite(imag)
    ) continue;

    let divisor;
    let phase;

    if (
      row.rootAxis === 'real' &&
      real !== 0 &&
      Math.abs(imag) <= Math.abs(real) * 1e-60
    ) {
      divisor = real;
      phase = 0;
    } else if (
      row.rootAxis === 'imaginary' &&
      imag !== 0 &&
      Math.abs(real) <= Math.abs(imag) * 1e-60
    ) {
      divisor = -imag;
      phase = 1;
    } else {
      // Do not silently project general complex roots
      // onto either coordinate axis.
      continue;
    }

    const center = row.center / divisor;
    const sigma = row.sigma / Math.abs(divisor);

    if (
      !Number.isFinite(center) ||
      !Number.isFinite(sigma) ||
      sigma <= 0
    ) continue;

    normalized.push({
      ...row,
      center,
      sigma,
      originalCenter: row.center,
      originalSigma: row.sigma,
      rootDivisor: divisor,
      internalPhase: phase
    });
  }

  return normalized;
}

export function findRootInversionPatterns(rows) {
  const normalized = normalizeInversionRows(rows);

  const transforms = DEFAULT_PATTERN_TRANSFORMS;

  // Discover transformed internal geometries.
  const transformed = findInversionPatterns(
    normalized,
    transforms,
    true,
    PATTERN_SIGMA_LIMIT
  );

  // Also retain shared internal geometries that need
  // no nonidentity scalar transformation.
  const identity = PATTERN_TRANSFORMS.find(
    t => t.id === 'identity'
  );

  const direct = findInversionGroups(
    normalized,
    true,
    PATTERN_SIGMA_LIMIT
  ).map(group => ({
    ...group,
    base: group.center,
    complexity: 0,
    factors: [1],
    lowerConstraints: group.members
      .filter(row => row.lower === group.lower)
      .map(row => row.number),
    upperConstraints: group.members
      .filter(row => row.upper === group.upper)
      .map(row => row.number),
    members: group.members.map(row => ({
      ...row,
      k: 1,
      transform: identity,
      predicted: group.center
    }))
  }));

  const results = [];

  for (const pattern of [...transformed, ...direct]) {
    // Root-mediated discovery must involve at least
    // two distinct evaluated root geometries.
    const roots = new Set(
      pattern.members.map(row =>
        row.internalPhase + ':' + row.rootDivisor
      )
    );

    if (roots.size < 2) continue;

    const members = pattern.members.map(row => {
      const internalPredicted =
        row.k * pattern.base;

      const predicted =
        internalPredicted * row.rootDivisor;

      const phaseLabel =
        row.internalPhase === 1 ? 'i · ' : '';

      const transform = {
        ...row.transform,
        label: phaseLabel + (
          row.k === 1 ? 'Identity' : row.transform.label
        ),
        color: row.internalPhase === 1
          ? '#c2a4f0'
          : row.transform.color
      };

      return {
        ...row,
        center: row.originalCenter,
        sigma: row.originalSigma,
        predicted,
        internalPredicted,
        normalizedCenter: row.center,
        normalizedSigma: row.sigma,
        transform,
        residual:
          (predicted - row.originalCenter) /
          row.originalSigma
      };
    });

    const maxResidual = Math.max(
      ...members.map(row => Math.abs(row.residual))
    );

    if (
      !Number.isFinite(maxResidual) ||
      maxResidual > PATTERN_SIGMA_LIMIT + 1e-7
    ) continue;

    const chiSquared = members.reduce(
      (sum, row) => sum + row.residual ** 2,
      0
    );

    results.push({
      ...pattern,
      key: 'root:' + pattern.key,
      kind: 'root-normalized',
      members,
      maxResidual,
      chiSquared,
      rootCount: roots.size,
      columnCount: new Set(
        members.map(row => row.column)
      ).size
    });
  }

  return results.sort((a, b) =>
    b.members.length - a.members.length ||
    a.complexity - b.complexity ||
    a.chiSquared - b.chiSquared
  );
}
