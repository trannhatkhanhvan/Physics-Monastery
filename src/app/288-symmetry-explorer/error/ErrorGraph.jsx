'use client';
import ExplorerHeader from '../ExplorerHeader';

import { useMemo, useState, useRef, useLayoutEffect } from 'react';
import controlStyles from './inversions-controls.module.css';
import {
  findInversionPatterns,
  GROUP_EXTENSION_TRANSFORMS
} from './inversion-patterns';

import {
  findInversionGroups
} from './inversion-groups';

const FAMILY_SIGMA_LIMIT = 5;

function familyColor(index) {
  return `hsl(${(42 + index * 137.508) % 360}, 78%, 70%)`;
}



function establishedGroupLevels(rows, signed, referenceRows) {
  const buckets = new Map();

  const currentRows = new Map(
    rows.map(row => [row.number, row])
  );

  // Canonical membership is independent of the
  // selected CODATA reference year.
  for (const row of referenceRows) {
    if (!row.posterGroup) continue;

    const key = row.posterGroup.key;

    if (!buckets.has(key)) {
      buckets.set(key, []);
    }

    buckets.get(key).push(row);
  }

  const levels = [];

  for (const [posterKey, members] of buckets) {
    const identity = members[0].posterGroup;
    const color = familyColor(identity.index - 1);

    let remaining = [...members];

    // Continue until every compatible level has
    // been recovered within this poster group.
    while (remaining.length >= 2) {
      const reference = findInversionGroups(
        remaining,
        false,
        FAMILY_SIGMA_LIMIT
      )[0];

      if (!reference) break;

      const ids = new Set(
        reference.members.map(row => row.number)
      );

      remaining = remaining.filter(
        row => !ids.has(row.number)
      );

      // Preserve the same numerical memberships
      // when switching between 2022 and 2018.
      const actualMembers = [...ids]
        .map(number => currentRows.get(number))
        .filter(Boolean);

      if (actualMembers.length !== ids.size) {
        continue;
      }

      const common = findInversionGroups(
        actualMembers,
        false,
        FAMILY_SIGMA_LIMIT
      ).find(candidate =>
        candidate.members.length === actualMembers.length
      );

      // Never draw an unsupported common level.
      if (!common) continue;

      const levelKey =
        posterKey + ':' +
        [...ids].sort((a, b) => a - b).join(',');

      const fundamental = {
        ...common,
        key: levelKey,
        posterKey,
        index: identity.index,
        label: identity.label,
        posterSize: members.length,
        matchedSize: common.members.length,
        color
      };

      if (!signed) {
        levels.push(fundamental);
        continue;
      }

      for (const sign of [1, -1]) {
        const branch = actualMembers.filter(row =>
          (row.center < 0 ? -1 : 1) === sign
        );

        if (!branch.length) continue;

        const center = sign * common.center;

        const lower = sign > 0
          ? Math.max(0, common.lower)
          : -common.upper;

        const upper = sign > 0
          ? common.upper
          : -Math.max(0, common.lower);

        const results = branch.map(row => ({
          ...row,
          residual: (center - row.center) / row.sigma
        }));

        levels.push({
          ...fundamental,
          key: levelKey + ':' + sign,
          label: identity.label +
            (sign > 0 ? ' +' : ' −'),
          center,
          lower,
          upper,
          width: upper - lower,
          members: results,
          chiSquared: results.reduce(
            (sum, row) => sum + row.residual ** 2,
            0
          ),
          maxResidual: Math.max(
            ...results.map(row => Math.abs(row.residual))
          )
        });
      }
    }
  }

  return levels.sort((a, b) =>
    a.index - b.index ||
    b.center - a.center
  );
}

function directGroupExtension(seed, candidates) {
  const required = new Set(
    seed.members.map(row => row.number)
  );

  const extensions = [];

  for (const candidate of candidates) {
    const members = candidate.members;

    if (members.length <= required.size) continue;

    const numbers = new Set(
      members.map(row => row.number)
    );

    if (![...required].every(
      number => numbers.has(number)
    )) continue;

    const lower = Math.max(
      seed.lower,
      candidate.lower
    );

    const upper = Math.min(
      seed.upper,
      candidate.upper
    );

    if (lower > upper) continue;

    const base = Math.min(
      upper,
      Math.max(lower, candidate.center)
    );

    const results = members.map(row => ({
      ...row,
      transform: {
        id: 'identity',
        label: 'Identity',
        k: 1
      },
      k: 1,
      predicted: base,
      normalizedSigma: row.sigma,
      residual: (base - row.center) / row.sigma
    }));

    const maxResidual = Math.max(
      ...results.map(row => Math.abs(row.residual))
    );

    if (maxResidual > FAMILY_SIGMA_LIMIT + 1e-7) {
      continue;
    }

    extensions.push({
      base,
      lower,
      upper,
      members: results,
      factors: [1],
      complexity: 0,
      maxResidual,
      chiSquared: results.reduce(
        (sum, row) => sum + row.residual ** 2,
        0
      )
    });
  }

  return extensions.sort((a, b) =>
    b.members.length - a.members.length ||
    a.chiSquared - b.chiSquared
  )[0] || null;
}

const COLORS = [
  '#69a7ef',
  '#62c9bc',
  '#d6aa65',
  '#b398e9',
  '#e3899d',
  '#a8c76c',
  '#e19d6c',
  '#85b9cf'
];


const W = 1200;
const H = 540;

const M = {
  left: 72,
  right: 35,
  top: 24,
  bottom: 36
};

const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'unavailable';
  if (value === 0) return '0';

  const a = Math.abs(value);

  if (a >= 100000 || a < 0.0001) {
    return value.toExponential(5);
  }

  return Number(value.toPrecision(8)).toString();
}

function readRow(row) {
  const center = row.center == null
    ? NaN
    : Number(row.center);

  const sigma = row.sigma == null
    ? NaN
    : Number(row.sigma);

  return { ...row, center, sigma };
}

function geometryPlotRows(row, mode, signed) {

  if (mode === 'inversions') {
    return [{
      ...row,
      component: 'inversion'
    }];
  }

  const roots = mode === 'roots';

  const readNumber = value =>
    value == null || String(value).trim() === ''
      ? NaN
      : Number(value);

  const real = readNumber(
    roots ? row.rootReal : row.internalReal
  );

  const imaginary = readNumber(
    roots ? row.rootImag : row.internalImag
  );

  if (
    !Number.isFinite(real) ||
    !Number.isFinite(imaginary)
  ) return [];

  const modulus = Math.hypot(real, imaginary);

  const sigma = roots
    ? NaN
    : readNumber(row.internalSigma);

  const base = {
    ...row,
    geometryReal: real,
    geometryImag: imaginary,
    geometryModulus: modulus,

    // Root actions have no CODATA reference year.
    year: roots ? 'roots' : row.year,

    method: roots
      ? 'Fixed geometric root action'
      : 'Inversion uncertainty divided by root modulus'
  };

  if (!signed) {
    return [{
      ...base,
      center: modulus,
      sigma,
      component: 'modulus'
    }];
  }

  // The exporter classifies the root axis at high
  // precision. Division by a pure imaginary root
  // produces a pure imaginary internal geometry.

  if (row.rootAxis === 'real') {
    return [{
      ...base,
      center: real,
      sigma,
      component: 'real'
    }];
  }

  if (row.rootAxis === 'imaginary') {
    return [{
      ...base,
      center: imaginary,
      sigma,
      component: 'imaginary'
    }];
  }

  // A genuinely complex geometry has two components.
  // Propagate the inversion uncertainty onto each
  // axis using the corresponding unit-vector factor.

  const rootReal = readNumber(row.rootReal);
  const rootImag = readNumber(row.rootImag);
  const rootModulus = Math.hypot(rootReal, rootImag);

  const realSigma =
    !roots && Number.isFinite(sigma) && rootModulus > 0
      ? sigma * Math.abs(rootReal) / rootModulus
      : NaN;

  const imaginarySigma =
    !roots && Number.isFinite(sigma) && rootModulus > 0
      ? sigma * Math.abs(rootImag) / rootModulus
      : NaN;

  return [
    {
      ...base,
      center: real,
      sigma: realSigma,
      component: 'real'
    },
    {
      ...base,
      center: imaginary,
      sigma: imaginarySigma,
      component: 'imaginary'
    }
  ];
}

