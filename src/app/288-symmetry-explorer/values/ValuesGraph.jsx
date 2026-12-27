'use client';
import ExplorerHeader from '../ExplorerHeader';

import { useMemo, useState, useRef, useLayoutEffect } from 'react';

import controlStyles
  from '../error/inversions-controls.module.css';

import { graphsHeaderButton }
  from '../explorer-button-styles';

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

const M = {
  left: 105,
  right: 35,
  top: 24,
  bottom: 56
};

const PW = W - M.left - M.right;

const SIGMA_LIMIT = 5;

// Available historical datasets.
// Additional adjustments can be added here
// once their reference data is supplied.

const YEARS = [2022, 2018];

const SUPERSCRIPT = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '+': '⁺'
};

function powerLabel(exponent) {

  if (exponent === 0) return '1';

  return '10' + String(exponent)
    .split('')
    .map(character =>
      SUPERSCRIPT[character] ?? character
    ).join('');
}

function scientific(value) {
  return Number.isFinite(value)
    ? value.toExponential(14)
    : 'Unavailable';
}

function logMagnitude(value) {
  return Math.log10(Math.abs(value));
}

function referenceInterval(reference) {

  if (
    reference.sigma == null ||
    !Number.isFinite(reference.sigma) ||
    reference.sigma <= 0
  ) return null;

  const radius = SIGMA_LIMIT * reference.sigma;

  const low = reference.center - radius;
  const high = reference.center + radius;

  const maximum = Math.max(
    Math.abs(low),
    Math.abs(high)
  );

  // When an interval crosses zero, its magnitude
  // extends all the way to zero. On a logarithmic
  // axis this has no finite lower endpoint.

  const crossesZero = low <= 0 && high >= 0;

  const minimum = crossesZero
    ? 0
    : Math.min(Math.abs(low), Math.abs(high));

  return {
    low,
    high,
    logLow: minimum > 0
      ? Math.log10(minimum)
      : -Infinity,
    logHigh: Math.log10(maximum),
    crossesZero
  };
}

function Button({
  children,
  active = false,
  onClick
}) {

  const theme = graphsHeaderButton(active);

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={{
        ...theme,
        height: 'auto',
        padding: '8px 14px',
        fontSize: 16,
        cursor: 'pointer'
      }}
    >
      {children}
    </button>
  );
}

function Separator() {
  return (
    <div style={{
      width: 1,
      height: 30,
      background: '#536781',
      margin: '0 5px'
    }}/>
  );
}

function niceStep(rough) {

  if (!Number.isFinite(rough) || rough <= 0) {
    return 1;
  }

  const magnitude = Math.pow(
    10,
    Math.floor(Math.log10(rough))
  );

  const fraction = rough / magnitude;

  return magnitude * (
    fraction <= 1 ? 1 :
    fraction <= 2 ? 2 :
    fraction <= 5 ? 5 : 10
  );
}

