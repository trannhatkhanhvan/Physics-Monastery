'use client';

import { useState, useMemo, useRef } from 'react';

import { graphsHeaderButton }
  from '../explorer-button-styles';

import controlStyles
  from '../error/inversions-controls.module.css';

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
  left: 105,
  right: 35,
  top: 24,
  bottom: 65
};

const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

const YEARS = [2018, 2022];
const SIGMAS = 5;

// Signed logarithmic error projection.
//
// This is linear near zero and logarithmic
// for errors much larger than the transition scale.

const TRANSITION = 1e-12;

function project(value) {
  return Math.sign(value) *
    Math.log1p(Math.abs(value) / TRANSITION) /
    Math.LN10;
}

function unproject(value) {
  return Math.sign(value) *
    TRANSITION *
    Math.expm1(Math.abs(value) * Math.LN10);
}

function scientific(value) {

  if (value == null || !Number.isFinite(value)) {
    return 'Unavailable';
  }

  if (value === 0) return '0';

  return value.toExponential(12);
}

function powerLabel(exponent) {

  const superscripts = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³',
    '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷',
    '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺'
  };

  if (exponent === 0) return '1';

  if (!Number.isInteger(exponent)) {
    return Math.pow(10, exponent).toExponential(2);
  }

  return '10' + String(exponent)
    .split('')
    .map(c => superscripts[c] ?? c)
    .join('');
}

function Button({ children, active, onClick }) {

  return (
    <button
      type="button"
      aria-pressed={Boolean(active)}
      onClick={onClick}
      style={{
        ...graphsHeaderButton(Boolean(active)),
        height: 'auto',
        padding: '8px 14px',
        fontSize: 16
      }}
    >
      {children}
    </button>
  );
}

function niceStep(rough) {

  if (!Number.isFinite(rough) || rough <= 0) {
    return 1;
  }

  const magnitude =
    10 ** Math.floor(Math.log10(rough));

  const fraction = rough / magnitude;

  return magnitude * (
    fraction <= 1 ? 1 :
    fraction <= 2 ? 2 :
    fraction <= 5 ? 5 : 10
  );
}

function ticksBetween(low, high, step) {

  if (!Number.isFinite(step) || step <= 0) {
    return [];
  }

  const first = Math.ceil(low / step) * step;

  const result = [];

  for (let i = 0; i < 200; i++) {

    const value = first + i * step;

    if (value > high + step * 1e-9) break;

    result.push(
      Number(value.toPrecision(12))
    );
  }

  return result;
}