function symlog(value) {
  return Math.sign(value) * Math.log10(1 + Math.abs(value));
}

function inverseSymlog(value) {
  return Math.sign(value) * (Math.pow(10, Math.abs(value)) - 1);
}

function boundsFor(rows, mode, signed) {
  const values = [];

  for (const row of rows) {
    if (!Number.isFinite(row.center)) continue;

    const center = signed
      ? row.center
      : Math.abs(row.center);

    const delta = (
      Number.isFinite(row.sigma) && row.sigma > 0
    ) ? 5 * row.sigma : 0;

    for (const value of [
      center,
      center - delta,
      center + delta
    ]) {
      if (!Number.isFinite(value)) continue;

      values.push(
        mode === 'symlog' ? symlog(value) : value
      );
    }
  }

  if (!values.length) return [-1, 1];

  let minimum = Math.min(...values);
  let maximum = Math.max(...values);

  if (maximum === minimum) {
    const padding = Math.max(Math.abs(maximum) * 0.1, 1);
    minimum -= padding;
    maximum += padding;
  }

  const padding = (maximum - minimum) * 0.06;

  return [
    minimum - padding,
    maximum + padding
  ];
}

function svgCoordinate(value) {
  return Math.round(value * 1000) / 1000;
}

function Button({ children, onClick, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: graphsHeaderButton(active).background,
        color: graphsHeaderButton(active).color,
        border: `1px solid ${graphsHeaderButton(active).borderColor}`,
        boxShadow: graphsHeaderButton(active).boxShadow,
        fontWeight: graphsHeaderButton(active).fontWeight,
        borderRadius: graphsToolButton.borderRadius,
        padding: '8px 14px',
        fontFamily: "'Times New Roman', Times, serif",
        fontSize: 16,
        cursor: 'pointer'
      }}
    >
      {children}
    </button>
  );
}

const graphsToolButton = {
  boxSizing: 'border-box',
  height: 32,
  minHeight: 32,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  border: '1px solid #54677f',
  borderRadius: 6,
  color: '#ecf2fc',
  background: '#0d1420',
  cursor: 'pointer',
  padding: '0 9px',
  fontSize: 12,
  lineHeight: 1,
  fontFamily: "'Times New Roman', Times, serif",
  whiteSpace: 'nowrap'
};

function graphsHeaderButton(active) {
  return {
    ...graphsToolButton,
    background: active
      ? 'linear-gradient(155deg, rgba(205,225,246,0.25) 0%, rgba(91,115,145,0.13) 42%, rgba(12,19,30,0.92) 100%)'
      : '#0d1420',
    borderColor: active ? '#a6c8ed' : '#54677f',
    boxShadow: active
      ? 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(120,155,190,0.12), 0 0 7px rgba(155,195,235,0.12)'
      : 'none',
    color: active ? '#ffffff' : '#ecf2fc',
    fontWeight: active ? 700 : 400
  };
}