export default function ValuesGraph({ rows }) {

  const [scope, setScope] = useState('all');
  const [sorted, setSorted] = useState(false);
  const [signed, setSigned] = useState(true);
  const [showAverage, setShowAverage] = useState(false);
  const [years, setYears] = useState([]);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [selected, setSelected] = useState(null);
  const [dragging, setDragging] = useState(false);

  const svgRef = useRef(null);

  const viewportRef = useRef(null);
  const plotRef = useRef(null);

  

  

  const H = 580;

  const PH = H - M.top - M.bottom;

  

  

  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const visible = useMemo(() =>
    scope === 'all'
      ? rows
      : rows.filter(row =>
          row.column === Number(scope)
        ),
    [rows, scope]
  );

  const magnitudeRanks = useMemo(() => {

    const ordered = [...visible].sort((a, b) =>
      Math.abs(b.predicted) -
      Math.abs(a.predicted) ||
      a.number - b.number
    );

    return new Map(
      ordered.map((row, index) =>
        [row.number, index + 1]
      )
    );

  }, [visible]);

  const plotIndex = row =>
    sorted
      ? magnitudeRanks.get(row.number)
      : row.number;

  const horizontalBounds = useMemo(() => {

    if (sorted) {
      return {
        first: 1,
        last: visible.length
      };
    }

    const numbers = visible.map(row => row.number);

    return {
      first: Math.min(...numbers),
      last: Math.max(...numbers)
    };

  }, [visible, sorted]);


  // Derive the full graph bounds from the complete
  // numerical export. Round outward to decades
  // in multiples of ten.
  //
  // Include all finite reference interval endpoints
  // so toggling a historical overlay cannot move
  // the prediction graph.

  const averages = useMemo(() => {

    const values = visible
      .map(row => Math.abs(row.predicted))
      .filter(value =>
        Number.isFinite(value) && value > 0
      );

    if (!values.length) return null;

    const count = values.length;

    const arithmetic =
      values.reduce((sum, value) => sum + value, 0)
      / count;

    const meanLog =
      values.reduce(
        (sum, value) => sum + Math.log10(value),
        0
      ) / count;

    const geometric = Math.pow(10, meanLog);

    return {
      count,
      arithmetic,
      geometric,
      meanLog
    };

  }, [visible]);

  const fullBounds = signed
    ? { low: -70, high: 70 }
    : { low: -10, high: 70 };

  const displayExponent = exponent =>
    signed ? exponent : Math.abs(exponent);

  const fullXSpan =
    horizontalBounds.last -
    horizontalBounds.first + 1;
  const fullYSpan = fullBounds.high - fullBounds.low;

  const xSpan = fullXSpan / zoom;
  const ySpan = fullYSpan / zoom;

  const xCenter =
    (horizontalBounds.first + horizontalBounds.last) / 2 +
    panX * fullXSpan;

  const yCenter =
    (fullBounds.low + fullBounds.high) / 2 +
    panY * fullYSpan;

  const xMin = xCenter - xSpan / 2;
  const xMax = xCenter + xSpan / 2;

  const yMin = yCenter - ySpan / 2;
  const yMax = yCenter + ySpan / 2;

  const xPosition = number =>
    M.left + (number - xMin) / xSpan * PW;

  // The vertical coordinate is already log10.
  // Do not apply an additional logarithm.

  const yPosition = exponent =>
    M.top + (yMax - exponent) / ySpan * PH;

  const xTicks = useMemo(() => {

    const { first, last } = horizontalBounds;

    if (zoom === 1 && panX === 0) {

      if (scope === 'all') {
        return [
          1, 36, 72, 108, 144,
          180, 216, 252, 288
        ];
      }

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

    const step = Math.max(
      1,
      Math.round(niceStep(xSpan / 8))
    );

    const start =
      Math.ceil(Math.max(first, xMin) / step) * step;

    const result = [];

    for (let i = 0; i < 300; i++) {

      const value = start + i * step;

      if (value > Math.min(last, xMax)) break;

      result.push(value);
    }

    return result;

  }, [
    zoom,
    panX,
    xSpan,
    xMin,
    xMax,
    scope,
    horizontalBounds
  ]);

  const yTicks = useMemo(() => {

    if (zoom === 1 && panY === 0) {

      return signed
        ? Array.from(
            {length:15},
            (_,i)=>-70+i*10
          )
        : Array.from(
            {length:8},
            (_,i)=>i*10
          );
    }

    const step = niceStep(ySpan / 10);
    const first = Math.ceil(yMin / step) * step;
    const result = [];

    for (let i = 0; i < 100; i++) {

      const value = first + i * step;

      if (value > yMax + step * 1e-8) break;

      result.push(
        Number(value.toPrecision(10))
      );
    }

    if (zoom === 1 && panY === 0) {

      for (const endpoint of [yMin, yMax]) {

        if (result.every(value =>
          Math.abs(value - endpoint) >
            step * 0.65
        )) {
          result.push(endpoint);
        }
      }
    }

    return result.sort((a, b) => a - b);

  }, [yMin, yMax, ySpan, zoom, panY, signed]);

  const selectedRow = rows.find(
    row => row.number === selected
  );

  const maxZoom = 4096;
  const maxZoomExponent = Math.log2(maxZoom);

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

        const nextExponent = Math.max(
          0,
          Math.min(
            maxZoomExponent,
            Math.log2(current) - delta * 0.0025
          )
        );

        return Math.min(
          maxZoom,
          Math.pow(2, nextExponent)
        );
      });
    }

    svg.addEventListener(
      'wheel',
      handleWheel,
      { passive: false }
    );

    return () => {
      svg.removeEventListener('wheel', handleWheel);
    };

  }, [maxZoom, maxZoomExponent]);


  function fitAll() {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  }

  function toggleYear(year) {

    setYears(current =>
      current.includes(year)
        ? current.filter(value => value !== year)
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

    if (event.button !== 0 || !event.isPrimary) return;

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
      x: point.x,
      y: point.y,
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
      (point.x - drag.x) / (PW * drag.zoom)
    );

    setPanY(
      drag.panY +
      (point.y - drag.y) / (PH * drag.zoom)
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
    <div data-symmetry-page="inner" style={{
      maxWidth: 1550,
      margin: '0 auto',
      fontFamily: "'Times New Roman', Times, serif"
    }}>

      

      <section
        ref={viewportRef}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100dvh - 42px)',
          
          minHeight: 360,
          boxSizing: 'border-box'
        }}
      >

      <div style={{ flexShrink: 0 }}>
      <ExplorerHeader view="values">
          <label
            htmlFor="values-zoom-slider"
            style={{ fontSize: 18, color: '#d6e6f5' }}
          >
            Zoom
          </label>

          <input
            id="values-zoom-slider"
            type="range"
            min="0"
            max={maxZoomExponent}
            step={maxZoomExponent / 100}
            value={Math.log2(zoom)}
            onChange={event =>
              setZoom(
                Math.pow(2, Number(event.target.value))
              )
            }
            className={controlStyles.zoomSlider}
            style={{
              width: 180,
              '--zoom-progress':
                `${100 * Math.log2(zoom) /
                  maxZoomExponent}%`
            }}
          />
      </ExplorerHeader>
      </div>

      <div ref={plotRef} style={{
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        flex: '1 1 0',
        minHeight: 150,
        boxSizing: 'border-box',
        border: '1px solid #394d68',
        borderRadius: 5,
        padding: '12px 10px 4px',
        marginBottom: 12,
        overflow: 'hidden'
      }}>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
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
          onDoubleClick={fitAll}
          style={{
            display: 'block',
            flex: '1 1 0',
            height: 0,
            minHeight: 0,
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none'
          }}
          role="img"
          aria-label="Logarithmic magnitudes of the 288 predicted constants"
        >

          <defs>
            <clipPath id="values-plot-clip">
              <rect
                x={M.left}
                y={M.top}
                width={PW}
                height={PH}
              />
            </clipPath>
          </defs>

          {yTicks.map(exponent => {

            const y = yPosition(exponent);

            return (
              <g key={`y-${exponent}`}>
                <line
                  x1={M.left}
                  x2={M.left + PW}
                  y1={y}
                  y2={y}
                  stroke="#33475f"
                  strokeDasharray="4 6"
                />
                <text
                  x={M.left - 12}
                  y={y + 4}
                  fill="#b7c9dc"
                  fontSize="13"
                  textAnchor="end"
                >
                  {signed ? powerLabel(exponent) : exponent}
                </text>
              </g>
            );
          })}

          {xTicks.map(number => {

            const x = xPosition(number);

            return (
              <g key={`x-${number}`}>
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
                  y={M.top + PH + 24}
                  fontSize="14"
                  fill="#b7c9dc"
                  textAnchor="middle"
                >
                  {number}
                </text>
              </g>
            );
          })}

          <g clipPath="url(#values-plot-clip)">

            {showAverage && averages && (
              <g pointerEvents="none">
                <line
                  x1={M.left}
                  x2={M.left + PW}
                  y1={yPosition(displayExponent(averages.meanLog))}
                  y2={yPosition(displayExponent(averages.meanLog))}
                  stroke="#e6edf5"
                  strokeWidth="0.7"
                  opacity="0.8"
                />
              </g>
            )}


            {/* CODATA reference intervals */}

            {visible.flatMap(row =>

              row.references
                .filter(reference =>
                  years.includes(reference.year)
                )
                .map(reference => {

                  const x = xPosition(plotIndex(row));

                  const y = yPosition(
                    displayExponent(logMagnitude(reference.center))
                  );

                  const color = COLORS[row.column - 1];

                  const interval =
                    referenceInterval(reference);

                  let displayLow = interval?.logLow;
                  let displayHigh = interval?.logHigh;

                  if (interval && !signed) {

                    const a = interval.logLow;
                    const b = interval.logHigh;

                    displayLow = a <= 0 && b >= 0
                      ? 0
                      : Math.min(Math.abs(a), Math.abs(b));

                    displayHigh = Math.max(
                      Math.abs(a),
                      Math.abs(b)
                    );
                  }

                  const top = interval
                    ? Number.isFinite(displayHigh)
                      ? yPosition(displayHigh)
                      : M.top - 1
                    : y;

                  const bottom = interval
                    ? Number.isFinite(displayLow)
                      ? yPosition(displayLow)
                      : M.top + PH + 1
                    : y;

                  return (
                    <g
                      key={`${row.id}-${reference.year}`}
                      onClick={() => {
                        if (!suppressClickRef.current) {
                          setSelected(row.number);
                        }
                      }}
                    >

                      <title>
                        {`#${row.number}: ${row.name}
CODATA ${reference.year}
${reference.raw}
${interval ? '±5σ interval' : 'No reported experimental uncertainty'}`}
                      </title>

                      {interval && (
                        <g stroke={color}>

                          <line
                            x1={x}
                            x2={x}
                            y1={top}
                            y2={bottom}
                            strokeWidth="1.15"
                            strokeDasharray={
                              reference.year === 2018
                                ? '3 2'
                                : undefined
                            }
                          />

                          {Number.isFinite(displayHigh) && (
                            <line
                              x1={x - 2.5}
                              x2={x + 2.5}
                              y1={top}
                              y2={top}
                            />
                          )}

                          {Number.isFinite(displayLow) && (
                            <line
                              x1={x - 2.5}
                              x2={x + 2.5}
                              y1={bottom}
                              y2={bottom}
                            />
                          )}

                        </g>
                      )}

                      <circle
                        cx={x}
                        cy={y}
                        r="2.8"
                        fill="none"
                        stroke={color}
                        strokeWidth="0.65"
                      />

                    </g>
                  );
                })
            )}

            {/* Predictions always remain visible. */}

            {visible.map(row => {

              const x = xPosition(plotIndex(row));

              const y = yPosition(
                displayExponent(logMagnitude(row.predicted))
              );

              const color = COLORS[row.column - 1];

              return (
                <g
                  key={row.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    if (!suppressClickRef.current) {
                      setSelected(row.number);
                    }
                  }}
                >

                  <title>
                    {`#${row.number}: ${row.name}
Predicted: ${row.computed}
Units: ${row.dimension}`}
                  </title>

                  <circle
                    cx={x}
                    cy={y}
                    r={selected === row.number ? 3.5 : 1.8}
                    fill={
                      signed && row.predicted < 0
                        ? 'none'
                        : color
                    }
                    stroke={color}
                    strokeWidth={
                      signed && row.predicted < 0 ? 0.9 : 0.35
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
            })}

          </g>

          <line
            x1={M.left}
            x2={M.left}
            y1={M.top}
            y2={M.top + PH}
            stroke="#a4b7ce"
            strokeWidth="1.2"
          />

          <line
            x1={M.left}
            x2={M.left + PW}
            y1={M.top + PH}
            y2={M.top + PH}
            stroke="#a4b7ce"
            strokeWidth="1.2"
          />

          <text
            transform={
              `translate(24 ${M.top + PH / 2}) rotate(-90)`
            }
            fontSize="19"
            fill="#eff4fb"
            textAnchor="middle"
          >
            {signed
              ? 'Constant magnitude'
              : 'Absolute logarithmic magnitude'}
          </text>

          <text
            x={M.left + PW / 2}
            y={H - 5}
            fontSize="14"
            fill="#b7c9dc"
            textAnchor="middle"
          >
            {sorted
              ? 'Rank by predicted magnitude'
              : 'Equation number'}
          </text>

        </svg>
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 9,
        flexShrink: 0,
        marginBottom: 12,
        alignItems: 'center'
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
        gap: 9,
        flexShrink: 0,
        marginBottom: 0,
        alignItems: 'center'
      }}>

        <span style={{
          fontSize: 16,
          color: '#b7c9dc'
        }}>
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

        <Separator/>

        <Button
          active={signed}
          onClick={() => {
            setSigned(current => !current);
            fitAll();
          }}
        >
          Signed
        </Button>

        <Button
          active={sorted}
          onClick={() => {
            setSorted(current => !current);
            fitAll();
          }}
        >
          Sort
        </Button>

        <Button
          active={showAverage}
          onClick={() =>
            setShowAverage(current => !current)
          }
        >
          Average
        </Button>

        <Button onClick={fitAll}>
          Fit all
        </Button>

      </div>

      </section>

      {showAverage && averages && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '12px 32px',
          padding: '12px 16px',
          marginBottom: 18,
          border: '1px solid #394d68',
          borderRadius: 5,
          background: '#0d1420',
          fontSize: 16,
          fontVariantNumeric: 'tabular-nums'
        }}>

          <span style={{ color: '#b7c9dc' }}>
            {averages.count} constants
          </span>

          <span>
            Geometric mean:
            {' '}
            <strong>
              {scientific(averages.geometric)}
            </strong>
          </span>

          <span>
            Arithmetic mean:
            {' '}
            {scientific(averages.arithmetic)}
          </span>

          <span>
            Mean log₁₀:
            {' '}
            {averages.meanLog.toFixed(12)}
          </span>

        </div>
      )}

      {selectedRow && (

        <div style={{
          background: '#142136',
          border: '1px solid #536781',
          borderRadius: 5,
          padding: 16,
          marginBottom: 18,
          lineHeight: 1.7
        }}>

          <div style={{
            color: COLORS[selectedRow.column - 1],
            fontSize: 21
          }}>
            #{selectedRow.number} — {selectedRow.name}
          </div>

          <div>
            Symbol: {selectedRow.id}
          </div>

          <div>
            Units: {selectedRow.dimension}
          </div>

          <div>
            Predicted: {selectedRow.computed}
          </div>

          <div>
            Logarithmic magnitude:
            {' '}
            {logMagnitude(
              selectedRow.predicted
            ).toPrecision(14)}
          </div>

          {selectedRow.references.map(reference => {

            const interval =
              referenceInterval(reference);

            return (
              <div
                key={reference.year}
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid #33475f'
                }}
              >

                <strong>
                  CODATA {reference.year}
                </strong>

                <div>{reference.raw}</div>

                {reference.sigma == null ? (

                  <div>
                    No reported experimental uncertainty.
                  </div>

                ) : (

                  <>
                    <div>
                      1σ: {scientific(reference.sigma)}
                      {' '}{selectedRow.dimension}
                    </div>

                    {interval && (
                      <>
                        <div>
                          Lower 5σ bound:
                          {' '}{scientific(interval.low)}
                        </div>
                        <div>
                          Upper 5σ bound:
                          {' '}{scientific(interval.high)}
                        </div>
                      </>
                    )}

                    {reference.sigma > 0 && (
                      <div>
                        Prediction residual:
                        {' '}
                        {(
                          (selectedRow.predicted -
                            reference.center) /
                          reference.sigma
                        ).toFixed(3)}σ
                      </div>
                    )}
                  </>

                )}

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}
