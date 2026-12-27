'use client';
import ExplorerHeader from '../ExplorerHeader';

import {
  useMemo,
  useState,
  useRef,
  useLayoutEffect
} from 'react';

import { graphsHeaderButton }
  from '../explorer-button-styles';

import controlStyles
  from '../error/inversions-controls.module.css';

const COLUMN_COLORS = {
  1: '#69a7ef',
  2: '#62c9bc',
  3: '#d6aa65',
  4: '#b398e9',
  5: '#e3899d',
  6: '#a8c76c',
  7: '#e19d6c',
  8: '#85b9cf'
};

const ALL_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8];
const DEFAULT_EXTENT = 13;

function controlButton(active) {
  return {
    ...graphsHeaderButton(active),
    height: 'auto',
    padding: '8px 14px',
    fontSize: 16,
    cursor: 'pointer'
  };
}

function formatTick(value) {
  if (Math.abs(value) >= 1000) {
    return value.toLocaleString('en-US');
  }
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(2)).toString();
}

export default function SigmaGraph({ rows }) {
  const [activeColumns, setActiveColumns] = useState(
    () => [...ALL_COLUMNS]
  );

  const allSelected =
    activeColumns.length === ALL_COLUMNS.length;
  const [show2018, setShow2018] = useState(false);
  const [show2022, setShow2022] = useState(true);
  const [zoom, setZoom] = useState(1);

  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef(null);

  const [hoveredConstant, setHoveredConstant] = useState(null);

  function showConstantName(event, name) {
    if (dragRef.current) return;

    const frame = graphFrameRef.current;
    if (!frame) return;

    const frameBox = frame.getBoundingClientRect();
    const dotBox = event.currentTarget.getBoundingClientRect();

    const x =
      (dotBox.left + dotBox.right) / 2 - frameBox.left;

    const y =
      (dotBox.top + dotBox.bottom) / 2 - frameBox.top;

    setHoveredConstant({
      name,
      x,
      y: Math.max(24, Math.min(frameBox.height - 24, y)),
      placeLeft: x > frameBox.width / 2,
      frameWidth: frameBox.width
    });
  }

  function hideConstantName() {
    setHoveredConstant(null);
  }

  const graphFrameRef = useRef(null);
  const graphSvgRef = useRef(null);

  function resetView() {
    hideConstantName();
    setBaseExtent(DEFAULT_EXTENT);
    setZoom(1);
    setPanX(0);
    setPanY(0);
  }

  function fitAll() {
    resetView();
  }

  function changeColumn(column) {
    setActiveColumns(previous =>
      column === 'all'
        ? [...ALL_COLUMNS]
        : previous.includes(column)
          ? previous.filter(value => value !== column)
          : [...previous, column]
    );

    resetView();
  }

  const filteredRows = useMemo(() => {
    return rows.filter(row =>
      activeColumns.includes(Number(row.column))
    );
  }, [rows, activeColumns]);

  // Preserve valid graph bounds when no columns are selected.
  const rangeRows = filteredRows.length
    ? filteredRows
    : rows;

  const firstEquation = rangeRows.length
    ? Math.min(...rangeRows.map(row => row.number))
    : 1;

  const lastEquation = rangeRows.length
    ? Math.max(...rangeRows.map(row => row.number))
    : 288;

  const [baseExtent, setBaseExtent] =
    useState(() => DEFAULT_EXTENT);

  const fullXSpan =
    lastEquation - firstEquation + 1;

  const MAX_Y_EXTENT = 500;
  const minZoom = baseExtent / MAX_Y_EXTENT;
  const minZoomExponent = Math.log2(minZoom);

  // Mouse-wheel control of the existing logarithmic zoom.
  useLayoutEffect(() => {
    const svg = graphSvgRef.current;

    if (!svg) return;

    function handleWheel(event) {
      if (!event.deltaY || event.ctrlKey) return;

      event.preventDefault();

      const delta = event.deltaY * (
        event.deltaMode === 1 ? 16 :
        event.deltaMode === 2 ? svg.clientHeight :
        1
      );

      setZoom(previous => {
        const next = previous * 2 ** (-delta / 400);

        return Math.max(
          minZoom,
          Math.min(2 ** 10, next)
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
  }, [minZoom]);

  const fullYSpan = 2 * baseExtent;

  const xSpan = fullXSpan / Math.max(1, zoom);
  const ySpan = fullYSpan / zoom;

  const xCenter =
    (firstEquation + lastEquation) / 2 +
    panX * fullXSpan;

  const yCenter = panY * fullYSpan;

  const xMin = xCenter - xSpan / 2;
  const xMax = xCenter + xSpan / 2;

  const yMin = yCenter - ySpan / 2;
  const yMax = yCenter + ySpan / 2;

  const width = 1200;
  const height = 600;

  const margin = {
    top: 18,
    right: 35,
    bottom: 46,
    left: 62
  };

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  function xFor(number) {
    if (xMax === xMin) {
      return margin.left + innerWidth / 2;
    }
    return (
      margin.left +
      ((number - xMin) / (xMax - xMin)) * innerWidth
    );
  }

  function yFor(value) {
    return (
      margin.top +
      ((yMax - value) / (yMax - yMin)) * innerHeight
    );
  }

  function niceStep(rough) {
    const magnitude =
      10 ** Math.floor(Math.log10(rough));

    const fraction = rough / magnitude;

    return magnitude * (
      fraction <= 1 ? 1 :
      fraction <= 2 ? 2 :
      fraction <= 5 ? 5 : 10
    );
  }

  function makeTicks(low, high, step) {
    const first = Math.ceil(low / step) * step;
    const ticks = [];

    for (let i = 0; i < 300; i++) {
      const value = first + i * step;

      if (value > high + step * 1e-9) break;

      ticks.push(
        Number(value.toPrecision(10))
      );
    }

    return ticks;
  }

  // Permanent column boundaries.
  const xTicks = [
    1, 36, 72, 108, 144, 180, 216, 252, 288
  ].filter(tick =>
    tick >= xMin && tick <= xMax
  );

  const yTicks = (() => {

    if (
      Math.abs(zoom - minZoom) < 1e-9 &&
      Math.abs(panY) < 1e-9
    ) {
      return [
        -500, -400, -300, -200, -100,
        0,
        100, 200, 300, 400, 500
      ];
    }


    const ticks = makeTicks(
      yMin,
      yMax,
      niceStep(ySpan / 10)
    );

    const guides = [-5, 0, 5].filter(
      value => value >= yMin && value <= yMax
    );

    const minimumSpacing =
      24 / innerHeight * ySpan;

    const selected = [];

    const orderedGuides = [...guides].sort(
      (a, b) => Math.abs(a) - Math.abs(b)
    );

    for (const guide of orderedGuides) {

      if (selected.every(value =>
        Math.abs(value - guide) >= minimumSpacing
      )) {
        selected.push(guide);
      }
    }

    for (const tick of ticks) {

      if (selected.every(value =>
        Math.abs(value - tick) >= minimumSpacing
      )) {
        selected.push(tick);
      }
    }

    return selected.sort((a, b) => a - b);

  })();

  const visibleRows = filteredRows;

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
    hideConstantName();
    if (event.button !== 0 || !event.isPrimary) return;

    const point = pointerPosition(event);

    if (!point) return;

    if (
      point.x < margin.left ||
      point.x > width - margin.right ||
      point.y < margin.top ||
      point.y > height - margin.bottom
    ) return;

    dragRef.current = {
      pointerId: event.pointerId,
      point,
      panX,
      panY,
      zoom
    };

    event.currentTarget.setPointerCapture(
      event.pointerId
    );

    setDragging(true);
  }

  function moveDrag(event) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const point = pointerPosition(event);

    if (!point) return;

    setPanX(
      drag.panX -
      (point.x - drag.point.x) /
      (innerWidth * Math.max(1, drag.zoom))
    );

    setPanY(
      drag.panY +
      (point.y - drag.point.y) /
      (innerHeight * drag.zoom)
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

  function toggle2018() {
    setShow2018(v => !v);
  }

  function toggle2022() {
    setShow2022(v => !v);
  }

  return (
    <div data-symmetry-page="inner" style={{
      maxWidth: 1550,
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100dvh - 42px)',
      minHeight: 360,
      boxSizing: 'border-box'
    }}>
      <div style={{ flexShrink: 0 }}>
      <ExplorerHeader view="sigma">
          <label
            htmlFor="sigma-zoom"
            style={{ fontSize: 18, color: '#d6e6f5' }}
          >
            Zoom
          </label>
          <input
            id="sigma-zoom"
            type="range"
            min={minZoomExponent}
            max="10"
            step="any"
            value={Math.log2(zoom)}
            onChange={event =>
              setZoom(2 ** Number(event.target.value))
            }
            className={controlStyles.zoomSlider}
            style={{
              width: 180,
              '--zoom-progress':
                `${100 * (
                  Math.log2(zoom) - minZoomExponent
                ) / (10 - minZoomExponent)}%`
            }}
          />
      </ExplorerHeader>
      </div>

      <div
        ref={graphFrameRef}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          flex: '1 1 0',
          minHeight: 180,
          boxSizing: 'border-box',
          overflow: 'hidden',
          border: '1px solid #394d68',
          borderRadius: 5,
          background: '#000',
          padding: '12px 10px 4px'
        }}
      >
        <svg
          ref={graphSvgRef}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          onPointerLeave={hideConstantName}
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onDoubleClick={resetView}
          style={{
            width: '100%',
            flex: '1 1 0',
            height: 0,
            minHeight: 0,
            display: 'block',
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none'
          }}
          aria-label="Sigma comparison graph"
        >
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            fill="#000"
            rx="8"
          />

          {xTicks.map(tick => {
            const x = xFor(tick);
            return (
              <g key={`x-grid-${tick}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={margin.top}
                  y2={height - margin.bottom}
                  stroke="#24405e"
                  strokeDasharray="6 8"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={height - margin.bottom + 24}
                  fill="#d7e3f1"
                  fontSize="16"
                  textAnchor="middle"
                  fontFamily="'Times New Roman', Times, serif"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {yTicks.map(tick => {
            const y = yFor(tick);
            const isZero = Math.abs(tick) < 1e-12;
            const isFive = Math.abs(Math.abs(tick) - 5) < 1e-12;

            return (
              <g key={`y-grid-${tick}`}>
                <line
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={y}
                  y2={y}
                  stroke={
                    isZero
                      ? '#dfe7f2'
                      : isFive
                        ? '#7f92a8'
                        : '#24405e'
                  }
                  strokeDasharray={
                    isZero ? '' : isFive ? '10 8' : '6 8'
                  }
                  strokeWidth={isZero ? '1.4' : '1'}
                />
                <text
                  x={margin.left - 12}
                  y={y + 5}
                  fill="#d7e3f1"
                  fontSize="16"
                  textAnchor="end"
                  fontFamily="'Times New Roman', Times, serif"
                >
                  {formatTick(tick)}
                </text>
              </g>
            );
          })}

          <line
            x1={margin.left}
            x2={margin.left}
            y1={margin.top}
            y2={height - margin.bottom}
            stroke="#d7e3f1"
            strokeWidth="1.2"
          />
          <line
            x1={margin.left}
            x2={width - margin.right}
            y1={height - margin.bottom}
            y2={height - margin.bottom}
            stroke="#d7e3f1"
            strokeWidth="1.2"
          />

          <defs>
            <clipPath id="sigma-data-clip">
              <rect
                x={margin.left}
                y={margin.top}
                width={innerWidth}
                height={innerHeight}
              />
            </clipPath>
          </defs>

          <g clipPath="url(#sigma-data-clip)">

          {/* Every prediction lies at zero. */}

          {visibleRows.map(row => (
            <circle
              key={`prediction-${row.id}`}
              cx={xFor(row.number)}
              cy={yFor(0)}
              aria-label={row.name}
              pointerEvents="all"
              onPointerEnter={event =>
                showConstantName(event, row.name)
              }
              onPointerLeave={hideConstantName}
              r={Math.min(4, 1.5 * Math.sqrt(Math.max(1, 288 / xSpan)))}
              fill={COLUMN_COLORS[row.column]}
            >
            </circle>
          ))}

          {visibleRows.map(row => {
            const xBase = xFor(row.number);
            const color = COLUMN_COLORS[row.column] || '#bdd6ef';
            const x2018 = xBase;
            const x2022 = xBase;

            return (
              <g key={row.id}>
                {show2018 && row.has2018Bar && (
                  <g opacity="0.8">
                    <line
                      x1={x2018}
                      x2={x2018}
                      y1={yFor(row.sigma2018 - row.radius2018)}
                      y2={yFor(row.sigma2018 + row.radius2018)}
                      stroke={color}
                      strokeWidth="1.4"
                      strokeDasharray={
                        row.method2018 === 'effective-last-digit'
                          ? '2 3' : '4 4'
                      }
                    />
                    <line
                      x1={x2018 - 4}
                      x2={x2018 + 4}
                      y1={yFor(row.sigma2018 - row.radius2018)}
                      y2={yFor(row.sigma2018 - row.radius2018)}
                      stroke={color}
                      strokeWidth="1.4"
                    />
                    <line
                      x1={x2018 - 4}
                      x2={x2018 + 4}
                      y1={yFor(row.sigma2018 + row.radius2018)}
                      y2={yFor(row.sigma2018 + row.radius2018)}
                      stroke={color}
                      strokeWidth="1.4"
                    />
                  </g>
                )}

                {show2022 && row.has2022Bar && (
                  <g opacity="0.9">
                    <line
                      x1={x2022}
                      x2={x2022}
                      y1={yFor(row.sigma2022 - row.radius2022)}
                      y2={yFor(row.sigma2022 + row.radius2022)}
                      stroke={color}
                      strokeWidth="1.5"
                      strokeDasharray={
                        row.method2022 === 'effective-last-digit'
                          ? '2 3' : undefined
                      }
                    />
                    <line
                      x1={x2022 - 4}
                      x2={x2022 + 4}
                      y1={yFor(row.sigma2022 - row.radius2022)}
                      y2={yFor(row.sigma2022 - row.radius2022)}
                      stroke={color}
                      strokeWidth="1.5"
                    />
                    <line
                      x1={x2022 - 4}
                      x2={x2022 + 4}
                      y1={yFor(row.sigma2022 + row.radius2022)}
                      y2={yFor(row.sigma2022 + row.radius2022)}
                      stroke={color}
                      strokeWidth="1.5"
                    />
                  </g>
                )}

                {show2018 && (
                  <g>
                  <circle
                    cx={x2018}
                    cy={yFor(row.sigma2018)}
                    aria-label={row.name}
                    pointerEvents="all"
                    onPointerEnter={event =>
                      showConstantName(event, row.name)
                    }
                    onPointerLeave={hideConstantName}
                    r="2"
                    fill="none"
                    stroke={color}
                    strokeWidth="0.65"
                  />
                  </g>
                )}

                {show2022 && (
                  <g>
                  <circle
                    cx={x2022}
                    cy={yFor(row.sigma2022)}
                    aria-label={row.name}
                    pointerEvents="all"
                    onPointerEnter={event =>
                      showConstantName(event, row.name)
                    }
                    onPointerLeave={hideConstantName}
                    r="2"
                    fill={color}
                    stroke="#eff4fb"
                    strokeWidth="0.7"
                  />
                  </g>
                )}
              </g>
            );
          })}

          </g>


        </svg>

        {hoveredConstant && (
          <div
            role="tooltip"
            style={{
              position: 'absolute',
              top: hoveredConstant.y,
              left: hoveredConstant.placeLeft
                ? undefined
                : hoveredConstant.x + 12,
              right: hoveredConstant.placeLeft
                ? hoveredConstant.frameWidth -
                  hoveredConstant.x + 12
                : undefined,
              transform: 'translateY(-50%)',
              maxWidth: 'min(340px, calc(50% - 24px))',
              padding: '8px 12px',
              background: '#121923',
              border: '1px solid #56718b',
              borderRadius: 6,
              boxShadow: '0 4px 16px rgba(0,0,0,0.45)',
              color: '#e5edf6',
              fontFamily: "'Times New Roman', Times, serif",
              fontSize: 16,
              lineHeight: 1.3,
              pointerEvents: 'none',
              zIndex: 20
            }}
          >
            {hoveredConstant.name}
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 16,
          flexShrink: 0
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14
          }}
        >
          <button
            onClick={() => changeColumn('all')}
            aria-pressed={allSelected}
            style={controlButton(allSelected)}
          >
            All 288
          </button>

          {ALL_COLUMNS.map(column => (
            <button
              key={column}
              onClick={() => changeColumn(column)}
              aria-pressed={activeColumns.includes(column)}
              style={controlButton(activeColumns.includes(column))}
            >
              <span style={{
                color: COLUMN_COLORS[column]
              }}>
                Column {column}
              </span>
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            marginBottom: 14
          }}
        >
          <span style={{ fontSize: 16, color: '#d8e7f7' }}>
            CODATA ±5σ
          </span>

          <button
            onClick={toggle2022}
            aria-pressed={show2022}
            style={controlButton(show2022)}
          >
            2022
          </button>

          <button
            onClick={toggle2018}
            aria-pressed={show2018}
            style={controlButton(show2018)}
          >
            2018
          </button>

          <span
            style={{
              width: 1,
              height: 28,
              background: 'rgba(150,190,235,0.35)',
              display: 'inline-block',
              margin: '0 4px'
            }}
          />

          <button
            onClick={fitAll}
            style={controlButton(false)}
          >
            Fit all
          </button>
        </div>

        
      </div>
    </div>
  );
}
