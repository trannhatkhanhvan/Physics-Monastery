'use client';
import ExplorerHeader from '../ExplorerHeader';
import DigitTiling from './DigitTiling';
import dimensionStyles from '../../closed-forms/_components/explorer-layout.module.css';

import { useMemo, useState, useRef, useLayoutEffect } from 'react';
import controlStyles from '../error/inversions-controls.module.css';

import {
  graphsHeaderButton
} from '../explorer-button-styles';

import {
  dimensionVector,
  compareDimensionalVectors,
  formatDimension
} from './dimensional-lattice';

const DIGIT_COUNT = 14;

const COLUMN_COLORS = [
  '#69a7ef',
  '#62c9bc',
  '#d6aa65',
  '#b398e9',
  '#e3899d',
  '#a8c76c',
  '#e19d6c',
  '#85b9cf'
];

// Color vocabulary from the reference visualization.
const DIGIT_COLORS = [
  '#ff0000', // 0 — red
  '#ffa500', // 1 — orange
  '#ffff00', // 2 — yellow
  '#36b84a', // 3 — green
  '#006400', // 4 — dark green
  '#0000ff', // 5 — blue
  '#00e5ff', // 6 — cyan
  '#8046b6', // 7 — purple
  '#ff3399', // 8 — pink
  '#ffffff'  // 9 — white
];

const TOP = 22;
const BOTTOM = 22;