export default function PrecisionGraph({ rows }) {

  const [scope, setScope] = useState('all');

  const [years, setYears] = useState([2022]);

  const [zoom, setZoom] = useState(1);

  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);

  const [selected, setSelected] = useState(null);

  const [dragging, setDragging] = useState(false);

  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const visible = useMemo(() =>
    rows.filter(row =>
      scope === 'all' ||
      row.column === Number(scope)
    ),
    [rows, scope]
  );

  // Keep the axes stable when toggling CODATA years.
  // Fit both years' reported intervals.

  const bounds = useMemo(() => {

    const magnitudes = rows.map(
      row => row.logMagnitude
    );

    let errorLimit = 0;

    for (const row of rows) {

      for (const ref of row.references) {

        const radius = SIGMAS *
          (ref.relativeSigma ?? 0);

        errorLimit = Math.max(
          errorLimit,
          Math.abs(ref.relativeError - radius),
          Math.abs(ref.relativeError + radius)
        );
      }
    }

    const extent = errorLimit > 0
      ? 10 ** Math.ceil(Math.log10(errorLimit))
      : TRANSITION;

    return {
      xLow:
        10 * Math.floor(
          Math.min(...magnitudes) / 10
        ),

      xHigh:
        10 * Math.ceil(
          Math.max(...magnitudes) / 10
        ),

      yExtent: project(extent),
      errorExtent: extent
    };

  }, [rows]);

  const firstEquation = scope === 'all'
    ? 1
    : (Number(scope) - 1) * 36 + 1;

  const lastEquation = scope === 'all'
    ? 288
    : Number(scope) * 36;

  const fullXSpan =
    lastEquation - firstEquation + 1;

  const fullYSpan = 2 * bounds.yExtent;

  const xSpan = fullXSpan / zoom;
  const ySpan = fullYSpan / zoom;

  const xCenter =
    (firstEquation + lastEquation) / 2 +
    panX * fullXSpan;

  const yCenter = panY * fullYSpan;

  const xMin = xCenter - xSpan / 2;
  const xMax = xCenter + xSpan / 2;

  const yMin = yCenter - ySpan / 2;
  const yMax = yCenter + ySpan / 2;

  const xPosition = exponent =>
    M.left + (exponent - xMin) / xSpan * PW;

  const yPosition = error =>
    M.top + (yMax - project(error)) / ySpan * PH;

  const xTicks = useMemo(() => {

    if (zoom === 1 && panX === 0) {

      if (scope === 'all') {
        return [
          1, 36, 72, 108, 144,
          180, 216, 252, 288
        ];
      }

      return [
        firstEquation,
        firstEquation + 5,
        firstEquation + 11,
        firstEquation + 17,
        firstEquation + 23,
        firstEquation + 29,
        lastEquation
      ];
    }

    const step = Math.max(
      1, Math.round(niceStep(xSpan / 8))
    );

    return ticksBetween(
      Math.max(firstEquation, xMin),
      Math.min(lastEquation, xMax),
      step
    );

  }, [
    scope,
    zoom,
    panX,
    xMin,
    xMax,
    xSpan,
    firstEquation,
    lastEquation
  ]);

  const yTicks = useMemo(() => {

    if (zoom === 1 && panY === 0) {

      const positive = [];

      const maxExponent = Math.round(
        Math.log10(bounds.errorExtent)
      );

      for (
        let exponent = -12;
        exponent <= maxExponent;
        exponent += 2
      ) {
        positive.push(10 ** exponent);
      }

      positive.push(bounds.errorExtent);

      const unique = [...new Set(positive)]
        .filter(value =>
          value <= bounds.errorExtent
        )
        .sort((a, b) => a - b);

      return [
        ...unique.slice().reverse().map(v => -v),
        0,
        ...unique
      ];
    }

    const low = unproject(yMin);
    const high = unproject(yMax);

    const candidates = [0];

    for (let exponent = -24; exponent <= 4; exponent++) {

      const decade = 10 ** exponent;

      for (const k of [1, 2, 5]) {

        candidates.push(
          k * decade,
          -k * decade
        );
      }
    }

    const inside = candidates.filter(value =>
      value >= low && value <= high
    );

    const selected = [];

    const ordered = inside.sort(
      (a, b) => Math.abs(a) - Math.abs(b)
    );

    for (const value of ordered) {

      const position = project(value);

      if (selected.every(other =>
        Math.abs(project(other) - position) /
        ySpan * PH >= 28
      )) {
        selected.push(value);
      }
    }

    if (selected.length < 2) {

      return ticksBetween(
        low,
        high,
        niceStep((high - low) / 8)
      );
    }

    return selected.sort((a, b) => a - b);

  }, [zoom, panY, yMin, yMax, ySpan, bounds]);

  const selectedRow = rows.find(
    row => row.id === selected
  );

  function fitAll() {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  }

  function toggleYear(year) {

    setYears(current =>
      current.includes(year)
        ? current.filter(v => v !== year)
        : [...current, year]
    );
  }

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

    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    suppressClickRef.current = false;

    const point = pointerPosition(event);

    if (!point) return;

    if (
      point.x < M.left ||
      point.x > M.left + PW ||
      point.y < M.top ||
      point.y > M.top + PH
    ) return;

    dragRef.current = {
      pointerId: event.pointerId,
      point,
      clientX: event.clientX,
      clientY: event.clientY,
      panX,
      panY,
      zoom,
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

    setPanX(
      drag.panX -
      (point.x - drag.point.x) /
      (PW * drag.zoom)
    );

    setPanY(
      drag.panY +
      (point.y - drag.point.y) /
      (PH * drag.zoom)
    );

    event.preventDefault();
  }

  function endDrag(event) {

    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;
    setDragging(false);

    if (event.currentTarget.hasPointerCapture(
      event.pointerId
    )) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }
  }

  return (
    <div style={{
      maxWidth: 1550,
      margin: '0 auto'
    }}>

      <a
        href="/288-symmetry-explorer"
        style={{ color: '#9dc8ff', fontSize: 17 }}
      >
        Back to 288-Symmetry Explorer
      </a>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 14
      }}>

        <h1 style={{
          margin: 0,
          fontSize: 40,
          fontWeight: 400
        }}>
          Precision
        </h1>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}>

          <label htmlFor="precision-zoom">
            Zoom
          </label>

          <input
            id="precision-zoom"
            type="range"
            min="0"
            max="12"
            step="0.12"
            value={Math.log2(zoom)}
            onChange={event =>
              setZoom(
                2 ** Number(event.target.value)
              )
            }
            className={controlStyles.zoomSlider}
            style={{
              width: 180,
              '--zoom-progress':
                `${100 * Math.log2(zoom) / 12}%`
            }}
          />

          <span style={{
            minWidth: 54,
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums'
          }}>
            {zoom.toFixed(2)}×
          </span>

          <a
            href="/288-symmetry-explorer"
            aria-label="Close Precision"
            style={{
              ...graphsHeaderButton(false),
              width: 32,
              padding: 0,
              fontSize: 18,
              marginLeft: 16,
              textDecoration: 'none'
            }}
          >
            ×
          </a>

        </div>
      </div>

      <div style={{
        background: '#000',
        border: '1px solid #394d68',
        borderRadius: 5,
        padding: '12px 10px 4px',
        marginBottom: 20
      }}>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onDoubleClick={fitAll}
          style={{
            display: 'block',
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none'
          }}
          role="img"
          aria-label="CODATA relative deviations from predicted constants"
        >

          <defs>
            <clipPath id="precision-plot">
              <rect
                x={M.left}
                y={M.top}
                width={PW}
                height={PH}
              />
            </clipPath>
          </defs>

          {xTicks.map(tick => {

            const x = xPosition(tick);

            return (
              <g key={`x-${tick}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={M.top}
                  y2={M.top + PH}
                  stroke="#33475f"
                  strokeDasharray="4 6"
                />

                <text
                  x={x}
                  y={M.top + PH + 23}
                  fill="#b7c9dc"
                  fontSize="13"
                  textAnchor="middle"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {yTicks.map(tick => {

            const y = yPosition(tick);

            return (
              <g key={`y-${tick}`}>
                <line
                  x1={M.left}
                  x2={M.left + PW}
                  y1={y}
                  y2={y}
                  stroke={
                    tick === 0
                      ? '#d6e2f0'
                      : '#33475f'
                  }
                  strokeWidth={
                    tick === 0 ? 0.9 : 0.7
                  }
                  strokeDasharray={
                    tick === 0
                      ? undefined
                      : '4 6'
                  }
                />

                <text
                  x={M.left - 12}
                  y={y + 4}
                  fill="#b7c9dc"
                  fontSize="12"
                  textAnchor="end"
                >
                  {tick === 0
                    ? '0'
                    : tick.toExponential(0)}
                </text>
              </g>
            );
          })}

          {/* Axes behind the points. */}

          <path
            d={
              `M${M.left} ${M.top} ` +
              `V${M.top + PH} ` +
              `H${M.left + PW}`
            }
            fill="none"
            stroke="#a4b7ce"
            strokeWidth="1.2"
          />

          {/* All actual reference uncertainty intervals. */}

          <g clipPath="url(#precision-plot)">

            {visible.flatMap(row =>
              row.references
                .filter(ref => years.includes(ref.year))
                .map(ref => {

                  if (
                    ref.relativeSigma == null ||
                    ref.relativeSigma <= 0
                  ) return null;

                  const x = xPosition(row.number);

                  const radius =
                    SIGMAS * ref.relativeSigma;

                  const top = yPosition(
                    ref.relativeError + radius
                  );

                  const bottom = yPosition(
                    ref.relativeError - radius
                  );

                  const color =
                    COLORS[row.column - 1];

                  return (
                    <g
                      key={`${row.id}-${ref.year}-bar`}
                      stroke={color}
                      opacity="0.8"
                    >

                      <line
                        x1={x}
                        x2={x}
                        y1={top}
                        y2={bottom}
                        strokeWidth="1"
                        strokeDasharray={
                          ref.year === 2018
                            ? '3 2'
                            : undefined
                        }
                      />

                      <line
                        x1={x - 2}
                        x2={x + 2}
                        y1={top}
                        y2={top}
                      />

                      <line
                        x1={x - 2}
                        x2={x + 2}
                        y1={bottom}
                        y2={bottom}
                      />

                    </g>
                  );
                })
            )}

          </g>

          {/* Predictions define the zero-error baseline. */}

          <g clipPath="url(#precision-plot)">

            {visible.map(row => (
              <circle
                key={`${row.id}-prediction`}
                cx={xPosition(row.number)}
                cy={yPosition(0)}
                r="2"
                fill={COLORS[row.column - 1]}
                opacity="1"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  if (!suppressClickRef.current) {
                    setSelected(row.id);
                  }
                }}
              >
                <title>
                  {`#${row.number}: ${row.name}
Predicted: ${row.computed}`}
                </title>
              </circle>
            ))}

          </g>

          {/* Draw 2022 filled markers first,
              then the hollow 2018 markers. */}

          <g>

            {[2022, 2018]
              .filter(year => years.includes(year))
              .flatMap(year => visible.map(row => {

                const ref = row.references.find(
                  item => item.year === year
                );

                const x = xPosition(row.number);

                const y = yPosition(
                  ref.relativeError
                );

                if (
                  x < M.left ||
                  x > M.left + PW ||
                  y < M.top ||
                  y > M.top + PH
                ) return null;

                const color = COLORS[row.column - 1];

                return (
                  <g
                    key={`${row.id}-${year}-point`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      if (!suppressClickRef.current) {
                        setSelected(row.id);
                      }
                    }}
                  >

                    <title>
                      {`#${row.number}: ${row.name}
CODATA ${year}
Prediction: ${row.computed}
Reference: ${ref.raw}
Relative deviation: ${scientific(ref.relativeError)}
Relative uncertainty: ${scientific(ref.relativeSigma)}`}
                    </title>

                    <circle
                      cx={x}
                      cy={y}
                      r={
                        selected === row.id
                          ? 3.5 : 1.8
                      }
                      fill={
                        year === 2018
                          ? 'none' : color
                      }
                      stroke={color}
                      strokeWidth={
                        year === 2018
                          ? 0.8 : 0.35
                      }
                    />

                    <circle
                      cx={x}
                      cy={y}
                      r="5"
                      fill="transparent"
                    />

                  </g>
                );
              }))
            }

          </g>

          <text
            x={M.left + PW / 2}
            y={H - 8}
            fontSize="16"
            fill="#eff4fb"
            textAnchor="middle"
          >
            Equation number
          </text>

          <text
            transform={
              `translate(24 ${M.top + PH / 2}) rotate(-90)`
            }
            fontSize="19"
            fill="#eff4fb"
            textAnchor="middle"
          >
            Relative deviation
          </text>

        </svg>
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 9,
        marginBottom: 16
      }}>

        <Button
          active={scope === 'all'}
          onClick={() => {
            setScope('all');
            setSelected(null);
            fitAll();
          }}
        >
          All 288
        </Button>

        {COLORS.map((color, index) => (

          <Button
            key={index}
            active={scope === String(index + 1)}
            onClick={() => {
              setScope(String(index + 1));
              setSelected(null);
              fitAll();
            }}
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
        alignItems: 'center',
        gap: 9,
        marginBottom: 18
      }}>

        <span style={{ color: '#b7c9dc' }}>
          CODATA ±5σ
        </span>

        {YEARS.map(year => (

          <Button
            key={year}
            active={years.includes(year)}
            onClick={() => toggleYear(year)}
          >
            {year}
          </Button>

        ))}

        <div style={{
          height: 30,
          width: 1,
          background: '#536781',
          margin: '0 5px'
        }}/>

        <Button onClick={fitAll}>
          Fit all
        </Button>

      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 24,
        fontSize: 14,
        color: '#b7c9dc',
        marginBottom: 18
      }}>

        <span>● Zero line: predicted values</span>
        <span>○ CODATA 2018</span>
        <span>● CODATA 2022</span>

      </div>

      {selectedRow && (

        <div style={{
          background: '#142136',
          border: '1px solid #536781',
          borderRadius: 5,
          padding: 16,
          lineHeight: 1.7
        }}>

          <div style={{
            fontSize: 21,
            color: COLORS[selectedRow.column - 1]
          }}>
            #{selectedRow.number} — {selectedRow.name}
          </div>

          <div>
            Predicted: {selectedRow.computed}
          </div>

          <div>
            Units: {selectedRow.dimension}
          </div>

          {selectedRow.references.map(ref => (

            <div
              key={ref.year}
              style={{
                borderTop: '1px solid #33475f',
                paddingTop: 10,
                marginTop: 10
              }}
            >

              <strong>CODATA {ref.year}</strong>

              <div>{ref.raw}</div>

              <div>
                Relative deviation:
                {' '}{scientific(ref.relativeError)}
              </div>

              {ref.relativeSigma == null ? (

                <div>
                  No reported experimental uncertainty.
                </div>

              ) : (

                <>
                  <div>
                    Relative 1σ:
                    {' '}{scientific(ref.relativeSigma)}
                  </div>

                  <div>
                    Relative 5σ:
                    {' '}{scientific(
                      SIGMAS * ref.relativeSigma
                    )}
                  </div>

                  <div>
                    Deviation in sigma:
                    {' '}{ref.sigmaResidual?.toFixed(5)}
                  </div>
                </>

              )}

            </div>

          ))}

        </div>

      )}

    </div>
  );
}