export default function ErrorGraph({ rows }) {

  const [scope, setScope] = useState('all');
  const [sorted, setSorted] = useState(false);
  const [scale, setScale] = useState('symlog');
  const [signed, setSigned] = useState(true);
  const [plotMode, setPlotMode] = useState('inversions');

  function togglePlotMode(next) {
    setPlotMode(current =>
      current === next ? 'inversions' : next
    );
    setZoom(1);
    setPan(0);
    setPanX(0);
    setSelected(null);

    // Existing discovery algorithms operate on
    // complete inversion numbers.
    setShowGroups(false);
    setShowPatterns(false);
    setSelectedGroupKey(null);
    setSelectedPatternKey(null);
  }

  const [show2018, setShow2018] = useState(false);
  const [show2022, setShow2022] = useState(true);

  const analysisYear = show2022
    ? 2022
    : show2018 ? 2018 : null;
  const [zoom, setZoom] = useState(1);

  const [pan, setPan] = useState(0);
  const [panX, setPanX] = useState(0);

  const [dragging, setDragging] = useState(false);
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [selected, setSelected] = useState(null);
  const [showGuides, setShowGuides] = useState(false);
  const [showGroups, setShowGroups] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);
  const [selectedPatternKey, setSelectedPatternKey] = useState(null);
  const [selectedGroupKey, setSelectedGroupKey] = useState(null);

  const yearRows = useMemo(() => {

    const makeRows = year => rows.map(source => {

      const historical = year === 2018;

      const exactConvention = String(
        source.method2022 ?? source.method ?? ''
      ).toLowerCase().includes('exact digit convention');

      // The exact-digit convention is not a
      // year-dependent measured uncertainty.
      const historicalSigma =
        source.sigma2018 ??
        (exactConvention
          ? (source.sigma2022 ?? source.sigma)
          : null);

      const historicalMethod =
        source.method2018 ??
        (exactConvention
          ? (source.method2022 ?? source.method)
          : null);

      const row = readRow({
        ...source,
        year,

        center: historical
          ? source.center2018 : source.center,

        sigma: historical
          ? historicalSigma : source.sigma,

        method: historical
          ? historicalMethod : source.method,

        internalReal: historical
          ? source.internalReal2018 : source.internalReal,

        internalImag: historical
          ? source.internalImag2018 : source.internalImag,

        internalSigma: historical
          ? source.internalSigma2018 : source.internalSigma
      });

      return {
        ...row,

        center: row.center,
        sigma: row.sigma,

        internalReal: row.internalReal == null
          ? null
          : Number(row.internalReal),

        internalImag: row.internalImag == null
          ? null
          : Number(row.internalImag),

        internalSigma: row.internalSigma == null
          ? null
          : Number(row.internalSigma)
      };

    }).sort((a, b) => a.number - b.number);

    return {
      2018: makeRows(2018),
      2022: makeRows(2022)
    };

  }, [rows]);

  // Symmetry discovery uses one reference adjustment,
  // never duplicate observations of the same equation.
  const all = useMemo(
    () => analysisYear == null
      ? []
      : yearRows[analysisYear],
    [yearRows, analysisYear]
  );

  const visible = useMemo(() => {
    if (scope === 'all') return all;

    if (scope === 'first14') {
      return all.filter(row => row.number <= 14);
    }

    return all.filter(row => row.column === Number(scope));
  }, [all, scope]);

  const plottedRows = useMemo(() => {

    const inScope = row => {
      if (scope === 'all') return true;
      if (scope === 'first14') return row.number <= 14;
      return row.column === Number(scope);
    };

    const sourceRows = plotMode === 'roots'
      ? yearRows[2022]
      : [
          ...(show2022 ? yearRows[2022] : []),
          ...(show2018 ? yearRows[2018] : [])
        ];

    return sourceRows
      .filter(inScope)
      .flatMap(row =>
        geometryPlotRows(row, plotMode, signed)
      );

  }, [
    yearRows,
    show2018,
    show2022,
    scope,
    plotMode,
    signed
  ]);

  const ordering = useMemo(() => {

    const referenceYear = plotMode === 'roots'
      ? 2022
      : analysisYear ?? 2022;

    const source = yearRows[referenceYear].filter(row => {
      if (scope === 'all') return true;
      if (scope === 'first14') return row.number <= 14;
      return row.column === Number(scope);
    });

    const ranked = source.map(row => {

      const points = geometryPlotRows(
        row, plotMode, signed
      );

      let value;

      if (plotMode === 'inversions') {
        value = signed
          ? row.center
          : Math.abs(row.center);
      } else if (!signed) {
        value = points[0]?.geometryModulus;
      } else if (points.length === 1) {
        value = points[0].center;
      } else {
        // A genuinely complex quantity has no
        // natural signed ordering. Use its modulus.
        value = points[0]?.geometryModulus;
      }

      return {
        number: row.number,
        value: Number.isFinite(value)
          ? value
          : -Infinity
      };
    });

    ranked.sort((a, b) => {

      if (a.value === b.value) {
        return a.number - b.number;
      }

      return b.value - a.value;
    });

    const ranks = new Map(
      ranked.map((row, index) =>
        [row.number, index + 1]
      )
    );

    const numbers = source.map(row => row.number);

    const first = sorted
      ? 1
      : Math.min(...numbers);

    const last = sorted
      ? source.length
      : Math.max(...numbers);

    return {
      ranks,
      first,
      last
    };

  }, [
    yearRows,
    analysisYear,
    scope,
    plotMode,
    signed,
    sorted
  ]);

  const plotIndex = number =>
    sorted
      ? ordering.ranks.get(number)
      : number;

  const groups = useMemo(() => {
    if (!showGroups && !showPatterns) return [];

    const visibleKeys = new Set(
      visible.map(row => row.posterGroup?.key)
    );

    return establishedGroupLevels(
      all,
      signed,
      yearRows[2022]
    )
      .filter(group => visibleKeys.has(group.posterKey));
  }, [
    all,
    visible,
    signed,
    showGroups,
    showPatterns,
    yearRows
  ]);

  const establishedCount = new Set(
    visible.map(row => row.posterGroup?.key)
      .filter(Boolean)
  ).size;

  const confirmedCount = new Set(
    groups.map(group => group.posterKey)
  ).size;

  const patterns = useMemo(() => {
    if (!showPatterns) return [];

    const enabled = GROUP_EXTENSION_TRANSFORMS.map(
      transform => transform.id
    );

    // Direct relationships must extend a confirmed seed.
    // They cannot establish arbitrary new families.
    const directCandidates = findInversionGroups(
      visible,
      signed,
      FAMILY_SIGMA_LIMIT
    );

    return groups.flatMap(group => {
      const multiplicative = findInversionPatterns(
        visible,
        enabled,
        signed,
        FAMILY_SIGMA_LIMIT,
        group
      )[0];

      const direct = directGroupExtension(
        group,
        directCandidates
      );

      const best = [multiplicative, direct]
        .filter(Boolean)
        .sort((a, b) =>
          b.members.length - a.members.length ||
          a.chiSquared - b.chiSquared
        )[0];

      return best ? [{
        ...best,
        key: group.key,
        color: group.color,
        index: group.index,
        label: group.label,
        seedCount: group.members.length
      }] : [];
    });
  }, [visible, signed, groups, showPatterns]);

  const selectedGroup =
    groups.find(group => group.key === selectedGroupKey)
    || groups[0]
    || null;

  const selectedPattern =
    patterns.find(pattern => pattern.key === selectedPatternKey)
    || patterns[0]
    || null;

  const extensions = new Map(
    patterns.map(pattern => [pattern.key, pattern])
  );

  const displayFamilies = groups.map(group => {
    const extension = showPatterns
      ? extensions.get(group.key)
      : null;

    if (!extension) {
      return {
        ...group,
        levels: [{
          k: 1,
          value: group.center
        }]
      };
    }

    return {
      ...extension,
      levels: [...new Set(extension.factors)].map(k => ({
        k,
        value: k * extension.base
      }))
    };
  });

  const activeFamilyKey = showPatterns
    ? selectedPattern?.key
    : selectedGroup?.key;

  const membership = new Map();

  for (const family of displayFamilies) {
    for (const member of family.members) {
      if (!membership.has(member.number)) {
        membership.set(member.number, []);
      }

      membership.get(member.number).push(family);
    }
  }

  // The selected family has visual priority, while
  // other compatible memberships remain recorded.

  function rowFamilies(row) {
    if (showGroups && row.posterGroup) {
      const identity = row.posterGroup;

      return [{
        key: identity.key,
        index: identity.index,
        label: identity.label,
        color: familyColor(identity.index - 1)
      }];
    }

    if (row.year !== analysisYear) return [];

    return [...(membership.get(row.number) || [])]
      .sort((a, b) =>
        Number(b.key === activeFamilyKey) -
        Number(a.key === activeFamilyKey)
      );
  }

  // Fit the vertical axis to the complete set, keeping
  // the overall 288-equation picture stable when filtering.
  const fullBounds = useMemo(
    () => boundsFor(all, scale, signed),
    [all, scale, signed]
  );

  // Default / fit-all vertical extent:
  // top = 10000, bottom = -10000, center = 0.
  const axisLimit = plotMode === 'bare'
    ? 400
    : plotMode === 'roots'
      ? (scale === 'linear' ? 500 : 1000)
      : (scale === 'linear' ? 2500 : 3000);

  const projectedLimit = scale === 'symlog'
    ? symlog(axisLimit)
    : axisLimit;

  const baseCenter = signed
    ? 0
    : projectedLimit / 2;

  const unsignedFloor =
    scale === 'symlog' ? symlog(-1) : -1;

  const baseSpan = signed
    ? 2 * projectedLimit
    : projectedLimit - unsignedFloor;

  const maxZoom = plotMode === 'inversions'
    ? 2 ** 28
    : scale === 'linear'
      ? axisLimit / 5
      : 1024;
  const maxZoomExponent =
    Number(Math.log2(maxZoom).toFixed(12));

  const zoomOutLimit =
    plotMode === 'bare'
      ? 1000
      : plotMode === 'inversions'
        ? 10000
        : axisLimit;

  const minZoom = projectedLimit / (
    scale === 'symlog'
      ? symlog(zoomOutLimit)
      : zoomOutLimit
  );

  const minZoomExponent =
    Number(Math.log2(minZoom).toFixed(12));

  function changeGraphZoom(nextZoom) {
    const bounded = Math.max(
      minZoom,
      Math.min(maxZoom, nextZoom)
    );

    // Preserve the center of a panned unsigned graph.
    if (!signed && pan !== 0) {
      const midpoint = z => (
        projectedLimit / z +
        unsignedFloor / Math.max(1, z)
      ) / 2;

      setPan(current =>
        current +
          (midpoint(zoom) - midpoint(bounded)) / baseSpan
      );
    }

    setZoom(bounded);
  }

  useLayoutEffect(() => {

    const svg = svgRef.current;

    if (!svg) return;

    function handleWheel(event) {

      if (!event.deltaY || event.ctrlKey) return;

      event.preventDefault();

      const delta =
        event.deltaMode === 1
          ? event.deltaY * 16
          : event.deltaMode === 2
            ? event.deltaY * svg.clientHeight
            : event.deltaY;

      const nextExponent = Math.max(
        minZoomExponent,
        Math.min(
          maxZoomExponent,
          Math.log2(zoom) - delta * 0.0025
        )
      );

      changeGraphZoom(Math.pow(2, nextExponent));
    }

    svg.addEventListener(
      'wheel',
      handleWheel,
      { passive: false }
    );

    return () => {
      svg.removeEventListener('wheel', handleWheel);
    };

  }, [
    maxZoom,
    maxZoomExponent,
    minZoomExponent,
    minZoom,
    zoom,
    signed,
    pan,
    projectedLimit,
    unsignedFloor,
    baseSpan
  ]);


  const currentUnsignedFloor =
    unsignedFloor / Math.max(1, zoom);

  const currentSpan = signed
    ? baseSpan / zoom
    : projectedLimit / zoom - currentUnsignedFloor;

  const currentCenter = signed
    ? baseCenter + pan * baseSpan
    : currentUnsignedFloor
      + currentSpan / 2
      + pan * baseSpan;

  const yMin = currentCenter - currentSpan / 2;
  const yMax = currentCenter + currentSpan / 2;

  const fullXSpan =
    ordering.last - ordering.first + 1;

  const xSpan = Math.max(
    1,
    fullXSpan / Math.max(1, zoom)
  );

  const xCenter =
    (ordering.first + ordering.last) / 2 +
    panX * fullXSpan;

  const xMin = xCenter - xSpan / 2;
  const xMax = xCenter + xSpan / 2;

  const xPosition = number =>
    svgCoordinate(
      M.left + ((number - xMin) / xSpan) * PW
    );

  const projectValue = value =>
    scale === 'symlog' ? symlog(value) : value;

  const yPosition = value =>
    svgCoordinate(
      M.top + ((yMax - projectValue(value)) / (yMax - yMin)) * PH
    );

  // Generate meaningful numerical ticks rather than
  // equally spaced ticks in transformed coordinates.
  const yTicks = useMemo(() => {

    const range = yMax - yMin;

    if (!Number.isFinite(range) || range <= 0) {
      return [0];
    }

    const project = value =>
      scale === 'symlog' ? symlog(value) : value;

    const isVisible = value => {
      const position = project(value);

      return Number.isFinite(position) &&
        position >= yMin - 1e-10 &&
        position <= yMax + 1e-10;
    };

    const distancePx = (a, b) =>
      Math.abs(project(a) - project(b)) /
      range * PH;

    const centered =
      Math.abs(yMin + yMax) <=
      Math.max(1e-12, range * 1e-10);

    // ==============================================
    // SYMMETRIC DEFAULT AXIS
    // ==============================================

    const tickLimit =
      Math.abs(zoom - minZoom) < 1e-9
        ? zoomOutLimit
        : axisLimit;

    const defaultExtent = scale === 'symlog'
      ? symlog(tickLimit)
      : tickLimit;

    const defaultView = signed
      ? centered &&
        Math.abs(yMax - defaultExtent) < 1e-9
      : Math.abs(yMin - unsignedFloor) < 1e-9 &&
        Math.abs(yMax - defaultExtent) < 1e-9;

    if (defaultView) {

      let positives;

      if (scale === 'symlog') {

        positives = [1, 10, 100, 1000, tickLimit];

      } else {

        positives = tickLimit === 500
          ? [100, 200, 300, 400, 500]
          : tickLimit === 300
          ? [50, 100, 150, 200, 250, 300]
          : tickLimit === 2500
            ? [500, 1000, 1500, 2000, 2500]
            : [
                tickLimit / 4,
                tickLimit / 2,
                3 * tickLimit / 4,
                tickLimit
              ];
      }

      positives = [...new Set(positives)]
        .filter(value => value <= tickLimit)
        .sort((a, b) => a - b);

      return signed
        ? [
            ...positives.slice().reverse().map(v => -v),
            0,
            ...positives
          ]
        : scale === 'symlog'
          ? [-1, 0, ...positives]
          : [
              -1,
              ...(distancePx(-1, 0) >= 18 ? [0] : []),
              ...positives
            ];
    }

    const candidates = [0];

    if (scale === 'symlog') {

      for (let exponent = -15; exponent <= 15; exponent++) {

        const decade = Math.pow(10, exponent);

        for (const multiplier of [1, 2, 5]) {

          const value = multiplier * decade;

          candidates.push(value, -value);
        }
      }

    } else {

      const rough = range / 10;
      const magnitude = Math.pow(
        10, Math.floor(Math.log10(rough))
      );

      const fraction = rough / magnitude;

      const step = (
        fraction <= 1 ? 1 :
        fraction <= 2 ? 2 :
        fraction <= 5 ? 5 : 10
      ) * magnitude;

      const first = Math.ceil(yMin / step) * step;

      for (let i = 0; i < 100; i++) {

        const value = first + i * step;

        if (value > yMax + step * 1e-9) break;

        candidates.push(
          Math.abs(value) < step * 1e-10
            ? 0 : value
        );
      }
    }

    const visibleCandidates = [...new Set(candidates)]
      .filter(isVisible);

    // ==============================================
    // CENTERED ZOOM: SELECT MATCHING ± PAIRS
    // ==============================================

    if (centered) {

      const selected = [0];

      const positives = visibleCandidates
        .filter(value => value > 0 && isVisible(-value))
        .sort((a, b) => a - b);

      for (const value of positives) {

        const fits = selected.every(other =>
          distancePx(value, other) >= 30 &&
          distancePx(-value, other) >= 30
        );

        if (fits) {
          selected.push(value, -value);
        }
      }

      return selected.sort((a, b) => a - b);
    }

    // ==============================================
    // PANNED VIEW: PRESERVE ZERO WHEN VISIBLE
    // ==============================================

    const selected = isVisible(0) ? [0] : [];

    const ordered = visibleCandidates
      .filter(value => value !== 0)
      .sort((a, b) => {

        const midpoint = (yMin + yMax) / 2;

        return Math.abs(project(a) - midpoint) -
          Math.abs(project(b) - midpoint);
      });

    for (const value of ordered) {

      if (selected.every(
        other => distancePx(value, other) >= 30
      )) {
        selected.push(value);
      }
    }

    // At extreme zoom levels, the viewport may fall
    // entirely between the standard decade ticks.

    if (selected.length < 2) {

      const low = scale === 'symlog'
        ? inverseSymlog(yMin) : yMin;

      const high = scale === 'symlog'
        ? inverseSymlog(yMax) : yMax;

      const rough = (high - low) / 6;

      if (Number.isFinite(rough) && rough > 0) {

        const magnitude = Math.pow(
          10, Math.floor(Math.log10(rough))
        );

        const fraction = rough / magnitude;

        const step = (
          fraction <= 1 ? 1 :
          fraction <= 2 ? 2 :
          fraction <= 5 ? 5 : 10
        ) * magnitude;

        const first = Math.ceil(low / step) * step;

        for (let i = 0; i < 100; i++) {

          const value = first + i * step;

          if (value > high + step * 1e-9) break;

          if (
            isVisible(value) &&
            selected.every(
              other => distancePx(value, other) >= 30
            )
          ) {
            selected.push(value);
          }
        }
      }
    }

    return selected.sort((a, b) => a - b);

  }, [scale, signed, yMin, yMax, axisLimit, plotMode, zoom, minZoom, zoomOutLimit]);

  const tickSpacing = yTicks.reduce(
    (smallest, value, index) => {
      if (index === 0) return smallest;

      const difference = Math.abs(
        value - yTicks[index - 1]
      );

      return difference > 0
        ? Math.min(smallest, difference)
        : smallest;
    },
    Infinity
  );

  const tickDecimals = Number.isFinite(tickSpacing)
    ? Math.min(12, Math.max(
        3,
        Math.ceil(-Math.log10(tickSpacing))
      ))
    : 3;

  const xTicks = useMemo(() => {

    const { first, last } = ordering;
    const count = last - first + 1;

    if (zoom <= 1 && panX === 0) {

      if (count === 288) {
        return [
          1, 36, 72, 108, 144,
          180, 216, 252, 288
        ];
      }

      if (count === 36) {
        return [
          first,
          first + 5,
          first + 11,
          first + 17,
          first + 23,
          first + 29,
          last
        ];
      }
    }

    const rough = xSpan / 8;

    const magnitude = Math.pow(
      10,
      Math.floor(Math.log10(rough))
    );

    const fraction = rough / magnitude;

    const step = Math.max(
      1,
      (
        fraction <= 1 ? 1 :
        fraction <= 2 ? 2 :
        fraction <= 5 ? 5 : 10
      ) * magnitude
    );

    const start =
      Math.ceil(Math.max(first, xMin) / step) * step;

    const ticks = [];

    for (let i = 0; i < 300; i++) {

      const value = start + i * step;

      if (value > Math.min(last, xMax)) break;

      ticks.push(value);
    }

    return ticks;

  }, [xMin, xMax, xSpan, zoom, panX, ordering]);

  const selectedRow = (
    plotMode === 'roots' ? yearRows[2022] : all
  ).find(row => row.number === selected);

  const selectedGeometryRows = plottedRows.filter(
    row => row.number === selected
  );

  const usable = all.filter(row =>
    Number.isFinite(row.center)
  ).length;

  const withSigma = all.filter(row =>
    Number.isFinite(row.center) &&
    Number.isFinite(row.sigma) &&
    row.sigma > 0
  ).length;

  function pointerPosition(event) {
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();

    if (!matrix) return null;

    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    return point.matrixTransform(matrix.inverse());
  }

  function beginDrag(event) {
    if (event.button !== 0 || !event.isPrimary) return;

    suppressClickRef.current = false;

    const point = pointerPosition(event);

    if (!point) return;

    // Begin dragging only inside the plotting region.

    if (
      point.x < M.left ||
      point.x > M.left + PW ||
      point.y < M.top ||
      point.y > M.top + PH
    ) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: point.x,
      startY: point.y,
      clientX: event.clientX,
      clientY: event.clientY,
      startPan: pan,
      startPanX: panX,
      startZoom: zoom,
      panPerX: xSpan / fullXSpan,
      panPerY: currentSpan / baseSpan,
      moved: false
    };
  }

  function moveDrag(event) {
    const drag = dragRef.current;

    if (
      !drag ||
      drag.pointerId !== event.pointerId
    ) return;

    const distance = Math.hypot(
      event.clientX - drag.clientX,
      event.clientY - drag.clientY
    );

    // Preserve ordinary clicks on individual dots.

    if (!drag.moved && distance < 4) return;

    if (!drag.moved) {
      drag.moved = true;
      suppressClickRef.current = true;

      setDragging(true);

      event.currentTarget.setPointerCapture(
        event.pointerId
      );
    }

    const point = pointerPosition(event);

    if (!point) return;

    const dx = point.x - drag.startX;
    const dy = point.y - drag.startY;

    // Convert SVG displacement into the same
    // normalized pan used by the Up/Down buttons.

    const nextPan =
      drag.startPan +
      (dy / PH) * drag.panPerY;

    const nextPanX =
      drag.startPanX -
      (dx / PW) * drag.panPerX;

    setPan(nextPan);
    setPanX(nextPanX);

    event.preventDefault();
  }

  function endDrag(event) {
    const drag = dragRef.current;

    if (
      !drag ||
      drag.pointerId !== event.pointerId
    ) return;

    dragRef.current = null;
    setDragging(false);

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }
  }

  function changeScope(next) {
    setScope(next);
    setSelected(null);
    setZoom(1);
    setPan(0);
    setPanX(0);
  }

  function changeScale(next) {
    setScale(next);
    setZoom(1);
    setPan(0);
    setPanX(0);
  }

  return (
    <div data-symmetry-page="inner" style={{
      maxWidth: 1550,
      margin: '0 auto',
      fontFamily: "'Times New Roman', Times, serif"
    }}>
      <ExplorerHeader view="error">

        

          <label
            htmlFor="inversions-zoom-slider"
            style={{ fontSize: 18, color: '#d6e6f5' }}
          >
            Zoom
          </label>

        <input
          id="inversions-zoom-slider"
          type="range"
          min={minZoomExponent}
          max={maxZoomExponent}
          step="any"
          value={Number(Math.log2(zoom).toFixed(12))}
          onChange={event => {
            const position = Number(event.target.value);
            changeGraphZoom(
              position >= maxZoomExponent - 1e-9
                ? maxZoom
                : Math.max(
                    minZoom,
                    Math.min(maxZoom, Math.pow(2, position))
                  )
            );
          }}
          aria-label="Vertical graph zoom"
          className={controlStyles.zoomSlider}
          style={{
            width: 180,
            '--zoom-progress': `${(
              100 * (
                Math.log2(zoom) - minZoomExponent
              ) / (maxZoomExponent - minZoomExponent)
            ).toFixed(6)}%`
          }}
        />
      </ExplorerHeader>





      <div style={{
        background: '#000000',

        border: '1px solid #394d68',
        borderRadius: 5,
        padding: '12px 10px 4px',
        marginBottom: 20,
        overflow: 'hidden'
      }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onPointerLeave={event => {
            if (!dragRef.current?.moved) {
              endDrag(event);
            }
          }}
          onDoubleClick={() => {
            setZoom(1);
            setPan(0);
            setPanX(0);
          }}
          style={{
            display: 'block',
            transform: 'translateY(-5px)',
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none'
          }}
          role="img"
          aria-label="Inversion numbers for equations 1 through 288"
        >
          <defs>
            <clipPath id="inversions-plot-clip">
              <rect
                x={M.left}
                y={M.top}
                width={PW}
                height={PH}
              />
            </clipPath>
          </defs>

          <rect
            x={M.left}
            y={M.top}
            width={PW}
            height={PH}
            fill="#000000"
          />

          {yTicks.map((tick, index) => {
            const y = yPosition(tick);
            const realValue = tick;

            return (
              <g key={`y-${index}`}>
                <line
                  x1={M.left}
                  y1={y}
                  x2={M.left + PW}
                  y2={y}
                  stroke="#33475f"
                  strokeDasharray="4 6"
                />
                <text
                  x={M.left - 12}
                  y={y + 4}
                  fill="#b7c9dc"
                  fontSize={tickDecimals > 5 ? 10 : 12}
                  textAnchor="end"
                >
                  {Number(realValue).toLocaleString('en-US', {
                    maximumFractionDigits: Math.abs(realValue) < 1
                      ? 12
                      : tickDecimals,
                    useGrouping: true
                  })}
                </text>
              </g>
            );
          })}

          {xTicks.map(number => {
            const x = xPosition(number);

            if (
              x < M.left - 0.001 ||
              x > M.left + PW + 0.001
            ) return null;

            return (
              <g key={`x-${number}`}>
                <line
                  x1={x}
                  y1={M.top}
                  x2={x}
                  y2={M.top + PH}
                  stroke="#34475e"
                  strokeDasharray="4 6"
                />
                <text
                  x={x}
                  y={M.top + PH + 24}
                  fill="#c4d4e6"
                  fontSize="14"
                  textAnchor="middle"
                >
                  {number}
                </text>
              </g>
            );
          })}

          <line
            x1={M.left}
            y1={M.top + PH}
            x2={M.left + PW}
            y2={M.top + PH}
            stroke="#a4b7ce"
            strokeWidth="1.2"
          />

          <line
            x1={M.left}
            y1={M.top}
            x2={M.left}
            y2={M.top + PH}
            stroke="#a4b7ce"
            strokeWidth="1.2"
          />

          <g clipPath="url(#inversions-plot-clip)">

            {showGuides && (
              <g pointerEvents="none" aria-hidden="true">
                {plottedRows.map(row => {
                  if (!Number.isFinite(row.center)) return null;

                  const center = signed
                    ? row.center
                    : Math.abs(row.center);

                  const projected = projectValue(center);

                  if (projected < yMin || projected > yMax) {
                    return null;
                  }

                  const y = yPosition(center);

                  return (
                    <line
                      key={`guide-${row.year}-${row.number}-${row.component}`}
                      x1={M.left}
                      x2={M.left + PW}
                      y1={y}
                      y2={y}
                      stroke={COLORS[row.column - 1]}
                      strokeWidth="0.6"
                      strokeDasharray={
                        row.year === 2018 ? '3 3' : undefined
                      }
                      opacity="0.35"
                    />
                  );
                })}
              </g>
            )}

            {(showGroups || showPatterns) && (
              <g pointerEvents="none" aria-hidden="true">
                {displayFamilies.flatMap(family =>
                  family.levels.map(level => {
                    const projected = projectValue(level.value);

                    if (
                      projected < yMin ||
                      projected > yMax
                    ) return null;

                    const active =
                      family.key === activeFamilyKey;

                    const y = yPosition(level.value);

                    return (
                      <line
                        key={`${family.key}-${level.k}`}
                        x1={M.left}
                        x2={M.left + PW}
                        y1={y}
                        y2={y}
                        stroke={family.color}
                        strokeWidth={active ? 1.5 : 1}
                        strokeDasharray={
                          level.k === 1
                            ? undefined
                            : '6 4'
                        }
                        opacity={active ? 1 : 0.75}
                      />
                    );
                  })
                )}
              </g>
            )}

            {plottedRows.map(row => {
              if (!Number.isFinite(row.center)) return null;

              const x = xPosition(plotIndex(row.number));
              const y = yPosition(
                signed ? row.center : Math.abs(row.center)
              );
              const families = rowFamilies(row);
              const color =
                families[0]?.color ||
                COLORS[row.column - 1];
              const historical = row.year === 2018;
              const analysisPoint = row.year === analysisYear;

              const validSigma =
                Number.isFinite(row.sigma) && row.sigma > 0;

              const plottedCenter = signed
                ? row.center
                : Math.abs(row.center);

              const lower = validSigma
                ? (
                    signed
                      ? plottedCenter - 5 * row.sigma
                      : Math.max(
                          0,
                          plottedCenter - 5 * row.sigma
                        )
                  )
                : NaN;

              const upper = validSigma
                ? plottedCenter + 5 * row.sigma
                : NaN;

              const validInterval = validSigma &&
                Number.isFinite(lower) &&
                Number.isFinite(upper);

              const yTop = validInterval
                ? yPosition(upper)
                : NaN;

              const yBottom = validInterval
                ? yPosition(lower)
                : NaN;

              return (
                <g
                  key={`${row.year}-${row.number}-${row.component}`}
                  style={{
                    cursor: dragging
                      ? 'grabbing'
                      : 'pointer'
                  }}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    setSelected(row.number);
                  }}
                >
                  <title>
                    {`#${row.number}: ${row.name}
${row.year === 'roots' ? 'Geometric root action' : `CODATA ${row.year}`}
${plotMode === 'inversions' ? 'Inversion' : plotMode === 'bare' ? 'Bare geometry' : 'Root action'}: ${formatNumber(row.center)}
${row.component !== 'inversion' ? `Component: ${row.component}` : ''}
${plotMode !== 'inversions' ? `Real: ${formatNumber(row.geometryReal)}` : ''}
${plotMode !== 'inversions' ? `Imaginary: ${formatNumber(row.geometryImag)}` : ''}
${plotMode === 'roots' ? '' : `1σ: ${validSigma ? formatNumber(row.sigma) : 'unavailable'}`}
Column: ${row.column}`}
                  </title>

                  {validInterval &&
                    historical &&
                    row.component !== 'imaginary' && (() => {
                      const radius =
                        (selected === row.number
                          ? 4
                          : families.length ? 3 : 2) + 0.5;

                      return (
                        <g>
                          {yTop < y - radius && (
                            <>
                              <line
                                x1={x}
                                y1={yTop}
                                x2={x}
                                y2={y - radius}
                                stroke={color}
                                strokeWidth="1.8"
                              />
                              <line
                                x1={x - 3}
                                x2={x + 3}
                                y1={yTop}
                                y2={yTop}
                                stroke={color}
                                opacity="0.8"
                              />
                            </>
                          )}

                          {yBottom > y + radius && (
                            <>
                              <line
                                x1={x}
                                y1={y + radius}
                                x2={x}
                                y2={yBottom}
                                stroke={color}
                                strokeWidth="1.8"
                              />
                              <line
                                x1={x - 3}
                                x2={x + 3}
                                y1={yBottom}
                                y2={yBottom}
                                stroke={color}
                                opacity="0.8"
                              />
                            </>
                          )}
                        </g>
                      );
                    })()}

                  {validInterval &&
                    (!historical ||
                     row.component === 'imaginary') && (
                    <g>
                      <line
                        x1={x}
                        y1={yTop}
                        x2={x}
                        y2={yBottom}
                        stroke={color}
                        strokeWidth="1.8"
                        opacity={historical ? 1 : 0.7}
                      />
                      <line
                        x1={x - 3}
                        x2={x + 3}
                        y1={yTop}
                        y2={yTop}
                        stroke={color}
                        opacity="0.8"
                      />
                      <line
                        x1={x - 3}
                        x2={x + 3}
                        y1={yBottom}
                        y2={yBottom}
                        stroke={color}
                        opacity="0.8"
                      />
                    </g>
                  )}


                </g>
              );
            })}
          </g>





          {/* Draw markers above the axes, without
              clipping their edges at the plot boundary. */}

          <g>
            {plottedRows.map(row => {

              if (!Number.isFinite(row.center)) return null;

              const x = xPosition(plotIndex(row.number));

              const y = yPosition(
                signed ? row.center : Math.abs(row.center)
              );

              if (
                x < M.left - 0.001 ||
                x > M.left + PW + 0.001 ||
                y < M.top - 0.001 ||
                y > M.top + PH + 0.001
              ) return null;

              const families = rowFamilies(row);
              const color =
                families[0]?.color ||
                COLORS[row.column - 1];
              const historical = row.year === 2018;
              const analysisPoint = row.year === analysisYear;

              return (
                <g
                  key={`marker-${row.year}-${row.number}-${row.component}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    setSelected(row.number);
                  }}
                >
                  <title>
                    {`#${row.number}: ${row.name}
${row.year === 'roots' ? 'Root action' : `CODATA ${row.year}`}
Value: ${formatNumber(row.center)}
1σ: ${formatNumber(row.sigma)}${families.length
  ? '\nGroups: ' + families.map(f => f.index).join(', ')
  : ''}`}
                  </title>

                  {row.component === 'imaginary' ? (
                    <path
                      d={
                        `M ${x} ${y - 2.5} ` +
                        `L ${x + 2.5} ${y} ` +
                        `L ${x} ${y + 2.5} ` +
                        `L ${x - 2.5} ${y} Z`
                      }
                      fill={historical ? 'none' : color}
                      stroke={color}
                      strokeWidth="0.65"
                    />
                  ) : (
                  <circle
                    cx={x}
                    cy={y}
                    r={
                      selected === row.number
                        ? 4
                        : families.length ? 3 : 2
                    }
                    fill={historical ? 'none' : color}
                    stroke={
                      historical || families.length
                        ? color
                        : '#f1f7ff'
                    }
                    strokeWidth={
                      historical ? 0.65 :
                      selected === row.number ? 1.1 : 0.35
                    }
                  />
                  )}

                  {families.length > 1 &&
                    families.map((family, index) => (
                      <circle
                        key={family.key}
                        cx={x}
                        cy={y}
                        r="4.5"
                        pathLength="100"
                        fill="none"
                        stroke={family.color}
                        strokeWidth="1.3"
                        strokeDasharray={
                          `${100 / families.length} ${100 - 100 / families.length}`
                        }
                        strokeDashoffset={
                          -index * 100 / families.length
                        }
                        pointerEvents="none"
                      />
                    ))
                  }

                  <circle
                    cx={x}
                    cy={y}
                    r="9"
                    fill="transparent"
                  />

                </g>
              );
            })}
          </g>

          
          

        </svg>
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 9,
        marginBottom: 16,
        alignItems: 'center'
      }}>
        <Button
          active={scope === 'all'}
          onClick={() => changeScope('all')}
        >
          All 288
        </Button>


        {COLORS.map((color, index) => (
          <Button
            key={index}
            active={scope === String(index + 1)}
            onClick={() => changeScope(String(index + 1))}
          >
            <span style={{ color }}>
              Column {index + 1}
            </span>
          </Button>
        ))}
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 9,
        marginBottom: 18,
        alignItems: 'center'
      }}>
        <Button
          active={signed}
          onClick={() => {
            setSigned(v => !v);
            setZoom(1);
            setPan(0);
            setPanX(0);
          }}
        >
          Signed
        </Button>

        <Button
          active={scale === 'symlog'}
          onClick={() => changeScale('symlog')}
        >
          Log Y
        </Button>

        <Button
          active={scale === 'linear'}
          onClick={() => changeScale('linear')}
        >
          Linear Y
        </Button>

        <Button
          active={plotMode === 'bare'}
          onClick={() => togglePlotMode('bare')}
        >
          Bare
        </Button>

        <Button
          active={plotMode === 'roots'}
          onClick={() => togglePlotMode('roots')}
        >
          Roots
        </Button>

        <Button
          active={showGuides}
          onClick={() => {
            setShowGuides(v => !v);
            setShowGroups(false);
            setShowPatterns(false);
          }}
        >
          Guides
        </Button>

        <Button
          active={showGroups && plotMode === 'inversions'}
          onClick={() => {
            if (plotMode !== 'inversions') return;
            setShowGroups(v => !v);
            setShowGuides(false);
            setShowPatterns(false);
            setSelectedGroupKey(null);
          }}
        >
          Groups
        </Button>

        <Button
          active={showPatterns && plotMode === 'inversions'}
          onClick={() => {
            if (plotMode !== 'inversions') return;
            setShowPatterns(v => !v);
            setShowGuides(false);
            setShowGroups(false);
            setSelectedPatternKey(null);
          }}
        >
          Patterns
        </Button>

        <div style={{
          width: 1,
          background: '#536781',
          height: 30,
          margin: '0 5px'
        }}/>

        <Button
          active={show2022}
          onClick={() => {
            setShow2022(v => !v);
            setSelectedGroupKey(null);
            setSelectedPatternKey(null);
          }}
        >
          2022
        </Button>

        <Button
          active={show2018}
          onClick={() => {
            setShow2018(v => !v);
            setSelectedGroupKey(null);
            setSelectedPatternKey(null);
          }}
        >
          2018
        </Button>

        <div style={{
          width: 1,
          background: '#536781',
          height: 30,
          margin: '0 5px'
        }}/>

        <Button
          active={sorted}
          onClick={() => {
            setSorted(current => !current);
            setZoom(1);
            setPan(0);
            setPanX(0);
          }}
        >
          Sort
        </Button>

        <Button onClick={() => {
          setZoom(1);
          setPan(0);
          setPanX(0);
        }}>
          Fit all
        </Button>
      </div>

      

      {analysisYear != null && showPatterns && (
        <div style={{
          background: '#142136',
          border: '1px solid #536781',
          borderRadius: 5,
          padding: 16,
          marginBottom: 18
        }}>
          <h3 style={{
            color: '#efc76b',
            marginTop: 0
          }}>
            Extended inversion groups
          </h3>

          <p>
            CODATA {analysisYear} · {confirmedCount} confirmed groups ·
            {' '}{patterns.length} extended groups · ±5σ
          </p>

          {selectedPattern ? (
            <>
              <select
                value={selectedPattern.key}
                onChange={event =>
                  setSelectedPatternKey(event.target.value)
                }
                style={{
                  background: '#101d30',
                  color: selectedPattern.color,
                  border: '1px solid #536781',
                  borderRadius: 4,
                  padding: '8px 12px',
                  fontFamily: 'inherit',
                  fontSize: 16
                }}
              >
                {patterns.map(pattern => (
                  <option
                    key={pattern.key}
                    value={pattern.key}
                  >
                    Group {pattern.label} —
                    {' '}{pattern.members.length} equations
                  </option>
                ))}
              </select>

              <p style={{ color: selectedPattern.color }}>
                Shared base: {selectedPattern.base.toPrecision(12)}
                {' · '}
                Original members: {selectedPattern.seedCount}
                {' · '}
                Maximum residual:
                {' '}{selectedPattern.maxResidual.toFixed(3)}σ
              </p>

              <p>
                Common interval:
                {' '}[{selectedPattern.lower.toPrecision(12)},
                {' '}{selectedPattern.upper.toPrecision(12)}]
              </p>

              <div style={{
                overflowX: 'auto',
                overflowY: 'auto',
                maxHeight: 420
              }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse'
                }}>
                  <thead>
                    <tr style={{ textAlign: 'left' }}>
                      <th>Equation</th>
                      <th>Transformation</th>
                      <th>Inversion</th>
                      <th>Predicted</th>
                      <th>1σ</th>
                      <th>Residual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedPattern.members.map(row => (
                      <tr
                        key={row.number}
                        onClick={() => setSelected(row.number)}
                        style={{
                          cursor: 'pointer',
                          borderTop: '1px solid #33475f'
                        }}
                      >
                        <td style={{
                          color: selectedPattern.color,
                          padding: '7px 10px 7px 0'
                        }}>
                          #{row.number} — {row.name}
                        </td>
                        <td>{row.transform.label}</td>
                        <td>{formatNumber(row.center)}</td>
                        <td>{formatNumber(row.predicted)}</td>
                        <td>{formatNumber(row.sigma)}</td>
                        <td>{row.residual.toFixed(3)}σ</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p>No compatible group extensions found.</p>
          )}
        </div>
      )}

      {analysisYear != null && showGroups && (
        <div style={{
          background: '#142136',
          border: '1px solid #536781',
          borderRadius: 5,
          padding: 16,
          marginBottom: 18
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 12
          }}>
            <span style={{
              fontSize: 21,
              color: '#efc76b'
            }}>
              Inversion groups
            </span>

            <span style={{ color: '#b7c9dc' }}>
              CODATA {analysisYear} · {confirmedCount} / {establishedCount} compatible groups ·
              {' '}{groups.length} inversion levels ·
              ±{FAMILY_SIGMA_LIMIT}σ
            </span>
          </div>

          {selectedGroup ? (
            <>
              <select
                value={selectedGroup.key}
                onChange={event =>
                  setSelectedGroupKey(event.target.value)
                }
                style={{
                  background: '#101d30',
                  color: '#eff4fb',
                  border: '1px solid #536781',
                  borderRadius: 4,
                  padding: '8px 12px',
                  fontFamily: 'inherit',
                  fontSize: 16,
                  maxWidth: '100%'
                }}
              >
                {groups.map((group, index) => (
                  <option
                    key={group.key}
                    value={group.key}
                  >
                    Group {group.label} —
                    {` ${group.matchedSize}/${group.posterSize} compatible — `}
                    {formatNumber(group.center)}
                  </option>
                ))}
              </select>

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 24,
                marginTop: 16,
                marginBottom: 16
              }}>
                <div>
                  <div style={{ color: '#aebfd3' }}>
                    Shared inversion number
                  </div>
                  <div style={{
                    fontSize: 25,
                    color: selectedGroup.color
                  }}>
                    {selectedGroup.center.toPrecision(12)}
                  </div>
                </div>

                <div>
                  <div style={{ color: '#aebfd3' }}>
                    Common acceptable interval
                  </div>
                  <div style={{ fontSize: 18 }}>
                    [{selectedGroup.lower.toPrecision(12)},
                    {' '}
                    {selectedGroup.upper.toPrecision(12)}]
                  </div>
                </div>

                <div>
                  <div style={{ color: '#aebfd3' }}>
                    Maximum residual
                  </div>
                  <div style={{ fontSize: 18 }}>
                    {selectedGroup.maxResidual.toFixed(3)}σ
                  </div>
                </div>
              </div>

              <div style={{
                overflowX: 'auto',
                maxHeight: 420,
                overflowY: 'auto'
              }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 16
                }}>
                  <thead>
                    <tr style={{
                      color: '#aebfd3',
                      textAlign: 'left'
                    }}>
                      <th>Equation</th>
                      <th>Inversion</th>
                      <th>1σ uncertainty</th>
                      <th>Residual</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedGroup.members.map(row => (
                      <tr
                        key={row.number}
                        onClick={() => setSelected(row.number)}
                        style={{
                          cursor: 'pointer',
                          borderTop: '1px solid #33475f'
                        }}
                      >
                        <td style={{
                          padding: '7px 10px 7px 0',
                          color: selectedGroup.color
                        }}>
                          #{row.number} — {row.name}
                        </td>
                        <td>{row.center.toPrecision(12)}</td>
                        <td>{formatNumber(row.sigma)}</td>
                        <td>
                          {row.residual >= 0 ? '+' : ''}
                          {row.residual.toFixed(3)}σ
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p style={{ color: '#aebfd3' }}>
              No compatible subsets found within the established groups.
            </p>
          )}
        </div>
      )}

      

      {selectedRow && (
        <div style={{
          border: '1px solid #536781',
          background: '#142136',
          borderRadius: 10,
          padding: 18,
          marginTop: 15,
          fontSize: 17,
          lineHeight: 1.8
        }}>
          <strong>
            Equation #{selectedRow.number}: {selectedRow.name}
          </strong>

          <div>
            Column {selectedRow.column},
            island {selectedRow.island}
          </div>

          {plotMode !== 'roots' && [
            ...(show2018 ? [2018] : []),
            ...(show2022 ? [2022] : [])
          ].map(year => {

            const row = yearRows[year].find(
              item => item.number === selectedRow.number
            );

            if (!row) return null;

            return (
              <div key={year} style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: '1px solid #33475f'
              }}>

                <strong>CODATA {year}</strong>

                <div>
                  Inversion number: {formatNumber(row.center)}
                </div>

                <div>
                  1σ uncertainty: {formatNumber(row.sigma)}
                </div>

                <div>
                  5σ uncertainty: {
                    Number.isFinite(row.sigma)
                      ? formatNumber(5 * row.sigma)
                      : 'unavailable'
                  }
                </div>

                <div>
                  Uncertainty method: {
                    row.method || 'No reference uncertainty supplied'
                  }
                </div>

              </div>
            );
          })}

          {plotMode !== 'inversions' &&
            selectedGeometryRows.map(row => (
              <div
                key={`${row.year}-${row.component}`}
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid #33475f'
                }}
              >
                <strong>
                  {plotMode === 'roots'
                    ? 'Root action'
                    : `Bare geometry — CODATA ${row.year}`}
                </strong>

                <div>
                  Real: {formatNumber(row.geometryReal)}
                </div>

                <div>
                  Imaginary: {formatNumber(row.geometryImag)}
                </div>

                <div>
                  Modulus: {formatNumber(row.geometryModulus)}
                </div>

                <div>
                  Plotted {row.component}:
                  {' '}{formatNumber(row.center)}
                </div>

                {plotMode === 'bare' && (
                  <div>
                    5σ uncertainty:
                    {' '}{formatNumber(5 * row.sigma)}
                  </div>
                )}
              </div>
            ))
          }

          <div>
            Root transform: {selectedRow.root}
          </div>

          <div>
            Combine mode: {selectedRow.combine}
          </div>
        </div>
      )}

      
    </div>
  );
}