// Parse the decimal string directly.
// Do not convert the significant digits through Number.
function parseDecimal(raw) {
  if (raw == null) return null;

  const match = String(raw).trim().match(
    /^([+-]?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/
  );

  if (!match) return null;

  const sign = match[1] === '-' ? -1 : 1;
  const integer = match[2];
  const fractional = match[3] || '';
  const explicitExponent = Number(match[4] || 0);

  const combined = integer + fractional;
  const first = combined.search(/[1-9]/);

  if (first < 0) {
    return {
      sign: 0,
      exponent: 0,
      significant: '0',
      digits: '0'.repeat(DIGIT_COUNT)
    };
  }

  const exponent =
    explicitExponent + integer.length - first - 1;

  const significant = combined.slice(first);

  return {
    sign,
    exponent,
    significant,
    digits: significant
      .padEnd(DIGIT_COUNT, '0')
      .slice(0, DIGIT_COUNT)
  };
}

// Compare decimal magnitudes without converting to
// floating-point numbers or losing significant digits.
function compareMagnitude(a, b) {
  if (a.sign === 0) {
    return b.sign === 0 ? a.number - b.number : -1;
  }

  if (b.sign === 0) return 1;

  if (a.exponent !== b.exponent) {
    return a.exponent - b.exponent;
  }

  const width = Math.max(
    a.significant.length,
    b.significant.length
  );

  const ad = a.significant.padEnd(width, '0');
  const bd = b.significant.padEnd(width, '0');

  if (ad < bd) return -1;
  if (ad > bd) return 1;

  return a.number - b.number;
}

const DIMENSION_NAMES = new Map([
  ['1', 'Dimensionless'],
  ['kg', 'Mass'],
  ['m', 'Length'],
  ['s', 'Time'],
  ['C', 'Electric charge'],
  ['K', 'Temperature'],
  ['mol', 'Amount of substance'],
  ['cd', 'Luminous intensity'],
  ['Hz', 'Frequency'],
  ['1/m', 'Inverse length'],
  ['m/s', 'Velocity'],
  ['m/s^2', 'Acceleration'],
  ['m^2', 'Area'],
  ['m^3', 'Volume'],
  ['J', 'Energy'],
  ['J*s', 'Action'],
  ['J/T', 'Magnetic dipole moment'],
  ['kg*m/s', 'Momentum'],
  ['N', 'Force'],
  ['N/m^2', 'Pressure'],
  ['W', 'Power'],
  ['A', 'Electric current'],
  ['V', 'Electric potential'],
  ['F', 'Capacitance'],
  ['H', 'Inductance'],
  ['T', 'Magnetic flux density'],
  ['Ohm', 'Electrical resistance'],
  ['S', 'Electrical conductance'],
  ['Wb', 'Magnetic flux'],
  ['F/m', 'Permittivity'],
  ['H/m', 'Permeability'],
  ['kg/mol', 'Molar mass'],
  ['J/K', 'Entropy / heat capacity'],
  ['J/(mol*K)', 'Molar entropy / heat capacity'],
  ['C/kg', 'Charge-to-mass ratio'],
  ['1/mol', 'Inverse amount of substance'],
  ['m^3/(kg*s^2)', 'Gravitational constant dimension']
].map(([unit, name]) => [
  dimensionVector(unit).join(','), name
]));

function dimensionFamilyName(family) {
  if (family.name) return family.name;

  const names = [
    'mass', 'length', 'time', 'charge',
    'temperature', 'amount of substance',
    'luminous intensity'
  ];

  const numerator = [];
  const denominator = [];

  family.vector.forEach((power, index) => {
    if (power === 0) return;

    const magnitude = Math.abs(power);
    const term = names[index] + (
      magnitude === 1 ? '' :
      magnitude === 2 ? ' squared' :
      magnitude === 3 ? ' cubed' :
      ' to the power ' + magnitude
    );

    (power > 0 ? numerator : denominator).push(term);
  });

  const description =
    (numerator.length ? numerator.join(' × ') : 'Inverse') +
    (denominator.length
      ? (numerator.length ? ' per ' : ' ') + denominator.join(' × ')
      : '');

  return description.charAt(0).toUpperCase()
    + description.slice(1);
}

export default function DigitsGraph({ rows }) {
  const [tiling, setTiling] = useState(null);

  return (
    <>
      <DigitsExplorer
        rows={rows}
        hidden={Boolean(tiling)}
        onTiling={setTiling}
      />

      {tiling && (
        <DigitTiling
          rows={tiling.rows}
          label={tiling.label}
          onExit={() => setTiling(null)}
        />
      )}
    </>
  );
}

function DigitsExplorer({ rows, hidden, onTiling }) {
  const [selected, setSelected] = useState(null);

  const [hoveredRowName, setHoveredRowName] = useState(null);

  const [sortDigits, setSortDigits] = useState(true);
  const [dimensionMode, setDimensionMode] = useState(false);

  const [dimensionMenuOpen, setDimensionMenuOpen] =
    useState(false);

  const dimensionMenuRef = useRef(null);
  const dimensionTriggerRef = useRef(null);

  const [dimensionFamilyKey, setDimensionFamilyKey] =
    useState(null);
  const [scope, setScope] = useState('all');

  const COLUMN_SCALE = 4;

  const scopeScale =
    dimensionMode || scope === 'all' ? 1 : COLUMN_SCALE;

  const [zoom, setZoom] = useState(1);

  const defaultZoomScale = 0.91;
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const svgRef = useRef(null);

  const [stageSize, setStageSize] = useState(null);
  const measuredSizeRef = useRef(null);

  const [animateSorting, setAnimateSorting] = useState(false);

  const W = stageSize?.width ?? 1200;
  const H = stageSize?.height ?? 650;

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    function updateSize() {
      const rect = svg.getBoundingClientRect();

      if (rect.width <= 0 || rect.height <= 0) return;

      const previous = measuredSizeRef.current;

      if (
        previous &&
        previous.width === rect.width &&
        previous.height === rect.height
      ) {
        return;
      }

      const next = {
        width: rect.width,
        height: rect.height
      };

      measuredSizeRef.current = next;

      setAnimateSorting(false);
      setStageSize(next);
    }

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(svg);

    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    setHoveredRowName(null);
  }, [
    zoom,
    pan,
    scope,
    dimensionMode,
    dimensionFamilyKey,
    sortDigits,
    stageSize
  ]);

  const dragRef = useRef(null);
  const suppressClick = useRef(false);

  const MAX_ZOOM_EXPONENT = 5;

  const MIN_ZOOM_EXPONENT =
    dimensionMode ? -MAX_ZOOM_EXPONENT : 0;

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

      setZoom(current => {
        const exponent = Math.log2(current);
        const nextExponent = Math.max(
          MIN_ZOOM_EXPONENT,
          Math.min(
            MAX_ZOOM_EXPONENT,
            exponent - delta * 0.0025
          )
        );

        return Math.pow(2, nextExponent);
      });
    }

    svg.addEventListener(
      'wheel',
      handleWheel,
      { passive: false }
    );

    return () => {
      svg.removeEventListener(
        'wheel',
        handleWheel
      );
    };
  }, [MIN_ZOOM_EXPONENT, MAX_ZOOM_EXPONENT]);

  const parsedRows = useMemo(() => {
    return rows.map(row => {
      const parsed = parseDecimal(row.value);

      return parsed
        ? {
            ...row,
            ...parsed,
            dimensionVector: dimensionVector(
              row.dimension
            )
          }
        : null;
    }).filter(Boolean);
  }, [rows]);

  const scopedRows = useMemo(() =>
    scope === 'all'
      ? parsedRows
      : parsedRows.filter(
          row => row.column === Number(scope)
        ),
    [parsedRows, scope]
  );

  const dimensionFamilies = useMemo(() => {
    const families = new Map();

    for (const row of scopedRows) {
      const vector = row.dimensionVector;
      const key = vector.join(',');

      if (!families.has(key)) {
        families.set(key, {
          key,
          vector,
          name: DIMENSION_NAMES.get(key),
          label: formatDimension(vector),
          rows: []
        });
      }

      families.get(key).rows.push(row);
    }

    return [...families.values()]
      .filter(family => family.rows.length >= 5)
      .sort((a, b) =>
        (b.rows.length - a.rows.length) ||
        compareDimensionalVectors(a.vector, b.vector)
      );
  }, [scopedRows]);

  const activeFamily =
    dimensionFamilies.find(
      family => family.key === dimensionFamilyKey
    ) ?? dimensionFamilies[0];

  useLayoutEffect(() => {
    setDimensionMenuOpen(false);
  }, [dimensionMode, scope]);

  useLayoutEffect(() => {
    if (!dimensionMenuOpen) return;

    function handleOutsideClick(event) {
      if (!dimensionMenuRef.current?.contains(event.target)) {
        setDimensionMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setDimensionMenuOpen(false);
        dimensionTriggerRef.current?.focus();
      }
    }

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    );

    document.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      );

      document.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [dimensionMenuOpen]);

  const activeFamilyIndex =
    dimensionFamilies.indexOf(activeFamily);

  function chooseFamily(key, keepMenuOpen = false) {
    if (!keepMenuOpen) {
      setDimensionMenuOpen(false);
    }
    setDimensionFamilyKey(key);
    setSelected(null);
    setAnimateSorting(false);
    resetView();
  }

  function stepFamily(direction, keepMenuOpen = false) {
    const count = dimensionFamilies.length;

    if (!count) return;

    const index =
      (activeFamilyIndex + direction + count) % count;

    chooseFamily(
      dimensionFamilies[index].key,
      keepMenuOpen
    );
  }

  const ordered = useMemo(() => {
    if (dimensionMode) {
      return [...(activeFamily?.rows ?? [])].sort(
        sortDigits
          ? compareMagnitude
          : (a, b) => a.number - b.number
      );
    }

    return [...scopedRows].sort(
      sortDigits
        ? compareMagnitude
        : (a, b) => a.number - b.number
    );
  }, [
    scopedRows,
    activeFamily,
    sortDigits,
    dimensionMode
  ]);

  const missing = rows.length - parsedRows.length;

  // Decimal position p denotes the coefficient of 10^p.
  //
  // Example:
  // 6.626070149... × 10^-34
  // starts at p = -34 and continues toward p = -47.

  const leftPower = Math.max(
    0,
    ...parsedRows.map(row => row.exponent)
  );

  const rightPower = Math.min(
    -1,
    ...parsedRows.map(
      row => row.exponent - DIGIT_COUNT + 1
    )
  );

  const dimensionDigitSpan = ordered.length
    ? Math.max(...ordered.map(row => row.exponent))
      - Math.min(...ordered.map(
          row => row.exponent - DIGIT_COUNT + 1
        ))
      + 1
    : DIGIT_COUNT;

  const familyPitch = Math.min(
    Math.max(1, H - 150) / Math.max(ordered.length, 1),
    Math.max(1, W - 180) / dimensionDigitSpan,
    42
  );

  const rowPitch = dimensionMode
    ? familyPitch
    : (H - TOP - BOTTOM) / Math.max(parsedRows.length, 1);

  // Use one scale for both axes so every digit is square.
  const halfExtent = Math.max(
    leftPower + 1,
    -rightPower
  );

  const pitch = dimensionMode
    ? familyPitch
    : Math.min(
        rowPitch,
        (W / 2 - 45) / Math.max(halfExtent, 1)
      );

  const cell = pitch * 0.90;

  const decimalX = W / 2;

  const xForPower = power =>
    decimalX - (power + 1) * pitch;

  const stackHeight = ordered.length * rowPitch;

  const stackTop = (H - stackHeight) / 2;

  const yForRow = index =>
    stackTop + index * rowPitch;

  const selectedRow =
    ordered.find(row => row.number === selected);

  function svgPoint(event) {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();

    if (!svg || !matrix) return null;

    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    return point.matrixTransform(matrix.inverse());
  }

  function showRowName(event, name) {
    if (dragRef.current) return;

    const frame = svgRef.current?.parentElement;
    if (!frame) return;

    const frameBox = frame.getBoundingClientRect();
    const rowBox = event.currentTarget.getBoundingClientRect();

    const rowLeft = rowBox.left - frameBox.left;
    const rowRight = rowBox.right - frameBox.left;

    const leftSpace = Math.max(0, rowLeft - 24);
    const rightSpace = Math.max(
      0, frameBox.width - rowRight - 24
    );

    const placeLeft = leftSpace >= rightSpace;
    const available = placeLeft ? leftSpace : rightSpace;
    const fallback = available < 80;

    const next = {
      name,
      y: Math.max(
        18,
        Math.min(
          frameBox.height - 18,
          (rowBox.top + rowBox.bottom) / 2 - frameBox.top
        )
      ),
      placeLeft,
      edge: fallback
        ? 12
        : placeLeft
          ? frameBox.width - rowLeft + 12
          : rowRight + 12,
      maxWidth: fallback
        ? Math.max(80, frameBox.width - 24)
        : Math.min(420, available)
    };

    setHoveredRowName(previous => {
      if (
        previous &&
        Object.keys(next).every(
          key => previous[key] === next[key]
        )
      ) {
        return previous;
      }

      return next;
    });
  }

  function hideRowName() {
    setHoveredRowName(null);
  }

  function beginDrag(event) {
    hideRowName();
    if (event.button !== 0) return;

    const point = svgPoint(event);
    if (!point) return;

    suppressClick.current = false;

    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      startX: point.x,
      startY: point.y,
      panX: pan.x,
      panY: pan.y,
      moved: false
    };
  }

  function moveDrag(event) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const distance = Math.hypot(
      event.clientX - drag.clientX,
      event.clientY - drag.clientY
    );

    if (!drag.moved && distance < 3) return;

    if (!drag.moved) {
      drag.moved = true;
      suppressClick.current = true;
      setDragging(true);

      event.currentTarget.setPointerCapture(
        event.pointerId
      );
    }

    const point = svgPoint(event);
    if (!point) return;

    setPan({
      x: drag.panX + point.x - drag.startX,
      y: drag.panY + point.y - drag.startY
    });
  }

  function endDrag(event) {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;
    setDragging(false);

    if (
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }
  }

  function resetView() {
    hideRowName();
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  // Determine the actual occupied digit boundaries.
  // Include all 14 digits, not just the leading digit.

  const contentLeft = ordered.length
    ? Math.min(
        ...ordered.map(row =>
          xForPower(row.exponent)
        )
      )
    : W / 2;

  const contentRight = ordered.length
    ? Math.max(
        ...ordered.map(row =>
          xForPower(
            row.exponent - DIGIT_COUNT + 1
          ) + cell
        )
      )
    : W / 2;

  const contentCenterX =
    (contentLeft + contentRight) / 2;

  const displayScale =
    defaultZoomScale * zoom * scopeScale;

  const zoomCenterX = W / 2;
  const zoomCenterY = H / 2;


  return (
    <div data-symmetry-page="inner" style={{
      maxWidth: 1550,
      margin: '0 auto',
      display: hidden ? 'none' : undefined
    }}>
      <ExplorerHeader view="digits">
          <label
            htmlFor="digits-zoom-slider"
            style={{ fontSize: 18, color: '#d6e6f5' }}
          >
            Zoom
          </label>

          <input
            id="digits-zoom-slider"
            type="range"
            min={MIN_ZOOM_EXPONENT}
            max={MAX_ZOOM_EXPONENT}
            step={
              (MAX_ZOOM_EXPONENT - MIN_ZOOM_EXPONENT)
              / 100
            }
            value={Math.log2(zoom)}
            onChange={event =>
              setZoom(Math.pow(
                2, Number(event.target.value)
              ))
            }
            aria-label="Digits graph zoom"
            className={controlStyles.zoomSlider}
            style={{
              width: 180,
              '--zoom-progress':
                `${100 *
                  (Math.log2(zoom) - MIN_ZOOM_EXPONENT) /
                  (MAX_ZOOM_EXPONENT - MIN_ZOOM_EXPONENT)}%`
            }}
          />
      </ExplorerHeader>

      <div style={{
        background: '#000000',
        border: '1px solid #394d68',
        borderRadius: 5,
        position: 'relative',
        padding: 0,
        overflow: dimensionMenuOpen ? 'visible' : 'hidden'
      }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          width="100%"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={event => {
            if (!dragRef.current?.moved) {
              endDrag(event);
            }
          }}
          onLostPointerCapture={endDrag}
          onDoubleClick={resetView}
          style={{
            display: 'block',
            height: 'calc(100dvh - 188px)',
            maxHeight: 'none',
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none'
          }}
          role="img"
          aria-label={
            'The first 14 significant digits of the ' +
            '288 constants, ordered by magnitude'
          }
        >
          {stageSize && (
          <>
          <defs>
            <clipPath id="digits-stage-clip">
              <rect
                x={0}
                y={0}
                width={W}
                height={H}
              />
            </clipPath>
          </defs>

          <rect
            x={0}
            y={0}
            width={W}
            height={H}
            fill="#000000"
          />

          <g clipPath="url(#digits-stage-clip)">
            <g transform={
              `translate(${pan.x} ${pan.y}) ` +
              `translate(${zoomCenterX} ${zoomCenterY}) ` +
              `scale(${displayScale}) ` +
              `translate(${-contentCenterX} ${-zoomCenterY})`
            }>

          {/* Decimal boundary between 10^0 and 10^-1. */}
          <line
            x1={decimalX}
            x2={decimalX}
            y1={stackTop}
            y2={stackTop + stackHeight}
            stroke="#ffffff"
            strokeWidth="0.55"
            opacity="0.4"
          />

          {ordered.map((row, index) => (
            <g
              key={row.number}
              transform={`translate(0 ${yForRow(index)})`}
              aria-label={row.name}
              onPointerEnter={event =>
                showRowName(event, row.name)
              }
              onPointerMove={event =>
                showRowName(event, row.name)
              }
              onPointerLeave={hideRowName}
              onClick={() => {
                if (suppressClick.current) return;

                setSelected(current =>
                  current === row.number
                    ? null : row.number
                );
              }}
              style={{
                cursor: dragging ? 'grabbing' : 'grab',
                transition: animateSorting
                  ? 'transform 550ms cubic-bezier(0.4, 0, 0.2, 1)'
                  : 'none'
              }}
            >

              {[...row.digits].map((digit, offset) => {
                const power = row.exponent - offset;

                return (
                  <rect
                    key={offset}
                    x={xForPower(power)}
                    y={0}
                    width={cell}
                    height={cell}
                    fill={DIGIT_COLORS[Number(digit)]}
                  />
                );
              })}

              {selected === row.number && (
                <rect
                  x={xForPower(row.exponent) - 0.5}
                  y={-0.5}
                  width={DIGIT_COUNT * pitch + 1}
                  height={cell + 1}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="0.6"
                />
              )}

              <rect
                x={xForPower(row.exponent)}
                y={0}
                width={DIGIT_COUNT * pitch}
                height={rowPitch}
                fill="transparent"
              />
            </g>
          ))}

            </g>
          </g>

          </>
          )}
          </svg>

        {hoveredRowName && (
          <div
            role="tooltip"
            style={{
              position: 'absolute',
              top: hoveredRowName.y,
              left: hoveredRowName.placeLeft
                ? undefined
                : hoveredRowName.edge,
              right: hoveredRowName.placeLeft
                ? hoveredRowName.edge
                : undefined,
              transform: 'translateY(-50%)',
              maxWidth: hoveredRowName.maxWidth,
              color: '#ffffff',
              fontSize: 18,
              fontWeight: 400,
              fontFamily: "'Times New Roman', Times, serif",
              textAlign: hoveredRowName.placeLeft
                ? 'right' : 'left',
              lineHeight: 1.25,
              textShadow: '0 1px 4px #000',
              pointerEvents: 'none',
              zIndex: 4
            }}
          >
            {hoveredRowName.name}
          </div>
        )}

        {dimensionMode && activeFamily && (
          <>
            <div style={{
              position: 'absolute',
              top: 12,
              left: 16,
              maxWidth: 'calc(100% - 32px)',
              zIndex: 30,
              pointerEvents: 'none',
              textAlign: 'left'
            }}>
              <div
                ref={dimensionMenuRef}
                onKeyDownCapture={event => {
                  const direction =
                    event.key === 'ArrowUp' ? -1 :
                    event.key === 'ArrowDown' ? 1 :
                    event.key === 'Enter' ? 1 : 0;

                  if (!direction) return;

                  event.preventDefault();
                  event.stopPropagation();

                  stepFamily(direction, dimensionMenuOpen);

                  dimensionTriggerRef.current?.focus({
                    preventScroll: true
                  });
                }}
                style={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: 'max-content',
                  gap: 6,
                  width: 'max-content'
                }}
              >
                <button
                  ref={dimensionTriggerRef}
                  type="button"
                  className={dimensionStyles.rootPickerButton}
                  aria-label="Select dimensional family"
                  aria-expanded={dimensionMenuOpen}
                  aria-controls="dimension-family-menu"
                  onClick={() =>
                    setDimensionMenuOpen(value => !value)
                  }
                  style={{
                    ...graphsHeaderButton(dimensionMenuOpen),
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box',
                    width: '100%',
                    minWidth: 0,
                    maxWidth: 'none',
                    gap: 14,
                    pointerEvents: 'auto',
                    height: 'auto',
                    minHeight: 36,
                    padding: '8px 38px 8px 14px',
                    fontSize: 17,
                    cursor: 'pointer',
                    whiteSpace: 'normal'
                  }}
                >
                  <span>
                    {dimensionFamilyName(activeFamily)}
                  </span>

                  <span style={{
                    marginLeft: 'auto',
                    color: '#a9c4e9',
                    fontVariantNumeric: 'tabular-nums'
                  }}>
                    {activeFamily.rows.length}
                  </span>

                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      right: 13,
                      top: '50%',
                      transform: dimensionMenuOpen
                        ? 'translateY(-50%) rotate(180deg)'
                        : 'translateY(-50%)'
                    }}
                  >
                    ▾
                  </span>
                </button>

                  <div
                    id="dimension-family-menu"
                    role="group"
                    aria-label="Dimensional families"
                    
                    style={{
                      position: 'relative',
                      visibility: dimensionMenuOpen
                        ? 'visible' : 'hidden',
                      pointerEvents: dimensionMenuOpen
                        ? 'auto' : 'none',
                      width: 'auto',
                      minWidth: 0,
                      maxWidth: 'none',
                      display: 'grid',
                      gridAutoFlow: 'column',
                      gridAutoColumns: 'max-content',
                      gridTemplateRows: 'repeat(' +
                        Math.max(
                          1,
                          Math.min(
                            dimensionFamilies.length,
                            Math.floor((H - 90) / 34)
                          )
                        ) +
                        ', max-content)',
                      gap: 4,
                      padding: 8,
                      margin: 0,
                      boxSizing: 'border-box',
                      background: '#111924',
                      border: '1px solid #4d647d',
                      borderRadius: 8,
                      boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                      maxHeight: 'none',
                      overflow: 'visible',
                      zIndex: 40
                    }}
                  >
                    {dimensionFamilies.map(family => {
                      const active =
                        family.key === activeFamily.key;

                      return (
                        <button
                          key={family.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            chooseFamily(family.key);
                            dimensionTriggerRef.current?.focus();
                          }}
                          style={{
                            ...graphsHeaderButton(active),
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 14,
                            width: 'auto',
                            minWidth: 0,
                            justifySelf: 'stretch',
                            boxSizing: 'border-box',
                            height: 30,
                            minHeight: 30,
                            padding: '5px 10px',
                            marginBottom: 0,
                            whiteSpace: 'nowrap',
                            textAlign: 'left',
                            fontSize: 16,
                            cursor: 'pointer'
                          }}
                        >
                          <span>
                            {dimensionFamilyName(family)}
                          </span>

                          <span style={{
                            marginLeft: 'auto',
                            color: '#a9c4e9',
                            fontVariantNumeric: 'tabular-nums',
                            textAlign: 'right'
                          }}>
                            {family.rows.length}
                          </span>


                        </button>
                      );
                    })}
                  </div>
              </div>

              
            </div>

            {[-1, 1].map(direction => (
              <button
                key={direction}
                type="button"
                aria-label={
                  direction < 0
                    ? 'Previous dimension'
                    : 'Next dimension'
                }
                title={
                  direction < 0
                    ? 'Previous dimension'
                    : 'Next dimension'
                }
                disabled={dimensionFamilies.length < 2}
                onClick={() => stepFamily(direction)}
                style={{
                  position: 'absolute',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  left: direction < 0 ? 16 : undefined,
                  right: direction > 0 ? 16 : undefined,
                  width: 40,
                  height: 40,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '40px',
                  color: 'white',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  zIndex: 3,
                  cursor: dimensionFamilies.length < 2
                    ? 'default' : 'pointer'
                }}
              >
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="white"
                  aria-hidden="true"
                >
                  <path d={
                    direction < 0
                      ? 'M16 5v14L5 12z'
                      : 'M8 5v14l11-7z'
                  } />
                </svg>
              </button>
            ))}
          </>
        )}

        {dimensionMode && !activeFamily && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#c4d4e6'
          }}>
            No dimensional families with 5 or more members in this selection.
          </div>
        )}

        <div style={{
          position: 'absolute',
          right: 18,
          bottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 10px',
          background: 'rgba(0,0,0,0.85)',
          borderRadius: 4,
          pointerEvents: 'none',
          userSelect: 'none',
          zIndex: 2
        }}>
          {DIGIT_COLORS.map((color, digit) => (
            <div
              key={digit}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3
              }}
            >
              <span style={{
                width: 10,
                height: 10,
                background: color
              }}/>
              <span style={{
                color: '#ffffff',
                fontSize: 18,
                lineHeight: 1
              }}>
                {digit}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 14
      }}>
        <button
          type="button"
          aria-pressed={sortDigits}
          onClick={() => {
            setAnimateSorting(true);
            setSortDigits(value => !value);
          }}
          title={
            sortDigits
              ? 'Switch to official equation order'
              : 'Sort by numerical magnitude'
          }
          style={{
            ...graphsHeaderButton(sortDigits),
            height: 40,
            padding: '0 15px',
            fontSize: 15
          }}
        >
          Sort
        </button>

        <button
          type="button"
          onClick={resetView}
          style={{
            ...graphsHeaderButton(false),
            height: 40,
            padding: '0 15px',
            fontSize: 15
          }}
        >
          Fit all
        </button>


        <div style={{
          width: 1,
          height: 30,
          background: '#394d68',
          margin: '0 4px'
        }}/>

        <button
          type="button"
          aria-pressed={
            scope === 'all' &&
            (!dimensionMode || ordered.length === 288)
          }
          onClick={() => {
            setAnimateSorting(false);
            setDimensionMode(false);
            setScope('all');
            setSelected(null);
            setPan({ x: 0, y: 0 });
            setZoom(1);
          }}
          style={{
            ...graphsHeaderButton(
              scope === 'all' &&
              (!dimensionMode || ordered.length === 288)
            ),
            height: 40,
            padding: '0 15px',
            fontSize: 15
          }}
        >
          All 288
        </button>

        {COLUMN_COLORS.map((color, index) => {
          const column = String(index + 1);
          const active = !dimensionMode && scope === column;

          return (
            <button
              key={column}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setAnimateSorting(false);
                setDimensionMode(false);
                setScope(column);
                setSelected(null);
                setPan({ x: 0, y: 0 });
                setZoom(1);
              }}
              style={{
                ...graphsHeaderButton(active),
                height: 40,
                padding: '0 15px',
                fontSize: 15,
                color
              }}
            >
              Column {column}
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={dimensionMode}
          onClick={() => {
            setAnimateSorting(false);
            if (!dimensionMode) {
              setScope('all');
            }

            if (!dimensionMode) {
              setScope('all');
            }

            setDimensionMode(value => !value);
            setSelected(null);
            resetView();
          }}
          title={
            dimensionMode
              ? 'Return to ordinary Digits view'
              : 'Explore individual dimensional families'
          }
          style={{
            ...graphsHeaderButton(dimensionMode),
            height: 40,
            padding: '0 15px',
            fontSize: 15
          }}
        >
          Dimension
        </button>

        <button
          type="button"
          disabled={!ordered.length}
          title={'Explore rectangular arrangements of all '+ordered.length+' selected constants'}
          onClick={() => onTiling({
            rows: ordered,
            label: dimensionMode
              ? dimensionFamilyName(activeFamily)
              : scope === 'all'
                ? 'All 288'
                : 'Column ' + scope
          })}
          style={{
            ...graphsHeaderButton(false),
            height: 40,
            padding: '0 15px',
            fontSize: 15
          }}
        >
          Tiling
        </button>
      </div>

      {missing > 0 && (
        <p style={{ color: '#e3899d' }}>
          {missing} constants are missing precise numerical
          values. Regenerate the constant-engine export.
        </p>
      )}

      {selectedRow && (
        <div style={{
          marginTop: 12,
          padding: 12,
          background: '#0d1420',
          border: '1px solid #54677f',
          borderRadius: 6,
          lineHeight: 1.7,
          overflowWrap: 'anywhere'
        }}>
          <strong>
            #{selectedRow.number}: {selectedRow.name}
          </strong>

          <div>
            {selectedRow.value} {selectedRow.dimension}
          </div>

          <div style={{
            display: 'flex',
            gap: 5,
            fontSize: 24
          }}>
            {[...selectedRow.digits].map((digit, index) => (
              <span
                key={index}
                style={{
                  color: DIGIT_COLORS[Number(digit)]
                }}
              >
                {digit}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
