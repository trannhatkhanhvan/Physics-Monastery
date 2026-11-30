"use client";

import { useEffect, useRef, useState } from "react";
import FiveBlockPuzzleViewer from "./FiveBlockPuzzleViewer";


// Glass-button material derived from FunctionGeometryExplorer
// and FunctionGeometryViewer on the graphs page.
function studyGlassButton(active = false, accent = "#ead7a4") {
  const rgb = [1, 3, 5]
    .map(i => parseInt(accent.slice(i, i + 2), 16))
    .join(",");

  return {
    borderRadius: "6px",

    background: active
      ? `linear-gradient(155deg,
          rgba(${rgb},0.25) 0%,
          rgba(${rgb},0.13) 42%,
          rgba(18,19,21,0.92) 100%)`
      : "linear-gradient(155deg, #292a2c 0%, #1b1c1e 100%)",

    border: active
      ? `1px solid ${accent}`
      : "1px solid rgba(190,184,172,0.25)",

    boxShadow: active
      ? `inset 0 1px 0 rgba(255,255,255,0.22),
         inset 0 -1px 0 rgba(${rgb},0.12),
         0 0 7px rgba(${rgb},0.12)`
      : "inset 0 1px 0 rgba(255,255,255,0.035)",

    color: active
      ? accent === "#ead7a4" || accent === "#ffffff"
        ? "#ffffff"
        : accent
      : "#d8d0c0",

    opacity: 1,

    transition:
      "background 150ms ease, " +
      "border-color 150ms ease, " +
      "color 150ms ease, " +
      "box-shadow 150ms ease",
  };
}

function ResponsivePageCSS() {
  return (
    <style>{`
      .mindfulness-public-page button:not(:disabled):not([aria-label^="Expand"]):hover {
        filter: brightness(1.16);
      }

      .mindfulness-public-page button:focus-visible {
        outline: 2px solid #ead7a4;
        outline-offset: 3px;
      }

      .dissertation-cover-logo-wrap {
        position: absolute;
        right: 5px;
        bottom: 51px;
        width: clamp(180px, 19vw, 280px);
        box-sizing: border-box;
        background: transparent;
        padding: 0;
        border: none;
      }

      @media (max-width: 700px) {
        .dissertation-cover-logo-wrap {
          position: static;
          width: min(240px, 90%);
          align-self: flex-end;
        }
      }

      .dissertation-cover {
        position: relative;
        min-height: calc(100vh - 96px);
        min-height: calc(100svh - 96px);
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        padding: 12px 12px 20px;
        gap: clamp(12px, 1.8vh, 22px);
      }

      .dissertation-cover-title {
        font-size: clamp(1.5rem, 2.8vw, 2.65rem);
        font-weight: 400;
        line-height: 1.17;
        max-width: 1100px;
        margin: 0 auto;
        text-wrap: balance;
        color: #f4ecdc;
      }

      .dissertation-cover-committee {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px 48px;
        max-width: 760px;
        width: 100%;
      }

      @media (max-width: 700px) {
        .dissertation-cover-committee {
          grid-template-columns: 1fr;
          gap: 9px;
        }

        .dissertation-cover {
          padding-left: 4px;
          padding-right: 4px;
        }
      }

      .mindfulness-public-page {
        padding-left: var(--study-section-nav-width, 56px) !important;
        padding-right: 12px !important;
        transition: padding-left 220ms ease;
      }


      @media (max-width: 760px) {
        .mindfulness-public-page {
          padding-left: var(--study-section-nav-width, 56px) !important;
        }

        .study-section-nav {
          width: 52px !important;
        }

        .study-section-nav[data-open="true"] {
          width: min(216px, 82vw) !important;
        }
      }

      @media (max-width: 1200px) {
        .mindfulness-public-page {
          padding-top: 28px !important;
        }

        .mindfulness-public-design-grid {
          grid-template-columns: 1fr !important;
        }
      }

      .key-concept-facet-grid {
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
      }

      @media (max-width: 1400px) {
        .key-concept-facet-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        }
      }

      @media (max-width: 1050px) {
        .key-concept-facet-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
      }

      @media (max-width: 650px) {
        .key-concept-facet-grid {
          grid-template-columns: 1fr !important;
        }
      }

      @keyframes participantWanderGender {
        0% {
          left: var(--wander-start-left);
          top: var(--wander-start-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
        16% {
          left: var(--wander-loop-one-left);
          top: var(--wander-loop-one-top);
          transform: translate(-50%, -50%) rotate(18deg) scale(1.08);
        }
        31% {
          left: var(--wander-loop-two-left);
          top: var(--wander-loop-two-top);
          transform: translate(-50%, -50%) rotate(-22deg) scale(1.08);
        }
        49% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(12deg) scale(1.05);
        }
        60% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1.04);
        }
        65% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% - 5px), -50%) rotate(-8deg) scale(1.04);
        }
        70% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% + 5px), -50%) rotate(8deg) scale(1.04);
        }
        75% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% - 3px), -50%) rotate(-5deg) scale(1.04);
        }
        88% {
          left: var(--wander-catch-left);
          top: var(--wander-catch-top);
          transform: translate(-50%, -50%) rotate(10deg) scale(1.07);
        }
        100% {
          left: var(--wander-final-left);
          top: var(--wander-final-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
      }

      @keyframes participantWanderRace {
        0% {
          left: var(--wander-start-left);
          top: var(--wander-start-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
        15% {
          left: var(--wander-loop-two-left);
          top: var(--wander-loop-one-top);
          transform: translate(-50%, -50%) rotate(-18deg) scale(1.08);
        }
        31% {
          left: var(--wander-loop-one-left);
          top: var(--wander-loop-two-top);
          transform: translate(-50%, -50%) rotate(24deg) scale(1.08);
        }
        49% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(-12deg) scale(1.05);
        }
        60% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1.04);
        }
        65% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% + 5px), -50%) rotate(8deg) scale(1.04);
        }
        70% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% - 5px), -50%) rotate(-8deg) scale(1.04);
        }
        75% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% + 3px), -50%) rotate(5deg) scale(1.04);
        }
        88% {
          left: var(--wander-catch-left);
          top: var(--wander-catch-top);
          transform: translate(-50%, -50%) rotate(-10deg) scale(1.07);
        }
        100% {
          left: var(--wander-final-left);
          top: var(--wander-final-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
      }

      @keyframes participantWanderLevel {
        0% {
          left: var(--wander-start-left);
          top: var(--wander-start-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
        16% {
          left: var(--wander-loop-one-left);
          top: var(--wander-loop-two-top);
          transform: translate(-50%, -50%) rotate(20deg) scale(1.08);
        }
        32% {
          left: var(--wander-loop-two-left);
          top: var(--wander-loop-one-top);
          transform: translate(-50%, -50%) rotate(-26deg) scale(1.08);
        }
        50% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(14deg) scale(1.05);
        }
        60% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1.04);
        }
        65% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% - 5px), -50%) rotate(-8deg) scale(1.04);
        }
        70% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% + 5px), -50%) rotate(8deg) scale(1.04);
        }
        75% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% - 3px), -50%) rotate(-5deg) scale(1.04);
        }
        88% {
          left: var(--wander-catch-left);
          top: var(--wander-catch-top);
          transform: translate(-50%, -50%) rotate(10deg) scale(1.07);
        }
        100% {
          left: var(--wander-final-left);
          top: var(--wander-final-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
      }

      @keyframes participantWanderMajor {
        0% {
          left: var(--wander-start-left);
          top: var(--wander-start-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
        14% {
          left: var(--wander-loop-two-left);
          top: var(--wander-loop-one-top);
          transform: translate(-50%, -50%) rotate(-20deg) scale(1.08);
        }
        30% {
          left: var(--wander-loop-one-left);
          top: var(--wander-loop-two-top);
          transform: translate(-50%, -50%) rotate(25deg) scale(1.08);
        }
        50% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(-14deg) scale(1.05);
        }
        60% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1.04);
        }
        65% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% + 5px), -50%) rotate(8deg) scale(1.04);
        }
        70% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% - 5px), -50%) rotate(-8deg) scale(1.04);
        }
        75% {
          left: var(--wander-wrong-left);
          top: var(--wander-wrong-top);
          transform: translate(calc(-50% + 3px), -50%) rotate(5deg) scale(1.04);
        }
        88% {
          left: var(--wander-catch-left);
          top: var(--wander-catch-top);
          transform: translate(-50%, -50%) rotate(-10deg) scale(1.07);
        }
        100% {
          left: var(--wander-final-left);
          top: var(--wander-final-top);
          transform: translate(-50%, -50%) rotate(0deg) scale(1);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .participant-person-marker,
        .participant-wanderer {
          transition: none !important;
          animation: none !important;
        }
      }


      @media (max-width: 860px) {
        .mindfulness-theory-fix {
          display: block !important;
        }
      }

      @media (max-width: 1180px) {
        .participant-demo-upper-display {
          grid-template-columns: 1fr !important;
        }


        .participant-demo-bottom-controls {
          grid-template-columns: 1fr !important;
        }

        .participant-demo-control-panel {
          justify-content: flex-start !important;
        }

        .participant-demo-chip {
          width: auto !important;
          min-width: max-content !important;
          flex: 0 0 auto !important;
          white-space: nowrap !important;
        }


        .participant-demo-pie-control-grid {
          grid-template-columns: 1fr !important;
        }

        .participant-demo-inline-stats {
          max-width: none !important;
        }

        .participant-demo-control-panel {
          position: static !important;
          width: auto !important;
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          gap: 7px !important;
        }


        .mindfulness-plot-stage {
          padding-right: 0 !important;
        }

        .mindfulness-plot-control-panel {
          position: static !important;
          width: auto !important;
          margin-top: 10px !important;
          display: flex !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          gap: 7px !important;
          padding: 8px !important;
        }

        .mindfulness-trait-chip,
        .mindfulness-outcome-chip {
          width: auto !important;
          min-width: max-content !important;
          flex: 0 0 auto !important;
          white-space: nowrap !important;
          padding-left: 9px !important;
          padding-right: 9px !important;
        }

        .mindfulness-control-divider {
          width: 100% !important;
          flex-basis: 100% !important;
        }

        .mindfulness-control-stats {
          width: 100% !important;
          flex-basis: 100% !important;
          grid-template-columns: repeat(2, max-content) !important;
          column-gap: 22px !important;
        }
      }
    `}</style>
  );
}

function FitTitle({ children }) {
  const wrapRef = useRef(null);
  const titleRef = useRef(null);
  const [fontSize, setFontSize] = useState(38);

  useEffect(() => {
    function fit() {
      const wrap = wrapRef.current;
      const title = titleRef.current;
      if (!wrap || !title) return;

      const maxSize = 48;
      const minSize = 24;
      let low = minSize;
      let high = maxSize;
      let best = minSize;

      title.style.whiteSpace = "nowrap";

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        title.style.fontSize = `${mid}px`;

        if (title.scrollWidth <= wrap.clientWidth) {
          best = mid;
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }

      setFontSize(best);
    }

    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [children]);

  return (
    <div ref={wrapRef} style={styles.titleFitWrap}>
      <h1
        ref={titleRef}
        className="mindfulness-page-title"
        style={{ ...styles.title, fontSize: `${fontSize}px` }}
      >
        {children}
      </h1>
    </div>
  );
}

function fmt(value, digits = 3) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return n.toFixed(digits);
}

function labelFromKey(key) {
  return String(key || "").replaceAll("_", " ");
}

function StatCard({ label, value, sub, compact = false }) {
  return (
    <div style={{
      ...styles.statCard,
      ...(compact ? {
        padding: "10px 14px",
        minHeight: 0,
      } : {}),
    }}>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
      {sub ? <div style={styles.statSub}>{sub}</div> : null}
    </div>
  );
}

function FindingCards({ findings }) {
  return (
    <div style={styles.findingGrid}>
      {findings.map((finding, index) => (
        <article key={`${finding.title}-${index}`} style={styles.findingCard}>
          <div style={styles.findingKind}>{finding.kind || "finding"}</div>
          <h3 style={styles.findingTitle}>{finding.title}</h3>
          <p style={styles.findingBody}>{finding.body}</p>
        </article>
      ))}
    </div>
  );
}



function WhyItMattersDiagram() {
  const [expandedStage, setExpandedStage] = useState(null);

  return (
    <div style={styles.whyMattersDiagram}>
      <div style={styles.whyMattersFlowScroller}>
        <div style={styles.whyMattersFlowWrap}>
          <div style={styles.whyMattersFeedbackArrow} aria-hidden="true">
            <svg
              viewBox="0 0 100 42"
              preserveAspectRatio="none"
              style={styles.whyMattersFeedbackSvg}
            >
              <path
                d="M 72 32 L 72 7 L 15 7 L 15 26"
                fill="none"
                stroke="#d84a2d"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 12.8 22.8 L 15 26 L 17.2 22.8"
                fill="none"
                stroke="#d84a2d"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div style={styles.whyMattersFlow}>
            {WHY_MATTERS_STAGES.map((stage, index) => (
              <div key={stage.key} style={styles.whyMattersFlowItem}>
                <div style={styles.whyMattersStageBox}>{stage.title}</div>
                {index < WHY_MATTERS_STAGES.length - 1 ? (
                  <div style={styles.whyMattersArrow} aria-hidden="true">
                    →
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.whyMattersImageGrid}>
        {WHY_MATTERS_STAGES.map((stage) => (
          <figure key={stage.key} style={styles.whyMattersFigure}>
            <button
              type="button"
              style={styles.whyMattersImageButton}
              onClick={() => setExpandedStage(stage)}
              aria-label={`Expand ${stage.title} illustration`}
            >
              <div style={styles.whyMattersImageFrame}>
                <div style={styles.whyMattersImageFallback}>{stage.fallback}</div>
                <img
                  src={stage.image}
                  alt={stage.alt}
                  style={styles.whyMattersImage}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </button>
            <figcaption style={styles.whyMattersCaption}>
              {stage.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      {expandedStage ? (
        <div
          style={styles.imageLightbox}
          onClick={() => setExpandedStage(null)}
          role="presentation"
        >
          <div
            style={styles.imageLightboxCard}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${expandedStage.title} illustration`}
          >
            <button
              type="button"
              style={styles.imageLightboxClose}
              onClick={() => setExpandedStage(null)}
              aria-label="Close expanded image"
            >
              ×
            </button>

            <div style={styles.imageLightboxImageWrap}>
              <img
                src={expandedStage.image}
                alt={expandedStage.alt}
                style={styles.imageLightboxImage}
              />
            </div>

            <div style={styles.imageLightboxCaption}>
              <strong>{expandedStage.title}</strong>
              <span>{expandedStage.caption}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CorrelationMatrixGraph({ rows }) {
  const [isOpen, setIsOpen] = useState(false);

  const outcomes = [
    "overall_grade",
    "statics_grade",
    "dynamics_grade",
    "mechanics_grade",
  ];

  const predictors = [
    "ffmq_total",
    "ffmq_act_aware",
    "ffmq_nonjudge",
    "ffmq_describe",
    "ffmq_nonreact",
    "ffmq_observe",
  ];

  const lookup = new Map(rows.map((row) => [`${row.outcome}-${row.predictor}`, row]));

  function cellStyle(value) {
    const r = Number(value);
    const strength = Number.isFinite(r) ? Math.min(0.5, 0.08 + Math.abs(r) * 0.95) : 0.04;

    return {
      ...styles.matrixCell,
      background: Number.isFinite(r)
        ? `rgba(201,165,106,${strength})`
        : "rgba(255,255,255,0.04)",
      borderColor: Number.isFinite(r)
        ? "rgba(201,165,106,0.28)"
        : "rgba(255,255,255,0.08)",
    };
  }

  return (
    <div style={styles.matrixCard}>
      <div style={styles.matrixHeaderRow}>
        <div>
          <h3 style={styles.chartTitle}>Correlation matrix: grades × mindfulness traits</h3>
          <p style={styles.chartNote}>
            Pearson correlations computed from all available complete pairs. Each cell reports r and n.
          </p>
        </div>

        <button
          type="button"
          style={{
            ...styles.matrixToggleButton,
            ...studyGlassButton(isOpen),
          }}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? "Hide matrix" : "Show matrix"}
        </button>
      </div>

      {isOpen ? (
        <div style={styles.matrixWrap}>
          <div style={styles.matrixGrid}>
            <div style={styles.matrixCorner} />

            {predictors.map((predictor) => {
              const label = rows.find((row) => row.predictor === predictor)?.predictor_label || labelFromKey(predictor);
              return (
                <div key={predictor} style={styles.matrixHeaderCell}>
                  {label}
                </div>
              );
            })}

            {outcomes.map((outcome) => {
              const outcomeLabel = rows.find((row) => row.outcome === outcome)?.outcome_label || labelFromKey(outcome);

              return (
                <div key={outcome} style={{ display: "contents" }}>
                  <div style={styles.matrixOutcomeCell}>{outcomeLabel}</div>

                  {predictors.map((predictor) => {
                    const row = lookup.get(`${outcome}-${predictor}`);

                    return (
                      <div key={`${outcome}-${predictor}`} style={cellStyle(row?.r)}>
                        <strong>{row ? fmt(row.r, 3) : "—"}</strong>
                        <span>n = {row?.n ?? "—"}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={styles.matrixCollapsedNote}>
          Matrix hidden. Open it to inspect the full grade × mindfulness correlation table.
        </div>
      )}
    </div>
  );
}

function FacetBarChart({ rows }) {
  const max = Math.max(
    0.01,
    ...rows.map((row) => Math.abs(Number(row.r))).filter(Number.isFinite)
  );

  return (
    <div style={styles.chartCard}>
      <div style={styles.chartHeader}>
        <h3 style={styles.chartTitle}>Overall grade correlations</h3>
        <p style={styles.chartNote}>
          Pearson correlations between mindfulness scores and overall grade.
        </p>
      </div>

      <div style={styles.barList}>
        {rows.map((row) => {
          const r = Number(row.r);
          const width = `${Math.max(3, (Math.abs(r) / max) * 100)}%`;

          return (
            <div key={row.predictor} style={styles.barRow}>
              <div style={styles.barLabel}>{row.label}</div>
              <div style={styles.barTrack}>
                <div style={{ ...styles.barFill, width }} />
              </div>
              <div style={styles.barValue}>
                r = {fmt(row.r, 3)}
                <span style={styles.pill}>{row.p_label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}



const MINDFULNESS_FACETS = [
  { key: "ffmq_observe", label: "Observe", color: "#e53935" },
  { key: "ffmq_describe", label: "Describe", color: "#fb8c00" },
  { key: "ffmq_act_aware", label: "Acting with Awareness", color: "#fdd835" },
  { key: "ffmq_nonjudge", label: "Nonjudging", color: "#43a047" },
  { key: "ffmq_nonreact", label: "Nonreactivity", color: "#1e88e5" },
];


const GRADE_OUTCOMES = [
  { key: "statics_grade", label: "Statics" },
  { key: "dynamics_grade", label: "Dynamics" },
  { key: "mechanics_grade", label: "Mechanics of Materials" },
];

const WHY_MATTERS_STAGES = [
  {
    key: "problem_solving_performance",
    title: "Problem–Solving Performance",
    caption: "Performance on difficult engineering problem-solving tasks.",
    image: "/images/mindfulness-study/why-it-matters-problem-solving.png",
    alt: "Illustration representing problem-solving performance in engineering students.",
    fallback: "Problem–Solving Performance",
  },
  {
    key: "academic_performance",
    title: "Problem-Solving Performance",
    caption: "Course grades and academic success may be shaped by problem-solving performance.",
    image: "/images/mindfulness-study/why-it-matters-academic-performance.png",
    alt: "Image representing problem-solving performance, such as a graded exam.",
    fallback: "Problem-Solving Performance",
  },
  {
    key: "well_being",
    title: "Well-Being",
    caption: "Academic experiences may affect stress, confidence, and emotional well-being.",
    image: "/images/mindfulness-study/why-it-matters-well-being.png",
    alt: "Image representing student well-being or emotional strain.",
    fallback: "Well-Being",
  },
  {
    key: "retention",
    title: "Retention",
    caption: "These patterns may ultimately influence persistence and retention in engineering.",
    image: "/images/mindfulness-study/why-it-matters-retention.png",
    alt: "Image representing student retention or persistence in school.",
    fallback: "Retention",
  },
];


function gradeCompositeLabel(selectedGradeKeys) {
  if (selectedGradeKeys.length === GRADE_OUTCOMES.length) {
    return "Overall Grade";
  }

  if (selectedGradeKeys.length === 1) {
    return GRADE_OUTCOMES.find((grade) => grade.key === selectedGradeKeys[0])?.label || "Selected Grade";
  }

  return "Selected Grade Composite";
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const normalized =
    clean.length === 3
      ? clean.split("").map((ch) => ch + ch).join("")
      : clean;

  const value = parseInt(normalized, 16);

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function blendHexColors(colors) {
  if (!colors || colors.length === 0) return "#b58c4a";
  if (colors.length === 1) return colors[0];

  const rgbs = colors.map(hexToRgb);
  const r = Math.round(rgbs.reduce((sum, c) => sum + c.r, 0) / rgbs.length);
  const g = Math.round(rgbs.reduce((sum, c) => sum + c.g, 0) / rgbs.length);
  const b = Math.round(rgbs.reduce((sum, c) => sum + c.b, 0) / rgbs.length);

  return `rgb(${r}, ${g}, ${b})`;
}

function regressionLine(points) {
  const n = points.length;
  if (n < 2) return null;

  const xMean = points.reduce((sum, p) => sum + p.x, 0) / n;
  const yMean = points.reduce((sum, p) => sum + p.y, 0) / n;

  let numerator = 0;
  let denominator = 0;

  points.forEach((p) => {
    numerator += (p.x - xMean) * (p.y - yMean);
    denominator += (p.x - xMean) ** 2;
  });

  if (!Number.isFinite(denominator) || denominator === 0) return null;

  const slope = numerator / denominator;
  const intercept = yMean - slope * xMean;

  const xValues = points.map((p) => p.x);
  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);

  return {
    x_min: xMin,
    x_max: xMax,
    y_at_x_min: intercept + slope * xMin,
    y_at_x_max: intercept + slope * xMax,
  };
}

function pearsonR(points) {
  const n = points.length;
  if (n < 2) return null;

  const xMean = points.reduce((sum, p) => sum + p.x, 0) / n;
  const yMean = points.reduce((sum, p) => sum + p.y, 0) / n;

  let numerator = 0;
  let xDen = 0;
  let yDen = 0;

  points.forEach((p) => {
    const dx = p.x - xMean;
    const dy = p.y - yMean;
    numerator += dx * dy;
    xDen += dx ** 2;
    yDen += dy ** 2;
  });

  const denominator = Math.sqrt(xDen * yDen);
  if (!Number.isFinite(denominator) || denominator === 0) return null;

  return numerator / denominator;
}

function InteractiveMindfulnessPlot({ points }) {
  const [enabled, setEnabled] = useState(
    MINDFULNESS_FACETS.map((facet) => facet.key)
  );

  const [selectedGradeKeys, setSelectedGradeKeys] = useState(
    GRADE_OUTCOMES.map((grade) => grade.key)
  );

  const allEnabled = enabled.length === MINDFULNESS_FACETS.length;
  const allGradeOutcomesEnabled = selectedGradeKeys.length === GRADE_OUTCOMES.length;
  const gradeLabel = gradeCompositeLabel(selectedGradeKeys);

  const plottedPoints = (points || [])
    .map((point) => {
      const values = point.values || {};

      let y;

      if (allGradeOutcomesEnabled) {
        y = Number(values.overall_grade);
      } else {
        const selectedGradeValues = selectedGradeKeys
          .map((key) => Number(values[key]))
          .filter((value) => Number.isFinite(value) && value > 0);

        // Course-specific zeros mean the student was not associated with that
        // course outcome, so those records must not be plotted or included in r/n.
        if (selectedGradeValues.length === 0) return null;

        y = selectedGradeValues.reduce((sum, value) => sum + value, 0) / selectedGradeValues.length;
      }

      if (!Number.isFinite(y) || y <= 0) return null;

      let x;

      if (allEnabled && Number.isFinite(Number(values.ffmq_total))) {
        x = Number(values.ffmq_total);
      } else {
        const selectedValues = enabled.map((key) => Number(values[key]));
        if (selectedValues.some((value) => !Number.isFinite(value))) return null;
        x = selectedValues.reduce((sum, value) => sum + value, 0);
      }

      if (!Number.isFinite(x)) return null;

      return {
        point_id: point.point_id,
        x,
        y,
      };
    })
    .filter(Boolean);

  const line = regressionLine(plottedPoints);
  const r = pearsonR(plottedPoints);

  const xValues = plottedPoints.map((point) => point.x);
  const yValues = plottedPoints.map((point) => point.y);

  if (line) {
    xValues.push(Number(line.x_min), Number(line.x_max));
    yValues.push(Number(line.y_at_x_min), Number(line.y_at_x_max));
  }

  const finiteX = xValues.filter(Number.isFinite);
  const finiteY = yValues.filter(Number.isFinite);

  const xMinRaw = Math.min(...finiteX);
  const xMaxRaw = Math.max(...finiteX);
  const yMinRaw = Math.min(...finiteY);
  const yMaxRaw = Math.max(...finiteY);

  const xPad = Math.max(0.05, (xMaxRaw - xMinRaw) * 0.08);
  const yPad = Math.max(0.1, (yMaxRaw - yMinRaw) * 0.08);

  const xMin = xMinRaw - xPad;
  const xMax = xMaxRaw + xPad;
  const yMin = Math.max(0, yMinRaw - yPad);
  const yMax = Math.min(4.2, yMaxRaw + yPad);

  const width = 940;
  const height = 430;
  const padL = 62;
  const padR = 34;
  const padT = 30;
  const padB = 64;

  const xScale = (x) => {
    if (!Number.isFinite(x) || xMax === xMin) return padL;
    return padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  };

  const yScale = (y) => {
    if (!Number.isFinite(y) || yMax === yMin) return height - padB;
    return height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);
  };

  const xTicks = [xMinRaw, (xMinRaw + xMaxRaw) / 2, xMaxRaw];
  const xLabel = allEnabled
    ? "Total Mindfulness"
    : "Selected mindfulness composite";

  const title = `${xLabel} vs. ${gradeLabel}`;

  const activeFacets = MINDFULNESS_FACETS.filter((facet) =>
    enabled.includes(facet.key)
  );

  const fitLineColor =
    activeFacets.length === 1 ? activeFacets[0].color : "#ffffff";

  const pointColor = "rgba(255,246,232,0.62)";

  function toggleFacet(key) {
    setEnabled((current) => {
      if (current.includes(key)) {
        if (current.length === 1) return current;
        return current.filter((item) => item !== key);
      }

      return [...current, key];
    });
  }

  function resetGradeOutcomes() {
    setSelectedGradeKeys(GRADE_OUTCOMES.map((grade) => grade.key));
  }

  function toggleGradeOutcome(key) {
    setSelectedGradeKeys((current) => {
      if (current.includes(key)) {
        if (current.length === 1) return current;
        return current.filter((item) => item !== key);
      }

      return [...current, key];
    });
  }

  return (
    <div style={styles.interactivePlotCard}>
      <div style={styles.interactivePlotMain}>
        <div style={styles.chartHeader}>
          <h3 style={styles.chartTitle}>{title}</h3>
          <p style={styles.chartNote}>
            Exact scatterplot. Each dot is one cleaned student record. Use the trait chips to recompute the x-axis composite.
          </p>
        </div>

        <div className="mindfulness-plot-stage" style={styles.plotStage}>
          <svg viewBox={`0 0 ${width} ${height}`} style={styles.svg}>
            <line x1={padL} y1={height - padB} x2={width - padR} y2={height - padB} stroke="rgba(255,255,255,0.32)" />
            <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke="rgba(255,255,255,0.32)" />

            {[0, 1, 2, 3, 4].map((tick) => (
              <g key={tick}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={yScale(tick)}
                  y2={yScale(tick)}
                  stroke="rgba(255,255,255,0.08)"
                />
                <text x={padL - 12} y={yScale(tick) + 4} textAnchor="end" fill="#c8bda9" fontSize="13">
                  {tick}
                </text>
              </g>
            ))}

            {xTicks.map((tick, index) => (
              <g key={`${tick}-${index}`}>
                <line
                  x1={xScale(tick)}
                  x2={xScale(tick)}
                  y1={height - padB}
                  y2={height - padB + 5}
                  stroke="rgba(255,255,255,0.32)"
                />
                <text x={xScale(tick)} y={height - padB + 22} textAnchor="middle" fill="#c8bda9" fontSize="12">
                  {fmt(tick, 2)}
                </text>
              </g>
            ))}

            {line ? (
              <line
                x1={xScale(Number(line.x_min))}
                y1={yScale(Number(line.y_at_x_min))}
                x2={xScale(Number(line.x_max))}
                y2={yScale(Number(line.y_at_x_max))}
                stroke={fitLineColor}
                strokeWidth="2.6"
                opacity="0.84"
              />
            ) : null}

            {plottedPoints.map((point) => (
              <circle
                key={point.point_id}
                data-point-id={point.point_id}
                cx={xScale(point.x)}
                cy={yScale(point.y)}
                r="2.15"
                fill={pointColor}
                fillOpacity="0.82"
                stroke="rgba(255,255,255,0.42)"
                strokeWidth="0.55"
              >
                <title>{`${point.point_id}: ${xLabel} = ${fmt(point.x, 3)}, ${gradeLabel} = ${fmt(point.y, 3)}`}</title>
              </circle>
            ))}

            <text x={width / 2} y={height - 18} textAnchor="middle" fill="#d8d0c0" fontSize="15">
              {xLabel}
            </text>
            <text x={18} y={height / 2} textAnchor="middle" fill="#d8d0c0" fontSize="15" transform={`rotate(-90 18 ${height / 2})`}>
              {gradeLabel}
            </text>
          </svg>

          <div className="mindfulness-plot-control-panel" style={styles.plotControlPanel}>
            {MINDFULNESS_FACETS.map((facet) => {
              const active = enabled.includes(facet.key);
              const disabled = active && enabled.length === 1;

              return (
                <button
                  key={facet.key}
                  className="mindfulness-trait-chip"
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => toggleFacet(facet.key)}
                  style={{
                    ...styles.traitChip,
                    ...studyGlassButton(active, facet.color),
                  }}
                  title={active ? `${facet.label} included` : `${facet.label} excluded`}
                >
                  {facet.label}
                </button>
              );
            })}

            <div className="mindfulness-control-divider" style={styles.controlDivider} />

            <button
              className="mindfulness-outcome-chip"
              type="button"
              aria-pressed={allGradeOutcomesEnabled}
              onClick={resetGradeOutcomes}
              style={{
                ...styles.outcomeChip,
                ...studyGlassButton(
                  allGradeOutcomesEnabled,
                  "#ffffff"
                ),
              }}
            >
              Overall Grade
            </button>

            {GRADE_OUTCOMES.map((grade) => {
              const active = selectedGradeKeys.includes(grade.key);
              const disabled = active && selectedGradeKeys.length === 1;

              return (
                <button
                  key={grade.key}
                  className="mindfulness-outcome-chip"
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => toggleGradeOutcome(grade.key)}
                  style={{
                    ...styles.outcomeChip,
                    ...studyGlassButton(active),
                  }}
                >
                  {grade.label}
                </button>
              );
            })}

            <div className="mindfulness-control-stats" style={styles.controlStats}>
              <div style={styles.controlStatLine}>
                <span style={styles.controlStatVar}>r</span>
                <span style={styles.controlStatEquals}>=</span>
                <span style={styles.controlStatValue}>{r === null ? "—" : fmt(r, 3)}</span>
              </div>
              <div style={styles.controlStatLine}>
                <span style={styles.controlStatVar}>n</span>
                <span style={styles.controlStatEquals}>=</span>
                <span style={styles.controlStatValue}>{plottedPoints.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExactScatterPlot({ chart, highlightedPointIds = [] }) {
  const points = chart?.points || [];
  const line = chart?.line;
  const highlighted = new Set(highlightedPointIds);

  const xValues = points.map((point) => Number(point.x));
  const yValues = points.map((point) => Number(point.y));

  if (line) {
    xValues.push(Number(line.x_min), Number(line.x_max));
    yValues.push(Number(line.y_at_x_min), Number(line.y_at_x_max));
  }

  const finiteX = xValues.filter(Number.isFinite);
  const finiteY = yValues.filter(Number.isFinite);

  const xMinRaw = Math.min(...finiteX);
  const xMaxRaw = Math.max(...finiteX);
  const yMinRaw = Math.min(...finiteY);
  const yMaxRaw = Math.max(...finiteY);

  const xPad = Math.max(0.05, (xMaxRaw - xMinRaw) * 0.08);
  const yPad = Math.max(0.1, (yMaxRaw - yMinRaw) * 0.08);

  const xMin = xMinRaw - xPad;
  const xMax = xMaxRaw + xPad;
  const yMin = Math.max(0, yMinRaw - yPad);
  const yMax = Math.min(4.2, yMaxRaw + yPad);

  const width = 640;
  const height = 360;
  const padL = 58;
  const padR = 28;
  const padT = 28;
  const padB = 58;

  const xScale = (x) => {
    if (!Number.isFinite(x) || xMax === xMin) return padL;
    return padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  };

  const yScale = (y) => {
    if (!Number.isFinite(y) || yMax === yMin) return height - padB;
    return height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);
  };

  const xTicks = [xMinRaw, (xMinRaw + xMaxRaw) / 2, xMaxRaw];

  return (
    <div style={styles.chartCard}>
      <div style={styles.chartHeader}>
        <h3 style={styles.chartTitle}>{chart.x_label} vs. {chart.y_label}</h3>
        <p style={styles.chartNote}>
          Exact scatterplot. Each dot is one cleaned student record; no binning or averaging is used.
        </p>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={styles.svg}>
        <line x1={padL} y1={height - padB} x2={width - padR} y2={height - padB} stroke="rgba(255,255,255,0.32)" />
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke="rgba(255,255,255,0.32)" />

        {[0, 1, 2, 3, 4].map((tick) => (
          <g key={tick}>
            <line
              x1={padL}
              x2={width - padR}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="rgba(255,255,255,0.08)"
            />
            <text x={padL - 12} y={yScale(tick) + 4} textAnchor="end" fill="#c8bda9" fontSize="13">
              {tick}
            </text>
          </g>
        ))}

        {xTicks.map((tick, index) => (
          <g key={`${tick}-${index}`}>
            <line
              x1={xScale(tick)}
              x2={xScale(tick)}
              y1={height - padB}
              y2={height - padB + 5}
              stroke="rgba(255,255,255,0.32)"
            />
            <text x={xScale(tick)} y={height - padB + 22} textAnchor="middle" fill="#c8bda9" fontSize="12">
              {fmt(tick, 2)}
            </text>
          </g>
        ))}

        {line ? (
          <line
            x1={xScale(Number(line.x_min))}
            y1={yScale(Number(line.y_at_x_min))}
            x2={xScale(Number(line.x_max))}
            y2={yScale(Number(line.y_at_x_max))}
            stroke="#ead7a4"
            strokeWidth="2.5"
            opacity="0.82"
          />
        ) : null}

        {points.map((point) => {
          const isHighlighted = highlighted.has(point.point_id);
          return (
            <circle
              key={point.point_id}
              data-point-id={point.point_id}
              cx={xScale(Number(point.x))}
              cy={yScale(Number(point.y))}
              r={isHighlighted ? 5.5 : 3.4}
              fill={isHighlighted ? "rgba(255,246,232,0.95)" : "rgba(181,140,74,0.72)"}
              stroke={isHighlighted ? "rgba(234,215,164,1)" : "rgba(255,246,232,0.55)"}
              strokeWidth={isHighlighted ? 2 : 0.8}
            >
              <title>{`${point.point_id}: ${chart.x_label} = ${fmt(point.x, 3)}, ${chart.y_label} = ${fmt(point.y, 3)}`}</title>
            </circle>
          );
        })}

        <text x={width / 2} y={height - 16} textAnchor="middle" fill="#d8d0c0" fontSize="15">
          {chart.x_label}
        </text>
        <text x={18} y={height / 2} textAnchor="middle" fill="#d8d0c0" fontSize="15" transform={`rotate(-90 18 ${height / 2})`}>
          {chart.y_label}
        </text>
      </svg>

      <div style={styles.chartFooter}>
        n = {chart.n}. Exact plotted points: {points.length}.
      </div>
    </div>
  );
}

function BinnedRelationshipChart({ chart }) {
  const bins = chart?.bins || [];
  const line = chart?.line;

  const xValues = bins.flatMap((bin) => [Number(bin.x_min), Number(bin.x_max), Number(bin.x_mean)]);
  const yValues = bins.map((bin) => Number(bin.y_mean));

  if (line) {
    xValues.push(Number(line.x_min), Number(line.x_max));
    yValues.push(Number(line.y_at_x_min), Number(line.y_at_x_max));
  }

  const xMin = Math.min(...xValues.filter(Number.isFinite));
  const xMax = Math.max(...xValues.filter(Number.isFinite));
  const yMinRaw = Math.min(...yValues.filter(Number.isFinite));
  const yMaxRaw = Math.max(...yValues.filter(Number.isFinite));

  const yMin = Math.min(0, yMinRaw);
  const yMax = Math.max(4.2, yMaxRaw);

  const width = 640;
  const height = 360;
  const padL = 58;
  const padR = 28;
  const padT = 28;
  const padB = 58;

  const xScale = (x) => {
    if (!Number.isFinite(x) || xMax === xMin) return padL;
    return padL + ((x - xMin) / (xMax - xMin)) * (width - padL - padR);
  };

  const yScale = (y) => {
    if (!Number.isFinite(y) || yMax === yMin) return height - padB;
    return height - padB - ((y - yMin) / (yMax - yMin)) * (height - padT - padB);
  };

  return (
    <div style={styles.chartCard}>
      <div style={styles.chartHeader}>
        <h3 style={styles.chartTitle}>{chart.x_label} vs. {chart.y_label}</h3>
        <p style={styles.chartNote}>
          Aggregate binned relationship. Each point summarizes a bin of students; row-level points are not published.
        </p>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={styles.svg}>
        <line x1={padL} y1={height - padB} x2={width - padR} y2={height - padB} stroke="rgba(255,255,255,0.32)" />
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke="rgba(255,255,255,0.32)" />

        {[0, 1, 2, 3, 4].map((tick) => (
          <g key={tick}>
            <line
              x1={padL}
              x2={width - padR}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="rgba(255,255,255,0.08)"
            />
            <text x={padL - 12} y={yScale(tick) + 4} textAnchor="end" fill="#c8bda9" fontSize="13">
              {tick}
            </text>
          </g>
        ))}

        {line ? (
          <line
            x1={xScale(Number(line.x_min))}
            y1={yScale(Number(line.y_at_x_min))}
            x2={xScale(Number(line.x_max))}
            y2={yScale(Number(line.y_at_x_max))}
            stroke="#ead7a4"
            strokeWidth="3"
            opacity="0.85"
          />
        ) : null}

        {bins.map((bin, index) => {
          const cx = xScale(Number(bin.x_mean));
          const cy = yScale(Number(bin.y_mean));
          const radius = 7 + Math.sqrt(Number(bin.n || 1));

          return (
            <g key={`${bin.bin_label}-${index}`}>
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="rgba(181,140,74,0.78)"
                stroke="rgba(255,246,232,0.85)"
                strokeWidth="1.5"
              />
              <text x={cx} y={cy + 4} textAnchor="middle" fill="#101112" fontSize="11" fontWeight="700">
                {bin.n}
              </text>
            </g>
          );
        })}

        <text x={width / 2} y={height - 16} textAnchor="middle" fill="#d8d0c0" fontSize="15">
          {chart.x_label}
        </text>
        <text x={18} y={height / 2} textAnchor="middle" fill="#d8d0c0" fontSize="15" transform={`rotate(-90 18 ${height / 2})`}>
          {chart.y_label}
        </text>
      </svg>

      <div style={styles.chartFooter}>
        n = {chart.n}. Circle labels show bin counts.
      </div>
    </div>
  );
}

function ReliabilityTable({ rows }) {
  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Scale</th>
            <th style={styles.th}>Items</th>
            <th style={styles.th}>n</th>
            <th style={styles.th}>Alpha</th>
            <th style={styles.th}>Interpretation</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.scale}>
              <td style={styles.tdStrong}>{row.label}</td>
              <td style={styles.td}>{row.n_items}</td>
              <td style={styles.td}>{row.n_complete}</td>
              <td style={styles.td}>{fmt(row.alpha, 3)}</td>
              <td style={styles.td}>{row.interpretation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CourseCorrelationMatrix({ rows }) {
  const outcomes = [...new Set(rows.map((row) => row.outcome))];
  const predictors = [...new Set(rows.map((row) => row.predictor))];

  const lookup = new Map(rows.map((row) => [`${row.outcome}-${row.predictor}`, row]));

  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Outcome</th>
            {predictors.map((predictor) => (
              <th key={predictor} style={styles.th}>{rows.find((r) => r.predictor === predictor)?.predictor_label || labelFromKey(predictor)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {outcomes.map((outcome) => (
            <tr key={outcome}>
              <td style={styles.tdStrong}>{rows.find((r) => r.outcome === outcome)?.outcome_label || labelFromKey(outcome)}</td>
              {predictors.map((predictor) => {
                const row = lookup.get(`${outcome}-${predictor}`);
                const r = Number(row?.r);
                const opacity = Number.isFinite(r) ? Math.min(0.34, 0.08 + Math.abs(r) * 0.7) : 0.04;

                return (
                  <td
                    key={`${outcome}-${predictor}`}
                    style={{
                      ...styles.td,
                      background: Number.isFinite(r)
                        ? `rgba(201,165,106,${opacity})`
                        : "transparent",
                    }}
                  >
                    {row ? fmt(row.r, 3) : "—"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


function ResearchDesignPanel({ data }) {
  const fallbackQuestions = [
    "What is the relationship between mindfulness traits and problem-solving performance among undergraduate engineering students?",
    "How do undergraduate engineering students with differing levels of mindfulness regulate their emotions during problem-solving activities?",
    "How do differences in emotion regulation help explain the relationship between mindfulness traits and problem-solving performance?",
  ];

  const fallbackPhases = [
    {
      phase: "Phase 1: Quantitative",
      label: "Relationship mapping",
      description:
        "Trait mindfulness scores are analyzed alongside engineering problem-solving performance measures.",
    },
    {
      phase: "Phase 2: Qualitative",
      label: "Emotion-regulation explanation",
      description:
        "Selected students complete a puzzle-based problem-solving task while their emotional regulation, self-talk, persistence, and strategy shifts are examined.",
    },
    {
      phase: "Integration",
      label: "Mixed-method interpretation",
      description:
        "The qualitative findings are used to explain how emotion regulation helps account for the quantitative mindfulness–performance relationship.",
    },
  ];

  const fallbackPathway = [
    "Mindfulness traits",
    "Emotion regulation",
    "Problem-solving performance",
  ];

  const phases =
    Array.isArray(data.mixed_methods_phases) && data.mixed_methods_phases.length
      ? data.mixed_methods_phases
      : fallbackPhases;

  const questions =
    Array.isArray(data.research_questions) && data.research_questions.length
      ? data.research_questions
      : fallbackQuestions;

  const pathway =
    Array.isArray(data.conceptual_model?.pathway) && data.conceptual_model.pathway.length
      ? data.conceptual_model.pathway
      : fallbackPathway;

  return (
    <section style={styles.section}>
      <div style={styles.sectionIntro}>
        <h2 style={styles.h2}>Research design</h2>
        <p style={styles.noteLarge}>{data.research_purpose}</p>
      </div>

      <div style={styles.pathwayBox}>
        {pathway.map((step, index) => (
          <span key={`${step}-${index}`} style={styles.pathwayItem}>
            {step}
            {index < pathway.length - 1 ? <b style={styles.pathwayArrow}>→</b> : null}
          </span>
        ))}
      </div>

      <p style={styles.noteLarge}>{data.conceptual_model?.description}</p>

      <div className="mindfulness-public-design-grid" style={styles.designGrid}>
        <div style={styles.designCard}>
          <h3 style={styles.modelTitle}>Research questions</h3>
          <ol style={styles.questionList}>
            {questions.map((question) => (
              <li key={question} style={styles.questionItem}>{question}</li>
            ))}
          </ol>
        </div>

        <div style={styles.designCard}>
          <h3 style={styles.modelTitle}>Mixed-method sequence</h3>
          <div style={styles.phaseList}>
            {phases.map((phase) => (
              <div key={phase.phase} style={styles.phaseItem}>
                <div style={styles.phaseName}>{phase.phase}</div>
                <div style={styles.phaseLabel}>{phase.label}</div>
                <p style={styles.phaseDescription}>{phase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


function fallbackResearchQuestions() {
  return [
    "What is the relationship between mindfulness traits and problem-solving performance among undergraduate engineering students?",
    "How do undergraduate engineering students with differing levels of mindfulness regulate their emotions during problem-solving activities?",
    "How do differences in emotion regulation help explain the relationship between mindfulness traits and problem-solving performance?",
  ];
}


function ResearchGapSection() {
  const columns = [
    {
      title: "What we know",
      color: "#8fbca0",
      points: [
        "Mindfulness is associated with positive academic outcomes and reduced stress.",
        "Emotional difficulties can interfere with engineering problem solving.",
        "Mindfulness is associated with emotion regulation.",
      ],
    },
    {
      title: "What remains unclear",
      color: "#c9a56a",
      points: [
        "How mindfulness traits relate to engineering problem-solving performance.",
        "How students with differing mindfulness traits regulate emotions during problem solving.",
        "How emotion regulation may explain the mindfulness–performance relationship.",
      ],
    },
  ];

  return (
    <section id="research-gap" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Research Gap
        </div>

        <h2 style={styles.h2}>
          What is known — and what remains unclear?
        </h2>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        padding: "18px",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "16px",
          alignItems: "stretch",
        }}>
          {columns.map(column => (
            <article
              key={column.title}
              style={{
                ...methodologyPanel,
                borderTop: `2px solid ${column.color}`,
                padding: "20px",
                minWidth: 0,
              }}
            >
              <h3 style={{
                ...styles.modelTitle,
                color: column.color,
                fontSize: "1.2rem",
                margin: "0 0 18px",
              }}>
                {column.title}
              </h3>

              <div style={{
                display: "grid",
                gap: "16px",
              }}>
                {column.points.map(point => (
                  <div key={point} style={{
                    display: "grid",
                    gridTemplateColumns:
                      "8px minmax(0, 1fr)",
                    alignItems: "start",
                    gap: "12px",
                  }}>
                    <span style={{
                      color: column.color,
                    }}>
                      •
                    </span>

                    <p style={{
                      ...styles.findingBody,
                      textAlign: "left",
                      lineHeight: 1.45,
                      margin: 0,
                    }}>
                      {point}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div style={{
          borderTop:
            "1px solid rgba(255,255,255,0.12)",
          marginTop: "24px",
          paddingTop: "22px",
        }}>
          <h3 style={{
            ...styles.modelTitle,
            color: "#ead7a4",
            fontSize: "1.15rem",
            textAlign: "center",
            margin: "0 0 16px",
          }}>
            The missing explanatory connection
          </h3>

          <svg
            viewBox="0 0 1000 230"
            role="img"
            aria-label="Emotion regulation as a proposed explanatory connection between mindfulness traits and engineering problem-solving performance"
            style={{
              display: "block",
              width: "100%",
              maxWidth: "1000px",
              height: "auto",
              margin: "0 auto",
              fontFamily:
                "Times New Roman, Times, serif",
            }}
          >
            {[
              {
                x: 15,
                color: "#8fbca0",
                lines: [
                  "Mindfulness",
                  "traits",
                ],
              },
              {
                x: 365,
                color: "#c9a56a",
                lines: [
                  "Emotion",
                  "regulation",
                ],
                dashed: true,
              },
              {
                x: 715,
                color: "#8fbca0",
                lines: [
                  "Engineering",
                  "problem-solving",
                  "performance",
                ],
              },
            ].map(item => (
              <g key={item.x}>
                <rect
                  x={item.x}
                  y="20"
                  width="270"
                  height="125"
                  rx="7"
                  fill={`${item.color}09`}
                  stroke={item.color}
                  strokeWidth="1.5"
                  strokeDasharray={
                    item.dashed ? "7 5" : undefined
                  }
                />

                {item.lines.map((line, index) => (
                  <text
                    key={line}
                    x={item.x + 135}
                    y={
                      83 +
                      (index -
                        (item.lines.length - 1) / 2) * 30
                    }
                    dominantBaseline="middle"
                    textAnchor="middle"
                    fontSize="24"
                    fill={
                      item.dashed
                        ? "#ead7a4"
                        : "#eee8dc"
                    }
                  >
                    {line}
                  </text>
                ))}
              </g>
            ))}

            <path
              d="M285 83 H365 M635 83 H715"
              fill="none"
              stroke="#c9a56a"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />

            <path
              d="M355 76 L365 83 L355 90
                 M705 76 L715 83 L705 90"
              fill="none"
              stroke="#c9a56a"
              strokeWidth="1.8"
            />

            <path
              d="M500 145 V174"
              fill="none"
              stroke="#c9a56a"
              strokeWidth="1.5"
            />

            <text
              x="500"
              y="204"
              textAnchor="middle"
              fill="#c9a56a"
              fontSize="22"
            >
              Proposed explanatory mechanism
            </text>
          </svg>
        </div>

        <div style={{
          ...methodologyGoldPanel,
          padding: "18px 20px",
          marginTop: "12px",
        }}>
          <h3 style={{
            ...styles.modelTitle,
            color: "#ead7a4",
            fontSize: "1.1rem",
            margin: "0 0 10px",
          }}>
            Purpose of this study
          </h3>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
            lineHeight: 1.45,
            margin: 0,
          }}>
            To explore the role of emotion regulation
            in the relationship between mindfulness
            traits and problem-solving performance
            among undergraduate engineering students.
          </p>
        </div>

        <p style={{
          ...styles.methodFigureCaption,
          textAlign: "left",
          margin: "14px 0 0",
        }}>
          Bordbar et al. (2024);
          Lönngren et al. (2024a).
        </p>
      </div>
    </section>
  );
}

function ResearchQuestionsSection({ data }) {
  const questions =
    Array.isArray(data.research_questions) && data.research_questions.length
      ? data.research_questions
      : fallbackResearchQuestions();

  return (
    <section id="research-questions" style={styles.prioritySection}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Research questions</div>
        <h2 style={styles.h2}>What is this study trying to understand?</h2>
        <p style={styles.noteLarge}>
          The study asks whether mindfulness traits are related to engineering problem-solving
          performance, and whether emotion regulation helps explain that relationship.
        </p>
      </div>

      <div style={styles.questionListLarge}>
        {questions.map((question, index) => (
          <div key={question} style={styles.questionItemLarge}>
            <span style={styles.questionNumber}>{index + 1}</span>

            <div style={{
              display: "grid",
              gap: "8px",
              minWidth: 0,
              textAlign: "left",
            }}>
              <div style={{
                color: [
                  "#8fbca0",
                  "#7eafd5",
                  "#c9a56a",
                ][index] || "#ead7a4",
                fontSize: "0.95rem",
                fontWeight: 600,
              }}>
                {[
                  "RQ1 — Quantitative",
                  "RQ2 — Qualitative",
                  "RQ3 — Mixed-Methods Integration",
                ][index]}
              </div>

              <span>{question}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function WhyEmotionRegulationMatters() {
  return (
    <section id="why-it-matters" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Why it matters</div>
        <h2 style={styles.h2}>Engineering problem solving is cognitive and emotional</h2>
      </div>

      <div style={styles.whyGrid}>
        <p style={{
          ...styles.noteLarge,
          lineHeight: 1.35,
          textAlign: "justify",
          textAlignLast: "left",
        }}>
          When engineering students face academic demands, they may become
          frustrated and overwhelmed if their performance does not meet their
          own expectations. This lack of academic progress can lead to
          declining self-confidence, reduced commitment, and a loss of
          interest or enjoyment in the course material.
        </p>

        <p style={{
          ...styles.noteLarge,
          lineHeight: 1.35,
          textAlign: "justify",
          textAlignLast: "left",
        }}>
          As they struggle with complex concepts, many begin to doubt their
          ability to succeed. Over time, these compounding negative
          experiences weaken their motivation and can ultimately lead them
          to withdraw from the program altogether.
        </p>
      </div>

        <WhyItMattersDiagram />
</section>
  );
}


const KEY_CONCEPTS = [
  {
    key: "mindfulness",
    label: "Mindfulness",
    title: "Mindfulness",
    description:
      "Awareness that arises from paying attention on purpose, in the present moment, and non-judgmentally. It involves observing internal and external stimuli as they arise.",
    relevance:
      "Mindfulness provides a framework for understanding how students attend to their thoughts, emotions, and experiences during problem solving.",
    reference: "Thich (1992)",
  },
  {
    key: "trait-state",
    label: "Trait vs. State",
    title: "Trait and State Mindfulness",
    description:
      "Mindfulness exists in two related but distinct forms: an enduring tendency toward mindful awareness and a momentary experience of being mindful.",
    relevance:
      "This study focuses on trait mindfulness because academic problem-solving performance reflects ongoing cognitive and emotional processes rather than a single momentary experience.",
  },
  {
    key: "facets",
    label: "Five Facets",
    title: "The Five Facets of Mindfulness",
    description:
      "The Five Facet Mindfulness Questionnaire (FFMQ) characterizes mindfulness through five related dimensions.",
    relevance:
      "Together, these five facets provide the measure of overall trait mindfulness used in the quantitative phase of this study.",
  },
  {
    key: "emotion-regulation",
    label: "Emotion Regulation",
    title: "Emotion Regulation",
    description:
      "The processes by which individuals influence which emotions they have, when they have them, and how they experience and express them.",
    relevance:
      "Emotion regulation is the proposed explanatory link between mindfulness traits and problem-solving performance.",
    reference: "Gross (2002)",
  },
  {
    key: "problem-solving",
    label: "Problem Solving",
    title: "Problem Solving",
    description:
      "A goal-directed sequence of cognitive and affective operations used to adapt to internal or external demands when a solution is not immediately apparent.",
    relevance:
      "Engineering problem solving involves both cognitive operations and emotional responses to uncertainty, difficulty, and progress toward a goal.",
    reference: "Hardin (2003)",
  },
];

const KEY_CONCEPT_FACETS = {
  ffmq_observe: {
    name: "Observing",
    description:
      "Noticing internal and external experiences, including sensations, thoughts, and emotions.",
  },
  ffmq_describe: {
    name: "Describing",
    description:
      "Putting internal experiences into words.",
  },
  ffmq_act_aware: {
    name: "Acting with Awareness",
    description:
      "Attending to one's current activity rather than acting automatically.",
  },
  ffmq_nonjudge: {
    name: "Non-judging",
    description:
      "Refraining from evaluating or judging one's inner experiences.",
  },
  ffmq_nonreact: {
    name: "Non-reactivity",
    description:
      "Allowing thoughts and feelings to arise and pass without becoming entangled in them.",
  },
};

function KeyConceptDetailCard({ title, children, color }) {
  return (
    <article
      style={{
        padding: "16px",
        borderRadius: "8px",
        border: "1px solid rgba(255,255,255,0.12)",
        borderLeft: `3px solid ${color || "#c9a56a"}`,
        background: "rgba(255,255,255,0.035)",
        minWidth: 0,
      }}
    >
      <h3
        style={{
          ...styles.modelTitle,
          color: color || "#ead7a4",
          margin: "0 0 8px",
        }}
      >
        {title}
      </h3>
      <p style={styles.findingBody}>{children}</p>
    </article>
  );
}

function KeyConceptsSection() {
  const [selectedKey, setSelectedKey] = useState("facets");

  const selected =
    KEY_CONCEPTS.find((concept) => concept.key === selectedKey)
    || KEY_CONCEPTS[2];

  const detailGrid = {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
    gap: "12px",
    marginTop: "18px",
  };

  return (
    <section id="key-concepts" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Key concepts</div>
        <h2 style={styles.h2}>Understanding the constructs</h2>
        <p style={styles.note}>
          Explore the central concepts and distinctions that
          provide the foundation for this study.
        </p>
      </div>

      <div
        style={{
          ...styles.theoryTabsCard,
          marginTop: 0,
        }}
      >
        <div
          role="group"
          aria-label="Select a key concept"
          style={{
            ...styles.theoryTabButtonRow,
            justifyContent: "flex-start",
            borderTop: 0,
            borderBottom: "1px solid rgba(234,215,164,0.16)",
          }}
        >
          {KEY_CONCEPTS.map((concept) => {
            const active = concept.key === selectedKey;

            return (
              <button
                key={concept.key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedKey(concept.key)}
                style={{
                  ...styles.theoryTabButton,
                  ...(active
                    ? styles.theoryTabButtonActive
                    : {}),
                  lineHeight: 1.2,
                  padding: "8px 9px",
                  fontSize: "0.86rem",
                  whiteSpace: "nowrap",
                }}
              >
                {concept.label}
              </button>
            );
          })}
        </div>

        <div
          aria-live="polite"
          style={{
            ...styles.theorySingleFigureFrame,
            minHeight: "220px",
          }}
        >
          <h3 style={styles.theoryFeatureTitle}>
            {selected.title}
          </h3>

          <p style={styles.noteLarge}>
            {selected.description}
          </p>

          {selected.reference ? (
            <p
              style={{
                ...styles.methodFigureCaption,
                textAlign: "left",
                marginTop: "-6px",
              }}
            >
              {selected.reference}
            </p>
          ) : null}

          {selectedKey === "facets" ? (
            <div
              className="key-concept-facet-grid"
              style={detailGrid}
            >
              {MINDFULNESS_FACETS.map((facet) => {
                const definition = KEY_CONCEPT_FACETS[facet.key];

                return (
                  <KeyConceptDetailCard
                    key={facet.key}
                    title={definition.name}
                    color={facet.color}
                  >
                    {definition.description}
                  </KeyConceptDetailCard>
                );
              })}
            </div>
          ) : null}

          {selectedKey === "trait-state" ? (
            <>
              <div style={detailGrid}>
                <KeyConceptDetailCard
                  title="Trait Mindfulness"
                  color="#c9a56a"
                >
                  A relatively enduring tendency toward mindful
                  awareness in everyday life, varying across
                  individuals regardless of meditation experience.
                </KeyConceptDetailCard>

                <KeyConceptDetailCard
                  title="State Mindfulness"
                  color="#52a7dd"
                >
                  A transient experience of mindful awareness
                  during a particular moment or activity.
                </KeyConceptDetailCard>
              </div>

            </>
          ) : null}

          {selectedKey === "performance" ? (
            <div style={detailGrid}>
              <KeyConceptDetailCard title="Solution Quality">
                Correctness and quality of the resulting solution.
              </KeyConceptDetailCard>

              <KeyConceptDetailCard title="Process Efficiency">
                Time and resources used in reaching the solution.
              </KeyConceptDetailCard>

              <KeyConceptDetailCard title="Achievement Emotions">
                Emotional experiences associated with the
                problem-solving activity and its outcomes.
              </KeyConceptDetailCard>
            </div>
          ) : null}

          {selectedKey === "achievement-emotions" ? (
            <div style={detailGrid}>
              <KeyConceptDetailCard title="Activity-related">
                Emotions experienced during an achievement
                activity, such as enjoyment, frustration, or boredom.
              </KeyConceptDetailCard>

              <KeyConceptDetailCard title="Outcome-related">
                Emotions associated with anticipated or experienced
                outcomes, such as hope, anxiety, pride, or disappointment.
              </KeyConceptDetailCard>
            </div>
          ) : null}

          <div
            style={{
              marginTop: "20px",
              padding: "14px 16px",
              borderRadius: "8px",
              border: "1px solid rgba(201,165,106,0.22)",
              background: "rgba(201,165,106,0.075)",
            }}
          >
            <div
              style={{
                ...styles.sectionKicker,
                marginBottom: "6px",
              }}
            >
              Relevance to this study
            </div>

            <p style={styles.note}>
              {selected.relevance}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}


const LITERATURE_RESEARCH_TABS = [
  {
    key: "performance",
    label: "Mindfulness & performance",
    title: "Research Linking Mindfulness Traits and Problem-Solving Performance",
  },
  {
    key: "regulation",
    label: "Mindfulness & regulation",
    title: "Research Linking Mindfulness Traits and Emotion Regulation",
  },
  {
    key: "potential",
    label: "Regulation & performance",
    title: "Potential for Emotion Regulation to Improve Problem-Solving Performance",
  },
];

function LiteratureResearchDiagram({ activeKey }) {
  const facets = [
    { lines: ["Describing"], color: "#fb8c00" },
    { lines: ["Acting with", "Awareness"], color: "#fdd835" },
    { lines: ["Observing"], color: "#e53935" },
    { lines: ["Nonjudging"], color: "#43a047" },
    { lines: ["Nonreactivity"], color: "#1e88e5" },
  ];

  const performanceNodes = [
    ["Cognitive", "Reappraisal"],
    ["Problem-Focused", "Coping"],
    ["Sustained", "Attention"],
    ["Intellectual", "Curiosity"],
    ["Open-Mindedness"],
    ["Tolerance of Stress", "and Confusion"],
    ["Persistence"],
  ];

  const regulationNodes = [
    ["Top-Down", "Regulation"],
    ["Bottom-Up", "Regulation"],
  ];

  const performanceLinks = [
    [0, 0],
    [0, 1],
    [1, 2],
    [2, 2],
    [2, 3],
    [3, 4],
    [3, 6],
    [4, 5],
    [4, 6],
  ];

  const regulationLinks = [
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 1],
    [4, 1],
  ];

  const principles = [
    "How emotions are regulated may matter more than the emotion itself.",
    "Suppression can interfere with problem solving by consuming cognitive resources.",
    "Cognitive reappraisal can support problem solving by modifying negative emotion early.",
    "Emotion regulation can help protect working memory during difficult tasks.",
    "Effective regulation can help prevent frustration from becoming disengagement.",
    "Regulation affects the use of problem-solving strategies.",
  ];

  const isPerformance = activeKey === "performance";
  const isPotential = activeKey === "potential";

  const nodes = isPerformance
    ? performanceNodes
    : regulationNodes;

  const links = isPerformance
    ? performanceLinks
    : regulationLinks;

  const title = LITERATURE_RESEARCH_TABS.find(
    item => item.key === activeKey
  )?.title;

  const gold = "#c9a56a";
  const ivory = "#eee8dc";

  const facetY = index => 145 + index * 66;

  const nodeY = index =>
    isPerformance
      ? 91 + index * 57
      : 190 + index * 172;

  function Node({
    x,
    y,
    w,
    h,
    lines,
    color = ivory,
    border = gold,
    fontSize = 18,
  }) {
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx="5"
          fill="#10151d"
          stroke={border}
          strokeWidth="1.2"
        />

        <text
          x={x + w / 2}
          y={y + h / 2 -
            (lines.length - 1) * 11 + 6}
          textAnchor="middle"
          fontSize={fontSize}
          fill={color}
        >
          {lines.map((line, index) => (
            <tspan
              key={index}
              x={x + w / 2}
              dy={index === 0 ? 0 : 22}
            >
              {line}
            </tspan>
          ))}
        </text>
      </g>
    );
  }

  function Arrow({ d, color = gold, width = 1.5 }) {
    return (
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        markerEnd="url(#literature-research-arrow)"
        strokeLinejoin="round"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 960 540"
      role="img"
      aria-label={title}
      preserveAspectRatio="xMidYMid meet"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        fontFamily: "Times New Roman, Times, serif",
      }}
    >
      <defs>
        <marker
          id="literature-research-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0 0 L10 5 L0 10 Z" fill={gold} />
        </marker>
      </defs>

      <rect
        width="960"
        height="540"
        rx="10"
        fill="#080d15"
      />

      {isPotential ? (
        <>
          <text
            x="480"
            y="30"
            fill="#ead7a4"
            fontSize="23"
            textAnchor="middle"
          >
            Potential for Emotion Regulation to Improve
          </text>

          <text
            x="480"
            y="57"
            fill="#ead7a4"
            fontSize="23"
            textAnchor="middle"
          >
            Problem-Solving Performance
          </text>

          <Node
            x={30}
            y={83}
            w={240}
            h={58}
            lines={["Emotions"]}
          />

          <Node
            x={360}
            y={83}
            w={240}
            h={58}
            lines={["Emotion Regulation"]}
          />

          <Node
            x={690}
            y={83}
            w={240}
            h={58}
            lines={["Problem-Solving", "Performance"]}
          />

          <Arrow d="M270 112 H358" />
          <Arrow d="M600 112 H688" />
          <Arrow d="M810 141 V161 H150 V143" />

          {principles.map((principle, index) => {
            const y = 204 + index * 53;

            return (
              <g key={principle}>
                <circle
                  cx="47"
                  cy={y - 5}
                  r="13"
                  fill="rgba(201,165,106,0.15)"
                  stroke={gold}
                />

                <text
                  x="47"
                  y={y}
                  fontSize="14"
                  textAnchor="middle"
                  fill="#ead7a4"
                >
                  {index + 1}
                </text>

                <text
                  x="75"
                  y={y}
                  fontSize="19"
                  fill={ivory}
                >
                  {principle}
                </text>

                {index < principles.length - 1 ? (
                  <line
                    x1="75"
                    x2="925"
                    y1={y + 22}
                    y2={y + 22}
                    stroke="rgba(201,165,106,0.18)"
                  />
                ) : null}
              </g>
            );
          })}
        </>
      ) : (
        <>
          <text
            x="480"
            y="35"
            textAnchor="middle"
            fontSize="24"
            fill="#ead7a4"
          >
            {title}
          </text>

          <Node
            x={18}
            y={245}
            w={150}
            h={60}
            lines={["Mindfulness"]}
            fontSize={19}
          />

          {facets.map((facet, index) => (
            <Arrow
              key={`mindfulness-${index}`}
              d={`M168 275 L231 ${facetY(index)}`}
              width={1.15}
            />
          ))}

          {facets.map((facet, index) => (
            <Node
              key={index}
              x={233}
              y={facetY(index) - 25}
              w={176}
              h={50}
              lines={facet.lines}
              color={facet.color}
              border={facet.color}
            />
          ))}

          {links.map(([from, to]) => (
            <Arrow
              key={`${from}-${to}`}
              d={`M409 ${facetY(from)} L493 ${nodeY(to)}`}
              width={1.15}
            />
          ))}

          {nodes.map((lines, index) => (
            <Node
              key={index}
              x={495}
              y={nodeY(index) - 25}
              w={214}
              h={50}
              lines={lines}
              border="#9d8a65"
              fontSize={17}
            />
          ))}

          {nodes.map((lines, index) => (
            <Arrow
              key={`outcome-${index}`}
              d={`M709 ${nodeY(index)} L782 275`}
              width={1.15}
            />
          ))}

          <Node
            x={784}
            y={241}
            w={158}
            h={68}
            lines={
              isPerformance
                ? ["Problem-Solving", "Performance"]
                : ["Emotion", "Regulation"]
            }
            fontSize={17}
          />
        </>
      )}
    </svg>
  );
}

function LiteratureResearchSection() {
  const [activeKey, setActiveKey] =
    useState("performance");

  return (
    <section
      id="literature-research"
      style={styles.section}
    >
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Research
        </div>

        <h2 style={styles.h2}>
          Mindfulness, emotion regulation, and performance
        </h2>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        marginTop: 0,
      }}>
        <div style={{
          ...styles.theorySingleFigureFrame,
          width: "100%",
          aspectRatio: "16 / 9",
          boxSizing: "border-box",
          minWidth: 0,
          minHeight: 0,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gridTemplateRows: "minmax(0, 1fr)",
          overflow: "hidden",
        }}>
          <LiteratureResearchDiagram activeKey={activeKey} />
        </div>

        <div
          style={styles.theoryTabButtonRow}
          role="tablist"
          aria-label="Literature research"
        >
          {LITERATURE_RESEARCH_TABS.map(item => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={activeKey === item.key}
              onClick={() => setActiveKey(item.key)}
              style={{
                ...styles.theoryTabButton,
                ...studyGlassButton(activeKey === item.key),
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p style={{
        ...styles.note,
        marginTop: "12px",
        textAlign: "center",
      }}>
        Relationships proposed in the literature,
        rather than causal pathways established
        by the present study.
      </p>
    </section>
  );
}

function ConceptualModelSection({ data }) {
  return (
    <section id="conceptual-framework" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Conceptual framework</div>

        <h2 style={styles.h2}>
          Emotion regulation is the proposed bridge
        </h2>

        <p style={styles.noteLarge}>
          {data.conceptual_model?.description ||
            "Mindfulness traits may support problem solving by shaping how students notice, interpret, and regulate achievement emotions during difficult tasks."}
        </p>
      </div>

      <TheoryFoundationsTabs />

      <ConceptualModelFigure />
    </section>
  );
}

function ConceptualModelFigure() {
  return (
    <div style={{ ...styles.methodFigureCard, marginTop: "28px" }}>
      <figure style={styles.methodFigure}>
        <img
          src="/images/mindfulness-study/conceptual-model-framework.png"
          alt="Conceptual framework linking mindfulness traits, emotion regulation, emotions, problem-solving activity, and problem-solving performance."
          style={styles.methodFigureImage}
        />
        <figcaption style={styles.methodFigureCaption}>
          Conceptual framework linking mindfulness traits, emotion regulation,
          emotions during problem-solving, and problem-solving performance.
        </figcaption>
      </figure>
    </div>
  );
}

const THEORY_FOUNDATIONS = [
  {
    key: "mindfulness-to-meaning",
    name: "Mindfulness-to-Meaning Theory",
    shortName: "Mindfulness-to-Meaning",
    image: "/images/mindfulness-study/mindfulness-to-meaning-theory.png",
    alt: "Mindfulness-to-Meaning Theory diagram showing stress appraisal, state of mindfulness, decentering, attention to positive contextual features, positive reappraisal, savoring positive emotion, and the upward spiral of trait mindfulness and positive affectivity.",
    premise:
      "Mindfulness supports meaning-making by helping students decenter from immediate stress, broaden attention, and reappraise difficulty in more adaptive ways.",
    studyUse:
      "In this study, the theory helps explain how mindful awareness may transform frustration during problem solving into curiosity, persistence, and constructive engagement.",
    stages: [
      "Mindful attention",
      "Decentering",
      "Positive reappraisal",
      "Meaning and persistence",
    ],
    studyBridge:
      "Mindfulness may help a student step back from the feeling of failure and reinterpret the task as a learning opportunity.",
  },
  {
    key: "control-value",
    name: "Control-Value Theory",
    shortName: "Control-Value",
    image: "/images/mindfulness-study/control-value-theory.png",
    alt: "Control-Value Theory diagram showing environment, appraisal, emotion, and learning plus achievement factors, with instructional conditions, control, values, achievement emotions, cognitive resources, motivation, learning strategies, self-regulation, achievement, and regulatory supports.",
    premise:
      "Achievement emotions depend strongly on how much control students believe they have and how much value they assign to the task.",
    studyUse:
      "In this study, the theory helps connect students’ emotional experience during engineering problem solving to perceived competence, task importance, and performance.",
    stages: [
      "Perceived control",
      "Task value",
      "Achievement emotion",
      "Problem-solving performance",
    ],
    studyBridge:
      "A student who believes the task matters and feels some control over it is more likely to experience activating emotions that support effort.",
  },
  {
    key: "process-model",
    name: "Process Model of Emotion Regulation",
    shortName: "Process Model",
    premise:
      "Emotions can be regulated at different points in the emotion-generative process. The first four points are antecedent-focused; the fifth is response-focused.",
    studyUse:
      "In this study, the model clarifies the difference between reappraisal, which happens before the emotional response fully unfolds, and suppression, which happens after the response is already underway.",
    stages: [
      "Situation selection",
      "Situation modification",
      "Attentional deployment",
      "Cognitive change",
      "Response modulation",
    ],
    studyBridge:
      "Reappraisal occurs during cognitive change. Suppression occurs during response modulation.",
  },
  {
    key: "cognitive-appraisal",
    name: "Cognitive Appraisal Theory",
    shortName: "Cognitive Appraisal",
    premise:
      "Emotion is shaped by how a person interprets a situation, including whether it is appraised as threatening, manageable, meaningful, frustrating, or challenging.",
    studyUse:
      "In this study, the theory helps explain why the same engineering task can produce different emotions in different students.",
    stages: [
      "Problem situation",
      "Student appraisal",
      "Emotional response",
      "Behavioral strategy",
    ],
    studyBridge:
      "A puzzle can be appraised as evidence of failure or as a challenge worth solving. That appraisal changes the emotional response.",
  },
];

function TheoryFoundationsTabs() {
  const [activeKey, setActiveKey] = useState("process-model");
  const activeTheory =
    THEORY_FOUNDATIONS.find((theory) => theory.key === activeKey) ||
    THEORY_FOUNDATIONS[2];

  return (
    <div style={styles.theoryTabsCard}>
      <div style={{
        ...styles.theorySingleFigureFrame,
        width: "100%",
        aspectRatio: "16 / 9",
        boxSizing: "border-box",
        minHeight: 0,
        minWidth: 0,
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gridTemplateRows: "minmax(0, 1fr)",
        overflow: "hidden",
        overflowAnchor: "none",
      }}>
        {activeTheory.key === "process-model" ? (
          <ProcessModelTheoryChart />
        ) : (
          <GeneralTheoryChart theory={activeTheory} />
        )}
      </div>

      <div style={styles.theoryTabButtonRow} role="tablist" aria-label="Theoretical foundations">
        {THEORY_FOUNDATIONS.filter(
          theory => theory.key !== "cognitive-appraisal"
        ).map((theory) => {
          const isActive = theory.key === activeKey;

          return (
            <button
              key={theory.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveKey(theory.key)}
              style={{
                ...styles.theoryTabButton,
                ...(isActive ? styles.theoryTabButtonActive : null),
              }}
            >
              {theory.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GeneralTheoryChart({ theory }) {
  if (theory.image) {
    return (
      <figure style={styles.theoryImageFigure}>
        <img
          src={theory.image}
          alt={theory.alt || theory.name}
          style={styles.theoryImage}
        />
      </figure>
    );
  }

  return (
    <div style={styles.generalTheoryChart}>
      {theory.stages.map((stage, index) => (
        <div key={stage} style={styles.generalTheoryStepWrap}>
          <div style={styles.generalTheoryStep}>
            <span style={styles.generalTheoryStepNumber}>{index + 1}</span>
            <span>{stage}</span>
          </div>

          {index < theory.stages.length - 1 ? (
            <div style={styles.generalTheoryArrow} aria-hidden="true">→</div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function ProcessModelTheoryChart() {
  return (
    <figure style={styles.theoryImageFigure}>
      <img
        src="/images/mindfulness-study/process-model-emotion-regulation.png"
        alt="Process Model of Emotion Regulation showing situations, aspects, meanings, emotion response tendencies, experiential responses, behavioral responses, physiological responses, reappraisal, suppression, antecedent-focused emotion regulation, and response-focused emotion regulation."
        style={styles.theoryImage}
      />
    </figure>
  );
}


const PILOT_STUDY_DECISIONS = [
  {
    key: "performance",
    label: "Performance measurement",
    before: "Self-reported problem-solving ability",
    instrument: "Problem Solving Inventory (PSI)",
    observation:
      "The pilot participant reported relatively high perceived problem-solving competence. However, self-report measures did not fully capture actual performance during demanding problem-solving tasks.",
    rationale:
      "Distinguish perceived competence from observed performance using indicators that reflect actual academic achievement.",
    after: "Objective performance indicators",
    implementation:
      "Grades from structured engineering problem-solving assignments serve as the quantitative indicator of problem-solving performance.",
  },
  {
    key: "task",
    label: "Problem-solving task",
    before: "Discipline-specific engineering problems",
    instrument: "Mechanics of Materials",
    observation:
      "The participant had previously completed the course but reported difficulty recalling relevant material. Performance could therefore reflect prior content exposure and knowledge retention.",
    rationale:
      "Reduce dependence on specialized engineering knowledge and make the activity accessible to students at different academic levels.",
    after: "Domain-independent puzzle activity",
    implementation:
      "The Five Block Puzzle provides a common geometric problem-solving task through which emotional and cognitive processes can be explored.",
  },
  {
    key: "regulation",
    label: "Emotion regulation",
    before: "Questionnaire-based assessment",
    instrument: "Cognitive Emotion Regulation Questionnaire (CERQ)",
    observation:
      "The participant's relatively high questionnaire scores did not fully correspond to the mindfulness-related behavior observed during the problem-solving activity.",
    rationale:
      "Examine how students actually respond to emotional and cognitive difficulties rather than relying exclusively on their reported general tendencies.",
    after: "Contextual qualitative investigation",
    implementation:
      "Think-aloud protocols and post-activity interviews provide complementary evidence of emotional experiences, regulatory strategies, and problem-solving behavior.",
  },
];

function PilotProblemFigure({ number, onExpand }) {
  const [loaded, setLoaded] = useState(true);

  const image =
    `/images/mindfulness-study/pilot-problem-${number}.png`;

  return (
    <figure style={{ margin: 0 }}>
      {loaded ? (
        <button
          type="button"
          onClick={() =>
            onExpand({
              image,
              title: `Pilot study — Problem ${number}`,
              caption:
                "Mechanics of Materials problem used in the pilot study.",
            })
          }
          aria-label={`Expand pilot study problem ${number}`}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.12)",
            background: "#fff",
            cursor: "zoom-in",
          }}
        >
          <img
            src={image}
            alt={`Original Mechanics of Materials problem ${number} from the dissertation`}
            onError={() => setLoaded(false)}
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              objectFit: "contain",
            }}
          />
        </button>
      ) : (
        <div
          style={{
            border: "1px dashed rgba(201,165,106,0.30)",
            borderRadius: "8px",
            padding: "18px",
            color: "#cfc4b1",
            textAlign: "center",
          }}
        >
          Original engineering problem {number}
        </div>
      )}

      <figcaption style={styles.methodFigureCaption}>
        Problem {number}: shear and moment diagrams
      </figcaption>
    </figure>
  );
}

function PilotStudySection() {
  const [selectedKey, setSelectedKey] = useState("performance");
  const [expandedImage, setExpandedImage] = useState(null);

  const decision =
    PILOT_STUDY_DECISIONS.find(
      (item) => item.key === selectedKey
    ) || PILOT_STUDY_DECISIONS[0];

  useEffect(() => {
    if (!expandedImage) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setExpandedImage(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () =>
      window.removeEventListener("keydown", handleKeyDown);
  }, [expandedImage]);

  const grid = {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
    gap: "16px",
  };

  const panel = {
    padding: "18px",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.035)",
    minWidth: 0,
  };

  const goldPanel = {
    ...panel,
    borderColor: "rgba(201,165,106,0.30)",
    background: "rgba(201,165,106,0.065)",
  };

  const heading = {
    ...styles.theoryFeatureTitle,
    fontSize: "1.25rem",
    margin: "0 0 10px",
  };

  return (
    <section id="pilot-study" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Pilot study</div>

        <h2 style={styles.h2}>
          From pilot study to final research design
        </h2>

        <p style={styles.note}>
          The pilot study evaluated the practicality and
          appropriateness of the proposed data collection methods,
          gathered participant feedback, and informed the
          methodological refinements of the main study.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(160px, 100%), 1fr))",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <StatCard
          label="Pilot participant"
          value="1"
          sub="Second-year engineering student"
        />

        <StatCard
          label="Mindfulness practice"
          value="7 min"
          sub="Guided breathing and attention"
        />

        <StatCard
          label="Problem-solving tasks"
          value="2"
          sub="Mechanics of Materials"
        />
      </div>

      <div style={panel}>
        <h3 style={heading}>Pilot study procedure</h3>

        <p style={styles.note}>
          The participant first completed the Five Facet Mindfulness Questionnaire (FFMQ), Problem Solving Inventory (PSI), and Cognitive Emotion Regulation Questionnaire (CERQ) to assess mindfulness traits, perceived
          problem-solving ability, and cognitive emotion regulation.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            alignItems: "stretch",
            margin: "18px 0",
          }}
        >
          {[
            {
              title: "Problem 1",
              detail: "Think-aloud protocol",
            },
            {
              title: "Mindfulness practice",
              detail: "Seven-minute guided exercise",
            },
            {
              title: "Problem 2",
              detail: "Think-aloud protocol",
            },
            {
              title: "Participant feedback",
              detail: "Post-session reflections",
            },
          ].map((step, index, arr) => (
            <div
              key={step.title}
              style={{
                display: "flex",
                flex: "1 1 165px",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <div
                style={{
                  ...goldPanel,
                  flex: 1,
                  textAlign: "center",
                  padding: "12px",
                }}
              >
                <div
                  style={{
                    color: "#ead7a4",
                    fontWeight: 700,
                    marginBottom: "6px",
                  }}
                >
                  {step.title}
                </div>

                <div
                  style={{
                    color: "#cfc4b1",
                    fontSize: "0.85rem",
                  }}
                >
                  {step.detail}
                </div>
              </div>

              {index < arr.length - 1 ? (
                <span
                  aria-hidden="true"
                  style={{ color: "#c9a56a" }}
                >
                  →
                </span>
              ) : null}
            </div>
          ))}
        </div>

        <div style={grid}>
          <PilotProblemFigure
            number={1}
            onExpand={setExpandedImage}
          />

          <PilotProblemFigure
            number={2}
            onExpand={setExpandedImage}
          />
        </div>
      </div>

      <div style={{ marginTop: "22px" }}>
        <h3 style={heading}>Pilot study findings</h3>

        <div style={grid}>
          {[
            {
              label: "Before mindfulness practice",
              quote: "I still don’t think I could do that though",
              description:
                "More expressions of frustration and self-doubt, with attention directed toward perceived gaps in knowledge.",
            },
            {
              label: "After mindfulness practice",
              quote:
                "Well, I’ll try to go through and see if anything clicks this time",
              description:
                "More exploratory and task-oriented language, accompanied by more positive emotional expression.",
            },
          ].map((result) => (
            <article key={result.label} style={panel}>
              <div style={styles.sectionKicker}>
                {result.label}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                  margin: "16px 0",
                }}
              >
                {[
                  ["60%", "Solution accuracy"],
                  ["40 min", "Completion time"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <div
                      style={{
                        fontSize: "2rem",
                        color: "#ead7a4",
                        lineHeight: 1.1,
                      }}
                    >
                      {value}
                    </div>

                    <div
                      style={{
                        color: "#cfc4b1",
                        fontSize: "0.9rem",
                        marginTop: "5px",
                      }}
                    >
                      {label}
                    </div>
                  </div>
                ))}
              </div>

              <p style={styles.findingBody}>
                {result.description}
              </p>

              <blockquote
                style={{
                  margin: "16px 0 0",
                  borderLeft: "3px solid #c9a56a",
                  padding: "8px 14px",
                  background: "rgba(201,165,106,0.06)",
                  fontStyle: "italic",
                  color: "#eee8dc",
                  lineHeight: 1.5,
                }}
              >
                “{result.quote}”
              </blockquote>
            </article>
          ))}
        </div>

      </div>

      <div style={{ marginTop: "26px" }}>
        <h3 style={heading}>Takeaways and key improvements</h3>

        <p style={styles.note}>
          Select a methodological decision to explore how the
          pilot study informed the final research design.
        </p>

        <div style={{ ...styles.theoryTabsCard, marginTop: 0 }}>
          <div
            role="group"
            aria-label="Pilot study methodological decisions"
            style={{
              ...styles.theoryTabButtonRow,
              justifyContent: "flex-start",
              borderTop: 0,
              borderBottom:
                "1px solid rgba(234,215,164,0.16)",
            }}
          >
            {PILOT_STUDY_DECISIONS.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={selectedKey === item.key}
                onClick={() => setSelectedKey(item.key)}
                style={{
                  ...styles.theoryTabButton,
                  ...(selectedKey === item.key
                    ? styles.theoryTabButtonActive
                    : {}),
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            style={styles.theorySingleFigureFrame}
          >
            <div style={grid}>
              <article style={panel}>
                <div style={styles.sectionKicker}>
                  Original approach
                </div>

                <h3 style={heading}>{decision.before}</h3>

                <p
                  style={{
                    ...styles.note,
                    color: "#c9a56a",
                  }}
                >
                  {decision.instrument}
                </p>

                <div
                  style={{
                    height: "1px",
                    background: "rgba(255,255,255,0.10)",
                    margin: "14px 0",
                  }}
                />

                <strong>What the pilot revealed</strong>

                <p style={styles.findingBody}>
                  {decision.observation}
                </p>
              </article>

              <article style={goldPanel}>
                <div style={styles.sectionKicker}>
                  Final research design
                </div>

                <h3 style={heading}>{decision.after}</h3>

                <p style={styles.findingBody}>
                  {decision.implementation}
                </p>
              </article>
            </div>

            <div
              style={{
                ...panel,
                marginTop: "16px",
                borderLeft: "3px solid #c9a56a",
              }}
            >
              <div style={styles.sectionKicker}>
                Rationale for the change
              </div>

              <p style={styles.findingBody}>
                {decision.rationale}
              </p>
            </div>
          </div>
        </div>
      </div>


      {expandedImage ? (
        <div
          style={styles.imageLightbox}
          onClick={() => setExpandedImage(null)}
          role="presentation"
        >
          <div
            style={styles.imageLightboxCard}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={expandedImage.title}
          >
            <button
              type="button"
              style={styles.imageLightboxClose}
              onClick={() => setExpandedImage(null)}
              aria-label="Close expanded image"
            >
              ×
            </button>

            <div
              style={{
                ...styles.imageLightboxImageWrap,
                background: "#fff",
              }}
            >
              <img
                src={expandedImage.image}
                alt={expandedImage.title}
                style={styles.imageLightboxImage}
              />
            </div>

            <div style={styles.imageLightboxCaption}>
              <strong>{expandedImage.title}</strong>
              <span>{expandedImage.caption}</span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}


function MixedMethodsDesignSection({ data }) {

  const phases = [
    {
      phase: "Phase 1: Quantitative",
      label: "RQ1 — Identify the relationship",
      description:
        "Examine the relationship between overall trait mindfulness and engineering problem-solving performance using survey responses and assignment grades.",
    },
    {
      phase: "Phase 2: Qualitative",
      label: "RQ2 — Explore regulatory processes",
      description:
        "Purposively select participants based on the quantitative phase and investigate how students with differing mindfulness traits regulate their emotions during problem-solving activities.",
    },
    {
      phase: "Integration",
      label: "RQ3 — Explain the relationship",
      description:
        "Integrate quantitative patterns with qualitative evidence to develop an explanatory account of how emotion regulation may connect mindfulness traits and problem-solving performance.",
    },
  ];

  return (
    <>
      <section id="methodology" style={styles.section}>
        <div style={styles.sectionIntro}>
          <div style={styles.sectionKicker}>
            Methodology
          </div>

          <h2 style={styles.h2}>
            Research paradigm: Pragmatism
          </h2>
        </div>

        <p style={{
          ...styles.noteLarge,
          fontStyle: "normal",
          textAlign: "justify",
          textAlignLast: "left",
          lineHeight: 1.35,
          margin: "0 0 12px",
        }}>
          Pragmatism prioritizes the research questions
          and the practical value of the knowledge
          produced, rather than requiring adherence to
          a single methodological tradition.
        </p>

        <p style={{
          ...styles.noteLarge,
          fontStyle: "normal",
          textAlign: "justify",
          textAlignLast: "left",
          lineHeight: 1.35,
          margin: 0,
        }}>
          This approach supports the integration of
          statistical relationships with students'
          lived emotional and cognitive experiences.
          It is particularly appropriate for research
          situated at the intersection of engineering
          and education.
        </p>
      </section>

    <section id="research-design" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Research design</div>

        <h2 style={styles.h2}>
          Explanatory sequential mixed-methods design
        </h2>

        <p style={styles.noteLarge}>
          Quantitative data are collected and analyzed first.
          The results inform participant selection for the
          qualitative phase, which explores and helps explain
          the relationships identified in the quantitative phase.
        </p>
      </div>

      <div style={styles.phaseCards}>
        {phases.map((phase) => (
          <article key={phase.phase} style={styles.phaseCard}>
            <div style={styles.phaseName}>{phase.phase}</div>
            <h3 style={styles.modelTitle}>{phase.label}</h3>
            <p style={styles.phaseDescription}>
              {phase.description}
            </p>
          </article>
        ))}
      </div>

      <ResearchDesignMethodFigure />
    </section>
    </>
  );
}

const QUALITATIVE_COLLECTION_METHODS = [
  {
    key: "think-aloud",
    label: "Think-aloud protocol",
    color: "#a8c5a1",
    title: "Observing problem solving as it unfolds",
    description:
      "Participants verbalized their thoughts while attempting the Five Block Puzzle. The protocol captured reasoning, emotional responses, decisions, and changes in strategy during the activity.",
    points: [
      {
        title: "Common task",
        body:
          "The puzzle requires spatial reasoning rather than specialized engineering knowledge, allowing students from different academic backgrounds to engage with the same challenge.",
      },
      {
        title: "Concurrent verbalization",
        body:
          "Participants expressed their thoughts as they occurred, reducing reliance on retrospective recall.",
      },
      {
        title: "Contextual observation",
        body:
          "The researcher examined how participants responded to difficulty, uncertainty, unsuccessful attempts, and emerging solutions.",
      },
    ],
    takeaway:
      "The objective was to investigate the problem-solving process, not to evaluate engineering subject-matter knowledge.",
    reference:
      "Fonteyn et al. (1993); Falkner et al. (2010); Wolcott & Lobczowski (2021)",
  },
  {
    key: "field-notes",
    label: "Field Notes",
    color: "#d8b475",
    title: "Documenting puzzle-solving performance",
    description:
      "Field notes supplemented participants' verbal reports with observations of their performance during the puzzle activity.",
    points: [
      {
        title: "Completion time",
        body:
          "The researcher recorded the time spent completing the puzzle correctly.",
      },
      {
        title: "Requests for help",
        body:
          "Requests for assistance were recorded as additional contextual information about the problem-solving activity.",
      },
    ],
    takeaway:
      "Puzzle performance indicators contextualized emotion regulation during the activity. They were not substitutes for course-based performance or direct measures of RQ3.",
    reference: null,
  },
  {
    key: "interview",
    label: "Post-activity interview",
    color: "#c8b0df",
    title: "Connecting the puzzle to engineering coursework",
    description:
      "Immediately after the puzzle, each participant completed an individual semi-structured interview. Follow-up questions clarified experiences that were not fully verbalized during the activity.",
    points: [
      {
        title: "Mindfulness background",
        body:
          "Explore participants' understanding of mindfulness and their experiences with mindfulness in daily life and academic activities.",
      },
      {
        title: "Emotional experiences",
        body:
          "Clarify what participants thought and felt during the puzzle, how they responded to difficulties, and which regulation strategies they employed.",
      },
      {
        title: "Engineering coursework",
        body:
          "Explore emotional responses to assignments, exams, deadlines, and difficult engineering problems, including their perceived effects on concentration and persistence.",
      },
    ],
    takeaway:
      "The interviews bridge the puzzle-based qualitative investigation and the course-based performance measures used in Phase 1.",
    reference: null,
  },
];

const QUALITATIVE_ANALYSIS_STAGES = [
  {
    label: "Preparation",
    title: "Data preparation and familiarization",
    color: "#a8c5a1",
    description:
      "Video recordings were transcribed, checked against the recordings, and imported into MAXQDA 24.",
    details: [
      "Review transcripts for accuracy.",
      "Organize participants by their FFMQ group.",
      "Become familiar with emotional experiences and responses to difficulty.",
      "Distinguish concurrent verbal reports from retrospective interview accounts.",
    ],
    output: "Reviewed and organized qualitative transcripts",
  },
  {
    label: "Initial coding",
    title: "Inductive coding and preliminary categories",
    color: "#a9bfe1",
    description:
      "Initial codes were developed directly from participants' responses rather than from predetermined theoretical categories.",
    details: [
      "Code each participant's transcript individually.",
      "Identify emotional experiences and responses to challenges.",
      "Examine the context and purpose of each behavior.",
      "Organize related codes into preliminary categories.",
    ],
    output: "Initial codes and nine preliminary categories",
  },
  {
    label: "Theory",
    title: "Theory-informed interpretation",
    color: "#c8b0df",
    description:
      "Gross's Process Model of Emotion Regulation and Pekrun's Control-Value Theory guided interpretation of patterns identified through inductive coding.",
    details: [
      "Examine emotional experiences and control-value appraisals.",
      "Distinguish emotional awareness from regulatory action.",
      "Identify attentional deployment, cognitive change, and response modulation.",
      "Retain meaningful patterns beyond the theoretical categories.",
    ],
    output: "Contextual interpretation of emotional and regulatory patterns",
  },
  {
    label: "Group comparison",
    title: "Comparison across mindfulness groups",
    color: "#d8b475",
    description:
      "Cross-case comparison matrices and descriptive code frequencies supported examination of common patterns, group differences, and individual variations.",
    details: [
      "Compare participants within each mindfulness group.",
      "Compare responses across the two groups.",
      "Retain the contextual meaning of coded responses.",
      "Examine representative quotations alongside code counts.",
    ],
    output: "Cross-case comparison matrices",
  },
  {
    label: "Themes",
    title: "Theme development and refinement",
    color: "#e1b0a0",
    description:
      "Related codes and preliminary categories were brought together to identify recurring and meaningful patterns addressing RQ2.",
    details: [
      "Develop potential themes from codes and comparison matrices.",
      "Review themes against their supporting data.",
      "Refine each theme for coherence and distinctiveness.",
      "Select representative evidence and examine individual variations.",
    ],
    output: "Refined themes addressing RQ2",
  },
  {
    label: "Integration",
    title: "Connecting qualitative and quantitative findings",
    color: "#ead7a4",
    description:
      "Qualitative findings were examined in relation to the quantitative relationship identified in Phase 1.",
    details: [
      "Compare emotional and regulatory experiences.",
      "Examine their relevance to problem-solving processes.",
      "Consider how regulation may help explain the quantitative relationship.",
      "Integrate findings to address RQ3 without claiming causal mediation.",
    ],
    output: "Mixed-methods explanatory interpretation",
  },
];

function QualitativeParticipantsSection() {

  const groups = [
    {
      key: "below",
      label: "Below mean mindfulness",
      count: 4,
      color: "#d8b475",
    },
    {
      key: "above",
      label: "Above mean mindfulness",
      count: 6,
      color: "#a8c5a1",
    },
  ];

  return (
    <section
      id="qualitative-participants"
      style={styles.section}
    >
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Phase 2 — Participants
        </div>

        <h2 style={styles.h2}>
          Selecting participants with differing mindfulness traits
        </h2>

        <p style={styles.noteLarge}>
          Purposive sampling was used to recruit participants
          from students who expressed interest in the
          qualitative phase of the study.
        </p>
      </div>

      <div style={methodologyPanel}>
        <svg
          viewBox="0 0 900 345"
          role="img"
          aria-label="128 quantitative participants, followed by ten qualitative participants: four below and six above the Phase 1 mean mindfulness score."
          style={{
            display: "block",
            width: "100%",
            height: "auto",
          }}
        >
          <text
            x="450"
            y="23"
            textAnchor="middle"
            fontSize="17"
            letterSpacing="2"
            fill="#c9a56a"
          >
            PHASE 1 — QUANTITATIVE SAMPLE
          </text>

          <text
            x="450"
            y="58"
            textAnchor="middle"
            fontSize="30"
            fill="#eee8dc"
          >
            128 participants
          </text>

          {Array.from({ length: 128 }, (_, i) => (
            <circle
              key={i}
              cx={140 + (i % 32) * 20}
              cy={82 + Math.floor(i / 32) * 15}
              r="4.6"
              fill="#a99d8d"
              opacity="0.7"
            />
          ))}

          <path
            d="M450 140 V166 M442 158 L450 167 L458 158"
            fill="none"
            stroke="#c9a56a"
            strokeWidth="2"
          />

          <text
            x="450"
            y="192"
            textAnchor="middle"
            fontSize="16"
            fill="#c9a56a"
          >
            Purposive recruitment
          </text>

          <text
            x="450"
            y="221"
            textAnchor="middle"
            fontSize="23"
            fill="#eee8dc"
          >
            10 qualitative participants
          </text>

          <path
            d="M450 230 V242 H225 V253 M450 242 H675 V253"
            stroke="#9e8658"
            strokeWidth="1.4"
            fill="none"
          />

          {groups.map((group, index) => {
            const center = index === 0 ? 225 : 675;

            return (
              <g key={group.key}>
                {Array.from(
                  { length: group.count },
                  (_, i) => {
                    const x =
                      center +
                      (i - (group.count - 1) / 2) * 37;

                    return (
                      <g key={i} fill={group.color}>
                        <circle
                          cx={x}
                          cy="267"
                          r="7"
                        />
                        <path
                          d={`M${x - 10} 300
                              V284
                              Q${x - 10} 277 ${x} 277
                              Q${x + 10} 277 ${x + 10} 284
                              V300 Z`}
                        />
                      </g>
                    );
                  }
                )}

                <text
                  x={center}
                  y="327"
                  textAnchor="middle"
                  fontSize="19"
                  fill={group.color}
                >
                  {group.count} — {group.label}
                </text>
              </g>
            );
          })}
        </svg>


        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.12)",
          paddingTop: "24px",
          marginTop: "18px",
        }}>
          <h3 style={{
            ...styles.modelTitle,
            fontSize: "1.25rem",
            margin: "0 0 16px",
          }}>
            Overall mindfulness score of each participant
          </h3>

          <svg
            viewBox="0 0 1000 550"
            role="img"
            aria-label="Overall mindfulness scores of all ten qualitative participants, ordered from highest to lowest, with the Phase 1 mean of 3.21 marked by a dashed vertical line."
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              fontFamily: "Times New Roman, Times, serif",
            }}
          >
            {[0, 1, 2, 3, 4, 5].map(tick => (
              <g key={tick}>
                <line
                  x1={165 + tick * 145}
                  x2={165 + tick * 145}
                  y1="42"
                  y2="508"
                  stroke="rgba(255,255,255,0.07)"
                />

                <text
                  x={165 + tick * 145}
                  y="533"
                  fontSize="18"
                  textAnchor="middle"
                  fill="#bfb6a5"
                >
                  {tick}
                </text>
              </g>
            ))}

            {[
              ["Patrick", 4.23],
              ["Jerry", 4.19],
              ["Oliver", 4.15],
              ["Ethan", 4.06],
              ["Hannah", 4.04],
              ["Mike", 3.92],
              ["Paul", 3.03],
              ["Taylor", 2.65],
              ["Sarah", 2.57],
              ["Alex", 2.19],
            ].map(([name, score], index) => {
              const color = score > 3.21
                ? "#a8c5a1"
                : "#d8b475";

              const y = 54 + index * 45;

              return (
                <g key={name}>
                  <text
                    x="12"
                    y={y + 21}
                    fontSize="23"
                    fill="#eee8dc"
                  >
                    {name}
                  </text>

                  <rect
                    x="165"
                    y={y}
                    width={score * 145}
                    height="28"
                    rx="4"
                    fill={color}
                  />

                  <text
                    x="980"
                    y={y + 21}
                    fontSize="23"
                    textAnchor="end"
                    fill={color}
                  >
                    {score.toFixed(2)}
                  </text>
                </g>
              );
            })}

            <line
              x1={165 + 3.21 * 145}
              x2={165 + 3.21 * 145}
              y1="34"
              y2="508"
              stroke="#eee8dc"
              strokeWidth="1.5"
              strokeDasharray="5 6"
            />

            <text
              x={165 + 3.21 * 145}
              y="22"
              fontSize="19"
              textAnchor="middle"
              fill="#eee8dc"
            >
              Phase 1 mean: 3.21
            </text>
          </svg>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "20px",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "18px",
            marginTop: "14px",
            textAlign: "center",
          }}>
            {[
              {
                label: "Above mean mindfulness",
                count: 6,
                mean: "4.10",
                color: "#a8c5a1",
              },
              {
                label: "Below mean mindfulness",
                count: 4,
                mean: "2.61",
                color: "#d8b475",
              },
            ].map(group => (
              <div key={group.label}>
                <div style={{
                  color: group.color,
                  fontSize: "1rem",
                  marginBottom: "8px",
                }}>
                  {group.label} · n = {group.count}
                </div>

                <div style={{
                  color: group.color,
                  fontSize: "2rem",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.2,
                }}>
                  {group.mean}
                </div>

                <div style={{
                  ...styles.note,
                  marginTop: "6px",
                }}>
                  Group mean
                </div>
              </div>
            ))}
          </div>

          <p style={{
            ...styles.methodFigureCaption,
            marginTop: "18px",
          textAlign: "justify", textAlignLast: "left" }}>
            Names are pseudonyms. Overall mindfulness
            scores were measured using FFMQ-39.
          </p>
        </div>

      </div>

      <div style={{
        ...methodologyGoldPanel,
        marginTop: "18px",
      }}>
        <div style={styles.sectionKicker}>
          Recruitment and selection
        </div>

        <p style={styles.findingBody}>
          Recruitment initially focused on interested students
          with the highest and lowest FFMQ scores. Five of
          the initially contacted students agreed to participate.
          Additional students were contacted progressively
          toward the sample mean.
        </p>

        <p style={styles.findingBody}>
          The final sample included six participants above
          the mean and four below it, enabling comparisons
          across differing mindfulness traits.
        </p>
      </div>
    </section>
  );
}

function QualitativeCollectionSection() {
  const [activeKey, setActiveKey] =
    useState("think-aloud");

  const active =
    QUALITATIVE_COLLECTION_METHODS.find(
      item => item.key === activeKey
    ) || QUALITATIVE_COLLECTION_METHODS[0];

  return (
    <section
      id="qualitative-data-collection"
      style={styles.section}
    >
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Phase 2 — Data collection
        </div>

        <h2 style={styles.h2}>
          Investigating the problem-solving process
        </h2>

        <p style={styles.noteLarge}>
          The qualitative phase combined a puzzle-based
          think-aloud activity, field notes, and
          a post-activity semi-structured interview.
        </p>
      </div>

      <div style={styles.theoryTabsCard}>
        <div
          role="group"
          aria-label="Qualitative collection methods"
          style={{
            ...styles.theoryTabButtonRow,
            padding: "14px",
          }}
        >
          {QUALITATIVE_COLLECTION_METHODS.map(item => (
            <button
              key={item.key}
              type="button"
              aria-pressed={activeKey === item.key}
              onClick={() => setActiveKey(item.key)}
              style={{
                ...styles.theoryTabButton,
                ...studyGlassButton(
                  activeKey === item.key,
                  item.color
                ),
                padding: "10px 12px",
                flex: "1 1 180px",
                lineHeight: 1.3,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div style={{
          padding: "22px",
          display: "grid",
          gap: "18px",
        }}>
          <div>
            <h3 style={styles.theoryFeatureTitle}>
              {active.title}
            </h3>

            <p style={styles.noteLarge}>
              {active.description}
            </p>
          </div>

          {activeKey === "think-aloud" ? (
            <div style={methodologyPanel}>
              <div style={styles.sectionKicker}>
                Five Block Puzzle
              </div>

              <h3 style={styles.theoryFeatureTitle}>
                Madagascar Madness
              </h3>

              <FiveBlockPuzzleViewer />

              <p style={styles.findingBody}>
                Also known as the Pythagorean-Square Puzzle.
                Five geometric pieces can be rearranged
                to form a square.
              </p>

              <div style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
                gap: "14px",
                marginTop: "18px",
              }}>
                {[
                  {
                    number: "1",
                    count: "4",
                    title: "First challenge",
                    body: "Arrange four pieces to form a square.",
                  },
                  {
                    number: "2",
                    count: "5",
                    title: "Second challenge",
                    body: "Rearrange all five pieces to form a larger square.",
                  },
                ].map(challenge => (
                  <article
                    key={challenge.number}
                    style={{
                      ...styles.conceptualStep,
                      textAlign: "center",
                      padding: "22px",
                    }}
                  >
                    <div style={{
                      ...styles.sectionKicker,
                      marginBottom: "12px",
                    }}>
                      {challenge.title}
                    </div>

                    <div style={{
                      fontSize: "3rem",
                      color: active.color,
                      lineHeight: 1.1,
                    }}>
                      {challenge.count}
                    </div>

                    <div style={{
                      color: "#a99d8d",
                      marginBottom: "14px",
                    }}>
                      pieces
                    </div>

                    <p style={styles.findingBody}>
                      {challenge.body}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
            gap: "12px",
          }}>
            {active.points.map((point, index) => (
              <article
                key={point.title}
                style={{
                  ...styles.conceptualStep,
                  borderTop: `2px solid ${active.color}`,
                  padding: "18px",
                }}
              >
                <div style={{
                  ...styles.stepNumber,
                  color: active.color,
                }}>
                  {index + 1}
                </div>

                <h3 style={{
                  ...styles.modelTitle,
                  color: active.color,
                }}>
                  {point.title}
                </h3>

                <p style={styles.findingBody}>
                  {point.body}
                </p>
              </article>
            ))}
          </div>



          {active.reference ? (
            <div style={{
              color: "#a99d8d",
              fontSize: "0.82rem",
            }}>
              {active.reference}
            </div>
          ) : null}
        </div>
      </div>

      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.12)",
        marginTop: "22px",
        paddingTop: "18px",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: "0 0 12px",
        }}>
          Video documentation
        </h3>

        <p style={{
          ...styles.noteLarge,
          textAlign: "justify",
          textAlignLast: "left",
          marginBottom: 0,
        }}>
          Video documentation supported all three data
          collection methods. The puzzle activity and
          subsequent interview were recorded continuously.
          The camera captured participants' hands and
          the puzzle workspace rather than their faces.
        </p>
      </div>
    </section>
  );
}


const INITIAL_CODE_FREQUENCIES = [
  ["Self-reflection", 33],
  ["Returning to the same solution", 27],
  ["Frustrated", 17],
  ["Negative evaluation of progress", 12],
  ["Confusion", 12],
  ["Annoyance", 11],
  ["Ask for help", 9],
  ["Identifying the problem", 9],
  ["Excited", 8],
  ["Doubt", 8],
  ["Shape evaluation", 7],
  ["Feeling stuck", 7],
  ["Attentional regulation", 6],
  ["Distraction", 5],
  ["Discomfort asking for help", 2],
];

const INITIAL_CODE_DEFINITIONS = [
  {
    title: "Returning to the same solution",
    count: 27,
    definition:
      "Repeatedly returning to a previously considered or attempted solution, even when unsuccessful.",
    application:
      "Participants recognize they are repeating an earlier approach or repeat the same arrangement or reasoning.",
  },
  {
    title: "Self-reflection",
    count: 33,
    definition:
      "Examining or reflecting on one's own thoughts, behaviors, decisions, strategies, or experiences during problem solving.",
    application:
      "Participants recognize thinking patterns, evaluate their own behavior, or explain how their actions influenced progress.",
  },
  {
    title: "Frustrated",
    count: 17,
    definition:
      "Frustration, irritation, or emotional tension arising from difficulties, unsuccessful attempts, or obstacles.",
    application:
      "Participants explicitly describe feeling frustrated, or show frustration at repeated mistakes, ineffective approaches, or lack of progress.",
  },
  {
    title: "Attentional regulation",
    count: 6,
    definition:
      "Deliberate attempts to direct, maintain, shift, or regain attention during problem solving.",
    application:
      "Participants intentionally redirect focus, concentrate on one aspect, ignore distractions, or move attention away from an unproductive approach.",
  },
];

const INITIAL_CODE_CATEGORIES = [
  {
    title:
      "Perceptions of Emotions, Wellbeing, and Problem Solving",
    codes: [
      "Emotions in the background",
      "Low direct impact of emotions on problem solving",
      "Emotions affect wellbeing",
      "Wellbeing affects problem solving",
      "Wellbeing as a middle factor",
      "Relationship between emotion regulation and problem solving",
    ],
  },
  {
    title: "Mindfulness Experience",
    codes: [
      "How mindfulness helps",
      "Mindfulness practice",
      "Never done it",
      "How they started to practice mindfulness",
    ],
  },
  {
    title: "Regulation Strategy",
    codes: [
      "Attentional regulation",
      "Stress regulation",
      "Emotion regulation",
    ],
  },
  {
    title: "Help-Seeking Behaviors",
    codes: [
      "Ask for help",
      "Discomfort asking for help",
      "Refuse help",
    ],
  },
  {
    title: "Motivation and Engagement",
    codes: [
      "Desire to finish",
      "Humor",
      "Curiosity",
    ],
  },
  {
    title: "Emotional and Cognitive Appraisals",
    codes: [
      "Acceptance of difficulty",
      "Task difficulty (easy, hard)",
      "Negative evaluation of progress",
      "Positive evaluation of progress",
      "Doubt",
      "Confident",
    ],
  },
  {
    title: "Awareness and Reflection",
    codes: [
      "Feeling stuck",
      "Self-reflection",
      "Noticing of internal state",
      "Patience",
      "Tiredness",
    ],
  },
  {
    title: "Problem-Solving Process",
    codes: [
      "Distraction",
      "Too focused",
      "Shape evaluation",
      "Identifying the problem",
      "Returning to the same solution",
      "Thinking about breaking the rules",
      "Problem-solving strategy",
    ],
  },
  {
    title: "Emotional Experiences",
    codes: [
      "Physical discomfort",
      "Excited",
      "Frustrated",
      "Satisfaction",
      "Confusion",
      "Annoyance",
      "Embarrassment",
      "Anxiety",
    ],
  },
];

function InitialCodingHeading({ children }) {
  return (
    <h3 style={{
      ...styles.theoryFeatureTitle,
      margin: "0 0 18px",
      fontSize: "1.25rem",
    }}>
      {children}
    </h3>
  );
}

function InitialCodingDivider() {
  return (
    <div aria-hidden="true" style={{
      height: "1px",
      background: "rgba(255,255,255,0.12)",
      margin: "12px 0",
    }} />
  );
}

function InitialCodeMap() {
  const [expanded, setExpanded] = useState(false);

  const mapPath =
    "/images/mindfulness-study/initial-code-map.png";

  const procedures = [
    "Each transcript was coded individually, focusing on emotional experiences, responses to challenges, and problem-solving strategies.",
    "Codes were developed inductively, without predefined theoretical categories.",
    "Strategy changes were coded as emotion regulation only when an emotional regulatory purpose was evident.",
    "Each code included a definition and application criteria to ensure coding consistency.",
  ];

  return (
    <div>
      <InitialCodingHeading>
        Initial coding and the code map
      </InitialCodingHeading>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
        alignItems: "start",
        gap: "22px",
      }}>
        <div>
          <div style={{
            display: "grid",
            gap: "14px",
          }}>
            {procedures.map(item => (
              <div key={item} style={{
                display: "grid",
                gridTemplateColumns:
                  "10px minmax(0, 1fr)",
                alignItems: "start",
                gap: "10px",
              }}>
                <span style={{
                  color: "#a9bfe1",
                }}>
                  •
                </span>

                <p style={{
                  ...styles.findingBody,
                  textAlign: "left",
                  margin: 0,
                }}>
                  {item}
                </p>
              </div>
            ))}
          </div>

          <div style={{
            ...methodologyPanel,
            marginTop: "22px",
            padding: "18px",
          }}>
            <h3 style={{
              ...styles.modelTitle,
              color: "#a9bfe1",
              margin: "0 0 14px",
            }}>
              Reading the map
            </h3>

            <div style={{
              display: "grid",
              gap: "12px",
            }}>
              {[
                [
                  "Circle size",
                  "Frequency of code use.",
                ],
                [
                  "Line thickness",
                  "Frequency of code co-occurrence.",
                ],
                [
                  "Spatial proximity",
                  "Similarity in co-occurrence patterns.",
                ],
                [
                  "Colors",
                  "Clusters of related codes.",
                ],
              ].map(([label, description]) => (
                <div key={label} style={{
                  display: "grid",
                  gridTemplateColumns:
                    "minmax(90px, 34%) minmax(0, 1fr)",
                  alignItems: "start",
                  gap: "12px",
                }}>
                  <div style={{
                    color: "#a9bfe1",
                  }}>
                    {label}
                  </div>

                  <div style={{
                    ...styles.findingBody,
                    textAlign: "left",
                    margin: 0,
                  }}>
                    {description}
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              marginTop: "18px",
              borderTop:
                "1px solid rgba(255,255,255,0.12)",
              paddingTop: "16px",
            }}>
              <p style={{
                ...styles.findingBody,
                textAlign: "left",
                margin: 0,
              }}>
                Frustration, feeling stuck, and returning
                to the same solution cluster together.
                Self-reflection connects to numerous codes.
              </p>
            </div>
          </div>
        </div>

        <figure style={{
          margin: 0,
          minWidth: 0,
        }}>
          <button
            type="button"
            onClick={() => setExpanded(value => !value)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? "Return code map to its original size"
                : "Enlarge the initial code map"
            }
            style={{
              display: "block",
              width: "100%",
              padding: "8px",
              boxSizing: "border-box",
              background: "#ffffff",
              border: "1px solid #656565",
              borderRadius: "8px",
              cursor: "zoom-in",
            }}
          >
            <img
              src={mapPath}
              alt="Initial MAXQDA code map displaying relationships and co-occurrence patterns among qualitative codes"
              style={{
                display: "block",
                width: "100%",
                height: "auto",
              }}
            />
          </button>

          <figcaption style={{
            ...styles.methodFigureCaption,
            textAlign: "center",
            marginTop: "12px",
          }}>
            Initial code map generated in MAXQDA 24.
            Select the figure to enlarge it.
          </figcaption>
        </figure>
      </div>

      {expanded ? (
        <div style={{
          marginTop: "22px",
        }}>
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "12px",
          }}>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              style={{
                ...styles.theoryTabButton,
                ...studyGlassButton(true, "#a9bfe1"),
              }}
            >
              Close enlarged figure
            </button>
          </div>

          <img
            src={mapPath}
            alt="Enlarged original MAXQDA initial code map"
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              background: "#ffffff",
              borderRadius: "8px",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function InitialCodeFrequencyChart() {
  return (
    <div>
      <InitialCodingHeading>
        Example initial codes and their frequencies
      </InitialCodingHeading>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 290px), 1fr))",
        gap: "22px 36px",
      }}>
        {[
          INITIAL_CODE_FREQUENCIES.slice(0, 8),
          INITIAL_CODE_FREQUENCIES.slice(8),
        ].map((group, groupIndex) => (
          <div
            key={groupIndex}
            style={{
              display: "grid",
              alignContent: "start",
              gap: "14px",
            }}
          >
            {group.map(([label, count]) => (
              <div key={label} style={{
                display: "grid",
                gap: "7px",
              }}>
                <div style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: "12px",
                }}>
                  <span style={{
                    ...styles.findingBody,
                    textAlign: "left",
                    margin: 0,
                  }}>
                    {label}
                  </span>

                  <span style={{
                    color: "#a9bfe1",
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: 600,
                    flexShrink: 0,
                  }}>
                    {count}
                  </span>
                </div>

                <div style={{
                  width: "100%",
                  height: "12px",
                  borderRadius: "3px",
                  background:
                    "rgba(255,255,255,0.065)",
                  overflow: "hidden",
                }}>
                  <div style={{
                    width: `${count / 33 * 100}%`,
                    height: "100%",
                    borderRadius: "3px",
                    background:
                      "linear-gradient(90deg, #718daf, #a9bfe1)",
                  }} />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <p style={{
        ...styles.methodFigureCaption,
        textAlign: "left",
        margin: "20px 0 0",
      }}>
        Frequencies are numbers of coded segments
        for the 15 codes shown in the dissertation's
        codebook examples, not numbers of participants.
      </p>
    </div>
  );
}

function InitialCodeDefinitions() {
  return (
    <div>
      <InitialCodingHeading>
        How codes were defined
      </InitialCodingHeading>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
        gap: "16px",
      }}>
        {INITIAL_CODE_DEFINITIONS.map(item => (
          <article
            key={item.title}
            style={{
              ...styles.conceptualStep,
              borderTop: "2px solid #a9bfe1",
              padding: "20px",
              minWidth: 0,
            }}
          >
            <div style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "16px",
              marginBottom: "16px",
            }}>
              <h3 style={{
                ...styles.modelTitle,
                color: "#a9bfe1",
                margin: 0,
                lineHeight: 1.3,
              }}>
                {item.title}
              </h3>

              <span
                title="Number of coded segments"
                style={{
                  color: "#a9bfe1",
                  background:
                    "rgba(169,191,225,0.10)",
                  borderRadius: "5px",
                  padding: "4px 10px",
                  flexShrink: 0,
                  fontSize: "1.15rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {item.count}
              </span>
            </div>

            <p style={{
              ...styles.findingBody,
              textAlign: "left",
              margin: "0 0 14px",
            }}>
              <strong>Definition:</strong>
              {" "}{item.definition}
            </p>

            <p style={{
              ...styles.findingBody,
              textAlign: "left",
              margin: 0,
              color: "#bfb6a5",
            }}>
              <strong>Apply when:</strong>
              {" "}{item.application}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

function InitialCodeCategories() {
  return (
    <div>
      <InitialCodingHeading>
        Nine preliminary categories built from the codes
      </InitialCodingHeading>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
        gap: "14px",
      }}>
        {INITIAL_CODE_CATEGORIES.map(item => (
          <article
            key={item.title}
            style={{
              ...methodologyPanel,
              padding: "18px",
              minWidth: 0,
            }}
          >
            <h3 style={{
              ...styles.modelTitle,
              color: "#a9bfe1",
              margin: "0 0 14px",
              fontSize: "1.02rem",
              lineHeight: 1.35,
            }}>
              {item.title}
            </h3>

            <div style={{
              display: "grid",
              gap: "7px",
            }}>
              {item.codes.map(code => (
                <div
                  key={code}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "7px minmax(0, 1fr)",
                    alignItems: "start",
                    gap: "9px",
                  }}
                >
                  <span style={{
                    color: "#a9bfe1",
                  }}>
                    ·
                  </span>

                  <span style={{
                    ...styles.findingBody,
                    textAlign: "left",
                    margin: 0,
                  }}>
                    {code}
                  </span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <p style={{
        ...styles.methodFigureCaption,
        textAlign: "left",
        margin: "18px 0 0",
      }}>
        These are preliminary inductive categories,
        developed before theory-informed interpretation
        and final theme development.
      </p>
    </div>
  );
}

function InitialCodingEvidence() {
  return (
    <div style={{
      display: "grid",
      gap: "22px",
      marginTop: "8px",
    }}>
      <InitialCodeMap />

      <InitialCodingDivider />

      <InitialCodeFrequencyChart />

      <InitialCodingDivider />

      <InitialCodeDefinitions />

      <InitialCodingDivider />

      <InitialCodeCategories />
    </div>
  );
}


function TheoryCodeCountsTable() {
  const groups = [
    {
      label: "Higher",
      color: "#a8c5a1",
      rows: [
        ["Ethan",   1, 0, 0, 1,  2],
        ["Oliver",  5, 3, 2, 1, 17],
        ["Hannah",  7, 6, 2, 1, 12],
        ["Mike",    5, 1, 1, 2, 26],
        ["Patrick", 2, 2, 1, 2, 25],
        ["Jerry",   5, 4, 1, 0, 12],
      ],
    },
    {
      label: "Lower",
      color: "#d8b475",
      rows: [
        ["Paul",    3, 0, 0, 2, 47],
        ["Sarah",   6, 0, 2, 1, 42],
        ["Taylor", 11, 2, 1, 1, 55],
        ["Alex",   10, 9, 6, 8, 92],
      ],
    },
  ];

  const headings = [
    ["Group"],
    ["Participant"],
    ["Emotion", "Experiences"],
    ["Attentional", "Deployment"],
    ["Cognitive", "Change"],
    ["Response", "Modulation"],
    ["Time taken", "(minutes)"],
  ];

  return (
    <div style={{ marginTop: "8px" }}>
      <h3 style={{
        ...styles.theoryFeatureTitle,
        fontSize: "1.25rem",
        margin: "0 0 18px",
      }}>
        Code counts by strategy
      </h3>

      <div style={{
        ...styles.tableWrap,
        border: "1px solid rgba(255,255,255,0.14)",
        borderRadius: "8px",
        overflowX: "auto",
      }}>
        <table style={{
          width: "100%",
          minWidth: "690px",
          borderCollapse: "collapse",
          fontVariantNumeric: "tabular-nums",
        }}>
          <thead>
            <tr style={{
              background: "rgba(255,255,255,0.065)",
            }}>
              {headings.map((lines, index) => (
                <th
                  key={lines.join(" ")}
                  scope="col"
                  style={{
                    ...styles.th,
                    color: "#ead7a4",
                    padding: "14px 10px",
                    textAlign: index < 2
                      ? "left"
                      : "center",
                    verticalAlign: "middle",
                    lineHeight: 1.3,
                  }}
                >
                  {lines.map(line => (
                    <div key={line}>{line}</div>
                  ))}
                </th>
              ))}
            </tr>
          </thead>

          {groups.map((group, groupIndex) => (
            <tbody key={group.label}>
              {group.rows.map((row, index) => (
                <tr
                  key={row[0]}
                  style={{
                    background: index % 2 === 0
                      ? "rgba(255,255,255,0.025)"
                      : "transparent",
                    borderTop:
                      groupIndex > 0 && index === 0
                        ? "2px solid rgba(201,165,106,0.45)"
                        : "1px solid rgba(255,255,255,0.09)",
                  }}
                >
                  {index === 0 ? (
                    <th
                      scope="rowgroup"
                      rowSpan={group.rows.length}
                      style={{
                        ...styles.td,
                        color: group.color,
                        background: `${group.color}0c`,
                        fontWeight: 600,
                        textAlign: "left",
                        verticalAlign: "top",
                        padding: "14px 10px",
                        borderRight:
                          `1px solid ${group.color}30`,
                      }}
                    >
                      {group.label}
                    </th>
                  ) : null}

                  <th
                    scope="row"
                    style={{
                      ...styles.tdStrong,
                      color: group.color,
                      textAlign: "left",
                      fontWeight: 500,
                      padding: "12px 10px",
                    }}
                  >
                    {row[0]}
                  </th>

                  {row.slice(1).map((value, col) => (
                    <td
                      key={col}
                      style={{
                        ...styles.td,
                        textAlign: "center",
                        padding: "12px 10px",
                        color: "#eee8dc",
                      }}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <p style={{
        ...styles.methodFigureCaption,
        textAlign: "left",
        margin: "14px 0 0",
      }}>
        Code counts represent coded segments, not
        standardized measures of regulatory frequency
        or effectiveness.
      </p>
    </div>
  );
}


function GroupComparisonExampleTable() {
  const groups = [
    {
      label: "Higher mindfulness",
      color: "#a8c5a1",
      participants: [
        {
          name: "Oliver",
          emotions:
            "Frustration, anger, confusion, excitement; confidence followed by doubt.",
          regulation:
            "Redirecting attention, switching assignments, and possible acceptance of difficulty.",
          characteristics:
            "Temporarily disengaging from a frustrating problem and returning later.",
          quotes: [
            "I’m feeling a little bit frustrated.",
            "When I get frustrated with my homework, I will often just switch which class I’m working on. And then I’ll come back to the other class.",
            "I can get frustrated and retry as many times as I needed, but I knew I could figure it out.",
          ],
        },
        {
          name: "Patrick",
          emotions:
            "Frustration associated with difficulty and excessive focus.",
          regulation:
            "Reappraising difficulty, breathing, and temporarily disengaging.",
          characteristics:
            "Combining cognitive change and response modulation.",
          quotes: [
            "It’s also frustrating when I know what a square looks like.",
            "Just sitting there and taking that breath and then letting the frustration go so that you can enter the program again with a clear mind.",
            "This problem is not going to be the life or death of me.",
          ],
        },
      ],
    },
    {
      label: "Lower mindfulness",
      color: "#d8b475",
      participants: [
        {
          name: "Sarah",
          emotions:
            "Frustration, annoyance, confusion, and negative self-evaluation.",
          regulation:
            "Humor as a possible emotion regulation strategy.",
          characteristics:
            "Distraction, repetitive thinking, and unnecessary changes in approach.",
          quotes: [
            "I sucked",
            "Squares aren’t my style. It’s too normal, too boring.",
            "I just keep trying the same thing over and over again",
          ],
        },
        {
          name: "Taylor",
          emotions:
            "Frustration, annoyance, confusion, doubt, and physical discomfort.",
          regulation:
            "Possible acceptance of imperfection, breathing, and prayer.",
          characteristics:
            "Belief in emotional control.",
          quotes: [
            "I’m still determined to get this to finish, but this is annoying.",
            "I just stop and breath.",
            "You have a brain, too, but you also have so much control over how you respond and how you feel and think in any given moment.",
          ],
        },
      ],
    },
  ];

  const headings = [
    "Participant",
    "Emotional experiences and appraisals",
    "Main regulation approaches",
    "Distinctive characteristics",
  ];

  return (
    <div style={{ marginTop: "8px" }}>
      <h3 style={{
        ...styles.theoryFeatureTitle,
        fontSize: "1.25rem",
        margin: "0 0 18px",
      }}>
        Emotional experiences and emotion regulation
        strategies across groups
      </h3>

      <div style={{
        ...styles.tableWrap,
        border: "1px solid rgba(255,255,255,0.14)",
        borderRadius: "8px",
        overflowX: "auto",
      }}>
        <table style={{
          width: "100%",
          minWidth: "680px",
          borderCollapse: "collapse",
          tableLayout: "fixed",
        }}>
          <colgroup>
            <col style={{ width: "12%" }} />
            <col style={{ width: "28%" }} />
            <col style={{ width: "32%" }} />
            <col style={{ width: "28%" }} />
          </colgroup>

          <thead>
            <tr style={{
              background: "rgba(255,255,255,0.065)",
            }}>
              {headings.map(label => (
                <th
                  key={label}
                  scope="col"
                  style={{
                    ...styles.th,
                    color: "#ead7a4",
                    padding: "14px 12px",
                    textAlign: "left",
                    verticalAlign: "middle",
                    whiteSpace: "normal",
                    lineHeight: 1.35,
                  }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          {groups.map(group => (
            <tbody key={group.label}>
              <tr>
                <th
                  colSpan={4}
                  scope="rowgroup"
                  style={{
                    padding: "12px 14px",
                    color: group.color,
                    background: `${group.color}12`,
                    borderTop: `1px solid ${group.color}50`,
                    borderBottom: `1px solid ${group.color}30`,
                    textAlign: "left",
                    fontWeight: 600,
                  }}
                >
                  {group.label}
                </th>
              </tr>

              {group.participants.map((person, index) => (
                <tr
                  key={person.name}
                  style={{
                    background: index % 2 === 0
                      ? "rgba(255,255,255,0.025)"
                      : "transparent",
                    borderBottom:
                      "1px solid rgba(255,255,255,0.09)",
                  }}
                >
                  <th
                    scope="row"
                    style={{
                      ...styles.tdStrong,
                      color: group.color,
                      padding: "16px 12px",
                      textAlign: "left",
                      verticalAlign: "top",
                      fontWeight: 600,
                    }}
                  >
                    {person.name}
                  </th>

                  {[
                    person.emotions,
                    person.regulation,
                    person.characteristics,
                  ].map((summary, column) => (
                    <td
                      key={column}
                      style={{
                        ...styles.td,
                        color: "#eee8dc",
                        padding: "16px 12px",
                        textAlign: "left",
                        verticalAlign: "top",
                        whiteSpace: "normal",
                        overflowWrap: "break-word",
                        lineHeight: 1.45,
                      }}
                    >
                      <div>{summary}</div>

                      <blockquote style={{
                        margin: "14px 0 0",
                        paddingLeft: "10px",
                        borderLeft:
                          `2px solid ${group.color}80`,
                        color: "#bfb6a5",
                        fontSize: "0.9em",
                        fontStyle: "italic",
                        lineHeight: 1.45,
                        textAlign: "left",
                      }}>
                        “{person.quotes[column]}”
                      </blockquote>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <p style={{
        ...styles.methodFigureCaption,
        textAlign: "left",
        margin: "14px 0 0",
      }}>
        Four illustrative cases selected from the
        ten qualitative participants.
      </p>
    </div>
  );
}

function QualitativeAnalysisSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const active =
    QUALITATIVE_ANALYSIS_STAGES[activeIndex];

  return (
    <section
      id="qualitative-data-analysis"
      style={styles.section}
    >
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Phase 2 — Data analysis
        </div>

        <h2 style={styles.h2}>
          From participant experiences to explanatory themes
        </h2>

        <p style={styles.noteLarge}>
          Qualitative data were analyzed using thematic
          analysis in MAXQDA 24, beginning with inductive
          coding and progressing toward theory-informed
          interpretation and mixed-methods integration.
        </p>
      </div>

      <div style={styles.theoryTabsCard}>
        <div style={{
          padding: "18px",
          display: "grid",
          gridTemplateColumns:
            "repeat(6, minmax(0, 1fr))",
          gap: "8px",
        }}>
          {QUALITATIVE_ANALYSIS_STAGES.map(
            (stage, index) => (
              <button
                key={stage.label}
                type="button"
                aria-pressed={activeIndex === index}
                onClick={() => setActiveIndex(index)}
                style={{
                  ...studyGlassButton(
                    activeIndex === index,
                    stage.color
                  ),
                  padding: "9px 4px",
                  minWidth: 0,
                  fontFamily: "inherit",
                  cursor: "pointer",
                  display: "grid",
                  justifyItems: "center",
                  gap: "8px",
                }}
              >
                <span style={{
                  fontSize: "1.45rem",
                  color: stage.color,
                }}>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span style={{
                  fontSize: "0.92rem",
                }}>
                  {stage.label}
                </span>
              </button>
            )
          )}
        </div>

        <div style={{
          padding: "22px",
          borderTop:
            "1px solid rgba(234,215,164,0.15)",
          display: "grid",
          gap: "18px",
        }}>
          <div>
            <div style={{
              ...styles.sectionKicker,
              color: active.color,
            }}>
              Analysis stage {activeIndex + 1}
            </div>

            <h3 style={styles.theoryFeatureTitle}>
              {active.title}
            </h3>

            <p style={styles.noteLarge}>
              {active.description}
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
            gap: "10px",
          }}>
            {active.details.map((detail, index) => (
              <div
                key={detail}
                style={{
                  ...methodologyPanel,
                  display: "flex",
                  gap: "12px",
                  alignItems: "flex-start",
                }}
              >
                <span style={{
                  color: active.color,
                  flexShrink: 0,
                }}>
                  {index + 1}.
                </span>

                <span style={{
                  ...styles.findingBody,
                  textAlign: "left",
                }}>
                  {detail}
                </span>
              </div>
            ))}
          </div>

          {activeIndex === 1 ? (
            <InitialCodingEvidence />
          ) : null}

          {active.label === "Theory" ? (
            <TheoryCodeCountsTable />
          ) : null}

          {active.label === "Group comparison" ? (
            <GroupComparisonExampleTable />
          ) : null}

          <div style={{
            ...methodologyGoldPanel,
            borderLeft: `3px solid ${active.color}`,
          }}>
            <div style={{
              ...styles.sectionKicker,
              color: active.color,
            }}>
              Analytical output
            </div>

            <h3 style={styles.modelTitle}>
              {active.output}
            </h3>
          </div>
        </div>
      </div>

      <div style={{
        ...methodologyPanel,
        marginTop: "18px",
      }}>
        <div style={styles.sectionKicker}>
          Important analytical distinction
        </div>

        <h3 style={styles.theoryFeatureTitle}>
          Problem-solving behavior is not automatically
          emotion regulation
        </h3>

        <p style={styles.findingBody}>
          A change in problem-solving strategy was not
          automatically coded as emotion regulation.
          The interpretation depended on whether the
          participant's response indicated an emotional
          purpose or connection.
        </p>

        <p style={styles.findingBody}>
          Similarly, the frequency of a coded response
          does not by itself establish the importance
          of a theme or the effectiveness of a
          regulation strategy.
        </p>
      </div>
    </section>
  );
}

function QualitativePhaseSection({ data }) {
  const observed = data.qualitative_phase?.observed_dimensions || [
    "emotional tone",
    "emotion regulation strategies",
    "self-talk",
    "cognitive flexibility",
    "task persistence",
    "frustration recovery",
    "problem-solving approach",
  ];

  return (
    <>
      <section
        id="phase-2"
        style={styles.prioritySection}
      >
        <div style={styles.sectionIntro}>
          <div style={styles.sectionKicker}>
            Phase 2 — Qualitative study
          </div>

          <h2 style={styles.h2}>
            Understanding emotion regulation
            during problem solving
          </h2>

          <p style={styles.noteLarge}>
            Following the quantitative phase, the
            qualitative investigation examined how
            students with differing mindfulness traits
            experienced and regulated their emotions
            during problem solving.
          </p>
        </div>


      </section>

      <QualitativeParticipantsSection />

      <QualitativeCollectionSection />

      <QualitativeAnalysisSection />
    </>
  );
}

const PARTICIPANT_DEMOGRAPHICS = [
  {
    key: "gender",
    label: "Gender",
    n: 128,
    items: [
      { label: "Man", count: 88, percent: 69 },
      { label: "Woman", count: 30, percent: 23 },
      { label: "Prefer not to answer", count: 10, percent: 8 },
    ],
  },
  {
    key: "race_ethnicity",
    label: "Race / ethnicity",
    n: 128,
    items: [
      { label: "White", count: 107, percent: 84 },
      { label: "Hispanic or Latino", count: 8, percent: 6 },
      { label: "Asian", count: 1, percent: 1 },
      { label: "Prefer not to answer", count: 12, percent: 9 },
    ],
  },
  {
    key: "age",
    label: "Age",
    n: 128,
    items: [
      { label: "18–20", count: 44, percent: 34 },
      { label: "21–23", count: 73, percent: 57 },
      { label: "24 or older", count: 11, percent: 9 },
    ],
  },
  {
    key: "major",
    label: "Major",
    n: 128,
    items: [
      { label: "Mechanical Engineering", count: 87, percent: 68 },
      { label: "Civil Engineering", count: 19, percent: 15 },
      { label: "Biological Engineering", count: 10, percent: 8 },
      { label: "Prefer not to answer", count: 12, percent: 9 },
    ],
  },
];

const DEMO_PIE_COLORS = [
  "#f2382f",
  "#ff9800",
  "#f7d233",
  "#43a844",
  "#2f86df",
];

function sortedDemographicItems(demographic) {
  return [...demographic.items].sort((a, b) => b.count - a.count);
}

function participantWanderAnimationName(activeKey) {
  const names = {
    gender: "participantWanderGender",
    race_ethnicity: "participantWanderRace",
    age: "participantWanderLevel",
    major: "participantWanderMajor",
  };

  return names[activeKey] || "participantWanderGender";
}

const WANDERING_PERSON_CATEGORY_INDEX_BY_KEY = {
  gender: 0,
  race_ethnicity: 1,
  age: 2,
  major: 3,
};

function participantWrongGroupPosition(person, categoryCount) {
  const centers = participantPileCenters(person.categorySizes || categoryCount);
  const wrongIndex = (person.categoryIndex + 1) % categoryCount;
  return centers[wrongIndex] || centers[0] || { x: 50, y: 50 };
}

function clampPercent(value, min = 8, max = 92) {
  return Math.max(min, Math.min(max, value));
}

function seededUnit(seedText) {
  let hash = 2166136261;

  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  hash += hash << 13;
  hash ^= hash >>> 7;
  hash += hash << 3;
  hash ^= hash >>> 17;
  hash += hash << 5;

  return ((hash >>> 0) % 1000000) / 1000000;
}

function seededIndex(seedText, count) {
  if (!count || count <= 1) return 0;
  return Math.floor(seededUnit(seedText) * count);
}

function participantPileCenters(categoryInfo) {
  const categorySizes = Array.isArray(categoryInfo)
    ? categoryInfo
    : Array.from({ length: categoryInfo }, () => 1);

  const count = categorySizes.length;

  const rows =
    count <= 4
      ? [categorySizes.map((_, index) => index)]
      : [
          categorySizes.map((_, index) => index).slice(0, 3),
          categorySizes.map((_, index) => index).slice(3),
        ];

  const yByRow =
    rows.length === 1
      ? [52]
      : [38, 76];

  const edgePadding = 12;
  const rowGap = 7;
  const availableWidth = 100 - edgePadding * 2;

  const layouts = categorySizes.map(() => ({
    x: 50,
    y: 50,
    slotWidth: 20,
    maxWidth: 18,
    maxHeight: 40,
  }));

  rows.forEach((rowIndexes, rowIndex) => {
    const weights = rowIndexes.map((categoryIndex) =>
      Math.sqrt(Math.max(categorySizes[categoryIndex], 1))
    );

    const gapTotal = rowGap * Math.max(0, rowIndexes.length - 1);
    const availableForSlots = availableWidth - gapTotal;
    const totalWeight = weights.reduce((sum, value) => sum + value, 0) || 1;

    let slots = weights.map((weight) =>
      Math.max(12, (availableForSlots * weight) / totalWeight)
    );

    const slotTotalBeforeScale = slots.reduce((sum, value) => sum + value, 0);

    if (slotTotalBeforeScale + gapTotal > availableWidth) {
      const scale = availableForSlots / slotTotalBeforeScale;
      slots = slots.map((slot) => slot * scale);
    }

    const slotTotal = slots.reduce((sum, value) => sum + value, 0);
    let cursor = edgePadding + (availableWidth - gapTotal - slotTotal) / 2;

    rowIndexes.forEach((categoryIndex, indexInRow) => {
      const slotWidth = slots[indexInRow];

      layouts[categoryIndex] = {
        x: cursor + slotWidth / 2,
        y: yByRow[rowIndex] ?? 52,
        slotWidth,
        maxWidth: Math.max(13, Math.min(slotWidth * 0.9, 38)),
        maxHeight: rows.length === 1 ? 54 : 43,
      };

      cursor += slotWidth + rowGap;
    });
  });

  return layouts;
}


function participantPersonPosition(person, categoryCount) {
  const layouts = participantPileCenters(person.categorySizes || categoryCount);
  const layout = layouts[person.categoryIndex] || { x: 50, y: 50, maxWidth: 26, maxHeight: 42 };

  // Dense participant piles need enough row spacing for the full person glyph
  // to remain visible. A slightly wider grid plus taller vertical spread keeps
  // icons from visually merging into blobs.
  const cols = Math.ceil(Math.sqrt(person.categorySize * 1.65));
  const rows = Math.ceil(person.categorySize / cols);
  const col = person.categoryOffset % cols;
  const row = Math.floor(person.categoryOffset / cols);

  const stepX = cols > 1 ? Math.min(2.65, layout.maxWidth / (cols - 1)) : 0;
  const stepY = rows > 1 ? Math.min(4.25, layout.maxHeight / (rows - 1)) : 0;

  return {
    x: layout.x + (col - (cols - 1) / 2) * stepX,
    y: layout.y + (row - (rows - 1) / 2) * stepY,
  };
}


function buildParticipantPeople(demographic, activeKey, wanderSeed = 0) {
  const people = [];
  const items = sortedDemographicItems(demographic);
  const categorySizes = items.map((item) => item.count);
  const requestedWanderCategory =
    WANDERING_PERSON_CATEGORY_INDEX_BY_KEY[activeKey] ?? 0;
  const wanderCategoryIndex = Math.min(
    requestedWanderCategory,
    Math.max(0, items.length - 1)
  );

  const wanderCategorySize = items[wanderCategoryIndex]?.count || 1;
  const wanderStartOffset = seededIndex(
    `${activeKey}-${wanderSeed}-wander-start`,
    wanderCategorySize
  );
  let wanderEndOffset = seededIndex(
    `${activeKey}-${wanderSeed}-wander-end`,
    wanderCategorySize
  );

  if (wanderCategorySize > 1 && wanderEndOffset === wanderStartOffset) {
    wanderEndOffset =
      (wanderEndOffset + Math.max(1, Math.floor(wanderCategorySize / 3))) %
      wanderCategorySize;
  }

  let wanderer = null;

  items.forEach((item, categoryIndex) => {
    for (let i = 0; i < item.count; i += 1) {
      const basePerson = {
        id: `P${String(people.length + 1).padStart(3, "0")}`,
        categoryIndex,
        categoryOffset: i,
        categorySize: item.count,
        categorySizes,
        categoryLabel: item.label,
        color: DEMO_PIE_COLORS[categoryIndex % DEMO_PIE_COLORS.length],
      };

      const isReservedLandingSlot =
        categoryIndex === wanderCategoryIndex && i === wanderEndOffset;

      if (isReservedLandingSlot) {
        wanderer = {
          ...basePerson,
          id: `WANDER-${activeKey}-${wanderSeed}`,
          isWanderer: true,
          wanderStartOffset,
        };
        continue;
      }

      people.push({
        ...basePerson,
        isWanderer: false,
        wanderStartOffset: null,
      });
    }
  });

  return wanderer ? [...people, wanderer] : people.slice(0, 128);
}


function ParticipantPersonGlyph({ person, categoryCount, activeKey }) {
  const position = participantPersonPosition(person, categoryCount);
  const startPerson =
    person.isWanderer && Number.isFinite(person.wanderStartOffset)
      ? {
          ...person,
          categoryOffset: person.wanderStartOffset,
        }
      : person;
  const startPosition = participantPersonPosition(startPerson, categoryCount);
  const wrongPosition = participantWrongGroupPosition(person, categoryCount);
  const wanderAnimation = participantWanderAnimationName(activeKey);

  const loopOne = {
    x: clampPercent((startPosition.x + wrongPosition.x) / 2 + 11),
    y: clampPercent(Math.min(startPosition.y, wrongPosition.y) - 24, 8, 84),
  };

  const loopTwo = {
    x: clampPercent((startPosition.x + wrongPosition.x) / 2 - 14),
    y: clampPercent(Math.min(startPosition.y, wrongPosition.y) - 36, 8, 84),
  };

  const catchUp = {
    x: clampPercent(position.x * 0.74 + wrongPosition.x * 0.26),
    y: clampPercent(position.y * 0.74 + wrongPosition.y * 0.26),
  };

  return (
    <div
      className={person.isWanderer ? "participant-person-marker participant-wanderer" : "participant-person-marker"}
      style={{
        ...styles.participantPersonMarker,
        left: `${position.x}%`,
        top: `${position.y}%`,
        color: person.color,
        ...(person.isWanderer
          ? {
              "--wander-start-left": `${startPosition.x}%`,
              "--wander-start-top": `${startPosition.y}%`,
              "--wander-final-left": `${position.x}%`,
              "--wander-final-top": `${position.y}%`,
              "--wander-loop-one-left": `${loopOne.x}%`,
              "--wander-loop-one-top": `${loopOne.y}%`,
              "--wander-loop-two-left": `${loopTwo.x}%`,
              "--wander-loop-two-top": `${loopTwo.y}%`,
              "--wander-wrong-left": `${wrongPosition.x}%`,
              "--wander-wrong-top": `${wrongPosition.y}%`,
              "--wander-catch-left": `${catchUp.x}%`,
              "--wander-catch-top": `${catchUp.y}%`,
              zIndex: 4,
              transition: "none",
              animation: `${wanderAnimation} 2300ms cubic-bezier(0.22, 1, 0.36, 1) both`,
              animationDelay: "60ms",
              filter:
                "drop-shadow(0 0 5px rgba(234,215,164,0.55)) drop-shadow(0 1px 1px rgba(0,0,0,0.45))",
            }
          : {}),
      }}
      title={`${person.id}: ${person.categoryLabel}${person.isWanderer ? " — wandering participant" : ""}`}
    >
      <svg
        viewBox="0 0 14 18"
        aria-hidden="true"
        style={styles.participantPersonSvg}
      >
        <circle cx="7" cy="3.8" r="3" fill="currentColor" />
        <path
          d="M 3.1 17 C 3.35 11.2, 4.7 8.3, 7 8.3 C 9.3 8.3, 10.65 11.2, 10.9 17 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}


function ParticipantPeopleField({ demographic, activeKey, wanderSeed }) {
  const people = buildParticipantPeople(demographic, activeKey, wanderSeed);
  const wanderer = people.find((person) => person.isWanderer);
  const landingPosition = wanderer
    ? participantPersonPosition(wanderer, demographic.items.length)
    : null;

  return (
    <div style={styles.participantPeopleCard}>
      <div style={styles.participantPeopleHeader}>
        <h3 style={styles.chartTitle}>128 participants</h3>
        <p style={styles.chartNote}>
          The 128 icons regroup to illustrate the reported demographic percentages. Group sizes are approximate.
        </p>
      </div>

      <div style={styles.participantPeopleField}>
        {wanderer && landingPosition ? (
          <div
            style={{
              ...styles.participantLandingSpot,
              left: `${landingPosition.x}%`,
              top: `${landingPosition.y}%`,
              color: wanderer.color,
            }}
            aria-hidden="true"
          />
        ) : null}

        {people.map((person) => (
          <ParticipantPersonGlyph
            key={person.id}
            person={person}
            categoryCount={demographic.items.length}
            activeKey={activeKey}
          />
        ))}
      </div>
    </div>
  );
}


function ParticipantDemographicChart({ demographic }) {
  const total = demographic.items.reduce((sum, item) => sum + item.percent, 0);

  function svgNum(value) {
    return Number(value).toFixed(4);
  }

  function polarToCartesian(cx, cy, r, angleDegrees) {
    const angleRadians = ((angleDegrees - 90) * Math.PI) / 180;

    return {
      x: cx + r * Math.cos(angleRadians),
      y: cy + r * Math.sin(angleRadians),
    };
  }

  function describeSlice(cx, cy, r, startAngle, endAngle) {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = endAngle - startAngle > 180 ? "1" : "0";

    return [
      `M ${svgNum(cx)} ${svgNum(cy)}`,
      `L ${svgNum(start.x)} ${svgNum(start.y)}`,
      `A ${svgNum(r)} ${svgNum(r)} 0 ${largeArcFlag} 0 ${svgNum(end.x)} ${svgNum(end.y)}`,
      "Z",
    ].join(" ");
  }

  let currentAngle = 0;

  const slices = sortedDemographicItems(demographic).map((item, index) => {
    const angle = total > 0 ? (item.percent / total) * 360 : 0;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    return {
      ...item,
      color: DEMO_PIE_COLORS[index % DEMO_PIE_COLORS.length],
      percent: item.percent,
      path: describeSlice(50, 50, 39, startAngle, endAngle),
    };
  });

  return (
    <div style={styles.participantDemoChartCard}>
      <div style={styles.participantDemoChartHeader}>
        <h3 style={styles.chartTitle}>{demographic.label}</h3>
      </div>

      <div style={styles.participantDemoPieLayout}>
        <div style={styles.participantDemoPieSvgWrap}>
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={`${demographic.label} pie chart`}
            style={styles.participantDemoPieSvg}
          >
            {slices.map((slice) => (
              <path
                key={slice.label}
                d={slice.path}
                fill={slice.color}
                stroke="rgba(16,17,18,0.95)"
                strokeWidth="1.4"
              >
                <title>{`${slice.label}: ${slice.percent}%`}</title>
              </path>
            ))}

            <circle
              cx="50"
              cy="50"
              r="20"
              fill="rgba(16,17,18,0.92)"
              stroke="rgba(255,255,255,0.10)"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div style={styles.participantDemoPieLegend}>
          {slices.map((slice) => (
            <div key={slice.label} style={styles.participantDemoPieLegendRow}>
              <span
                style={{
                  ...styles.participantDemoPieSwatch,
                  background: slice.color,
                }}
              />
              <span style={styles.participantDemoPieLegendLabel}>{slice.label}</span>
              <span style={styles.participantDemoPieLegendValue}>
                {slice.percent}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function ParticipantDemographicsViewer() {
  const [activeKey, setActiveKey] = useState("gender");
  const [wanderSeed, setWanderSeed] = useState(0);

  const activeDemographic =
    PARTICIPANT_DEMOGRAPHICS.find((item) => item.key === activeKey) ||
    PARTICIPANT_DEMOGRAPHICS[0];

  function chooseDemographic(key) {
    setActiveKey(key);
    setWanderSeed((current) => current + 1);
  }

  return (
    <div style={styles.participantDemoWindow}>
      <div style={styles.participantDemoMain}>
        <div style={styles.chartHeader}>
          <h3 style={styles.chartTitle}>Participant demographic profile</h3>
          <p style={styles.chartNote}>
            Select a demographic variable. The pie chart and participant icons regroup to represent that distribution.
          </p>
        </div>

        <div style={styles.participantDemoSingleDisplay}>
          <div
            className="participant-demo-upper-display"
            style={styles.participantDemoUpperDisplay}
          >
            <ParticipantDemographicChart demographic={activeDemographic} />
            <ParticipantPeopleField
              demographic={activeDemographic}
              activeKey={activeKey}
              wanderSeed={wanderSeed}
            />
          </div>

          <div
            className="participant-demo-bottom-controls"
            style={styles.participantDemoBottomControls}
          >
            <div
              className="participant-demo-inline-stats"
              style={styles.participantDemoInlineStats}
            >
              <div style={styles.participantDemoInlineStatNumber}>
                <span style={styles.controlStatVar}>n</span>
                <span style={styles.controlStatEquals}> = </span>
                <span style={styles.controlStatValue}>128</span>
              </div>
              <div style={styles.participantDemoControlNote}>
                Percentages are reported as presented in the dissertation.
              </div>
            </div>

            <div
              className="participant-demo-control-panel"
              style={styles.participantDemoControlPanel}
            >
              {PARTICIPANT_DEMOGRAPHICS.map((item) => {
                const active = item.key === activeKey;

                return (
                  <button
                    key={item.key}
                    className="participant-demo-chip"
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseDemographic(item.key)}
                    style={{
                      ...styles.participantDemoChip,
                      ...studyGlassButton(active),
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



const methodologyPanel = {
  padding: "16px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.035)",
  minWidth: 0,
};

const methodologyGoldPanel = {
  ...methodologyPanel,
  borderColor: "rgba(201,165,106,0.30)",
  background: "rgba(201,165,106,0.065)",
};

const methodologyGrid = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
  gap: "12px",
};

const methodologyCourses = [
  { code: "ENGR 2010", name: "Statics", grade: 3.5 },
  { code: "ENGR 2030", name: "Dynamics", grade: 3.0 },
  {
    code: "ENGR 2140",
    name: "Mechanics of Materials",
    grade: 4.0,
  },
];

function MethodologyHeading({ children }) {
  return (
    <h3
      style={{
        ...styles.theoryFeatureTitle,
        fontSize: "1.3rem",
        margin: "0 0 12px",
      }}
    >
      {children}
    </h3>
  );
}

function ParticipantRecruitmentFlow() {
  const informationGroups = [
    {
      title: "Population",
      items: [
        "Undergraduate engineering students, College of Engineering, Utah State University.",
        "Statics (ENGR 2010), Dynamics (ENGR 2030), and Mechanics of Materials (ENGR 2140).",
        "Core courses involving structured analytical problem solving, typically taken in the second year.",
        "Students aged 18 or older who were currently enrolled in or had completed at least one selected course and consented to the use of their course grades.",
      ],
    },
    {
      title: "Recruitment and incentives",
      items: [
        "Brief in-person classroom announcements and flyers in College of Engineering hallways.",
        "Drawing for six $10 gift cards.",
        "Phase 2 participants received a $30 gift card.",
        "Institutional review board approval was obtained before recruitment, and informed consent was obtained before data collection.",
      ],
    },
  ];

  return (
    <div style={{
      margin: "16px 0 24px",
      display: "grid",
      gap: "18px",
    }}>
      <MethodologyHeading>
        Recruitment and data screening
      </MethodologyHeading>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
        gap: "16px",
      }}>
        {informationGroups.map(group => (
          <article
            key={group.title}
            style={{
              background: "#171819",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "8px",
              padding: "18px 20px",
            }}
          >
            <h3 style={{
              ...styles.modelTitle,
              color: "#ead7a4",
              fontSize: "1.15rem",
              margin: "0 0 14px",
            }}>
              {group.title}
            </h3>

            <ul style={{
              margin: 0,
              paddingLeft: 0,
              listStyle: "none",
              display: "grid",
              gap: "9px",
            }}>
              {group.items.map(item => (
                <li
                  key={item}
                  style={{
                    ...styles.findingBody,
                    textAlign: "justify",
                    textAlignLast: "left",
                    lineHeight: 1.4,
                  }}
                >
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        <div style={{
          flex: "1 1 240px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          background: "#171819",
          border: "1px solid rgba(255,255,255,0.14)",
          borderRadius: "8px",
          padding: "18px 22px",
        }}>
          <div style={{
            fontSize: "3.2rem",
            lineHeight: 1,
            color: "#ead7a4",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}>
            161
          </div>

          <div style={{
            ...styles.findingBody,
            textAlign: "left",
            lineHeight: 1.35,
          }}>
            Survey responses collected
            through Qualtrics
          </div>
        </div>

        <div
          aria-hidden="true"
          style={{
            color: "#c9a56a",
            fontSize: "2rem",
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          →
        </div>

        <div style={{
          flex: "1 1 240px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          background: "rgba(99,171,131,0.055)",
          border: "1px solid rgba(99,171,131,0.65)",
          borderRadius: "8px",
          padding: "18px 22px",
        }}>
          <div style={{
            fontSize: "3.2rem",
            lineHeight: 1,
            color: "#63ab83",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}>
            128
          </div>

          <div style={{
            ...styles.findingBody,
            textAlign: "left",
            lineHeight: 1.35,
          }}>
            Valid responses retained
            for analysis
          </div>
        </div>
      </div>

      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.10)",
        paddingTop: "14px",
      }}>
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "8px",
        }}>
          Screening criteria
        </div>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          columnGap: "24px",
          rowGap: "8px",
          color: "#d8d0c0",
          fontSize: "0.9rem",
          lineHeight: 1.4,
        }}>
          {[
            "Duplicate submissions removed",
            "All 39 FFMQ items completed",
            "At least one course grade submitted",
          ].map(criterion => (
            <span
              key={criterion}
              style={{
                display: "inline-flex",
                alignItems: "baseline",
                gap: "8px",
              }}
            >
              <span style={{ color: "#c9a56a" }}>•</span>
              {criterion}
            </span>
          ))}
        </div>

        <p style={{
          ...styles.methodFigureCaption,
          textAlign: "left",
          margin: "10px 0 0",
        }}>
          33 responses were not retained. Separate exclusion
          counts for each screening criterion were not reported.
        </p>
      </div>
    </div>
  );
}

// --------------------------------------------------
// FFMQ interactive scoring demonstration
// --------------------------------------------------

function FFMQScoringDemo() {
  const [score, setScore] = useState(4);

  const responses = [
    "Never or very rarely true",
    "Rarely true",
    "Sometimes true",
    "Often true",
    "Very often or always true",
  ];

  return (
    <div style={methodologyPanel}>
      <MethodologyHeading>
        How reverse scoring works
      </MethodologyHeading>

      <p style={styles.note}>
        Select a response to compare standard scoring
        with reverse scoring.
      </p>

      <div
        role="group"
        aria-label="Questionnaire response"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "7px",
        }}
      >
        {responses.map((label, index) => {
          const value = index + 1;
          const active = value === score;

          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setScore(value)}
              style={{
                ...styles.theoryTabButton,
                ...(active
                  ? styles.theoryTabButtonActive
                  : {}),
                textAlign: "left",
                borderRadius: "6px",
                padding: "9px 12px",
              }}
            >
              {value} — {label}
            </button>
          );
        })}
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginTop: "18px",
      }}>
        {[
          {
            title: "Standard scoring",
            item: "Item 37",
            value: score,
            color: "#52a7dd",
          },
          {
            title: "Reverse scoring",
            item: "Item 38",
            value: 6 - score,
            color: "#c9a56a",
          },
        ].map(item => (
          <div
            key={item.item}
            style={{
              ...methodologyPanel,
              textAlign: "center",
              borderColor: item.color,
            }}
          >
            <div style={{
              color: item.color,
              fontSize: "0.9rem",
            }}>
              {item.title}
            </div>

            <div style={{
              fontSize: "2.8rem",
              color: item.color,
              margin: "8px 0",
            }}>
              {item.value}
            </div>

            <div style={styles.statLabel}>
              {item.item}
            </div>
          </div>
        ))}
      </div>

      <div
        aria-live="polite"
        style={{
          textAlign: "center",
          color: "#ead7a4",
          fontSize: "1.2rem",
          margin: "16px 0",
        }}
      >
        Reverse score = 6 − {score} = {6 - score}
      </div>

      <p style={styles.methodFigureCaption}>
        Illustrative scoring example, not participant data.
      </p>
    </div>
  );
}

// --------------------------------------------------
// Interactive average grade demonstration
// --------------------------------------------------

function GradeAggregationDemo() {
  const [included, setIncluded] =
    useState([true, true, true]);

  const [grades, setGrades] =
    useState(methodologyCourses.map(c => c.grade));

  const available = grades.filter(
    (_, i) => included[i]
  );

  const average = available.length
    ? available.reduce((sum, v) => sum + v, 0)
      / available.length
    : null;

  function toggleCourse(index) {
    setIncluded(current => {
      if (
        current[index] &&
        current.filter(Boolean).length === 1
      ) {
        return current;
      }

      return current.map(
        (value, i) => i === index ? !value : value
      );
    });
  }

  function updateGrade(index, value) {
    setGrades(current =>
      current.map((grade, i) =>
        i === index ? Number(value) : grade
      )
    );
  }

  return (
    <div style={methodologyPanel}>
      <MethodologyHeading>
        Combining available course grades
      </MethodologyHeading>

      <p style={styles.note}>
        Participants may have completed one, two, or
        three of the selected courses. Their overall
        grade is calculated from the available courses.
      </p>

      <div style={{
        display: "grid",
        gap: "12px",
      }}>
        {methodologyCourses.map((course, index) => (
          <div
            key={course.code}
            style={{
              ...methodologyPanel,
              padding: "12px",
              opacity: included[index] ? 1 : 0.55,
            }}
          >
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              cursor: "pointer",
            }}>
              <input
                type="checkbox"
                checked={included[index]}
                onChange={() => toggleCourse(index)}
                disabled={
                  included[index] &&
                  included.filter(Boolean).length === 1
                }
                style={{
                  accentColor: "#c9a56a",
                  width: "16px",
                  height: "16px",
                }}
              />

              <span style={{ flex: 1 }}>
                {course.name}
              </span>

              <strong style={{
                color: "#ead7a4",
                fontVariantNumeric: "tabular-nums",
              }}>
                {grades[index].toFixed(2)}
              </strong>
            </label>

            <input
              type="range"
              aria-label={`${course.name} illustrative grade`}
              min="0"
              max="4"
              step="0.05"
              value={grades[index]}
              disabled={!included[index]}
              onChange={event =>
                updateGrade(index, event.target.value)
              }
              style={{
                width: "100%",
                accentColor: "#c9a56a",
                marginTop: "12px",
              }}
            />
          </div>
        ))}
      </div>

      <div style={{
        ...methodologyGoldPanel,
        textAlign: "center",
        marginTop: "16px",
      }}>
        <div style={styles.sectionKicker}>
          Overall grade
        </div>

        <div
          aria-live="polite"
          style={{
            fontSize: "2.8rem",
            color: "#ead7a4",
          }}
        >
          {average === null ? "—" : average.toFixed(3)}
        </div>

        <div style={{
          color: "#d8d0c0",
          marginTop: "8px",
        }}>
          ({available.map(v => v.toFixed(2)).join(" + ")})
          {" / "}{available.length}
        </div>
      </div>

      <button
        type="button"
        style={{
          ...styles.theoryTabButton,
          marginTop: "12px",
        }}
        onClick={() => {
          setIncluded([true, true, true]);
          setGrades(methodologyCourses.map(c => c.grade));
        }}
      >
        Reset example
      </button>

      <p style={{
        ...styles.methodFigureCaption,
        marginTop: "12px",
      }}>
        Illustrative 0–4 grade values, not participant data.
      </p>
    </div>
  );
}

// --------------------------------------------------
// Quantitative measurement section
// --------------------------------------------------

function QuantitativeMeasurementSection() {
  const [selected, setSelected] =
    useState("mindfulness");

  return (
    <section id="quantitative-measures" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Phase 1 — Data collection
        </div>

        <h2 style={styles.h2}>
          Measuring mindfulness and performance
        </h2>

        <p style={styles.note}>
          Two principal variables operationalize the
          constructs examined in Research Question 1.
        </p>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        marginTop: 0,
      }}>
        <div
          role="group"
          aria-label="Quantitative measurement variable"
          style={{
            ...styles.theoryTabButtonRow,
            justifyContent: "flex-start",
            borderTop: 0,
            borderBottom:
              "1px solid rgba(234,215,164,0.16)",
          }}
        >
          {[
            ["mindfulness", "Trait mindfulness"],
            ["performance", "Problem-solving performance"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={selected === key}
              onClick={() => setSelected(key)}
              style={{
                ...styles.theoryTabButton,
                ...(selected === key
                  ? styles.theoryTabButtonActive
                  : {}),
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={styles.theorySingleFigureFrame}>
          {selected === "mindfulness" ? (
            <>
              <MethodologyHeading>
                Five Facet Mindfulness Questionnaire
              </MethodologyHeading>

              <p style={styles.note}>
                The FFMQ was developed by Baer et al.
                (2006) to measure the general tendency
                toward mindfulness in everyday life.
                It captures both attentional and
                acceptance-related dimensions of mindfulness.
              </p>

              <div style={{
                ...methodologyGrid,
                margin: "18px 0",
              }}>
                {[
                  ["39", "Questionnaire items"],
                  ["19", "Reverse-scored items"],
                  ["5", "Mindfulness facets"],
                ].map(([value, label]) => (
                  <StatCard
                    key={label}
                    label={label}
                    value={value}
                  />
                ))}
              </div>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "9px",
                marginBottom: "18px",
              }}>
                {MINDFULNESS_FACETS.map(facet => (
                  <span
                    key={facet.key}
                    style={{
                      border: `1px solid ${facet.color}`,
                      color: facet.color,
                      borderRadius: "6px",
                      padding: "7px 10px",
                    }}
                  >
                    {facet.label}
                  </span>
                ))}
              </div>

              <FFMQScoringDemo />

              <p style={{
                ...styles.note,
                marginTop: "16px",
              }}>
                The overall FFMQ score is the principal
                mindfulness variable used in the
                dissertation's correlation analysis.
              </p>
            </>
          ) : (
            <>
              <MethodologyHeading>
                Engineering problem-solving performance
              </MethodologyHeading>

              <p style={styles.note}>
                Performance is operationalized using
                average grades from structured engineering
                problem-solving assignments.
                Participants submitted screenshots of
                their Canvas assignment grades.
              </p>

              <p style={styles.note}>
                Assignment grades were selected instead
                of self-reported competence to provide
                an indicator of actual academic
                problem-solving performance.
              </p>

              <GradeAggregationDemo />

              <p style={{
                ...styles.note,
                marginTop: "16px",
              }}>
                Differences in course content, assignment
                difficulty, and grading practices may affect
                the comparability of grades across courses.
              </p>
            </>
          )}
        </div>
      </div>


    </section>
  );
}

// --------------------------------------------------
// Statistical analysis workflow
// --------------------------------------------------

const QUANTITATIVE_ANALYSIS_STEPS = [
  {
    label: "Data preparation",
    title: "Data screening and scoring",
    description:
      "Screen duplicate responses, verify completeness, reverse-score the 19 negatively keyed FFMQ items, and calculate mindfulness and performance scores.",
    details: [
      "Complete responses to all 39 FFMQ items.",
      "At least one available engineering course grade.",
      "Consistent scoring direction for questionnaire items.",
    ],
  },
  {
    label: "Reliability",
    title: "Internal consistency",
    description:
      "Assess the internal consistency of the five mindfulness facets after reverse scoring.",
    details: [
      "Cronbach’s alpha.",
      "Item-rest correlations.",
      "Cronbach’s alpha if an item is deleted.",
    ],
  },
  {
    label: "Descriptive statistics",
    title: "Describe the two principal variables",
    description:
      "Summarize the distribution and variability of overall mindfulness, the five mindfulness facets, and academic grades.",
    details: [
      "Mean and standard deviation.",
      "Minimum and maximum.",
      "Comparison of course grade distributions.",
    ],
  },
  {
    label: "Assumptions",
    title: "Examine distributions and relationships",
    description:
      "Evaluate distributions and inspect the relationship between overall mindfulness and average grades before selecting the correlation analysis.",
    details: [
      "Histograms and Q–Q plots.",
      "Scatterplot inspection.",
      "Assessment of linearity and potential influential outliers.",
    ],
  },
  {
    label: "Correlation",
    title: "Address Research Question 1",
    description:
      "Examine the direction and strength of the relationship between overall mindfulness and problem-solving performance.",
    details: [
      "Pearson correlation for the linear relationship.",
      "Spearman rank correlation as a complementary analysis.",
      "Statistical significance evaluated at alpha = 0.05.",
    ],
  },
];

function QuantitativeAnalysisWorkflow() {
  const [selected, setSelected] = useState(0);

  const step = QUANTITATIVE_ANALYSIS_STEPS[selected];

  return (
    <div style={{
      ...methodologyPanel,
      marginBottom: "20px",
    }}>
      <MethodologyHeading>
        Statistical analysis procedure
      </MethodologyHeading>

      <p style={styles.note}>
        The quantitative analysis was conducted using
        Jamovi. Select a stage to examine its purpose
        and analytical procedures.
      </p>

      <div
        role="group"
        aria-label="Statistical analysis stage"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "18px",
        }}
      >
        {QUANTITATIVE_ANALYSIS_STEPS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
            style={{
              ...styles.theoryTabButton,
              ...(selected === index
                ? styles.theoryTabButtonActive
                : {}),
            }}
          >
            {index + 1}. {item.label}
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        style={methodologyGoldPanel}
      >
        <MethodologyHeading>
          {step.title}
        </MethodologyHeading>

        <p style={styles.findingBody}>
          {step.description}
        </p>

        <ul style={styles.limitList}>
          {step.details.map(detail => (
            <li key={detail} style={styles.limitItem}>
              {detail}
            </li>
          ))}
        </ul>
      </div>


    </div>
  );
}

function MethodsMeasuresSection() {
  return (
    <section id="participants" style={styles.section}>
      <div style={styles.sectionKicker}>Participants</div>

      <ParticipantRecruitmentFlow />

      <ParticipantDemographicsViewer />
    </section>
  );
}


function RegressionSummary({ rows }) {
  return (
    <div style={styles.regressionGrid}>
      {rows.map((model) => (
        <div key={model.model_name} style={styles.modelCard}>
          <h3 style={styles.modelTitle}>{model.label}</h3>
          <div style={styles.modelMeta}>
            n = {model.n} · R² = {fmt(model.r_squared, 3)} · {model.f_p_label}
          </div>
          <div style={styles.termList}>
            {model.terms.map((term) => (
              <div key={`${model.model_name}-${term.term}`} style={styles.termRow}>
                <span>{term.label}</span>
                <strong>β = {fmt(term.beta, 3)}</strong>
                <em>{term.p_label}</em>
              </div>
            ))}
          </div>
        </div>

            ))}
    </div>
  );
}




const STUDY_CHAPTERS = [
  {
    key: "cover-page",
    label: "Cover page",
    target: "cover-page",
  },
  {
    key: "chapter-1",
    label: "Introduction",
    target: "why-it-matters",
    children: [
      {
        key: "why-it-matters",
        label: "Why it matters",
        target: "why-it-matters",
      },
      {
        key: "key-concepts",
        label: "Key concepts",
        target: "key-concepts",
      },
      {
        key: "research-gap",
        label: "Research Gap",
        target: "research-gap",
      },
      {
        key: "research-questions",
        label: "Research questions",
        target: "research-questions",
      },
    ],
  },
  {
    key: "chapter-2",
    label: "Literature review",
    target: "literature-research",
    children: [
      {
        key: "literature-research",
        label: "Research",
        target: "literature-research",
      },
      {
        key: "conceptual-framework",
        label: "Conceptual framework",
        target: "conceptual-framework",
      },
    ],
  },
  {
    key: "chapter-3",
    label: "Pilot Study",
    target: "pilot-study",
  },
  {
    key: "chapter-4",
    label: "Research Methods",
    children: [
      {
        key: "methodology",
        label: "Methodology",
        target: "methodology",
      },
      {
        key: "research-design",
        label: "Research Design",
        target: "research-design",
      },
      {
        key: "quantitative-phase",
        label: "Phase 1: Quantitative Study",
        children: [
          {
            key: "participants",
            label: "Recruitment and Participants",
            target: "participants",
          },
          {
            key: "quantitative-measures",
            label: "Data Collection",
            target: "quantitative-measures",
          },
          {
            key: "data-analysis",
            label: "Data Analysis",
            target: "data-analysis",
          },
        ],
      },
      {
        key: "qualitative-phase",
        label: "Phase 2: Qualitative Study",
        target: "phase-2",
        children: [
          {
            key: "qualitative-participants",
            label: "Participants",
            target: "qualitative-participants",
          },
          {
            key: "qualitative-data-collection",
            label: "Data Collection",
            target: "qualitative-data-collection",
          },
          {
            key: "qualitative-data-analysis",
            label: "Data Analysis",
            target: "qualitative-data-analysis",
          },
        ],
      },
      {
        key: "research-quality",
        label: "Research Quality",
        target: "research-quality",
      },
      {
        key: "ethical-consideration",
        label: "Ethical Consideration",
        target: "ethical-consideration",
      },
      {
        key: "research-bias",
        label: "Research Bias",
        target: "research-bias",
      },
      {
        key: "limitations",
        label: "Limitation",
        target: "limitations",
      },
    ],
  },
  {
    key: "chapter-5",
    label: "Findings",
    children: [
      {
        key: "rq1",
        label: "RQ1",
        target: "findings",
      },
      {
        key: "rq2",
        label: "RQ2",
        target: "rq2",
        children: [
          {
            key: "rq2-theme-1",
            label: "Theme 1",
            target: "rq2-theme-1",
          },
          {
            key: "rq2-theme-2",
            label: "Theme 2",
            target: "rq2-theme-2",
          },
          {
            key: "rq2-theme-3",
            label: "Theme 3",
            target: "rq2-theme-3",
          },
          {
            key: "rq2-theme-4",
            label: "Theme 4",
            target: "rq2-theme-4",
          },
        ],
      },
      {
        key: "rq3",
        label: "RQ3",
        target: "rq3",
      },
    ],
  },
  {
    key: "chapter-6",
    label: "Discussions",
    target: "discussion",
    children: [
      {
        key: "implications",
        label: "Implications",
        target: "implications",
      },
    ],
  },
  {
    key: "chapter-7",
    label: "Conclusions",
    children: [
      {
        key: "conclusions",
        label: "Conclusions",
        target: "conclusions",
      },
      {
        key: "future-research",
        label: "Recommendations for Future Research",
        target: "future-research",
      },
    ],
  },
];

function flattenStudyChapters(
  items,
  ancestors = []
) {
  return items.flatMap(item => [
    {
      ...item,
      ancestors,
    },
    ...flattenStudyChapters(
      item.children || [],
      [...ancestors, item.key]
    ),
  ]);
}

const STUDY_CHAPTER_NODES =
  flattenStudyChapters(STUDY_CHAPTERS);

function StudyLotusIcon({ isOpen }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      style={styles.sectionNavToggleIcon}
    >
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="7"
        fill="none"
        stroke="none"
      />

      {isOpen ? (
        <g
          transform="translate(32 32) scale(0.82) translate(-32 -32)"
          fill="none"
          stroke="#f3ddb0"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M32 43 C25 35 25 23 32 15 C39 23 39 35 32 43 Z" />
          <path d="M32 43 C22 42 17 35 18 27 C26 28 31 35 32 43 Z" />
          <path d="M32 43 C42 42 47 35 46 27 C38 28 33 35 32 43 Z" />
          <path d="M25 43 C18 42 13 38 12 32 C20 32 25 36 29 42" />
          <path d="M39 43 C46 42 51 38 52 32 C44 32 39 36 35 42" />
        </g>
      ) : (
        <g
          transform="translate(32 32) scale(0.80) translate(-32 -32)"
          fill="none"
          stroke="#f3ddb0"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M32 44 C25 36 25 24 32 16 C39 24 39 36 32 44 Z" />
          <path d="M31 44 C24 39 22 30 25 23 C31 28 34 36 31 44 Z" />
          <path d="M33 44 C40 39 42 30 39 23 C33 28 30 36 33 44 Z" />
          <path d="M24 42 C19 39 18 31 21 27 C26 32 28 38 27 43" />
          <path d="M40 42 C45 39 46 31 43 27 C38 32 36 38 37 43" />
        </g>
      )}
    </svg>
  );
}


function StudySectionMenu() {

  const [isOpen, setIsOpen] = useState(true);

  const [expanded, setExpanded] = useState(
    () => new Set()
  );

  const [activeSection, setActiveSection] =
    useState("cover-page");

  const [availableTargets, setAvailableTargets] =
    useState(() => new Set());

  const activeRef = useRef("cover-page");

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--study-section-nav-width",
      isOpen ? "216px" : "56px"
    );


    return () => {
      document.documentElement.style.removeProperty(
        "--study-section-nav-width"
      );

    };
  }, [isOpen]);

  // Sections become available automatically when their
  // corresponding content is added to the presentation.

  useEffect(() => {
    function refreshTargets() {
      setAvailableTargets(
        new Set(
          STUDY_CHAPTER_NODES
            .filter(item =>
              item.target &&
              document.getElementById(item.target)
            )
            .map(item => item.target)
        )
      );
    }

    refreshTargets();

    const page = document.querySelector(
      ".mindfulness-public-page"
    );

    if (!page) return;

    const observer = new MutationObserver(
      refreshTargets
    );

    observer.observe(page, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["id"],
    });

    return () => observer.disconnect();
  }, []);

  // Identify the current section from its actual position,
  // independently of which chapters are expanded.

  useEffect(() => {
    let frame = null;

    function updateActiveSection() {
      frame = null;

      const readingLine = Math.min(
        180,
        window.innerHeight * 0.25
      );

      const positions = STUDY_CHAPTER_NODES
        .filter(item => item.target)
        .map(item => {
          const element = document.getElementById(
            item.target
          );

          return element
            ? {
                item,
                top: element
                  .getBoundingClientRect().top,
              }
            : null;
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top);

      let current = "cover-page";

      for (const position of positions) {
        if (position.top <= readingLine) {
          current = position.item.key;
        }
      }

      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 4
      ) {
        if (positions.length) {
          current =
            positions[positions.length - 1].item.key;
        }
      }

      if (current === activeRef.current) return;

      activeRef.current = current;
      setActiveSection(current);
    }

    function scheduleUpdate() {
      if (frame !== null) return;

      frame = window.requestAnimationFrame(
        updateActiveSection
      );
    }

    updateActiveSection();

    window.addEventListener(
      "scroll",
      scheduleUpdate,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      scheduleUpdate
    );

    return () => {
      window.removeEventListener(
        "scroll",
        scheduleUpdate
      );

      window.removeEventListener(
        "resize",
        scheduleUpdate
      );

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  function toggleExpanded(key) {
    setExpanded(previous => {
      const next = new Set(previous);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  }

  function scrollToTarget(target) {
    if (
      target === "top" ||
      target === "cover-page"
    ) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    const element =
      document.getElementById(target);

    if (!element) return;

    const top =
      element.getBoundingClientRect().top +
      window.scrollY - 18;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: "smooth",
    });
  }

  function glass(active) {
    if (typeof studyGlassButton === "function") {
      return studyGlassButton(active);
    }

    return {
      borderRadius: "6px",
      background: active
        ? "linear-gradient(155deg, rgba(234,215,164,0.25) 0%, rgba(145,120,75,0.13) 42%, rgba(18,19,21,0.92) 100%)"
        : "linear-gradient(155deg, #292a2c, #1b1c1e)",
      border: active
        ? "1px solid #ead7a4"
        : "1px solid rgba(190,184,172,0.25)",
      boxShadow: active
        ? "inset 0 1px 0 rgba(255,255,255,0.22), 0 0 7px rgba(234,215,164,0.12)"
        : "none",
      color: active ? "#fff" : "#d8d0c0",
    };
  }

  function renderItem(item, depth = 0) {
    const hasChildren =
      Boolean(item.children?.length);

    const isExpanded = expanded.has(item.key);

    const isAvailable =
      availableTargets.has(item.target);

    const isCurrent =
      activeSection === item.key;

    const containsCurrent =
      STUDY_CHAPTER_NODES.some(node =>
        node.key === activeSection &&
        node.ancestors.includes(item.key)
      );

    const highlighted =
      isCurrent || containsCurrent;

    const firstAvailableDescendant =
      hasChildren
        ? STUDY_CHAPTER_NODES.find(node =>
            node.ancestors.includes(item.key) &&
            availableTargets.has(node.target)
          )
        : null;

    const navigationTarget =
      isAvailable
        ? item.target
        : firstAvailableDescendant?.target;

    const disabled = !navigationTarget;

    const buttonStyle = {
      ...styles.sectionNavButton,
      ...glass(highlighted),

      ...(depth > 0 ? {
        border: "1px solid transparent",
        background: highlighted
          ? "linear-gradient(155deg, rgba(234,215,164,0.15) 0%, rgba(145,120,75,0.06) 42%, transparent 100%)"
          : "transparent",
        boxShadow: "none",
      } : {}),

      padding: depth === 0
        ? "9px 8px"
        : "7px 8px",
      fontSize: depth === 0
        ? "0.84rem"
        : "0.76rem",
      lineHeight: 1.25,
      fontWeight: depth === 0 ? 700 : 400,
      color: disabled
        ? "#807b72"
        : depth === 0
          ? "#ead7a4"
          : highlighted
            ? "#fff"
            : "#d8d0c0",
      cursor: disabled
        ? "default"
        : "pointer",
      textAlign: "left",
    };

    return (
      <div
        key={item.key}
        style={{
          display: "grid",
          gap: "5px",
          minWidth: 0,
        }}
      >
        <div style={{
          ...buttonStyle,
          display: "flex",
          alignItems: "stretch",
          gap: 0,
          padding: 0,
          minWidth: 0,
        }}>
          <button
            type="button"
            disabled={disabled}
            aria-current={
              isCurrent
                ? "location"
                : undefined
            }
            title={
              disabled
                ? "Section under development"
                : undefined
            }
            onClick={() => {
              if (navigationTarget) {
                scrollToTarget(navigationTarget);
              }
            }}
            style={{
              ...buttonStyle,
              background: "transparent",
              border: "none",
              boxShadow: "none",
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "6px",
            }}
          >
            <span style={{
              minWidth: 0,
              overflowWrap: "break-word",
            }}>
              {item.label}
            </span>


          </button>

          {hasChildren ? (
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label}`}
              title={`${isExpanded ? "Collapse" : "Expand"} ${item.label}`}
              onClick={() => toggleExpanded(item.key)}
              style={{
                width: "28px",
                flexShrink: 0,
                padding: "0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "transparent",
                border: "none",
                borderRadius: "0 6px 6px 0",
                color: "#c9a56a",
                fontSize: "1rem",
                fontFamily: "inherit",
                cursor: "pointer",
              }}
            >
              {isExpanded ? "▾" : "▸"}
            </button>
          ) : null}
        </div>

        {hasChildren && isExpanded ? (
          <div style={{
            display: "grid",
            gap: "5px",
            marginLeft: "9px",
            paddingLeft: "7px",
            borderLeft: "1px solid transparent",
            minWidth: 0,
          }}>
            {item.children.map(
              child => renderItem(
                child,
                depth + 1
              )
            )}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <nav
      className="study-section-nav"
      data-open={isOpen ? "true" : "false"}
      style={{
        ...styles.sectionNavShell,
        width: isOpen ? "216px" : "56px",
        boxSizing: "border-box",
        gridTemplateRows:
          "auto minmax(0, 1fr)",
      }}
      aria-label="Dissertation chapters"
    >
      <button
        type="button"
        style={{
          ...styles.sectionNavToggle,
          ...glass(isOpen),
        }}
        onClick={() =>
          setIsOpen(current => !current)
        }
        aria-expanded={isOpen}
        aria-label={
          isOpen
            ? "Close chapter menu"
            : "Open chapter menu"
        }
      >
        <StudyLotusIcon isOpen={isOpen} />
      </button>

      {isOpen ? (
        <div style={{
          ...styles.sectionNavPanel,
          overflowY: "auto",
          overflowX: "hidden",
          minHeight: 0,
          scrollbarWidth: "thin",
          scrollbarColor:
            "#655940 transparent",
          paddingRight: "3px",
          alignContent: "start",
        }}>
          <div style={{
            display: "grid",
            gap: "9px",
          }}>
            {STUDY_CHAPTERS.map(
              chapter => renderItem(chapter)
            )}
          </div>
        </div>
      ) : null}
    </nav>
  );
}

const RQ1_FACET_RESULTS = [
  {
    key: "ffmq_observe",
    mean: 3.43,
    sd: 0.58,
    median: 3.44,
    min: 1.50,
    max: 4.88,
  },
  {
    key: "ffmq_describe",
    mean: 3.23,
    sd: 0.79,
    median: 3.13,
    min: 1.25,
    max: 5.00,
  },
  {
    key: "ffmq_act_aware",
    mean: 2.91,
    sd: 0.63,
    median: 2.94,
    min: 1.13,
    max: 4.75,
  },
  {
    key: "ffmq_nonjudge",
    mean: 3.06,
    sd: 0.69,
    median: 3.00,
    min: 1.38,
    max: 5.00,
  },
  {
    key: "ffmq_nonreact",
    mean: 3.41,
    sd: 0.56,
    median: 3.43,
    min: 2.14,
    max: 5.00,
  },
];

const RQ1_FIGURES = {
  mindfulness: {
    image:
      "/images/mindfulness-study/rq1-mindfulness-distribution.png",
    title: "Distribution of overall mindfulness trait scores",
    caption: "",
  },
  grades: {
    image:
      "/images/mindfulness-study/rq1-grade-distribution.png",
    title: "Distribution of overall grades",
    caption: "",
  },
  correlation: {
    image:
      "/images/mindfulness-study/rq1-correlation.png",
    title:
      "Relationship between mindfulness traits and problem-solving performance",
    caption: "",
  },
};

function RQ1ResultsTable({ columns, rows }) {
  const cell = {
    padding: "11px 12px",
    borderBottom: "1px solid rgba(255,255,255,0.10)",
    textAlign: "right",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  };

  return (
    <div
      style={{
        overflowX: "auto",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: "8px",
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "0.95rem",
        }}
      >
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                style={{
                  ...cell,
                  textAlign: index === 0 ? "left" : "right",
                  color: "#ead7a4",
                  background: "rgba(201,165,106,0.07)",
                }}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((value, j) => (
                <td
                  key={j}
                  style={{
                    ...cell,
                    textAlign: j === 0 ? "left" : "right",
                    color: j === 0 ? "#eee8dc" : "#d8d0c0",
                  }}
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RQ1Figure({ figure, onExpand }) {
  return (
    <figure style={{ margin: "18px 0 0" }}>
      <button
        type="button"
        aria-label={`Expand ${figure.title}`}
        onClick={() => onExpand(figure)}
        style={{
          display: "block",
          padding: "12px",
          borderRadius: "8px",
          background: "#fff",
          border: "1px solid rgba(255,255,255,0.15)",
          width: "100%",
          cursor: "zoom-in",
        }}
      >
        <img
          src={figure.image}
          alt={figure.title}
          style={{
            display: "block",
            width: "100%",
            maxHeight: "520px",
            objectFit: "contain",
          }}
        />
      </button>

      <figcaption style={styles.methodFigureCaption}>
        {figure.caption}: {figure.title}
      </figcaption>
    </figure>
  );
}

function RQ1FacetStatistics() {
  const [showTable, setShowTable] = useState(false);

  return (
    <div
      style={{
        ...methodologyPanel,
        marginTop: "18px",
      }}
    >
      <MethodologyHeading>
        Five facets of mindfulness
      </MethodologyHeading>

      <p style={styles.note}>
        Mean facet scores with one-standard-deviation
        intervals. All five facets have 128 observations.
      </p>

      <div style={{ overflowX: "auto" }}>
        <svg
          viewBox="0 0 760 310"
          role="img"
          aria-label="Mean mindfulness facet scores with standard deviation intervals"
          style={{
            width: "100%",
            minWidth: "480px",
            display: "block",
          }}
        >
          {[1, 2, 3, 4, 5].map(tick => {
            const x = 230 + (tick - 1) * 108;

            return (
              <g key={tick}>
                <line
                  x1={x}
                  x2={x}
                  y1="12"
                  y2="264"
                  stroke="rgba(255,255,255,0.10)"
                />

                <text
                  x={x}
                  y="286"
                  textAnchor="middle"
                  fill="#cfc4b1"
                  fontSize="14"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {RQ1_FACET_RESULTS.map((item, i) => {
            const facet = MINDFULNESS_FACETS.find(
              f => f.key === item.key
            );

            const y = 34 + i * 49;

            const scale = value =>
              230 + (value - 1) * 108;

            const low = scale(item.mean - item.sd);
            const high = scale(item.mean + item.sd);
            const center = scale(item.mean);

            return (
              <g key={item.key}>
                <text
                  x="10"
                  y={y + 5}
                  fill={facet.color}
                  fontSize="15"
                >
                  {facet.label}
                </text>

                <line
                  x1={low}
                  x2={high}
                  y1={y}
                  y2={y}
                  stroke={facet.color}
                  strokeWidth="2"
                />

                {[low, high].map((x, j) => (
                  <line
                    key={j}
                    x1={x}
                    x2={x}
                    y1={y - 7}
                    y2={y + 7}
                    stroke={facet.color}
                    strokeWidth="2"
                  />
                ))}

                <circle
                  cx={center}
                  cy={y}
                  r="6"
                  fill={facet.color}
                />

                <text
                  x={center}
                  y={y - 12}
                  fill="#eee8dc"
                  textAnchor="middle"
                  fontSize="13"
                >
                  {item.mean.toFixed(2)}
                </text>
              </g>
            );
          })}

          <line
            x1="230"
            x2="662"
            y1="264"
            y2="264"
            stroke="#847e73"
          />

          <text
            x="446"
            y="307"
            textAnchor="middle"
            fill="#cfc4b1"
            fontSize="14"
          >
            Mindfulness score
          </text>
        </svg>
      </div>

      <p style={styles.methodFigureCaption}>
        Intervals represent standard deviations, not
        confidence intervals.
      </p>

      <button
        type="button"
        aria-expanded={showTable}
        onClick={() => setShowTable(v => !v)}
        style={{
            ...styles.theoryTabButton,
            ...studyGlassButton(showTable),
          }}
      >
        {showTable ? "Hide" : "Show"} descriptive statistics
      </button>

      {showTable ? (
        <div style={{ marginTop: "14px" }}>
          <RQ1ResultsTable
            columns={[
              "Facet", "n", "Mean", "SD",
              "Median", "Min", "Max"
            ]}
            rows={RQ1_FACET_RESULTS.map(item => [
              MINDFULNESS_FACETS.find(
                f => f.key === item.key
              ).label,
              128,
              item.mean.toFixed(2),
              item.sd.toFixed(2),
              item.median.toFixed(2),
              item.min.toFixed(2),
              item.max.toFixed(2),
            ])}
          />
        </div>
      ) : null}
    </div>
  );
}

function RQ1ConfidenceInterval() {
  const scale = r => 45 + (r + 1) * 325;

  return (
    <div style={methodologyPanel}>
      <MethodologyHeading>
        Pearson correlation: 95% confidence interval
      </MethodologyHeading>

      <svg
        viewBox="0 0 740 160"
        role="img"
        aria-label="Pearson correlation 0.37 with 95 percent confidence interval from 0.21 to 0.51"
        style={{
          width: "100%",
          display: "block",
        }}
      >
        <line
          x1={scale(-1)}
          x2={scale(1)}
          y1="110"
          y2="110"
          stroke="#847e73"
        />

        <line
          x1={scale(0)}
          x2={scale(0)}
          y1="12"
          y2="110"
          stroke="#999"
          strokeDasharray="5 5"
        />

        {[-1, -0.5, 0, 0.5, 1].map(value => (
          <g key={value}>
            <line
              x1={scale(value)}
              x2={scale(value)}
              y1="105"
              y2="116"
              stroke="#847e73"
            />

            <text
              x={scale(value)}
              y="136"
              fontSize="14"
              fill="#cfc4b1"
              textAnchor="middle"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}

        <line
          x1={scale(0.21)}
          x2={scale(0.51)}
          y1="64"
          y2="64"
          stroke="#c9a56a"
          strokeWidth="4"
        />

        {[0.21, 0.51].map(value => (
          <g key={value}>
            <line
              x1={scale(value)}
              x2={scale(value)}
              y1="50"
              y2="78"
              stroke="#c9a56a"
              strokeWidth="2"
            />

            <text
              x={scale(value)}
              y="95"
              fontSize="15"
              fill="#cfc4b1"
              textAnchor="middle"
            >
              {value.toFixed(2)}
            </text>
          </g>
        ))}

        <circle
          cx={scale(0.37)}
          cy="64"
          r="8"
          fill="#ead7a4"
        />

        <text
          x={scale(0.37)}
          y="40"
          fontSize="19"
          fill="#ead7a4"
          textAnchor="middle"
        >
          r = .37
        </text>
      </svg>

      <p style={styles.note}>
        The confidence interval excludes zero and
        indicates uncertainty in the estimated
        population correlation.
      </p>
    </div>
  );
}

function RQ1DataConsistency({ points }) {
  const [open, setOpen] = useState(false);

  function readNumeric(value) {
    if (
      value === null ||
      value === undefined ||
      typeof value === "boolean" ||
      String(value).trim() === ""
    ) {
      return null;
    }

    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }

  const pairs = (points || [])
    .map(point => ({
      x: readNumeric(point.values?.ffmq_total),
      y: readNumeric(point.values?.overall_grade),
    }))
    .filter(point =>
      point.x !== null &&
      point.y !== null &&
      point.x >= 1 &&
      point.x <= 5 &&
      point.y >= 0 &&
      point.y <= 4
    );

  const n = pairs.length;

  function stats(values) {
    if (!values.length) return null;

    const mean =
      values.reduce((sum, v) => sum + v, 0) /
      values.length;

    const sd = values.length > 1
      ? Math.sqrt(
          values.reduce(
            (sum, v) => sum + (v - mean) ** 2,
            0
          ) / (values.length - 1)
        )
      : null;

    return { mean, sd };
  }

  function ranks(values) {
    const sorted = values
      .map((value, index) => ({ value, index }))
      .sort((a, b) => a.value - b.value);

    const result = Array(values.length);

    let i = 0;

    while (i < sorted.length) {
      let j = i + 1;

      while (
        j < sorted.length &&
        sorted[j].value === sorted[i].value
      ) {
        j++;
      }

      const rank = (i + 1 + j) / 2;

      for (let k = i; k < j; k++) {
        result[sorted[k].index] = rank;
      }

      i = j;
    }

    return result;
  }

  const xs = pairs.map(p => p.x);
  const ys = pairs.map(p => p.y);

  const xStats = stats(xs);
  const yStats = stats(ys);

  const r = n >= 2 ? pearsonR(pairs) : null;

  const xRanks = ranks(xs);
  const yRanks = ranks(ys);

  const rho = n >= 2
    ? pearsonR(
        xRanks.map((x, i) => ({
          x,
          y: yRanks[i],
        }))
      )
    : null;

  const checks = [
    ["Complete pairs", n, 128, 0],
    ["Mindfulness mean", xStats?.mean, 3.21, 2],
    ["Mindfulness SD", xStats?.sd, 0.44, 2],
    ["Grade mean", yStats?.mean, 3.31, 2],
    ["Grade SD", yStats?.sd, 0.55, 2],
    ["Pearson r", r, 0.37, 2],
    ["Spearman rho", rho, 0.32, 2],
  ].map(([label, actual, expected, digits]) => {
    const available = Number.isFinite(actual);

    const matches =
      available &&
      actual.toFixed(digits) ===
        expected.toFixed(digits);

    return {
      label,
      actual,
      expected,
      digits,
      available,
      matches,
    };
  });

  const allMatch = checks.every(c => c.matches);

  return (
    <div
      style={{
        ...methodologyPanel,
        marginTop: "18px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <div style={styles.sectionKicker}>
            Data consistency
          </div>

          <strong
            style={{
              color: allMatch ? "#63ab83" : "#ead7a4",
            }}
          >
            {allMatch
              ? "Displayed statistics agree with dissertation"
              : "Generated data require verification"}
          </strong>
        </div>

        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(v => !v)}
          style={{
            ...styles.theoryTabButton,
            ...studyGlassButton(open),
          }}
        >
          {open ? "Hide" : "Show"} comparison
        </button>
      </div>

      {open ? (
        <div style={{ marginTop: "16px" }}>
          <RQ1ResultsTable
            columns={[
              "Statistic",
              "Dissertation",
              "Generated data",
              "Agreement"
            ]}
            rows={checks.map(check => [
              check.label,
              check.expected.toFixed(check.digits),
              check.available
                ? check.actual.toFixed(
                    check.digits === 0 ? 0 : 5
                  )
                : "Unavailable",
              check.matches ? "Yes" : "Review",
            ])}
          />

          <p
            style={{
              ...styles.note,
              marginTop: "12px",
            }}
          >
            Statistics are independently calculated
            from the public visualization points and
            compared at the precision reported in the
            dissertation. This is an aggregate consistency
            check, not a complete raw-data audit.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function RQ1DissertationFindings({ data }) {
  const [selected, setSelected] =
    useState("correlation");

  const [distribution, setDistribution] =
    useState("mindfulness");

  const [expandedImage, setExpandedImage] =
    useState(null);

  useEffect(() => {
    if (!expandedImage) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setExpandedImage(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
  }, [expandedImage]);

  const tabs = [
    ["descriptive", "Descriptive statistics"],
    ["reliability", "Reliability"],
    ["normality", "Normality"],
    ["correlation", "Correlation results"],
  ];

  return (
    <div style={{ marginBottom: "24px" }}>
      <div
        style={{
          ...methodologyGoldPanel,
          marginBottom: "18px",
        }}
      >
        <div style={styles.sectionKicker}>
          Answering Research Question 1
        </div>

        <h3 style={styles.theoryFeatureTitle}>
          Moderate positive relationship
        </h3>

        <p style={styles.noteLarge}>
          Students with higher overall mindfulness
          trait scores tended to achieve higher average
          course grades. Considerable variation in
          performance remained among students with
          similar mindfulness scores.
        </p>

        <div style={{
          ...methodologyGrid,
          marginTop: "20px",
        }}>
          <StatCard
            compact
            label="Participants"
            value="128"
            sub="Complete paired observations"
          />

          <StatCard
            compact
            label="Pearson correlation"
            value="0.37"
            sub="p < .001"
          />

          <StatCard
            compact
            label="Spearman correlation"
            value="0.32"
            sub="p < .001"
          />
        </div>
      </div>

      <div style={styles.theoryTabsCard}>
        <div
          role="group"
          aria-label="Dissertation quantitative findings"
          style={{
            ...styles.theoryTabButtonRow,
            justifyContent: "flex-start",
            borderTop: 0,
            borderBottom:
              "1px solid rgba(234,215,164,0.16)",
          }}
        >
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={selected === key}
              onClick={() => setSelected(key)}
              style={{
                ...styles.theoryTabButton,
                ...(selected === key
                  ? styles.theoryTabButtonActive
                  : {}),
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={styles.theorySingleFigureFrame}>
          {selected === "descriptive" ? (
            <>
              <MethodologyHeading>
                Descriptive statistics
              </MethodologyHeading>

              <RQ1ResultsTable
                columns={[
                  "Statistic",
                  "Overall mindfulness",
                  "Average course grade",
                ]}
                rows={[
                  ["N", 128, 128],
                  ["Missing", 0, 0],
                  ["Mean", "3.21", "3.31"],
                  ["Standard deviation", "0.44", "0.55"],
                  ["Median", "3.21", "3.30"],
                  ["Minimum", "2.09", "2.00"],
                  ["Maximum", "4.38", "4.00"],
                ]}
              />

              <RQ1FacetStatistics />
            </>
          ) : null}

          {selected === "reliability" ? (
            <>
              <MethodologyHeading>
                Internal consistency of the FFMQ
              </MethodologyHeading>

              <p style={styles.note}>
                Reliability analysis included all 39
                questionnaire items after recoding the
                reverse-scored items.
              </p>

              <div style={methodologyGrid}>
                <StatCard
                  label="Cronbach’s alpha"
                  value="0.88"
                />

                <StatCard
                  label="McDonald’s omega"
                  value="0.89"
                />
              </div>

              <div
                style={{
                  ...methodologyGoldPanel,
                  marginTop: "18px",
                }}
              >
                <strong>Interpretation</strong>

                <p style={styles.findingBody}>
                  Both coefficients indicate good
                  internal consistency for the overall
                  FFMQ scale in this sample. Reliability
                  alone does not establish construct
                  validity.
                </p>
              </div>
            </>
          ) : null}

          {selected === "normality" ? (
            <>
              <MethodologyHeading>
                Assessment of normality
              </MethodologyHeading>

              <RQ1ResultsTable
                columns={[
                  "Statistic",
                  "Mindfulness",
                  "Grades",
                ]}
                rows={[
                  ["Shapiro–Wilk W", "1.00", "0.92"],
                  ["p-value", ".966", "< .001"],
                  ["Skewness", "0.02", "−0.40"],
                  ["Kurtosis", "−0.10", "−0.83"],
                ]}
              />

              <div
                role="group"
                aria-label="Select variable distribution"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "8px",
                  marginTop: "18px",
                }}
              >
                {[
                  ["mindfulness", "Mindfulness distribution"],
                  ["grades", "Grade distribution"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={distribution === key}
                    onClick={() => setDistribution(key)}
                    style={{
                      ...styles.theoryTabButton,
                      ...(distribution === key
                        ? styles.theoryTabButtonActive
                        : {}),
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <RQ1Figure
                figure={RQ1_FIGURES[distribution]}
                onExpand={setExpandedImage}
              />

              <div
                style={{
                  ...methodologyGoldPanel,
                  marginTop: "16px",
                }}
              >
                <p style={styles.findingBody}>
                  {distribution === "mindfulness"
                    ? "Mindfulness scores were approximately normally distributed. The Shapiro–Wilk test did not identify a significant departure from normality."
                    : "Grades departed from normality and were concentrated toward the upper end of the grading scale. Spearman rank correlation was therefore conducted as a sensitivity analysis."}
                </p>
              </div>
            </>
          ) : null}

          {selected === "correlation" ? (
            <>
              <MethodologyHeading>
                Relationship between mindfulness
                and problem-solving performance
              </MethodologyHeading>

              <RQ1ResultsTable
                columns={[
                  "Correlation method",
                  "Coefficient",
                  "p-value",
                  "N",
                ]}
                rows={[
                  ["Pearson", ".37", "< .001", 128],
                  ["Spearman", ".32", "< .001", 128],
                ]}
              />

              <div style={{ marginTop: "18px" }}>
                <RQ1ConfidenceInterval />
              </div>

              <RQ1Figure
                figure={RQ1_FIGURES.correlation}
                onExpand={setExpandedImage}
              />

              <div
                style={{
                  ...methodologyGoldPanel,
                  marginTop: "18px",
                }}
              >
                <div style={styles.sectionKicker}>
                  Interpretation
                </div>

                <p style={styles.findingBody}>
                  Both Pearson and Spearman correlation
                  identify a statistically significant
                  positive relationship. The agreement
                  between the two methods supports the
                  robustness of the observed association.
                </p>

                <p
                  style={{
                    ...styles.findingBody,
                    marginTop: "12px",
                  }}
                >
                  Squaring the reported Pearson
                  coefficient gives approximately 13.7%
                  shared variance. The relationship
                  does not establish causation or
                  statistical mediation by emotion
                  regulation.
                </p>
              </div>
            </>
          ) : null}


        </div>
      </div>


      {expandedImage ? (
        <div
          style={styles.imageLightbox}
          onClick={() => setExpandedImage(null)}
          role="presentation"
        >
          <div
            style={styles.imageLightboxCard}
            onClick={event => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={expandedImage.title}
          >
            <button
              type="button"
              style={styles.imageLightboxClose}
              onClick={() => setExpandedImage(null)}
              aria-label="Close expanded figure"
            >
              ×
            </button>

            <div
              style={{
                ...styles.imageLightboxImageWrap,
                background: "#fff",
              }}
            >
              <img
                src={expandedImage.image}
                alt={expandedImage.title}
                style={styles.imageLightboxImage}
              />
            </div>

            <div style={styles.imageLightboxCaption}>
              <strong>{expandedImage.title}</strong>
              <span>{expandedImage.caption}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}



function UtahStateEngineeringLogo() {
  return (
    <svg
      viewBox="0 0 620 135"
      role="img"
      aria-label="Utah State University College of Engineering"
      style={{
        display: "block",
        width: "100%",
        height: "auto",
      }}
    >
      <g fill="#f4ecdc">

        <path d="
          M20 8 H76 V20 H69 V88
          Q69 105 96 105
          Q123 105 123 88
          V20 H116 V8 H172 V20 H165
          V89 Q165 125 96 125
          Q27 125 27 89
          V20 H20 Z
        "/>

        <path
          d="
            M25 12 H72 V16 H65 V88
            Q65 110 96 110
            Q127 110 127 88
            V16 H120 V12 H167 V16 H161
            V89 Q161 121 96 121
            Q31 121 31 89 V16 H25 Z
          "
          fill="none"
          stroke="#111213"
          strokeWidth="1.5"
        />

        <path
          d="
            M8 47
            Q96 40 184 47
            L184 90
            Q96 73 8 90 Z
          "
          fill="#111213"
          stroke="#f4ecdc"
          strokeWidth="1.6"
        />

        <text
          x="96"
          y="78"
          textAnchor="middle"
          fontFamily="Arial Black, Arial, sans-serif"
          fontWeight="900"
          fontSize="37"
          textLength="164"
          lengthAdjust="spacingAndGlyphs"
          stroke="#f4ecdc"
          strokeWidth="0.8"
        >
          STATE
        </text>

        <text
          x="172"
          y="118"
          fontFamily="Arial, sans-serif"
          fontSize="11"
        >
          ®
        </text>

        <rect
          x="207"
          y="12"
          width="1.5"
          height="112"
        />

        <text
          x="230"
          y="50"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="700"
          fontSize="29"
          textLength="376"
          lengthAdjust="spacingAndGlyphs"
        >
          College of Engineering
        </text>

        <text
          x="230"
          y="96"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="32"
          textLength="376"
          lengthAdjust="spacingAndGlyphs"
        >
          <tspan fontWeight="800">UtahState</tspan>
          <tspan fontWeight="400">University</tspan>
        </text>

      </g>
    </svg>
  );
}

function DissertationCover() {
  const coverRef = useRef(null);
  const [gestureCount, setGestureCount] = useState(0);

  function beginPresentation() {
    const introduction = document.getElementById(
      "why-it-matters"
    );

    if (!introduction) return;

    introduction.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  useEffect(() => {
    let count = 0;
    let wheelProgress = 0;
    const wheelDistancePerStep = 240;
    let touchStart = null;
    let transitioning = false;
    let transitionTimer = null;

    function isAtCover() {
      return window.scrollY <= 6;
    }

    function isNavigationEvent(event) {
      return Boolean(
        event.target instanceof Element &&
        event.target.closest(".study-section-nav")
      );
    }

    function registerGesture() {
      if (transitioning) return;

      count += 1;
      setGestureCount(count);

      if (count >= 3) {
        transitioning = true;

        beginPresentation();

        transitionTimer = window.setTimeout(() => {
          transitioning = false;
          count = 0;
          wheelProgress = 0;
          setGestureCount(0);
        }, 850);
      }
    }

    function handleWheel(event) {
      if (
        isNavigationEvent(event) ||
        event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      if (transitioning) {
        if (event.cancelable) event.preventDefault();
        return;
      }

      if (!isAtCover()) return;

      // Permit ordinary scrolling if the cover is taller
      // than the screen, so no content becomes inaccessible.
      if (
        coverRef.current &&
        coverRef.current.scrollHeight >
          window.innerHeight + 50
      ) {
        return;
      }

      if (event.cancelable) event.preventDefault();

      // Normalize wheel movement to CSS pixels.
      const deltaScale =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? window.innerHeight
            : 1;

      const delta = event.deltaY * deltaScale;

      // Accumulate signed movement without relying on
      // gaps between trackpad momentum events.
      wheelProgress = Math.max(
        0,
        Math.min(
          wheelDistancePerStep * 3,
          wheelProgress + delta
        )
      );

      const nextCount = Math.min(
        3,
        Math.floor(wheelProgress / wheelDistancePerStep)
      );

      if (nextCount > count) {
        while (count < nextCount && !transitioning) {
          registerGesture();
        }
      } else if (nextCount < count) {
        count = nextCount;
        setGestureCount(count);
      }
    }

    function handleTouchStart(event) {
      if (
        !isAtCover() ||
        isNavigationEvent(event) ||
        event.touches.length !== 1
      ) {
        touchStart = null;
        return;
      }

      if (
        coverRef.current &&
        coverRef.current.scrollHeight >
          window.innerHeight + 50
      ) {
        touchStart = null;
        return;
      }

      touchStart = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
      };
    }

    function handleTouchMove(event) {
      if (!touchStart || event.touches.length !== 1) {
        return;
      }

      const dx =
        event.touches[0].clientX - touchStart.x;

      const dy =
        event.touches[0].clientY - touchStart.y;

      if (Math.abs(dy) > Math.abs(dx)) {
        if (event.cancelable) event.preventDefault();
      }
    }

    function handleTouchEnd(event) {
      if (!touchStart || !event.changedTouches.length) {
        touchStart = null;
        return;
      }

      const dx =
        event.changedTouches[0].clientX - touchStart.x;

      const dy =
        touchStart.y - event.changedTouches[0].clientY;

      if (
        dy > 45 &&
        dy > Math.abs(dx) &&
        isAtCover()
      ) {
        registerGesture();
      }

      touchStart = null;
    }

    function handleTouchCancel() {
      touchStart = null;
    }

    function handleScroll() {
      if (
        !isAtCover() &&
        !transitioning &&
        (count !== 0 || wheelProgress !== 0)
      ) {
        count = 0;
        wheelProgress = 0;
        setGestureCount(0);
      }
    }

    window.addEventListener(
      "wheel",
      handleWheel,
      { passive: false }
    );

    window.addEventListener(
      "touchstart",
      handleTouchStart,
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      handleTouchMove,
      { passive: false }
    );

    window.addEventListener(
      "touchend",
      handleTouchEnd,
      { passive: true }
    );

    window.addEventListener(
      "touchcancel",
      handleTouchCancel
    );

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchCancel);
      window.removeEventListener("scroll", handleScroll);

      if (transitionTimer !== null) {
        window.clearTimeout(transitionTimer);
      }
    };
  }, []);

  const coverLabel = {
    color: "#c9a56a",
    textTransform: "uppercase",
    letterSpacing: "0.17em",
    fontSize: "0.85rem",
  };

  const coverRule = {
    width: "64px",
    height: "1px",
    background: "#c9a56a",
    margin: "12px auto 0",
  };

  return (
    <section
      id="cover-page"
      ref={coverRef}
      className="dissertation-cover"
      aria-label="Dissertation defense cover page"
    >
      <div>
        <div style={{
          ...coverLabel,
          fontSize: "1.05rem",
          letterSpacing: "0.22em",
        }}>
          Dissertation Defense
        </div>

        <div style={coverRule} />
      </div>

      <h1 className="dissertation-cover-title">
        The Role of Emotion Regulation in the
        Relationship Among Mindfulness Traits and
        Problem-Solving Performance in Undergraduate
        Engineering Students
      </h1>

      <div>
        <div style={{
          ...coverLabel,
          marginBottom: "8px",
          textTransform: "none",
          letterSpacing: "0.05em",
        }}>
          by
        </div>

        <div style={{
          color: "#ead7a4",
          fontSize: "clamp(1.7rem, 2.8vw, 2.5rem)",
          lineHeight: 1.1,
          marginBottom: "12px",
        }}>
          Vanessa Tran
        </div>


      </div>

      <div>
        <div style={coverLabel}>
          Advisor
        </div>

        <div style={{
          color: "#eee8dc",
          fontSize: "1.25rem",
          marginTop: "9px",
        }}>
          Cassandra McCall, Ph.D.
        </div>
      </div>

      <div style={{
        width: "100%",
        maxWidth: "760px",
      }}>
        <div style={{
          ...coverLabel,
          marginBottom: "16px",
        }}>
          Committee Members
        </div>

        <div className="dissertation-cover-committee">
          {[
            "Oenardi Lawanto, Ph.D.",
            "Yashin Brijmohan, Ph.D.",
            "Mario Suárez, Ph.D.",
            "Joana Franco, Ph.D.",
          ].map(name => (
            <div
              key={name}
              style={{
                color: "#eee8dc",
                fontSize: "clamp(1rem, 1.5vw, 1.15rem)",
                lineHeight: 1.35,
              }}
            >
              {name}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{
          ...coverRule,
          margin: "0 auto 18px",
        }} />

        <div style={{
          color: "#eee8dc",
          fontSize: "clamp(1.4rem, 2.4vw, 2rem)",
          lineHeight: 1.2,
        }}>
          Utah State University
        </div>

        <div style={{
          color: "#d8d0c0",
          marginTop: "7px",
          fontSize: "1.05rem",
        }}>
          Logan, Utah
        </div>

        <div style={{
          color: "#ead7a4",
          marginTop: "12px",
          fontSize: "1.15rem",
        }}>
          November 30, 2026
        </div>
      </div>

      <button
        type="button"
        onClick={beginPresentation}
        aria-label="Begin dissertation presentation"
        style={{
          background: "transparent",
          border: "1px solid transparent",
          color: "#a99d8d",
          cursor: "pointer",
          fontFamily: "inherit",
          padding: "10px 18px",
          fontSize: "0.85rem",
        }}
      >
        <div style={{ opacity: 0.5 }}>Scroll to begin</div>

        <div
          aria-hidden="true"
          style={{
            display: "flex",
            gap: "5px",
            justifyContent: "center",
            margin: "10px 0 4px",
          }}
        >
          {[0, 1, 2].map(index => (
            <span
              key={index}
              style={{
                width: "5px",
                height: "5px",
                borderRadius: "50%",
                background: index < gestureCount
                  ? "#ead7a4"
                  : "rgba(201,165,106,0.24)",
              }}
            />
          ))}
        </div>

        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          aria-hidden="true"
          style={{
            color: "#c9a56a",
            display: "block",
            margin: "0 auto",
          }}
        >
          <path
            d="M6 5 L12 11 L18 5 M6 12 L12 18 L18 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="dissertation-cover-logo-wrap">
        <UtahStateEngineeringLogo />
      </div>
    </section>
  );
}



function ResearchIntegrityRows({ rows }) {
  return (
    <div style={{
      display: "grid",
      gap: "0",
    }}>
      {rows.map(([label, description], index) => (
        <div
          key={label}
          style={{
            display: "grid",
            gridTemplateColumns:
              "minmax(140px, 28%) minmax(0, 1fr)",
            alignItems: "start",
            gap: "22px",
            padding: "14px 0",
            borderTop: index === 0
              ? "none"
              : "1px solid rgba(255,255,255,0.09)",
          }}
        >
          <h3 style={{
            ...styles.modelTitle,
            margin: 0,
            color: "#ead7a4",
            lineHeight: 1.3,
          }}>
            {label}
          </h3>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
            margin: 0,
          }}>
            {description}
          </p>
        </div>
      ))}
    </div>
  );
}

function ResearchIntegrityHeading({ children }) {
  return (
    <h3 style={{
      ...styles.modelTitle,
      color: "#ead7a4",
      fontSize: "1.12rem",
      margin: "0 0 12px",
      fontWeight: 600,
    }}>
      {children}
    </h3>
  );
}

function ResearchIntegrityDivider() {
  return (
    <div aria-hidden="true" style={{
      height: "1px",
      background: "rgba(255,255,255,0.12)",
      margin: "22px 0",
    }} />
  );
}

function ResearchQualitySection() {
  const criteria = [
    {
      title: "Reliability and validity",
      description:
        "Established FFMQ-39 instrument, data screening, and comparison of Pearson and Spearman correlations.",
    },
    {
      title: "Credibility and analytical rigor",
      description:
        "Multiple data collection methods, systematic coding, additional analysis by a PhD researcher, and examination of exceptions.",
    },
    {
      title: "Transparency and dependability",
      description:
        "Documented coding and theme development, supported by original participant quotations.",
    },
    {
      title: "Resonance",
      description:
        "Participants’ own words and connections between puzzle solving and engineering coursework.",
    },
    {
      title: "Originality and usefulness",
      description:
        "Exploring emotion regulation as a potential explanatory mechanism, with implications for engineering instruction.",
    },
    {
      title: "Mixed-methods integration",
      description:
        "Connected sampling, participant-level comparisons, and joint displays. No causal mediation claimed.",
    },
  ];

  return (
    <section
      id="research-quality"
      style={styles.section}
    >
      <div style={styles.sectionIntro}>
        <h2 style={styles.h2}>
          Research Quality
        </h2>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        padding: "18px",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
          gap: "14px",
        }}>
          {criteria.map((item, index) => (
            <article
              key={item.title}
              style={{
                ...methodologyPanel,
                padding: "18px",
                minWidth: 0,
                textAlign: "left",
              }}
            >
              <div style={{
                display: "flex",
                alignItems: "baseline",
                gap: "12px",
                marginBottom: "12px",
              }}>
                <span style={{
                  color: "#d8b475",
                  fontVariantNumeric: "tabular-nums",
                  fontSize: "1.05rem",
                }}>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h3 style={{
                  ...styles.modelTitle,
                  color: "#d8b475",
                  margin: 0,
                  fontSize: "1.05rem",
                  textAlign: "left",
                }}>
                  {item.title}
                </h3>
              </div>

              {index === 0 ? (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                  marginBottom: "16px",
                }}>
                  {[
                    ["0.88", "Cronbach’s α"],
                    ["0.89", "McDonald’s ω"],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      style={{
                        background: "rgba(168,197,161,0.06)",
                        border: "1px solid rgba(168,197,161,0.18)",
                        borderRadius: "6px",
                        padding: "12px",
                      }}
                    >
                      <div style={{
                        color: "#a8c5a1",
                        fontSize: "2rem",
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1.1,
                        marginBottom: "6px",
                      }}>
                        {value}
                      </div>

                      <div style={{
                        color: "#bfb6a5",
                        fontSize: "0.9rem",
                      }}>
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <p style={{
                ...styles.findingBody,
                textAlign: "left",
                lineHeight: 1.5,
                margin: 0,
              }}>
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <p style={{
          ...styles.methodFigureCaption,
          textAlign: "left",
          margin: "16px 0 0",
        }}>
          Research quality frameworks: Tracy (2010);
          Fetters et al. (2013).
        </p>
      </div>
    </section>
  );
}



function ResearchEthicsSection() {
  const items = [
    [
      "Informed consent",
      "Voluntary participation, informed consent, and the right to withdraw without penalty.",
    ],
    [
      "Confidentiality",
      "Pseudonyms, restricted data access, and no recording of participants’ faces.",
    ],
    [
      "Participant well-being",
      "Participants could stop the activity, request hints, or limit personal disclosures.",
    ],
    [
      "Compensation",
      "Phase 1: drawing for six $10 gift cards. Phase 2: $30 gift card. Compensation was independent of performance.",
    ],
    [
      "Ethical reporting",
      "Nonjudgmental group classifications and context-sensitive interpretations.",
    ],
  ];

  return (
    <section
      id="ethical-consideration"
      style={styles.section}
    >
      <div style={styles.sectionIntro}>
        <h2 style={styles.h2}>
          Ethical Consideration
        </h2>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        padding: "18px",
        display: "grid",
        gap: "16px",
      }}>
        <div style={{
          ...methodologyGoldPanel,
          padding: "18px",
          textAlign: "left",
        }}>
          <div style={{
            ...styles.sectionKicker,
            color: "#d8b475",
          }}>
            Utah State University — IRB Approval
          </div>

          <div style={{
            color: "#ead7a4",
            fontSize: "2rem",
            fontVariantNumeric: "tabular-nums",
            marginTop: "8px",
          }}>
            #15967
          </div>
        </div>

        <div style={{
          ...methodologyPanel,
          padding: "6px 18px",
        }}>
          {items.map(([title, description], index) => (
            <div
              key={title}
              style={{
                display: "grid",
                gridTemplateColumns:
                  "30px minmax(0, 1fr)",
                gap: "12px",
                padding: "14px 0",
                borderBottom:
                  index < items.length - 1
                    ? "1px solid rgba(255,255,255,0.10)"
                    : "none",
              }}
            >
              <span style={{
                color: "#d8b475",
                fontVariantNumeric: "tabular-nums",
              }}>
                {String(index + 1).padStart(2, "0")}
              </span>

              <div>
                <h3 style={{
                  ...styles.modelTitle,
                  color: "#ead7a4",
                  fontSize: "1.05rem",
                  margin: "0 0 6px",
                  textAlign: "left",
                }}>
                  {title}
                </h3>

                <p style={{
                  ...styles.findingBody,
                  margin: 0,
                  textAlign: "left",
                  lineHeight: 1.45,
                }}>
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ResearchBiasSection() {
  const items = [
    [
      "Selection",
      "Voluntary participation and availability.",
      "Interpret findings within the selected sample.",
    ],
    [
      "Response",
      "Self-report, social desirability, and observation effects.",
      "Triangulate think-aloud data, interviews, and field notes.",
    ],
    [
      "Researcher",
      "Potential confirmation bias toward mindfulness.",
      "Use inductive coding, disconfirming evidence, and second-researcher analysis.",
    ],
    [
      "Measurement",
      "Grades and code counts are indirect indicators.",
      "Prioritize the content and context of qualitative evidence.",
    ],
    [
      "Interpretation",
      "Mistaking correlation for causation.",
      "Keep conclusions within the research design and evidence.",
    ],
  ];

  const cellStyle = {
    ...styles.td,
    textAlign: "left",
    verticalAlign: "top",
    whiteSpace: "normal",
    lineHeight: 1.4,
    padding: "12px 16px",
  };

  return (
    <section id="research-bias" style={styles.section}>
      <div style={styles.sectionIntro}>
        <h2 style={styles.h2}>Research Bias</h2>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        padding: "18px",
      }}>
        <div style={{
          ...styles.tableWrap,
          border: "1px solid rgba(255,255,255,0.14)",
          borderRadius: "8px",
          overflowX: "auto",
        }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
            minWidth: "540px",
          }}>
            <colgroup>
              <col style={{ width: "18%" }} />
              <col style={{ width: "37%" }} />
              <col style={{ width: "45%" }} />
            </colgroup>

            <thead>
              <tr style={{
                background: "rgba(255,255,255,0.065)",
              }}>
                {["Bias", "Concern", "Response"].map(label => (
                  <th
                    key={label}
                    scope="col"
                    style={{
                      ...styles.th,
                      color: "#ead7a4",
                      textAlign: "left",
                      whiteSpace: "normal",
                      padding: "12px 16px",
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {items.map(([title, concern, response], index) => (
                <tr
                  key={title}
                  style={{
                    background: index % 2 === 0
                      ? "rgba(255,255,255,0.025)"
                      : "transparent",
                    borderTop:
                      "1px solid rgba(255,255,255,0.10)",
                  }}
                >
                  <th scope="row" style={{
                    ...cellStyle,
                    color: "#d8b475",
                    fontWeight: 600,
                  }}>
                    {title}
                  </th>

                  <td style={{
                    ...cellStyle,
                    color: "#eee8dc",
                  }}>
                    {concern}
                  </td>

                  <td style={{
                    ...cellStyle,
                    color: "#eee8dc",
                  }}>
                    {response}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}



const RQ2_THEME_OVERVIEW = [
  {
    number: 1,
    title: "Emotional experiences and appraisals",
    question: "What students experience",
  },
  {
    number: 2,
    title: "Emotional and metacognitive awareness",
    question: "What students recognize",
  },
  {
    number: 3,
    title: "Emotion regulation strategies",
    question: "How students respond",
  },
  {
    number: 4,
    title: "Maintaining engagement and adapting approaches",
    question: "How students continue solving problems",
  },
];

function RQ2Introduction() {
  return (
    <section id="rq2" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          RQ2 — Qualitative findings
        </div>

        <h2 style={styles.h2}>
          Emotion regulation during problem solving
        </h2>

        <p style={styles.noteLarge}>
          How do undergraduate engineering students with
          differing mindfulness traits regulate their
          emotions during problem-solving activities?
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
        gap: "24px",
        margin: "26px 0",
      }}>
        {RQ2_THEME_OVERVIEW.map(theme => (
          <div key={theme.number} style={{
            borderTop: "1px solid rgba(201,165,106,0.4)",
            paddingTop: "14px",
          }}>
            <div style={{
              fontSize: "1.8rem",
              color: "#c9a56a",
              marginBottom: "8px",
            }}>
              {theme.number}
            </div>

            <h3 style={{
              ...styles.modelTitle,
              margin: "0 0 8px",
              lineHeight: 1.3,
            }}>
              {theme.title}
            </h3>

            <p style={{
              ...styles.findingBody,
              textAlign: "left",
            }}>
              {theme.question}
            </p>
          </div>
        ))}
      </div>

      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.12)",
        paddingTop: "20px",
      }}>
        <p style={{
          ...styles.noteLarge,
          color: "#ead7a4",
          fontSize: "1.15rem",
          lineHeight: 1.5,
        }}>
          Students with higher and lower mindfulness traits
          experienced similar emotions during problem solving
          but differed in how they responded to these experiences.
        </p>

        <p style={styles.noteLarge}>
          Participants in both groups demonstrated emotional
          and metacognitive awareness. Those in the higher
          mindfulness group generally applied regulation
          strategies more deliberately and adjusted their
          problem-solving approaches more readily when
          encountering difficulties.
        </p>
      </div>
    </section>
  );
}

const RQ2_EMOTIONAL_QUOTES = [
  {
    group: "higher",
    participant: "Ethan",
    emotion: "Excitement",
    quote: "It was exciting.",
  },
  {
    group: "higher",
    participant: "Oliver",
    emotion: "Anger",
    quote:
      "I don’t like this one. This piece specifically is making me angry.",
  },
  {
    group: "lower",
    participant: "Paul",
    emotion: "Frustration",
    quote: "I’m starting to feel frustrated.",
  },
  {
    group: "lower",
    participant: "Taylor",
    emotion: "Annoyance",
    quote:
      "I’m still determined to get this to finish, but this is annoying.",
  },
];

function RQ2EmotionMatrix({ group }) {
  const gold = "#c9a56a";
  const boxStroke = "rgba(201,165,106,0.42)";
  const boxFill = "rgba(201,165,106,0.06)";
  const primaryText = "#eadfbe";
  const secondaryText = "#b9b0a2";

  const cells = [
    {
      x: 110,
      y: 55,
      lines: group === "higher"
        ? ["Frustration", "Anger", "Anxiety"]
        : ["Frustration", "Annoyance"],
    },
    {
      x: 490,
      y: 55,
      lines: group === "lower"
        ? ["Excitement"]
        : ["Excitement", "Enjoyment"],
    },
    {
      x: 110,
      y: 190,
      lines: [
        "No clear evidence",
        "e.g. boredom or hopelessness",
      ],
    },
    {
      x: 490,
      y: 190,
      lines: group === "lower"
        ? ["Not identified"]
        : ["Satisfaction", "Potentially deactivating"],
    },
  ];

  return (
    <svg
      viewBox="0 0 900 330"
      role="img"
      aria-label="Achievement emotion matrix classified by valence and activation"
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        fontFamily: "Times New Roman, Times, serif",
      }}
    >
      <text
        x="295"
        y="30"
        fill="#d8d0c0"
        fontSize="25"
        textAnchor="middle"
      >
        Negative valence
      </text>

      <text
        x="675"
        y="30"
        fill="#d8d0c0"
        fontSize="25"
        textAnchor="middle"
      >
        Positive valence
      </text>

      <text
        x="57"
        y="115"
        transform="rotate(-90 57 115)"
        fill={gold}
        fontSize="25"
        textAnchor="middle"
      >
        Activating
      </text>

      <text
        x="57"
        y="250"
        transform="rotate(-90 57 250)"
        fill={gold}
        fontSize="25"
        textAnchor="middle"
      >
        Deactivating
      </text>

      {cells.map(cell => {
        const lineCount = cell.lines.length;
        const lineStep = 28;
        const centerY = cell.y + 60;

        return (
          <g key={`${cell.x}-${cell.y}`}>
            <rect
              x={cell.x}
              y={cell.y}
              width="365"
              height="120"
              rx="6"
              fill={boxFill}
              stroke={boxStroke}
            />

            {cell.lines.map((line, index) => {
              const muted =
                line === "No clear evidence" ||
                line === "Not identified" ||
                line.startsWith("e.g.") ||
                line === "Potentially deactivating";

              const fontSize = muted
                ? 19
                : 23;

              return (
                <text
                  key={line}
                  x={cell.x + 182.5}
                  y={
                    centerY +
                    (index - (lineCount - 1) / 2) * lineStep
                  }
                  fill={muted ? secondaryText : primaryText}
                  fontSize={fontSize}
                  fontWeight={400}
                  dominantBaseline="middle"
                  textAnchor="middle"
                >
                  {line}
                </text>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function RQ2EmotionalExperiences() {
  const quotes = RQ2_EMOTIONAL_QUOTES;

  return (
    <div style={{
      ...styles.theoryTabsCard,
      marginTop: "20px",
    }}>
      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
        gap: "16px",
        padding: "16px",
        alignItems: "stretch",
      }}>
        {[
          ["higher", "Higher mindfulness", "#8fbca0"],
          ["lower", "Lower mindfulness", "#c9a56a"],
        ].map(([key, label, color]) => (
          <div
            key={key}
            style={{
              ...styles.theorySingleFigureFrame,
              border: `1px solid ${color}55`,
              borderRadius: "8px",
              padding: "14px 6px 8px",
              minWidth: 0,
            }}
          >
            <h3 style={{
              ...styles.modelTitle,
              color,
              fontSize: "1.15rem",
              textAlign: "center",
              margin: "4px 0 16px",
            }}>
              {label}
            </h3>

            <RQ2EmotionMatrix group={key} />
          </div>
        ))}
      </div>

      <div style={{
        padding: "22px",
        borderTop: "1px solid rgba(255,255,255,0.10)",
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
        gap: "22px 30px",
      }}>
        {quotes.map(item => (
          <div key={item.participant}>
            <div style={{
              color: item.group === "higher"
                ? "#8fbca0"
                : "#c9a56a",
              fontSize: "0.85rem",
              marginBottom: "7px",
            }}>
              {item.emotion} ·
              {" "}
              {item.group === "higher"
                ? "Higher mindfulness"
                : "Lower mindfulness"}
            </div>

            <blockquote style={{
              margin: "0 0 8px",
              color: "#eee8dc",
              fontSize: "1.05rem",
              lineHeight: 1.4,
              fontStyle: "italic",
              textAlign: "left",
            }}>
              “{item.quote}”
            </blockquote>

            <div style={{
              ...styles.note,
              textAlign: "right",
            }}>
              — {item.participant}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RQ2EmotionCodeComparison() {
  return (
    <div style={{ margin: "24px 0" }}>
      <h3 style={{
        ...styles.modelTitle,
        marginBottom: "18px",
      }}>
        Emotional experience codes
      </h3>

      {[
        {
          label: "Higher mindfulness",
          value: 4.17,
          color: "#63ab83",
        },
        {
          label: "Lower mindfulness",
          value: 7.50,
          color: "#c9a56a",
        },
      ].map(item => (
        <div key={item.label} style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(120px, 24%) minmax(0, 1fr) 58px",
          alignItems: "center",
          gap: "18px",
          marginBottom: "14px",
        }}>
          <span style={{
            color: "#eee8dc",
          }}>
            {item.label}
          </span>

          <div style={{
            height: "22px",
            background: "rgba(255,255,255,0.06)",
            borderRadius: "4px",
            overflow: "hidden",
          }}>
            <div style={{
              height: "100%",
              width: `${item.value / 7.5 * 100}%`,
              background: item.color,
              borderRadius: "4px",
            }} />
          </div>

          <strong style={{
            color: item.color,
            textAlign: "right",
            fontVariantNumeric: "tabular-nums",
          }}>
            {item.value.toFixed(2)}
          </strong>
        </div>
      ))}

      <p style={{
        ...styles.methodFigureCaption,
        margin: "8px 0 14px",
      }}>
        Mean emotional experience code count per participant
      </p>

      <p style={styles.noteLarge}>
        The lower-mindfulness group had a higher mean
        emotional experience code count, but participants
        in this group also spent longer on the puzzle.
        Code counts cannot establish differences in
        emotional frequency or intensity.
      </p>
    </div>
  );
}

const RQ2_APPRAISAL_EVIDENCE = {
  control: [
    {
      participant: "Oliver",
      group: "higher",
      quote: "Now that I’m actually doing it, I don’t think I can.",
      interpretation:
        "Initial confidence was challenged by unexpected difficulty.",
    },
    {
      participant: "Mike",
      group: "higher",
      quote: "My confidence started going down a little bit.",
      interpretation:
        "Perceived control decreased during problem solving.",
    },
    {
      participant: "Alex",
      group: "lower",
      quote: "I’m not good at the square.",
      interpretation:
        "Difficulty accompanied a negative evaluation of personal ability.",
    },
    {
      participant: "Taylor",
      group: "lower",
      quote:
        "I feel like there’s not enough surface area here for a perfect square.",
      interpretation:
        "Uncertainty about whether the task could be completed.",
    },
  ],
  value: [
    {
      participant: "Hannah",
      group: "higher",
      quote:
        "I mean, when I finished it, I was like, oh, that was fun. I enjoyed doing that.",
      interpretation:
        "Enjoyment of the activity itself reflects intrinsic value.",
    },
    {
      participant: "Alex",
      group: "lower",
      quote:
        "I feel a little bit more confused. I was so close at one time, and I was hoping to beat the record.",
      interpretation:
        "Successful performance was connected to a personal time goal.",
    },
    {
      participant: "Taylor",
      group: "lower",
      quote:
        "I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right.",
      interpretation:
        "Importance of correct performance and reconsideration of personal expectations.",
    },
  ],
};

function RQ2AppraisalViewer() {
  const rows = [
    {
      title: "Perceived control",
      evidenceKey: "control",
      groups: [
        {
          participants: ["Mike", "Oliver"],
          summary:
            "Initial confidence declined when difficulties emerged.",
        },
        {
          participants: ["Alex", "Taylor"],
          summary:
            "Repeated negative evaluations of ability and progress were more noticeable.",
        },
      ],
    },
    {
      title: "Task value",
      evidenceKey: "value",
      groups: [
        {
          participants: ["Hannah", "Oliver"],
          summary:
            "Enjoyment and interest in the activity itself.",
        },
        {
          participants: ["Taylor", "Alex"],
          summary:
            "Greater emphasis on successful completion and personal performance expectations.",
        },
      ],
    },
  ];

  const cellStyle = {
    ...styles.td,
    padding: "16px",
    verticalAlign: "top",
    whiteSpace: "normal",
    textAlign: "left",
    lineHeight: 1.4,
  };

  return (
    <div style={{ marginTop: "24px" }}>
      <h3 style={{
        ...styles.modelTitle,
        marginBottom: "14px",
      }}>
        Control and value appraisals
      </h3>

      <div style={{
        ...styles.tableWrap,
        border: "1px solid rgba(255,255,255,0.14)",
        borderRadius: "8px",
        overflowX: "auto",
      }}>
        <table style={{
          width: "100%",
          minWidth: "540px",
          tableLayout: "fixed",
          borderCollapse: "collapse",
        }}>
          <colgroup>
            <col style={{ width: "20%" }} />
            <col style={{ width: "40%" }} />
            <col style={{ width: "40%" }} />
          </colgroup>

          <thead>
            <tr style={{
              background: "rgba(255,255,255,0.045)",
            }}>
              {[
                ["Appraisal", "#ead7a4"],
                ["Higher mindfulness", "#8fbca0"],
                ["Lower mindfulness", "#c9a56a"],
              ].map(([label, color]) => (
                <th
                  key={label}
                  scope="col"
                  style={{
                    ...styles.th,
                    padding: "14px 16px",
                    color,
                    textAlign: "left",
                    whiteSpace: "normal",
                  }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map(row => (
              <tr
                key={row.title}
                style={{
                  borderTop:
                    "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <th scope="row" style={{
                  ...cellStyle,
                  color: "#ead7a4",
                  fontWeight: 600,
                }}>
                  {row.title}
                </th>

                {row.groups.map((group, index) => {
                  const evidence = group.participants.map(
                    participant => {
                      if (
                        row.evidenceKey === "value" &&
                        participant === "Oliver"
                      ) {
                        return {
                          participant: "Oliver",
                          quote: "I was always told that I was good at puzzles and math. I thought it would be fun.",
                        };
                      }

                      return RQ2_APPRAISAL_EVIDENCE[
                        row.evidenceKey
                      ].find(item =>
                        item.participant === participant
                      );
                    }
                  ).filter(Boolean);

                  const color = index === 0
                    ? "#8fbca0"
                    : "#c9a56a";

                  return (
                    <td
                      key={group.participants.join("-")}
                      style={cellStyle}
                    >
                      <p style={{
                        ...styles.findingBody,
                        textAlign: "left",
                        margin: "0 0 14px",
                        lineHeight: 1.4,
                      }}>
                        {group.summary}
                      </p>

                      {evidence.map((item, quoteIndex) => (
                        <div
                          key={item.participant}
                          style={{
                            marginTop: quoteIndex === 0
                              ? "0"
                              : "14px",
                            paddingTop: quoteIndex === 0
                              ? "0"
                              : "14px",
                            borderTop: quoteIndex === 0
                              ? "none"
                              : "1px solid rgba(255,255,255,0.10)",
                          }}
                        >
                          <blockquote style={{
                            color: "#eee8dc",
                            fontStyle: "italic",
                            textAlign: "left",
                            lineHeight: 1.45,
                            margin: "0 0 8px",
                          }}>
                            “{item.quote}”
                          </blockquote>

                          <div style={{
                            color,
                            fontSize: "0.9rem",
                          }}>
                            — {item.participant}
                          </div>
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{
        ...methodologyGoldPanel,
        marginTop: "18px",
        padding: "16px 18px",
      }}>
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "8px",
        }}>
          Key finding
        </div>

        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          margin: 0,
          lineHeight: 1.45,
        }}>
          Both groups experienced difficulty and declining
          confidence. Differences became more apparent in
          how students interpreted difficulty, managed
          expectations, and regulated their emotional responses.
        </p>
      </div>
    </div>
  );
}

function RQ2ThemeOne() {
  return (
    <section id="rq2-theme-1" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Theme 1
        </div>

        <h2 style={styles.h2}>
          Emotional experiences and appraisals
          during problem solving
        </h2>

        <p style={styles.noteLarge}>
          Participants in both mindfulness groups
          experienced positive and negative emotions.
          Their experiences were associated with perceived
          task difficulty, personal ability, progress,
          and the value assigned to successful performance.
        </p>
      </div>

      <h3 style={styles.modelTitle}>
        Emotional experiences across mindfulness groups
      </h3>

      <p style={styles.noteLarge}>
        Control-Value Theory classifies achievement
        emotions according to valence, activation,
        and object focus.
      </p>

      <RQ2EmotionalExperiences />

      <RQ2EmotionCodeComparison />

      <ResearchIntegrityDivider />

      <RQ2AppraisalViewer />

      <ResearchIntegrityDivider />

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
        gap: "28px",
      }}>
        <div>
          <ResearchIntegrityHeading>
            Activity-related emotions
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            Emotions associated with the ongoing
            problem-solving activity, such as enjoyment
            of the puzzle or frustration with an
            unsuccessful attempt.
          </p>
        </div>

        <div>
          <ResearchIntegrityHeading>
            Outcome-related emotions
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            Emotions associated with anticipated or
            experienced success and failure, such as
            excitement upon completion or concerns
            about achieving a desired outcome.
          </p>
        </div>
      </div>

      <ResearchIntegrityDivider />

      <ResearchIntegrityHeading>
        Confusion and other cognitive states
      </ResearchIntegrityHeading>

      <p style={styles.noteLarge}>
        Confusion, doubt, distraction, mental tiredness,
        and physical discomfort were also identified.
        These were examined separately from achievement
        emotions. Confusion may function as an epistemic
        emotion arising from difficulty understanding
        or resolving a problem.
      </p>

      <div style={{
        borderTop: "1px solid rgba(201,165,106,0.35)",
        paddingTop: "18px",
        marginTop: "22px",
      }}>
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "10px",
        }}>
          Key finding
        </div>

        <p style={{
          ...styles.noteLarge,
          color: "#ead7a4",
          fontSize: "1.1rem",
          marginBottom: 0,
        }}>
          The distinction between the mindfulness groups
          became more apparent in how participants responded
          to and regulated their emotional experiences,
          rather than simply whether they experienced
          positive or negative emotions.
        </p>
      </div>
    </section>
  );
}



const RQ2_AWARENESS_PARTICIPANTS = [
  {
    name: "Ethan",
    group: "higher",
    awareness:
      "Recognition of emotions and their underlying reasons.",
    response:
      "Talking about feelings with trusted individuals.",
    quote:
      "it’s easy for me to just list all the things I’m feeling and why.",
  },
  {
    name: "Oliver",
    group: "higher",
    awareness:
      "Recognition of frustration associated with a particular puzzle piece.",
    response:
      "Redirecting attention to other pieces and returning later.",
    quote:
      "When I got frustrated with a specific piece, I would just put it to the side and play around with the other pieces and then come back to the other piece again to see if I could fit it back in.",
  },
  {
    name: "Hannah",
    group: "higher",
    awareness:
      "Recognition of excessive focus, distraction, and difficulties maintaining a train of thought.",
    response:
      "Redirecting attention and temporarily skipping difficult examination questions.",
    quote:
      "My brain is trying to take me back to the old triangle.",
  },
  {
    name: "Mike",
    group: "higher",
    awareness:
      "Recognition of decreasing confidence, stress, and the influence of academic workload.",
    response:
      "Pausing, breathing, and reconsidering difficulty.",
    quote:
      "So whenever I get stressed, I just pause for a second and take a breath.",
  },
  {
    name: "Patrick",
    group: "higher",
    awareness:
      "Recognition of frustration and difficulties associated with excessive focus.",
    response:
      "Breathing, temporarily disengaging, and reconsidering the importance of the problem.",
    quote:
      "I think it’s important to take a step back and take a breath and be like, this problem is not going to be the life or death of me.",
  },
  {
    name: "Jerry",
    group: "higher",
    awareness:
      "Recognition of distracting academic concerns and the influence of emotional well-being.",
    response:
      "Redirecting attention and reconsidering the immediate relevance of concerns.",
    quote:
      "I’m worried about statics but that’s not important right now. I’ll be able to shut that off.",
  },
  {
    name: "Paul",
    group: "lower",
    awareness:
      "Recognition of frustration, mental tiredness, and difficulty generating new approaches.",
    response:
      "Attempting to prevent emotions from interfering while continuing to work.",
    quote:
      "I guess my brain is struggling to think of new things. It’s getting a little tired.",
  },
  {
    name: "Sarah",
    group: "lower",
    awareness:
      "Recognition of distraction, repetitive thinking, and unnecessary changes in approach.",
    response:
      "Continued attempts; humor as a possible regulatory response.",
    quote:
      "I just keep trying the same thing over and over again.",
  },
  {
    name: "Taylor",
    group: "lower",
    awareness:
      "Recognition of mental effort, physical discomfort, repetitive thinking, and perfectionism.",
    response:
      "Attempting to accept imperfection; breathing and prayer.",
    quote:
      "I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right.",
  },
  {
    name: "Alex",
    group: "lower",
    awareness:
      "Recognition of excessive focus, repetitive thinking, and difficulties making progress.",
    response:
      "Humor and possible attentional or cognitive regulation.",
    quote:
      "I get a little bit too focused on a task that I don’t sit back and see the whole picture together.",
  },
];

function rq2GroupColor(group) {
  return group === "higher"
    ? "#8fbca0"
    : "#c9a56a";
}

function rq2GroupLabel(group) {
  return group === "higher"
    ? "Higher mindfulness"
    : "Lower mindfulness";
}

function RQ2ParticipantQuote({
  name,
  group,
  quote,
  description,
}) {
  return (
    <div style={{
      borderTop: "1px solid rgba(255,255,255,0.12)",
      paddingTop: "14px",
      minWidth: 0,
    }}>
      <div style={{
        color: rq2GroupColor(group),
        fontSize: "0.9rem",
        marginBottom: "10px",
      }}>
        {name} — {rq2GroupLabel(group)}
      </div>

      <blockquote style={{
        color: "#eee8dc",
        margin: "0 0 12px",
        fontSize: "1.05rem",
        fontStyle: "italic",
        lineHeight: 1.45,
        textAlign: "left",
      }}>
        “{quote}”
      </blockquote>

      {description ? (
        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          color: "#bfb6a5",
          fontSize: "0.9rem",
          marginBottom: 0,
        }}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

function RQ2KeyFinding({ children }) {
  return (
    <div style={{
      borderTop: "1px solid rgba(201,165,106,0.35)",
      paddingTop: "18px",
      marginTop: "24px",
    }}>
      <div style={{
        ...styles.sectionKicker,
        marginBottom: "10px",
      }}>
        Key finding
      </div>

      <p style={{
        ...styles.noteLarge,
        color: "#ead7a4",
        fontSize: "1.1rem",
        marginBottom: 0,
      }}>
        {children}
      </p>
    </div>
  );
}

function RQ2AwarenessComparison() {
  const shared = [
    "Recognized frustration and stress",
    "Noticed declining confidence",
    "Identified repetitive thinking",
    "Recognized distraction and excessive focus",
  ];

  const groups = [
    {
      title: "Higher mindfulness",
      color: "#8fbca0",
      subtitle: "Awareness linked to deliberate action",
      points: [
        "Redirecting attention",
        "Pausing and breathing",
        "Reconsidering difficulty",
        "Evaluating the relevance of concerns",
      ],
      quotes: [
        {
          participant: "Ethan",
          label: "Recognizing emotions and their origins",
          quote:
            "it’s easy for me to just list all the things I’m feeling and why.",
        },
        {
          participant: "Mike",
          label: "Pausing and breathing",
          quote:
            "So whenever I get stressed, I just pause for a second and take a breath.",
        },
        {
          participant: "Oliver",
          label: "Redirecting attention",
          quote:
            "When I got frustrated with a specific piece, I would just put it to the side and play around with the other pieces and then come back to the other piece again to see if I could fit it back in.",
        },
        {
          participant: "Patrick",
          label: "Reconsidering emotional significance",
          quote:
            "I think it’s important to take a step back and take a breath and be like, this problem is not going to be the life or death of me.",
        },
      ],
    },
    {
      title: "Lower mindfulness",
      color: "#c9a56a",
      subtitle: "Awareness did not always lead to adjustment",
      points: [
        "Repeating unsuccessful approaches",
        "Continuing despite mental fatigue",
        "Recognizing excessive focus",
        "Negative self-evaluation",
      ],
      quotes: [
        {
          participant: "Paul",
          label: "Recognizing mental fatigue",
          quote:
            "I guess my brain is struggling to think of new things. It’s getting a little tired.",
        },
        {
          participant: "Sarah",
          label: "Recognizing repetitive attempts",
          quote:
            "I just keep trying the same thing over and over again.",
        },
        {
          participant: "Alex",
          label: "Recognizing cognitive fixation",
          quote:
            "stuck thinking this was a corner the whole time.",
        },
        {
          participant: "Taylor",
          label: "Attempting to accept imperfection",
          quote:
            "I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right.",
        },
      ],
    },
  ];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      marginTop: "20px",
      marginBottom: "24px",
      padding: "20px",
    }}>
      <div style={{
        ...methodologyPanel,
        padding: "18px",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          textAlign: "center",
          margin: "0 0 16px",
        }}>
          Similarities — Both mindfulness groups
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
          gap: "10px 20px",
        }}>
          {shared.map(item => (
            <div key={item} style={{
              display: "flex",
              alignItems: "baseline",
              gap: "10px",
              color: "#d8d0c0",
              lineHeight: 1.4,
            }}>
              <span style={{ color: "#c9a56a" }}>✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 1000 54"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          width: "100%",
          height: "54px",
          display: "block",
        }}
      >
        <path
          d="M500 0 V20 H250 V48
             M500 20 H750 V48"
          fill="none"
          stroke="#c9a56a"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />

        <path
          d="M243 40 L250 48 L257 40
             M743 40 L750 48 L757 40"
          fill="none"
          stroke="#c9a56a"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <h3 style={{
        ...styles.modelTitle,
        color: "#ead7a4",
        textAlign: "center",
        margin: "0 0 18px",
      }}>
        Differences — How awareness informed action
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
        gap: "16px",
        alignItems: "stretch",
      }}>
        {groups.map(group => (
          <article
            key={group.title}
            style={{
              ...methodologyPanel,
              padding: "20px",
              borderTop: `2px solid ${group.color}`,
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
            }}
          >
            <h3 style={{
              ...styles.modelTitle,
              color: group.color,
              margin: "0 0 12px",
            }}>
              {group.title}
            </h3>

            <p style={{
              ...styles.findingBody,
              color: "#ead7a4",
              fontWeight: 600,
              textAlign: "left",
              margin: "0 0 14px",
            }}>
              {group.subtitle}
            </p>

            <div style={{
              display: "grid",
              gap: "10px",
              marginBottom: "20px",
            }}>
              {group.points.map(point => (
                <div key={point} style={{
                  display: "grid",
                  gridTemplateColumns:
                    "8px minmax(0, 1fr)",
                  gap: "10px",
                  color: "#d8d0c0",
                  lineHeight: 1.4,
                }}>
                  <span style={{ color: group.color }}>
                    •
                  </span>
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div style={{
              display: "grid",
              gap: "16px",
              marginTop: "8px",
            }}>
              {group.quotes.map(item => (
                <div
                  key={item.participant}
                  style={{
                    paddingTop: "16px",
                    borderTop:
                      "1px solid rgba(255,255,255,0.12)",
                  }}
                >
                  <div style={{
                    color: group.color,
                    fontWeight: 600,
                    fontSize: "0.92rem",
                    marginBottom: "10px",
                    textAlign: "left",
                  }}>
                    {item.label}
                  </div>

                  <blockquote style={{
                    color: "#eee8dc",
                    fontStyle: "italic",
                    textAlign: "left",
                    lineHeight: 1.45,
                    margin: "0 0 10px",
                  }}>
                    “{item.quote}”
                  </blockquote>

                  <div style={{
                    color: group.color,
                    fontSize: "0.9rem",
                  }}>
                    — {item.participant}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div style={{
        marginTop: "20px",
        padding: "16px 0",
        borderTop:
          "1px solid rgba(255,255,255,0.12)",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: "0 0 10px",
        }}>
          Important exceptions
        </h3>

        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          margin: 0,
          lineHeight: 1.45,
        }}>
          Higher-mindfulness participants also experienced
          fixation and self-doubt. Lower-mindfulness
          participants also reported deliberate regulation,
          including acceptance, breathing, and prayer.
        </p>
      </div>

      <div style={{
        ...methodologyGoldPanel,
        textAlign: "center",
        padding: "16px 20px",
      }}>
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "10px",
        }}>
          Key finding
        </div>

        <p style={{
          ...styles.noteLarge,
          textAlign: "center",
          margin: 0,
          lineHeight: 1.45,
        }}>
          The distinction was less about what participants
          recognized and more about how they acted upon
          that awareness.
        </p>
      </div>
    </div>
  );
}

function RQ2AwarenessViewer() {
  const groups = [
    {
      label: "Higher mindfulness",
      color: "#8fbca0",
      participants: [
        [
          "Ethan",
          "Emotions and their underlying reasons.",
          "Talking about feelings with trusted individuals.",
        ],
        [
          "Oliver",
          "Frustration with a particular puzzle piece.",
          "Redirecting attention and returning to the piece later.",
        ],
        [
          "Hannah",
          "Excessive focus, distraction, and losing a train of thought.",
          "Redirecting attention and temporarily skipping difficult questions.",
        ],
        [
          "Mike",
          "Decreasing confidence, stress, and academic workload.",
          "Pausing, breathing, and reconsidering difficulty.",
        ],
        [
          "Patrick",
          "Frustration and difficulties associated with excessive focus.",
          "Breathing, disengaging temporarily, and reconsidering the importance of the problem.",
        ],
        [
          "Jerry",
          "Distracting academic concerns and emotional well-being.",
          "Redirecting attention and reconsidering the relevance of concerns.",
        ],
      ],
      quotes: [
        {
          name: "Mike",
          text:
            "So whenever I get stressed, I just pause for a second and take a breath.",
        },
        {
          name: "Hannah",
          text:
            "That is why I’m confusing myself, because I’m focusing too much on that.",
        },
      ],
    },
    {
      label: "Lower mindfulness",
      color: "#c9a56a",
      participants: [
        [
          "Paul",
          "Frustration, mental tiredness, and difficulty generating new approaches.",
          "Attempting to prevent emotions from interfering while continuing to work.",
        ],
        [
          "Sarah",
          "Distraction, repetitive thinking, and unnecessary strategy changes.",
          "Continued attempts; humor as a possible regulatory response.",
        ],
        [
          "Taylor",
          "Mental effort, physical discomfort, repetitive thinking, and perfectionism.",
          "Attempting to accept imperfection; breathing and prayer.",
        ],
        [
          "Alex",
          "Excessive focus, repetitive thinking, and difficulty making progress.",
          "Humor and possible attentional or cognitive regulation.",
        ],
      ],
      quotes: [
        {
          name: "Sarah",
          text:
            "I just keep trying the same thing over and over again",
        },
        {
          name: "Taylor",
          text:
            "I just stop and breath.",
        },
      ],
    },
  ];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "18px",
      marginTop: "20px",
    }}>
      <h3 style={{
        ...styles.theoryFeatureTitle,
        margin: "0 0 22px",
      }}>
        From awareness to regulatory action
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 390px), 1fr))",
        gap: "18px",
        alignItems: "start",
      }}>
        {groups.map(group => (
          <div
            key={group.label}
            style={{
              minWidth: 0,
            }}
          >
            <h3 style={{
              ...styles.modelTitle,
              color: group.color,
              textAlign: "center",
              fontSize: "1.15rem",
              margin: "0 0 14px",
            }}>
              {group.label}
            </h3>

            <div style={{
              border: `1px solid ${group.color}45`,
              borderRadius: "8px",
              overflow: "hidden",
            }}>
              <table style={{
                width: "100%",
                tableLayout: "fixed",
                borderCollapse: "collapse",
              }}>
                <colgroup>
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "39%" }} />
                  <col style={{ width: "42%" }} />
                </colgroup>

                <thead>
                  <tr style={{
                    background: `${group.color}12`,
                  }}>
                    {[
                      "Participant",
                      "Awareness identified",
                      "Regulatory response",
                    ].map(label => (
                      <th
                        key={label}
                        scope="col"
                        style={{
                          color: "#ead7a4",
                          fontWeight: 500,
                          fontSize: "0.88rem",
                          textAlign: "left",
                          verticalAlign: "top",
                          padding: "12px 8px",
                          overflowWrap: "break-word",
                          lineHeight: 1.35,
                        }}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {group.participants.map(
                    ([name, awareness, response], index) => (
                      <tr
                        key={name}
                        style={{
                          background: index % 2 === 0
                            ? "rgba(255,255,255,0.025)"
                            : "transparent",
                          borderTop:
                            "1px solid rgba(255,255,255,0.10)",
                        }}
                      >
                        <th
                          scope="row"
                          style={{
                            color: group.color,
                            fontSize: "0.92rem",
                            fontWeight: 500,
                            textAlign: "left",
                            verticalAlign: "top",
                            padding: "14px 8px",
                            overflowWrap: "break-word",
                          }}
                        >
                          {name}
                        </th>

                        {[awareness, response].map(
                          (content, column) => (
                            <td
                              key={column}
                              style={{
                                ...styles.findingBody,
                                fontSize: "0.88rem",
                                textAlign: "left",
                                verticalAlign: "top",
                                whiteSpace: "normal",
                                overflowWrap: "break-word",
                                lineHeight: 1.45,
                                padding: "14px 8px",
                              }}
                            >
                              {content}
                            </td>
                          )
                        )}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: "24px",
        paddingTop: "20px",
        borderTop:
          "1px solid rgba(255,255,255,0.12)",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: "0 0 16px",
          fontSize: "1.05rem",
        }}>
          Representative participant quotations
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "18px",
          alignItems: "stretch",
        }}>
          {groups.map(group => (
            <div
              key={group.label}
              style={{
                ...methodologyPanel,
                padding: "16px",
                borderTop: `2px solid ${group.color}`,
                display: "grid",
                alignContent: "start",
                gap: "18px",
              }}
            >
              <div style={{
                color: group.color,
                fontSize: "1rem",
              }}>
                {group.label}
              </div>

              {group.quotes.map(item => (
                <div key={item.name}>
                  <blockquote style={{
                    margin: "0 0 8px",
                    paddingLeft: "12px",
                    borderLeft:
                      `2px solid ${group.color}80`,
                    color: "#eee8dc",
                    fontSize: "0.95rem",
                    fontStyle: "italic",
                    lineHeight: 1.45,
                    textAlign: "left",
                  }}>
                    “{item.text}”
                  </blockquote>

                  <div style={{
                    color: group.color,
                    fontSize: "0.85rem",
                    textAlign: "right",
                  }}>
                    — {item.name}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div style={{
        ...methodologyGoldPanel,
        padding: "14px 18px",
        marginTop: "20px",
      }}>
        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          margin: 0,
        }}>
          Both groups demonstrated emotional and
          metacognitive awareness. Differences emerged
          in how participants translated that awareness
          into regulatory action.
        </p>
      </div>
    </div>
  );
}

function RQ2ThemeTwo() {
  return (
    <section id="rq2-theme-2" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Theme 2
        </div>

        <h2 style={styles.h2}>
          Emotional and metacognitive awareness
          as a basis for emotion regulation
        </h2>

        <p style={styles.noteLarge}>
          Participants in both mindfulness groups
          recognized their emotional and cognitive states,
          changes in confidence, difficulties maintaining
          attention, and repetitive thinking patterns.
          Differences emerged in how participants interpreted
          these experiences and used their awareness
          to guide subsequent actions.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
        gap: "28px",
      }}>
        <div>
          <ResearchIntegrityHeading>
            Emotional awareness
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            Recognizing emotional experiences,
            their possible sources, and their
            influence on problem solving.
          </p>
        </div>

        <div>
          <ResearchIntegrityHeading>
            Metacognitive awareness
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            Recognizing and reflecting on thinking
            processes, attentional difficulties,
            and potentially unproductive strategies.
          </p>
        </div>
      </div>

      <RQ2AwarenessComparison />

      <RQ2AwarenessViewer />

      <ResearchIntegrityDivider />

      <ResearchIntegrityHeading>
        Awareness, acceptance, and self-judgment
      </ResearchIntegrityHeading>

      <p style={styles.noteLarge}>
        Recognizing a difficulty does not necessarily
        require negatively judging the experience or
        one's own ability. Some participants considered
        contextual explanations and alternative responses,
        while others expressed awareness through negative
        evaluations of personal performance.
      </p>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
        gap: "24px 32px",
        marginTop: "20px",
      }}>
        <RQ2ParticipantQuote
          name="Mike"
          group="higher"
          quote="I feel like I’ve been working so hard on finals that this is a lot harder than it would normally be."
          description="Considering temporary circumstances as a possible explanation for difficulty."
        />

        <RQ2ParticipantQuote
          name="Sarah"
          group="lower"
          quote="I sucked."
          description="Evaluating overall performance rather than identifying a specific source of difficulty."
        />

        <RQ2ParticipantQuote
          name="Oliver"
          group="higher"
          quote="Now that I’m actually doing it, I don’t think I can."
          description="Negative evaluations of personal ability were also present among participants with higher mindfulness traits."
        />

        <RQ2ParticipantQuote
          name="Taylor"
          group="lower"
          quote="I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right."
          description="An attempt to reconsider self-judgment and accept imperfect performance."
        />
      </div>

      <RQ2KeyFinding>
        Emotional and metacognitive awareness were
        present in both groups. The more noticeable
        distinction concerned how participants acted
        upon that awareness, rather than awareness itself.
      </RQ2KeyFinding>
    </section>
  );
}

const RQ2_REGULATION_STRATEGIES = [
  {
    key: "attention",
    title: "Attentional deployment",
    shortTitle: "Attention",
    definition:
      "Directing attention toward or away from aspects of a situation to influence emotional experiences.",
    higher:
      "Temporarily shifting attention away from frustrating problems or puzzle pieces; prioritizing manageable examination questions; disengaging from distracting thoughts.",
    lower:
      "Recognizing the need to change attentional focus and attempting to explore alternative approaches, with difficulties disengaging from repetitive thinking in several cases.",
    evidence: [
      {
        name: "Oliver",
        group: "higher",
        quote:
          "When I get frustrated with my homework, I will often just switch which class I’m working on. And then I’ll come back to the other class.",
        description:
          "Redirecting attention while maintaining engagement with academic work.",
      },
      {
        name: "Hannah",
        group: "higher",
        quote:
          "it just gives me peace of mind knowing that I’m not wasting all my time.",
        description:
          "Temporarily skipping difficult examination questions to manage time-related concerns.",
      },
      {
        name: "Taylor",
        group: "lower",
        quote:
          "That’s one thing you don’t want to get stuck is on the same train of thought the whole way around.",
        description:
          "Recognizing the importance of attentional flexibility.",
      },
      {
        name: "Sarah",
        group: "lower",
        quote:
          "I just keep trying the same thing over and over again.",
        description:
          "Awareness of repetitive thinking without an immediate change in attentional focus.",
      },
    ],
    caution:
      "Attentional fixation was also identified among higher-mindfulness participants. The distinction concerned how explicitly participants described strategies for disengaging from it.",
  },
  {
    key: "cognitive",
    title: "Cognitive change",
    shortTitle: "Cognitive change",
    definition:
      "Modifying the interpretation of a situation to influence its emotional significance.",
    higher:
      "Reconsidering the significance of a problem; considering alternative explanations for difficulty; reevaluating the relevance of distracting concerns.",
    lower:
      "Attempts to accept mistakes and imperfect performance, alongside negative evaluations of progress and personal ability.",
    evidence: [
      {
        name: "Patrick",
        group: "higher",
        quote:
          "I think it’s important to take a step back and take a breath and be like, this problem is not going to be the life or death of me.",
        description:
          "Reconsidering the emotional significance and consequences of a difficult problem.",
      },
      {
        name: "Mike",
        group: "higher",
        quote:
          "I feel like I’ve been working so hard on finals that this is a lot harder than it would normally be.",
        description:
          "Contextual interpretation of difficulty that may provide a basis for cognitive change.",
      },
      {
        name: "Taylor",
        group: "lower",
        quote:
          "I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right.",
        description:
          "Reconsidering the meaning of mistakes and imperfect performance.",
      },
      {
        name: "Alex",
        group: "lower",
        quote:
          "I’m not good at square.",
        description:
          "An example of interpreting difficulty through a negative evaluation of personal ability.",
      },
    ],
    caution:
      "Cognitive change was present across both mindfulness groups. A contextual interpretation is not automatically evidence of deliberate emotional reappraisal.",
  },
  {
    key: "response",
    title: "Response modulation",
    shortTitle: "Response",
    definition:
      "Influencing experiential, physiological, or behavioral components of an emotional response after it has emerged.",
    higher:
      "Controlled breathing, calming practices, and emotional expression through interpersonal support.",
    lower:
      "Controlled breathing, calming practices, humor as a possible regulatory response, and attempts to continue working despite emotional discomfort.",
    evidence: [
      {
        name: "Mike",
        group: "higher",
        quote:
          "Whenever I get stressed, I just pause for a second and take a breath.",
        description:
          "Controlled breathing as a reported approach to managing stress.",
      },
      {
        name: "Patrick",
        group: "higher",
        quote:
          "just sitting there and taking that breath and then letting the frustration go. And you can enter the program again with a clear mind.",
        description:
          "Breathing combined with temporary disengagement and returning to the problem.",
      },
      {
        name: "Ethan",
        group: "higher",
        quote:
          "I will talk to my wife, or I used to talk to my mom before I got married. And that helps a lot.",
        description:
          "Emotional expression through interpersonal support; the specific regulatory mechanism was not established.",
      },
      {
        name: "Taylor",
        group: "lower",
        quote: null,
        description:
          "Reported using breathing and prayer to manage emotional experiences in academic contexts.",
      },
    ],
    caution:
      "Humor alone does not establish a regulatory function. Continuing to work despite frustration is not sufficient evidence of emotional suppression.",
  },
];

function RQ2RegulationProcessDiagram({ selected }) {
  const stages = [
    {
      key: "selection",
      lines: ["Situation", "selection"],
    },
    {
      key: "modification",
      lines: ["Situation", "modification"],
    },
    {
      key: "attention",
      lines: ["Attentional", "deployment"],
    },
    {
      key: "cognitive",
      lines: ["Cognitive", "change"],
    },
    {
      key: "response",
      lines: ["Response", "modulation"],
    },
  ];

  return (
    <svg
      viewBox="0 0 1000 185"
      role="img"
      aria-label="Gross process model, highlighting the three principal strategy families examined in the qualitative analysis"
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        fontFamily: "Times New Roman, Times, serif",
      }}
    >
      <defs>
        <marker
          id="rq2-strategy-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path
            d="M0 0 L10 5 L0 10 Z"
            fill="#a79573"
          />
        </marker>
      </defs>

      {stages.map((stage, index) => {
        const x = 10 + index * 200;
        const limited = index < 2;
        const active = stage.key === selected;

        return (
          <g key={stage.key}>
            <rect
              x={x}
              y="25"
              width="180"
              height="96"
              rx="6"
              fill={active
                ? "rgba(201,165,106,0.20)"
                : "rgba(255,255,255,0.035)"}
              stroke={active
                ? "#ead7a4"
                : limited
                  ? "#505050"
                  : "#887550"}
              strokeWidth={active ? 2 : 1}
            />

            {stage.lines.map((line, row) => (
              <text
                key={line}
                x={x + 90}
                y={65 + row * 27}
                fontSize="21"
                fill={limited
                  ? "#96928a"
                  : "#eee8dc"}
                textAnchor="middle"
              >
                {line}
              </text>
            ))}

            {index < 4 ? (
              <path
                d={`M${x + 182} 73 H${x + 198}`}
                stroke="#a79573"
                strokeWidth="1.5"
                markerEnd="url(#rq2-strategy-arrow)"
              />
            ) : null}
          </g>
        );
      })}

      <path
        d="M10 139 V147 H390 V139"
        fill="none"
        stroke="#6d6961"
      />

      <path
        d="M410 139 V147 H990 V139"
        fill="none"
        stroke="#c9a56a"
      />

      <text
        x="200"
        y="171"
        fill="#a9a49a"
        fontSize="17"
        textAnchor="middle"
      >
        Limited by task design
      </text>

      <text
        x="700"
        y="171"
        fill="#ead7a4"
        fontSize="17"
        textAnchor="middle"
      >
        Principal analytical focus
      </text>
    </svg>
  );
}

function RQ2RegulationViewer() {
  const [selected, setSelected] = useState("attention");

  const comparisons = [
    {
      key: "attention",
      title: "Attentional deployment",
      shared:
        "Both groups recognized the need for attentional flexibility.",
      higher:
        "Deliberately redirecting attention away from frustration and toward manageable tasks.",
      lower:
        "Recognizing the need to shift attention, but sometimes remaining caught in repetitive thinking.",
      higherQuotes: [
        [
          "Oliver",
          "When I get frustrated with my homework, I will often just switch which class I’m working on. And then I’ll come back to the other class.",
        ],
        [
          "Hannah",
          "I just stop the thought, crumple it up, throw it over my shoulder and I focus in. And just like those things don’t matter right now.",
        ],
        [
          "Jerry",
          "I’m worried about statics but that’s not important right now. I’ll be able to shut that off.",
        ],
      ],
      lowerQuotes: [
        [
          "Alex",
          "I get a little bit too focused on a task that I don’t sit back and see the whole picture together.",
        ],
        [
          "Sarah",
          "I just keep trying the same thing over and over again.",
        ],
        [
          "Taylor",
          "I feel like I’m just going in circles here.",
        ],
      ],
      takeaway:
        "Attentional fixation occurred in both groups. Higher-mindfulness participants more explicitly described how they disengaged from it.",
    },
    {
      key: "cognitive",
      title: "Cognitive change",
      shared:
        "Both groups demonstrated attempts to reconsider difficulty or performance expectations.",
      higher:
        "Reconsidering the significance of difficulties, their possible causes, and their consequences.",
      lower:
        "Attempts to accept imperfection alongside negative evaluations of personal ability and progress.",
      higherQuotes: [
        [
          "Patrick",
          "I think it’s important to take a step back and take a breath and be like, this problem is not going to be the life or death of me.",
        ],
        [
          "Mike",
          "I feel like I’ve been working so hard on finals that this is a lot harder than it would normally be.",
        ],
        [
          "Oliver",
          "I can get frustrated and retry as many times as I needed, but I knew I could figure it out.",
        ],
      ],
      lowerQuotes: [
        [
          "Taylor",
          "I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right.",
        ],
        [
          "Sarah",
          "I sucked.",
        ],
        [
          "Alex",
          "I’m not good at square.",
        ],
      ],
      takeaway:
        "Cognitive change was present in both groups. Negative self-evaluation was more noticeable in several lower-mindfulness accounts.",
    },
    {
      key: "response",
      title: "Response modulation",
      shared:
        "Both groups reported breathing and calming practices.",
      higher:
        "Managing emotional responses with the explicit intention of restoring concentration and continuing problem solving.",
      lower:
        "Calming practices alongside attempts to continue working despite emotional discomfort.",
      higherQuotes: [
        [
          "Mike",
          "But then once you breathe and you get to reset your brain and your stress, I think you can work on problems better.",
        ],
        [
          "Patrick",
          "just sitting there and taking that breath and then letting the frustration go. And you can enter the program again with a clear mind.",
        ],
        [
          "Hannah",
          "I’m a religious person, so typically one of my calming methods before I start an exam is praying.",
        ],
      ],
      lowerQuotes: [
        [
          "Taylor",
          "I just stop and breath.",
        ],
        [
          "Taylor",
          "Part of my religion is also taking time in prayer. That’s also kind of mindfulness.",
        ],
      ],
      takeaway:
        "Calming practices were not exclusive to either group. Higher-mindfulness accounts more explicitly connected emotional regulation with restoring problem-solving capacity.",
    },
  ];

  const index = RQ2_REGULATION_STRATEGIES.findIndex(
    item => item.key === selected
  );

  const strategy =
    RQ2_REGULATION_STRATEGIES[index]
    || RQ2_REGULATION_STRATEGIES[0];

  const comparison =
    comparisons[index] || comparisons[0];

  const comparisonGrid = {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
    gap: "16px",
    alignItems: "stretch",
  };

  function evidenceCard(group, summary, quotes) {
    const color = rq2GroupColor(group);

    return (
      <article style={{
        ...methodologyPanel,
        borderTop: `2px solid ${color}`,
        padding: "18px",
        minWidth: 0,
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color,
          margin: "0 0 12px",
        }}>
          {rq2GroupLabel(group)}
        </h3>

        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          lineHeight: 1.45,
          margin: "0 0 16px",
        }}>
          {summary}
        </p>

        {quotes.map(([participant, quote], i) => (
          <div
            key={`${participant}-${i}`}
            style={{
              borderTop:
                "1px solid rgba(255,255,255,0.12)",
              paddingTop: "14px",
              marginTop: "14px",
            }}
          >
            <blockquote style={{
              color: "#eee8dc",
              fontStyle: "italic",
              textAlign: "left",
              lineHeight: 1.45,
              margin: "0 0 10px",
            }}>
              “{quote}”
            </blockquote>

            <div style={{
              color,
              fontSize: "0.9rem",
            }}>
              — {participant}
            </div>
          </div>
        ))}
      </article>
    );
  }

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "20px",
    }}>
      <RQ2RegulationProcessDiagram selected={selected} />

      <h3 style={{
        ...styles.modelTitle,
        color: "#ead7a4",
        margin: "24px 0 14px",
      }}>
        Differences in strategy application
      </h3>

      <div style={{
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "8px",
        margin: "14px 0 22px",
      }}>
        {RQ2_REGULATION_STRATEGIES.map(item => (
          <button
            key={item.key}
            type="button"
            aria-pressed={selected === item.key}
            onClick={() => setSelected(item.key)}
            style={{
              ...styles.theoryTabButton,
              ...studyGlassButton(selected === item.key),
            }}
          >
            {item.title}
          </button>
        ))}
      </div>

      <h3 style={{
        ...styles.modelTitle,
        color: "#ead7a4",
        margin: "0 0 10px",
      }}>
        {strategy.title}
      </h3>

      <p style={styles.noteLarge}>
        {strategy.definition}
      </p>

      <div style={{
        ...methodologyGoldPanel,
        padding: "14px 18px",
        textAlign: "center",
      }}>
        <div style={{
          color: "#ead7a4",
          fontWeight: 600,
          marginBottom: "8px",
        }}>
          Shared characteristic
        </div>

        <div style={{
          color: "#d8d0c0",
          lineHeight: 1.4,
        }}>
          {comparison.shared}
        </div>
      </div>

      <svg
        viewBox="0 0 1000 44"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          display: "block",
          width: "100%",
          height: "44px",
        }}
      >
        <path
          d="M500 0 V15 H250 V39
             M500 15 H750 V39
             M243 31 L250 39 L257 31
             M743 31 L750 39 L757 31"
          fill="none"
          stroke="#c9a56a"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div style={comparisonGrid}>
        {evidenceCard(
          "higher",
          comparison.higher,
          comparison.higherQuotes
        )}

        {evidenceCard(
          "lower",
          comparison.lower,
          comparison.lowerQuotes
        )}
      </div>

      <div style={{
        ...methodologyGoldPanel,
        marginTop: "18px",
        padding: "16px 18px",
      }}>
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "8px",
        }}>
          Key difference
        </div>

        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          lineHeight: 1.45,
          margin: 0,
        }}>
          {comparison.takeaway}
        </p>
      </div>

      <div style={{
        borderTop:
          "1px solid rgba(255,255,255,0.12)",
        marginTop: "24px",
        paddingTop: "20px",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: "0 0 14px",
        }}>
          Combining regulatory strategies
        </h3>

        <div style={comparisonGrid}>
          <article style={methodologyPanel}>
            <h3 style={{
              ...styles.modelTitle,
              color: "#8fbca0",
              margin: "0 0 10px",
            }}>
              Higher mindfulness
            </h3>

            <p style={{
              ...styles.findingBody,
              textAlign: "left",
              margin: 0,
            }}>
              More explicit descriptions of coordinating
              attentional shifts, cognitive change,
              and calming responses.
            </p>
          </article>

          <article style={methodologyPanel}>
            <h3 style={{
              ...styles.modelTitle,
              color: "#c9a56a",
              margin: "0 0 10px",
            }}>
              Lower mindfulness
            </h3>

            <p style={{
              ...styles.findingBody,
              textAlign: "left",
              margin: 0,
            }}>
              Deliberate regulatory strategies were
              also reported, although their combined
              use was less explicitly described.
            </p>
          </article>
        </div>
      </div>

      <div style={{
        ...methodologyGoldPanel,
        marginTop: "20px",
        padding: "18px",
      }}>
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "10px",
        }}>
          Answer to RQ2
        </div>

        <p style={{
          ...styles.noteLarge,
          textAlign: "left",
          lineHeight: 1.45,
          margin: 0,
        }}>
          Both groups used emotion regulation strategies.
          The more noticeable differences concerned
          how participants selected, applied, and
          combined these strategies to maintain or
          restore their ability to solve problems.
        </p>
      </div>

      <p style={{
        ...styles.note,
        textAlign: "left",
        margin: "14px 0 0",
      }}>
        These qualitative patterns describe participant
        accounts rather than fixed group characteristics
        or measured regulatory effectiveness.
      </p>
    </div>
  );
}

function RQ2ThemeThree() {
  return (
    <section id="rq2-theme-3" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Theme 3
        </div>

        <h2 style={styles.h2}>
          Differences in emotion regulation strategies
          during problem solving
        </h2>

        <p style={styles.noteLarge}>
          Participants in both mindfulness groups
          described ways of managing emotional difficulties.
          Gross's Process Model of Emotion Regulation
          provided an analytical framework for examining
          differences in the selection, application,
          and combination of regulatory strategies.
        </p>
      </div>

      <p style={styles.noteLarge}>
        The predetermined puzzle environment limited
        opportunities for situation selection and
        modification. Consequently, the analysis focused
        primarily on attentional deployment, cognitive
        change, and response modulation.
      </p>

      <RQ2RegulationViewer />


    </section>
  );
}

function RQ2FlexibilityDiagram() {
  const nodes = [
    {
      x: 325, y: 12, w: 350, h: 62,
      lines: ["Problem-solving difficulty"],
      color: "#c9a56a",
      fill: "#252628",
    },
    {
      x: 30, y: 128, w: 430, h: 64,
      lines: ["Repeated unsuccessful effort"],
      color: "#b48470",
      fill: "#302927",
    },
    {
      x: 540, y: 128, w: 430, h: 64,
      lines: ["Evaluate the current approach"],
      color: "#8fbca0",
      fill: "#27312b",
    },
    {
      x: 30, y: 241, w: 430, h: 84,
      lines: [
        "Cognitive fixation",
        "Difficulty moving beyond repetition",
      ],
      color: "#b48470",
      fill: "#252628",
    },
    {
      x: 540, y: 241, w: 430, h: 84,
      lines: [
        "Maintain or adapt the strategy",
        "Including temporary disengagement",
      ],
      color: "#8fbca0",
      fill: "#252628",
    },
    {
      x: 540, y: 377, w: 430, h: 62,
      lines: ["Continue toward the goal"],
      color: "#8fbca0",
      fill: "#27312b",
    },
  ];

  return (
    <svg
      viewBox="0 0 1000 460"
      role="img"
      aria-label="Conceptual comparison of persistent repetition and flexible evaluation of a problem-solving approach"
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        fontFamily: "Times New Roman, Times, serif",
      }}
    >
      <defs>
        {[
          ["gold", "#c9a56a"],
          ["red", "#b48470"],
          ["green", "#8fbca0"],
        ].map(([key, color]) => (
          <marker
            key={key}
            id={`rq2-flex-${key}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 L10 5 L0 10 Z" fill={color} />
          </marker>
        ))}
      </defs>

      <g fill="none" strokeWidth="1.8">
        <path
          d="M500 74 V100 H245 V126"
          stroke="#c9a56a"
          markerEnd="url(#rq2-flex-gold)"
        />

        <path
          d="M500 100 H755 V126"
          stroke="#c9a56a"
          markerEnd="url(#rq2-flex-gold)"
        />

        <path
          d="M245 192 V239"
          stroke="#b48470"
          markerEnd="url(#rq2-flex-red)"
        />

        <path
          d="M30 283 H8 V160 H28"
          stroke="#b48470"
          markerEnd="url(#rq2-flex-red)"
        />

        <path
          d="M755 192 V239"
          stroke="#8fbca0"
          markerEnd="url(#rq2-flex-green)"
        />

        <path
          d="M755 325 V375"
          stroke="#8fbca0"
          markerEnd="url(#rq2-flex-green)"
        />

        <path
          d="M460 283 H538"
          stroke="#c9a56a"
          strokeDasharray="5 5"
          markerEnd="url(#rq2-flex-gold)"
        />
      </g>

      {nodes.map(node => (
        <g key={node.lines[0]}>
          <rect
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx="6"
            fill={node.fill}
            stroke={node.color}
            strokeWidth="1.2"
          />

          {node.lines.map((line, index) => (
            <text
              key={line}
              x={node.x + node.w / 2}
              y={
                node.y +
                node.h / 2 +
                (node.lines.length === 1
                  ? 7
                  : index === 0
                    ? -5
                    : 21)
              }
              textAnchor="middle"
              fontSize={index === 0 ? 23 : 17}
              fill={index === 0
                ? "#eee8dc"
                : "#bfb6a5"}
            >
              {line}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

const RQ2_ENGAGEMENT_TOPICS = [
  {
    key: "persistence",
    label: "Persistence",
    definition:
      "Continued effort despite frustration, confusion, uncertainty, and declining confidence was identified in both mindfulness groups.",
    evidence: [
      {
        name: "Mike",
        group: "higher",
        quote:
          "if I’m given a puzzle, I’m going to keep working on it.",
        description:
          "Persistence remained present despite declining confidence.",
      },
      {
        name: "Oliver",
        group: "higher",
        quote:
          "I can get frustrated and retry as many times as I needed, but I knew I could figure it out.",
        description:
          "Frustration coexisted with confidence in the possibility of solving the problem.",
      },
      {
        name: "Taylor",
        group: "lower",
        quote:
          "I’m still determined to get this to finish, but this is annoying.",
        description:
          "Determination to complete the task despite emotional discomfort.",
      },
    ],
    conclusion:
      "Persistence alone did not clearly distinguish the mindfulness groups.",
  },
  {
    key: "flexibility",
    label: "Flexibility",
    definition:
      "Flexibility involves evaluating when to maintain an existing approach and when to explore a different one.",
    evidence: [
      {
        name: "Patrick",
        group: "higher",
        quote:
          "take a step back and then try to rework in a different way.",
        description:
          "Temporarily disengaging to reconsider the problem-solving approach.",
      },
      {
        name: "Mike",
        group: "higher",
        quote:
          "Trying the same things over and over again.",
        description:
          "Repetitive thinking was also present among higher-mindfulness participants.",
      },
      {
        name: "Taylor",
        group: "lower",
        quote:
          "I feel like I’m just going in circles here.",
        description:
          "Recognition of continued effort without meaningful progress.",
      },
      {
        name: "Alex",
        group: "lower",
        quote:
          "I could have done that same shape 20 times.",
        description:
          "Repeated attempts associated with difficulty exploring alternatives.",
      },
      {
        name: "Sarah",
        group: "lower",
        quote:
          "I think I get distracted halfway through, and then I just start trying things when I didn’t need to.",
        description:
          "Changing an approach unnecessarily may also interfere with progress.",
      },
    ],
    conclusion:
      "Flexibility is not simply changing strategies frequently. It involves evaluating whether a strategy remains useful and adapting it when appropriate.",
  },
  {
    key: "help",
    label: "Help-seeking",
    definition:
      "Participants in both mindfulness groups requested assistance when their independent efforts did not lead to a solution.",
    evidence: [
      {
        name: "Mike",
        group: "higher",
        quote:
          "So asking for hints and help is always been hard for me.",
        description:
          "A preference for independence coexisted with eventual help-seeking.",
      },
      {
        name: "Patrick",
        group: "higher",
        quote:
          "Can you give me a hint of which pieces should go together?",
        description:
          "Seeking specific information to support further problem solving.",
      },
      {
        name: "Sarah",
        group: "lower",
        quote:
          "I’ll take a hint.",
        description:
          "Reconsidering an initial decision to decline assistance.",
      },
      {
        name: "Alex",
        group: "lower",
        quote:
          "I’ll take a little hint.",
        description:
          "Seeking assistance while continuing to work toward the solution.",
      },
    ],
    conclusion:
      "Help-seeking was present in both groups. Requesting a hint is primarily a problem-solving behavior unless contextual evidence supports an emotion regulation function.",
  },
];

function RQ2EngagementViewer() {
  const [selected, setSelected] = useState("flexibility");

  const topic =
    RQ2_ENGAGEMENT_TOPICS.find(
      item => item.key === selected
    );

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "24px",
    }}>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px",
        marginBottom: "20px",
      }}>
        {RQ2_ENGAGEMENT_TOPICS.map(item => (
          <button
            key={item.key}
            type="button"
            aria-pressed={selected === item.key}
            onClick={() => setSelected(item.key)}
            style={{
              ...styles.theoryTabButton,
              ...studyGlassButton(selected === item.key),
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ResearchIntegrityHeading>
        {topic.label}
      </ResearchIntegrityHeading>

      <p style={styles.noteLarge}>
        {topic.definition}
      </p>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 270px), 1fr))",
        gap: "24px 32px",
        marginTop: "20px",
      }}>
        {topic.evidence.map(item => (
          <RQ2ParticipantQuote
            key={item.name}
            {...item}
          />
        ))}
      </div>

      <p style={{
        ...styles.noteLarge,
        color: "#bfb6a5",
        fontStyle: "italic",
        borderTop:
          "1px solid rgba(255,255,255,0.12)",
        paddingTop: "18px",
        marginTop: "24px",
        marginBottom: 0,
      }}>
        {topic.conclusion}
      </p>
    </div>
  );
}

function RQ2FindingsSummary() {
  const rows = [
    [
      "Emotional experiences",
      "Positive and negative emotions were identified in both groups.",
      "The groups differed more clearly in their responses to emotions than in the types of emotions experienced.",
    ],
    [
      "Emotional and metacognitive awareness",
      "Both groups recognized emotional states and thinking patterns.",
      "Higher-mindfulness participants more explicitly connected awareness with deliberate regulatory actions.",
    ],
    [
      "Emotion regulation strategies",
      "Both groups used regulatory strategies.",
      "Higher-mindfulness participants more explicitly described selecting and combining strategies to manage difficulties and restore concentration.",
    ],
    [
      "Engagement and flexibility",
      "Both groups persisted and sought assistance.",
      "Higher-mindfulness participants more explicitly described temporary disengagement and adjustment of approaches; repetitive thinking occurred in both groups.",
    ],
  ];

  return (
    <div style={{ marginTop: "24px" }}>
      <div style={{
        ...styles.sectionKicker,
        marginBottom: "10px",
      }}>
        RQ2 — Summary of findings
      </div>

      <h3 style={{
        ...styles.modelTitle,
        marginBottom: "20px",
      }}>
        Shared experiences and emerging distinctions
      </h3>

      <div style={{
        overflowX: "auto",
        border: "1px solid rgba(255,255,255,0.13)",
        borderRadius: "8px",
      }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          textAlign: "left",
          minWidth: "480px",
        }}>
          <thead>
            <tr style={{
              background: "rgba(201,165,106,0.08)",
            }}>
              {[
                "Theme",
                "Shared across both groups",
                "Emerging distinctions",
              ].map((label, index) => (
                <th
                  key={label}
                  scope="col"
                  style={{
                    width: index === 0 ? "22%" : "39%",
                    padding: "14px 16px",
                    color: "#ead7a4",
                    fontWeight: 600,
                    textAlign: "left",
                    verticalAlign: "top",
                  }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map(([label, shared, distinction], index) => (
              <tr
                key={label}
                style={{
                  background: index % 2 === 0
                    ? "rgba(0,0,0,0.12)"
                    : "transparent",
                  borderTop:
                    "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <th scope="row" style={{
                  padding: "16px",
                  color: "#eee8dc",
                  fontWeight: 500,
                  verticalAlign: "top",
                  lineHeight: 1.4,
                  textAlign: "left",
                }}>
                  {label}
                </th>

                {[shared, distinction].map((value, i) => (
                  <td
                    key={i}
                    style={{
                      ...styles.findingBody,
                      padding: "16px",
                      verticalAlign: "top",
                      textAlign: "left",
                    }}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{
        ...styles.noteLarge,
        marginTop: "18px",
      }}>
        Differences in mindfulness traits were associated
        with how participants translated awareness into
        regulatory actions and incorporated those actions
        into their problem-solving processes. These
        patterns include individual variation and
        exceptions within both groups.
      </p>

      <p style={{
        ...styles.noteLarge,
        color: "#ead7a4",
        marginBottom: 0,
      }}>
        These qualitative findings provide a basis
        for examining how emotion regulation may help
        explain the quantitative relationship between
        mindfulness traits and problem-solving performance
        in Research Question 3.
      </p>
    </div>
  );
}

function RQ2ThemeFour() {
  return (
    <section id="rq2-theme-4" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Theme 4
        </div>

        <h2 style={styles.h2}>
          Maintaining engagement and adapting
          problem-solving approaches during
          emotional difficulties
        </h2>

        <p style={styles.noteLarge}>
          Participants across both mindfulness groups
          remained engaged despite frustration, confusion,
          and uncertainty. Differences emerged in how
          participants managed emotional difficulties
          while evaluating and adapting their approaches.
        </p>
      </div>

      <div style={{
        ...styles.theoryTabsCard,
        padding: "22px",
        marginTop: "20px",
      }}>
        <ResearchIntegrityHeading>
          Persistence and problem-solving flexibility
        </ResearchIntegrityHeading>

        <RQ2FlexibilityDiagram />

        <p style={{
          ...styles.noteLarge,
          marginBottom: 0,
        }}>
          Persistence can involve changing the direction
          of effort rather than continuously applying
          the same approach. Both patterns were
          identified across mindfulness groups.
        </p>

        <p style={{
          ...styles.methodFigureCaption,
          marginTop: "14px",
          textAlign: "right",
        }}>
          Conceptual synthesis of qualitative findings,
          not a tested causal model.
        </p>
      </div>

      <RQ2EngagementViewer />

      <RQ2KeyFinding>
        Persistence alone was insufficient to explain
        differences between the groups. How participants
        coordinated emotional regulation with decisions
        about maintaining or changing their problem-solving
        approaches provided additional insight.
      </RQ2KeyFinding>

      <ResearchIntegrityDivider />

      <RQ2FindingsSummary />
    </section>
  );
}



const RQ3_PARTICIPANTS = [
  {
    name: "Ethan",
    group: "higher",
    mindfulness: 4.06,
    time: 2,
    grade: 4.00,
  },
  {
    name: "Oliver",
    group: "higher",
    mindfulness: 4.15,
    time: 17,
    grade: 4.00,
  },
  {
    name: "Hannah",
    group: "higher",
    mindfulness: 4.04,
    time: 12,
    grade: 3.50,
  },
  {
    name: "Mike",
    group: "higher",
    mindfulness: 3.92,
    time: 26,
    grade: 3.70,
  },
  {
    name: "Patrick",
    group: "higher",
    mindfulness: 4.23,
    time: 25,
    grade: 4.00,
  },
  {
    name: "Jerry",
    group: "higher",
    mindfulness: 4.19,
    time: 12,
    grade: 3.70,
  },
  {
    name: "Paul",
    group: "lower",
    mindfulness: 3.03,
    time: 47,
    grade: 4.00,
  },
  {
    name: "Sarah",
    group: "lower",
    mindfulness: 2.57,
    time: 42,
    grade: 3.50,
  },
  {
    name: "Taylor",
    group: "lower",
    mindfulness: 2.65,
    time: 55,
    grade: 3.70,
  },
  {
    name: "Alex",
    group: "lower",
    mindfulness: 2.19,
    time: 92,
    grade: 3.50,
  },
];

const RQ3_FACET_CONNECTIONS = [
  {
    key: "observe",
    label: "Observing",
    color: "#e53935",
    strategy: "attention",
    regulation:
      "Recognition of emotional and cognitive experiences.",
    relevance:
      "Identifying difficulties that interfere with progress.",
  },
  {
    key: "describe",
    label: "Describing",
    color: "#fb8c00",
    strategy: "attention",
    regulation:
      "Understanding emotional experiences and their perceived sources.",
    relevance:
      "Identifying conditions that require a response.",
  },
  {
    key: "act-aware",
    label: "Acting with Awareness",
    color: "#fdd835",
    strategy: "attention",
    regulation:
      "Deliberate monitoring and direction of attention.",
    relevance:
      "Maintaining concentration and adjusting attentional focus.",
  },
  {
    key: "nonjudge",
    label: "Nonjudging",
    color: "#43a047",
    strategy: "cognitive",
    regulation:
      "Acceptance of internal experiences without additional negative evaluation.",
    relevance:
      "Responding to difficulty without reinforcing negative self-evaluations.",
  },
  {
    key: "nonreact",
    label: "Nonreactivity",
    color: "#1e88e5",
    strategy: "response",
    regulation:
      "Reduced automatic reactions to thoughts and emotions.",
    relevance:
      "Creating opportunities to reconsider unsuccessful approaches.",
  },
];

function RQ3Tabs({
  options,
  selected,
  onSelect,
}) {
  return (
    <div style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
      justifyContent: "center",
      margin: "14px 0 20px",
    }}>
      {options.map(option => (
        <button
          key={option.key}
          type="button"
          aria-pressed={selected === option.key}
          onClick={() => onSelect(option.key)}
          style={{
            ...styles.theoryTabButton,
            ...studyGlassButton(
              selected === option.key,
              option.color || "#ead7a4"
            ),
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function RQ3SourceNote({ children }) {
  return (
    <p style={{
      ...styles.methodFigureCaption,
      textAlign: "right",
      margin: "16px 0 0",
    }}>
      {children}
    </p>
  );
}

function RQ3Subheading({
  number,
  children,
}) {
  return (
    <div style={{
      margin: "0 0 16px",
    }}>
      {number ? (
        <div style={{
          ...styles.sectionKicker,
          marginBottom: "8px",
        }}>
          {number}
        </div>
      ) : null}

      <h3 style={{
        ...styles.modelTitle,
        fontSize: "1.35rem",
        fontWeight: 500,
        margin: 0,
      }}>
        {children}
      </h3>
    </div>
  );
}

function RQ3ParticipantIntegration() {
  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "20px",
    }}>

      <div style={{
        marginTop: 0,
        marginBottom: "14px",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: 0,
        }}>
          Participant-level comparison
        </h3>
      </div>

        <div style={{
          ...styles.tableWrap,
          marginTop: "18px",
        }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {[
                  "Participant",
                  "Mindfulness score",
                  "Completion time (min)",
                  "Average course grade (4.0)",
                ].map(label => (
                  <th key={label} style={styles.th}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {["higher", "lower"].map(group => (
                <RQ3ParticipantTableGroup
                  key={group}
                  group={group}
                />
              ))}
            </tbody>
          </table>
        </div>


    </div>
  );
}

function RQ3ParticipantTableGroup({ group }) {
  const items = RQ3_PARTICIPANTS.filter(
    item => item.group === group
  );

  const means = group === "higher"
    ? ["4.10", "15.67", "3.82"]
    : ["2.61", "59.00", "3.68"];

  return (
    <>
      <tr>
        <th
          colSpan={4}
          style={{
            ...styles.th,
            color: rq2GroupColor(group),
            textAlign: "left",
            background:
              "rgba(255,255,255,0.035)",
          }}
        >
          {rq2GroupLabel(group)}
        </th>
      </tr>

      {items.map(item => (
        <tr key={item.name}>
          <td style={styles.tdStrong}>
            {item.name}
          </td>

          <td style={styles.td}>
            {item.mindfulness.toFixed(2)}
          </td>

          <td style={styles.td}>
            {item.time}
          </td>

          <td style={styles.td}>
            {item.grade.toFixed(2)}
          </td>
        </tr>
      ))}

      <tr>
        <td style={{
          ...styles.tdStrong,
          color: rq2GroupColor(group),
        }}>
          Group mean
        </td>

        {means.map((value, index) => (
          <td
            key={index}
            style={{
              ...styles.tdStrong,
              color: rq2GroupColor(group),
            }}
          >
            {value}
          </td>
        ))}
      </tr>
    </>
  );
}

function RQ3MeanComparison({
  title,
  higher,
  lower,
  suffix = "",
}) {
  const maximum = Math.max(higher, lower);

  return (
    <div style={{ marginBottom: "22px" }}>
      <h4 style={{
        ...styles.modelTitle,
        fontSize: "1.02rem",
        margin: "0 0 12px",
      }}>
        {title}
      </h4>

      {[
        ["higher", higher],
        ["lower", lower],
      ].map(([group, value]) => (
        <div key={group} style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(0, 1fr) 90px",
          alignItems: "center",
          gap: "15px",
          marginBottom: "9px",
        }}>
          <div style={{
            height: "22px",
            borderRadius: "4px",
            background:
              "rgba(255,255,255,0.05)",
            overflow: "hidden",
          }}>
            <div style={{
              height: "100%",
              width: `${value / maximum * 100}%`,
              background: rq2GroupColor(group),
              borderRadius: "4px",
            }} />
          </div>

          <div style={{
            color: rq2GroupColor(group),
            textAlign: "right",
            fontVariantNumeric: "tabular-nums",
          }}>
            {value.toFixed(2)}{suffix}
          </div>
        </div>
      ))}
    </div>
  );
}

function RQ3RegulatoryDemand() {
  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "20px",
    }}>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "14px 26px",
        marginBottom: "24px",
      }}>
        {["higher", "lower"].map(group => (
          <div key={group} style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
          }}>
            <span style={{
              width: "12px",
              height: "12px",
              borderRadius: "3px",
              background: rq2GroupColor(group),
            }} />

            <span style={styles.note}>
              {rq2GroupLabel(group)}
            </span>
          </div>
        ))}
      </div>

      <RQ3MeanComparison
        title="Puzzle completion time"
        higher={15.67}
        lower={59.00}
        suffix=" min"
      />

      <RQ3MeanComparison
        title="Emotional experience codes"
        higher={4.17}
        lower={7.50}
      />

      <RQ3MeanComparison
        title="Regulatory response codes"
        higher={5.00}
        lower={8.00}
      />

      <p style={styles.note}>
        Each pair uses its own scale, beginning at zero.
        Values represent descriptive group means.
      </p>

      <ResearchIntegrityDivider />

      <ResearchIntegrityHeading>
        Contrasting participant cases
      </ResearchIntegrityHeading>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>
                Measure
              </th>

              <th style={{
                ...styles.th,
                color: rq2GroupColor("higher"),
              }}>
                Ethan
              </th>

              <th style={{
                ...styles.th,
                color: rq2GroupColor("lower"),
              }}>
                Alex
              </th>
            </tr>
          </thead>

          <tbody>
            {[
              ["Puzzle completion time", "2 min", "92 min"],
              ["Emotional experience codes", "1", "10"],
              ["Regulatory response codes", "1", "23"],
            ].map(([label, a, b]) => (
              <tr key={label}>
                <td style={styles.tdStrong}>
                  {label}
                </td>

                <td style={styles.td}>{a}</td>

                <td style={styles.td}>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ResearchIntegrityDivider />

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
        gap: "24px 36px",
      }}>
        <div>
          <ResearchIntegrityHeading>
            Regulatory demand
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            The need to manage emotional experiences
            arising from problem-solving difficulties.
          </p>
        </div>

        <div>
          <ResearchIntegrityHeading>
            Regulatory effectiveness
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            The extent to which a regulatory response
            addresses emotional difficulties and supports
            the individual's goals.
          </p>
        </div>
      </div>

      <p style={styles.noteLarge}>
        Ethan and Alex illustrate how longer periods of
        problem-solving difficulty can create additional
        opportunities for emotional experiences and
        regulatory responses. More coded regulatory efforts
        do not necessarily indicate greater effectiveness.
      </p>

      <p style={{
        ...styles.noteLarge,
        color: "#bfb6a5",
        fontStyle: "italic",
      }}>
        Code counts are influenced by task duration,
        verbalization, and interview responses. They are
        not standardized measures of regulatory frequency,
        demand, or effectiveness.
      </p>


    </div>
  );
}

const RQ3_FACET_EVIDENCE = {
  "observe": [
    [
      "Oliver",
      "I’m feeling a little bit frustrated."
    ],
    [
      "Paul",
      "I guess my brain is struggling to think of new things. It’s getting a little tired."
    ]
  ],
  "describe": [
    [
      "Ethan",
      "It’s easy for me to just to the list of all the things I’m feeling and why."
    ],
    [
      "Hannah",
      "That is why I’m confusing myself, because I’m focusing too much on that."
    ]
  ],
  "act-aware": [
    [
      "Jerry",
      "being able to return your attention to a task again and again"
    ],
    [
      "Hannah",
      "Skip it and then go on to what I can finish and then come back at the end because it just gives me peace of mind knowing that I’m not wasting all my time."
    ]
  ],
  "nonjudge": [
    [
      "Taylor",
      "I’m a perfectionist. And something I am trying to take control over is allowing myself to not get something right."
    ],
    [
      "Mike",
      "I’m not just supposed to understand it immediately. That’s why we do the homework and we do the assessments and things like that."
    ]
  ],
  "nonreact": [
    [
      "Mike",
      "So whenever I get stressed, I just pause for a second and take a breath."
    ],
    [
      "Oliver",
      "When I got frustrated with a specific piece, I would just put it to the side and play around with the other pieces and then come back to the other piece again to see if I could fit it back in."
    ]
  ]
};

const RQ3_ADDITIONAL_FACET_EVIDENCE = {
  "observe": [
    [
      "Mike",
      "My confidence started going down a little bit."
    ],
    [
      "Sarah",
      "I just keep trying the same thing over and over again."
    ]
  ],
  "describe": [
    [
      "Mike",
      "I feel like I’ve been working so hard on finals that this is a lot harder than it would normally be."
    ],
    [
      "Alex",
      "I get a little bit too focused on a task that I don’t sit back and see the whole picture together."
    ]
  ],
  "act-aware": [
    [
      "Hannah",
      "I just stop the thought, crumple it up, throw it over my shoulder and I focus in. And just like those things don’t matter right now."
    ],
    [
      "Oliver",
      "When I get frustrated with my homework, I will often just switch which class I’m working on. And then I’ll come back to the other class."
    ]
  ],
  "nonjudge": [
    [
      "Patrick",
      "I think it’s important to take a step back and take a breath and be like, this problem is not going to be the life or death of me."
    ],
    [
      "Oliver",
      "I can get frustrated and retry as many times as I needed, but I knew I could figure it out."
    ]
  ],
  "nonreact": [
    [
      "Patrick",
      "just sitting there and taking that breath and then letting the frustration go. And you can enter the program again with a clear mind."
    ],
    [
      "Jerry",
      "I’m worried about statics but that’s not important right now. I’ll be able to shut that off."
    ]
  ]
};

function RQ3FacetViewer() {
  const [selected, setSelected] = useState("observe");

  const facet = RQ3_FACET_CONNECTIONS.find(
    item => item.key === selected
  );

  const evidence = RQ3_FACET_EVIDENCE[facet.key];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "20px",
    }}>
      <RQ3Tabs
        options={RQ3_FACET_CONNECTIONS}
        selected={selected}
        onSelect={setSelected}
      />

      <div style={{
        maxWidth: "900px",
        margin: "0 auto",
      }}>
        <div style={{
          padding: "20px",
          border: `1px solid ${facet.color}`,
          borderRadius: "6px",
          background: "rgba(255,255,255,0.025)",
          textAlign: "center",
        }}>
          <div style={{
            fontSize: "1.4rem",
            color: facet.color,
          }}>
            {facet.label}
          </div>
        </div>

        <div
          aria-hidden="true"
          style={{
            textAlign: "center",
            fontSize: "1.5rem",
            color: "#c9a56a",
            padding: "6px",
          }}
        >
          ↓
        </div>

        {[
          [
            "Contribution to emotion regulation",
            facet.regulation,
          ],
          [
            "Relevance to problem solving",
            facet.relevance,
          ],
        ].map(([label, description], index) => (
          <div key={label}>
            {index === 1 ? (
              <div
                aria-hidden="true"
                style={{
                  color: "#c9a56a",
                  fontSize: "1.5rem",
                  padding: "6px",
                  textAlign: "center",
                }}
              >
                ↓
              </div>
            ) : null}

            <div style={{
              padding: "18px 22px",
              border:
                "1px solid rgba(201,165,106,0.4)",
              borderRadius: "6px",
              background:
                "rgba(201,165,106,0.045)",
              textAlign: "center",
            }}>
              <div style={{
                color: "#c9a56a",
                fontSize: "0.9rem",
                marginBottom: "10px",
              }}>
                {label}
              </div>

              <div style={{
                color: "#eee8dc",
                fontSize: "1.08rem",
                lineHeight: 1.45,
              }}>
                {description}
              </div>

              <div style={{
                marginTop: "16px",
                paddingTop: "14px",
                borderTop: "1px solid rgba(255,255,255,0.10)",
                textAlign: "left",
              }}>
                {[
                  evidence[index],
                  RQ3_ADDITIONAL_FACET_EVIDENCE[facet.key][index],
                ].map(([participant, quote], quoteIndex) => (
                  <div
                    key={`${participant}-${quoteIndex}`}
                    style={{
                      borderTop: quoteIndex === 0
                        ? "none"
                        : "1px solid rgba(255,255,255,0.12)",
                      paddingTop: quoteIndex === 0
                        ? "0"
                        : "14px",
                      marginTop: quoteIndex === 0
                        ? "0"
                        : "14px",
                    }}
                  >
                    <blockquote style={{
                      margin: 0,
                      paddingLeft: "14px",
                      borderLeft: `2px solid ${facet.color}`,
                      color: "#d8d0c0",
                      fontSize: "0.95rem",
                      fontStyle: "italic",
                      lineHeight: 1.5,
                      textAlign: "left",
                    }}>
                      “{quote}”
                    </blockquote>

                    <div style={{
                      color: facet.color,
                      fontSize: "0.85rem",
                      textAlign: "right",
                      marginTop: "8px",
                    }}>
                      — {participant}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>


    </div>
  );
}

function RQ3RegulatoryCycle() {
  const [enabled, setEnabled] = useState("on");
  const regulation = enabled === "on";

  const stages = [
    "Unsuccessful attempt",
    "Reduced perceived control",
    "Frustration, anxiety, doubt",
    "Restricted attention or fixation",
  ];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "20px",
    }}>
      <RQ3Tabs
        options={[
          {
            key: "off",
            label: "Unproductive cycle",
          },
          {
            key: "on",
            label: "Regulatory interruption",
          },
        ]}
        selected={enabled}
        onSelect={setEnabled}
      />

      <svg
        viewBox="0 0 1000 460"
        role="img"
        aria-label={
          regulation
            ? "Proposed regulatory interruption of an unproductive emotional and cognitive cycle"
            : "Potential unproductive emotional and cognitive cycle"
        }
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          fontFamily: "Times New Roman, Times, serif",
        }}
      >
        <defs>
          {[
            ["red", "#b48470"],
            ["gold", "#c9a56a"],
            ["green", "#8fbca0"],
          ].map(([key, color]) => (
            <marker
              key={key}
              id={`rq3-cycle-${key}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path
                d="M0 0 L10 5 L0 10 Z"
                fill={color}
              />
            </marker>
          ))}
        </defs>

        {stages.map((label, index) => {
          const y = 20 + index * 112;

          return (
            <g key={label}>
              <rect
                x="30"
                y={y}
                width="430"
                height="70"
                rx="6"
                fill="#302927"
                stroke="#a97b67"
              />

              <text
                x="245"
                y={y + 43}
                textAnchor="middle"
                fill="#eee8dc"
                fontSize="23"
              >
                {label}
              </text>

              {index < 3 ? (
                <path
                  d={`M245 ${y + 70} V${y + 110}`}
                  stroke="#b48470"
                  strokeWidth="1.7"
                  markerEnd="url(#rq3-cycle-red)"
                />
              ) : null}
            </g>
          );
        })}

        <path
          d="M30 391 H8 V55 H28"
          stroke="#b48470"
          strokeWidth="1.8"
          fill="none"
          strokeDasharray={regulation
            ? "5 5"
            : undefined}
          opacity={regulation ? 0.5 : 1}
          markerEnd="url(#rq3-cycle-red)"
        />

        {regulation ? (
          <>
            <path
              d="M460 279 H538"
              stroke="#c9a56a"
              strokeWidth="2"
              markerEnd="url(#rq3-cycle-gold)"
            />

            <rect
              x="540"
              y="132"
              width="430"
              height="182"
              rx="6"
              fill="#302c23"
              stroke="#c9a56a"
            />

            <text
              x="755"
              y="169"
              textAnchor="middle"
              fill="#ead7a4"
              fontSize="25"
            >
              Emotion regulation
            </text>

            {[
              "Attentional deployment",
              "Cognitive change",
              "Response modulation",
            ].map((label, index) => (
              <text
                key={label}
                x="755"
                y={208 + index * 35}
                textAnchor="middle"
                fontSize="22"
                fill="#eee8dc"
              >
                {label}
              </text>
            ))}

            <path
              d="M755 314 V354"
              stroke="#8fbca0"
              strokeWidth="1.8"
              markerEnd="url(#rq3-cycle-green)"
            />

            <rect
              x="540"
              y="356"
              width="430"
              height="70"
              rx="6"
              fill="#27312b"
              stroke="#8fbca0"
            />

            <text
              x="755"
              y="384"
              textAnchor="middle"
              fontSize="22"
              fill="#9ac5aa"
            >
              Restore task-directed attention
            </text>

            <text
              x="755"
              y="411"
              textAnchor="middle"
              fontSize="20"
              fill="#eee8dc"
            >
              Evaluate and adjust approach
            </text>
          </>
        ) : (
          <>
            <text
              x="755"
              y="217"
              fontSize="23"
              textAnchor="middle"
              fill="#bfb6a5"
            >
              Potential continuing cycle
            </text>

            <text
              x="755"
              y="250"
              fontSize="18"
              textAnchor="middle"
              fill="#a9a49a"
            >
              Difficulty generates further regulatory demands
            </text>
          </>
        )}
      </svg>

      <p style={{
        ...styles.noteLarge,
        marginTop: "18px",
      }}>
        {regulation
          ? "Regulatory responses can create opportunities to reconsider emotional appraisals, disengage from restrictive assumptions, and redirect attention toward the task."
          : "Repeated unsuccessful attempts may undermine perceived control. Emotional responses and restricted attention may contribute to further difficulty and additional demands for regulation."}
      </p>


    </div>
  );
}

function RQ3SharedVariance() {
  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "22px",
      marginTop: "20px",
    }}>
      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
        gap: "22px",
      }}>
        {[
          ["Pearson correlation", "r = .37"],
          ["Statistical significance", "p < .001"],
          ["Shared variance", "13.69%"],
        ].map(([label, value]) => (
          <div key={label}>
            <div style={styles.note}>
              {label}
            </div>

            <div style={{
              fontSize: "1.9rem",
              color: "#ead7a4",
              marginTop: "8px",
              fontVariantNumeric: "tabular-nums",
            }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        display: "flex",
        width: "100%",
        height: "34px",
        borderRadius: "5px",
        overflow: "hidden",
        margin: "24px 0 14px",
        border:
          "1px solid rgba(255,255,255,0.12)",
      }}>
        <div
          title="13.69% shared variance"
          style={{
            width: "13.69%",
            background: "#c9a56a",
          }}
        />

        <div
          title="86.31% not shared in this bivariate relationship"
          style={{
            width: "86.31%",
            background:
              "rgba(255,255,255,0.10)",
          }}
        />
      </div>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
      }}>
        <span style={{ color: "#ead7a4" }}>
          13.69% shared variance
        </span>

        <span style={styles.note}>
          86.31% remaining variance
        </span>
      </div>

      <p style={{
        ...styles.noteLarge,
        marginTop: "20px",
      }}>
        Mindfulness traits represent one factor associated
        with problem-solving performance. The moderate correlation
        leaves substantial variation unexplained by this
        bivariate relationship. It does not quantify the
        causal contribution of mindfulness or emotion
        regulation to academic achievement.
      </p>
    </div>
  );
}

function RQ3IntegratedModel() {
  const [selected, setSelected] = useState("all");

  const facet = RQ3_FACET_CONNECTIONS.find(
    item => item.key === selected
  );

  const stages = [
    {
      key: "attention",
      title: "Attentional deployment",
      lines: [
        "Redirecting and",
        "allocating attention",
      ],
      y: 84,
    },
    {
      key: "cognitive",
      title: "Cognitive change",
      lines: [
        "Reframing the meaning",
        "of difficulty",
      ],
      y: 218,
    },
    {
      key: "response",
      title: "Response modulation",
      lines: [
        "Managing emotional",
        "reactions",
      ],
      y: 352,
    },
  ];

  const activeStrategy =
    facet ? facet.strategy : null;

  const processLines = [
    ["Recover from emotional", "disruptions"],
    ["Restore task-directed", "attention"],
    ["Reconsider and adjust", "approaches"],
    ["Sustain productive", "persistence"],
  ];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "18px",
      marginTop: "22px",
    }}>
      <RQ3Tabs
        options={[
          {
            key: "all",
            label: "Complete model",
          },
          ...RQ3_FACET_CONNECTIONS,
        ]}
        selected={selected}
        onSelect={setSelected}
      />

      <div style={{
        overflowX: "auto",
      }}>
        <svg
          viewBox="0 0 1400 560"
          role="img"
          aria-label="Integrated explanatory model connecting mindfulness traits, emotion regulation, problem-solving processes, and performance, with a separate quantitative association"
          style={{
            display: "block",
            width: "100%",
            minWidth: "730px",
            height: "auto",
            fontFamily: "Times New Roman, Times, serif",
          }}
        >
          <defs>
            <marker
              id="rq3-model-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path
                d="M0 0 L10 5 L0 10 Z"
                fill="#c9a56a"
              />
            </marker>
          </defs>

          {[
            {
              x: 10,
              w: 285,
              title: "Mindfulness traits",
              subtitle: "FFMQ-39",
            },
            {
              x: 350,
              w: 310,
              title: "Emotion regulation",
              subtitle: "Gross (2015)",
            },
            {
              x: 715,
              w: 310,
              title: "Problem-solving processes",
            },
            {
              x: 1080,
              w: 310,
              title: "Performance",
            },
          ].map(column => (
            <g key={column.title}>
              <rect
                x={column.x}
                y="12"
                width={column.w}
                height="446"
                rx="7"
                fill="#222325"
                stroke="#55534e"
              />

              <path
                d={`M${column.x + 7} 12
                    H${column.x + column.w - 7}
                    Q${column.x + column.w} 12
                    ${column.x + column.w} 19
                    V64 H${column.x} V19
                    Q${column.x} 12 ${column.x + 7} 12 Z`}
                fill="#3e3526"
              />

              <text
                x={column.x + column.w / 2}
                y={column.subtitle ? 33 : 43}
                fontSize={
                  column.title === "Problem-solving processes"
                    ? 20
                    : 23
                }
                textAnchor="middle"
                fill="#ead7a4"
              >
                {column.title}
              </text>

              {column.subtitle ? (
                <text
                  x={column.x + column.w / 2}
                  y="53"
                  fontSize="16"
                  textAnchor="middle"
                  fill="#bfb6a5"
                >
                  {column.subtitle}
                </text>
              ) : null}
            </g>
          ))}

          {RQ3_FACET_CONNECTIONS.map((item, index) => {
            const stage = stages.find(
              value => value.key === item.strategy
            );

            const y = 84 + index * 74;
            const startY = y + 27;
            const endY = stage.y + 48;
            const middleX = 308 + index * 7;
            const active =
              selected === "all" ||
              selected === item.key;

            return (
              <path
                key={item.key}
                d={`M282 ${startY}
                    H${middleX}
                    V${endY}
                    H360`}
                stroke={selected === item.key
                  ? item.color
                  : "#c9a56a"}
                strokeWidth={
                  selected === item.key ? 2.6 : 1.4
                }
                opacity={active ? 1 : 0.20}
                fill="none"
                markerEnd="url(#rq3-model-arrow)"
              />
            );
          })}

          {RQ3_FACET_CONNECTIONS.map((item, index) => {
            const y = 84 + index * 74;
            const active =
              selected === "all" ||
              selected === item.key;

            return (
              <g
                key={item.key}
                opacity={active ? 1 : 0.35}
                onClick={() => setSelected(item.key)}
                role="button"
                tabIndex={0}
                aria-label={`Select ${item.label}`}
                onKeyDown={event => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    setSelected(item.key);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x="22"
                  y={y}
                  width="260"
                  height="54"
                  rx="5"
                  fill={selected === item.key
                    ? `${item.color}22`
                    : "#191a1c"}
                  stroke={item.color}
                  strokeWidth={
                    selected === item.key ? 2 : 1
                  }
                />

                <text
                  x="152"
                  y={y + 34}
                  textAnchor="middle"
                  fill={item.color}
                  fontSize={
                    item.key === "act-aware" ? 19 : 22
                  }
                >
                  {item.label}
                </text>
              </g>
            );
          })}

          {stages.map(stage => {
            const active =
              !activeStrategy ||
              activeStrategy === stage.key;

            return (
              <g
                key={stage.key}
                opacity={active ? 1 : 0.35}
              >
                <rect
                  x="362"
                  y={stage.y}
                  width="286"
                  height="96"
                  rx="5"
                  fill={
                    activeStrategy === stage.key
                      ? "#383225"
                      : "#292a28"
                  }
                  stroke="#a38a59"
                  strokeWidth={
                    activeStrategy === stage.key ? 2 : 1
                  }
                />

                <text
                  x="505"
                  y={stage.y + 26}
                  textAnchor="middle"
                  fontSize="21"
                  fill="#eee8dc"
                >
                  {stage.title}
                </text>

                {stage.lines.map((line, index) => (
                  <text
                    key={line}
                    x="505"
                    y={stage.y + 53 + index * 22}
                    fontSize="18"
                    textAnchor="middle"
                    fill="#bfb6a5"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          <path
            d="M660 268 H713"
            stroke="#c9a56a"
            strokeWidth="1.8"
            markerEnd="url(#rq3-model-arrow)"
          />

          {processLines.map((lines, index) => (
            <g key={lines[0]}>
              {index > 0 ? (
                <line
                  x1="738"
                  x2="1002"
                  y1={84 + index * 91 - 9}
                  y2={84 + index * 91 - 9}
                  stroke="rgba(255,255,255,0.10)"
                />
              ) : null}

              {lines.map((line, row) => (
                <text
                  key={line}
                  x="870"
                  y={108 + index * 91 + row * 25}
                  textAnchor="middle"
                  fontSize="22"
                  fill="#eee8dc"
                >
                  {line}
                </text>
              ))}
            </g>
          ))}

          <path
            d="M1025 268 H1078"
            stroke="#c9a56a"
            strokeWidth="1.8"
            markerEnd="url(#rq3-model-arrow)"
          />

          {[
            {
              y: 84,
              title: "Puzzle efficiency",
              subtitle: "Completion time",
              higher: "15.67 min",
              lower: "59.00 min",
            },
            {
              y: 271,
              title: "Problem-solving performance",
              subtitle: "Average grade (4.0 scale)",
              higher: "3.82",
              lower: "3.68",
            },
          ].map(item => (
            <g key={item.title}>
              <rect
                x="1092"
                y={item.y}
                width="286"
                height="177"
                rx="5"
                fill="#191a1c"
                stroke="#796747"
              />

              <text
                x="1235"
                y={item.y + 31}
                fontSize="22"
                textAnchor="middle"
                fill="#eee8dc"
              >
                {item.title}
              </text>

              <text
                x="1235"
                y={item.y + 57}
                fontSize="16"
                textAnchor="middle"
                fill="#bfb6a5"
              >
                {item.subtitle}
              </text>

              <text
                x="1235"
                y={item.y + 105}
                fontSize="22"
                textAnchor="middle"
                fill={rq2GroupColor("higher")}
              >
                Higher: {item.higher}
              </text>

              <text
                x="1235"
                y={item.y + 145}
                fontSize="22"
                textAnchor="middle"
                fill={rq2GroupColor("lower")}
              >
                Lower: {item.lower}
              </text>
            </g>
          ))}

          <path
            d="M152 458 V500 H1235 V458"
            stroke="#ead7a4"
            strokeWidth="2"
            fill="none"
          />

          <rect
            x="380"
            y="478"
            width="640"
            height="44"
            rx="5"
            fill="#252320"
            stroke="#c9a56a"
          />

          <text
            x="700"
            y="506"
            fontSize="22"
            textAnchor="middle"
            fill="#ead7a4"
          >
            Direct association (Phase 1):
            {" "}r = .37, p &lt; .001
          </text>

          <text
            x="700"
            y="550"
            fontSize="18"
            textAnchor="middle"
            fill="#bfb6a5"
          >
            Proposed explanatory mechanism,
            not a statistically established mediator
          </text>
        </svg>
      </div>


    </div>
  );
}


function RQ3AwarenessEvidence() {
  const participants = [
    {
      name: "Oliver",
      group: "higher",
      awareness:
        "Recognized frustration with a particular puzzle piece.",
      response:
        "Set the piece aside, explored other arrangements, and returned later.",
      quote:
        "When I got frustrated with a specific piece, I would just put it to the side and play around with the other pieces and then come back to the other piece again to see if I could fit it back in.",
    },
    {
      name: "Sarah",
      group: "lower",
      awareness:
        "Recognized distraction and repetitive thinking.",
      response:
        "Continued repetitive approaches and unnecessary strategy changes.",
      quote:
        "I just keep trying the same thing over and over again",
    },
    {
      name: "Alex",
      group: "lower",
      awareness:
        "Recognized excessive focus and repetitive thinking.",
      response:
        "Experienced difficulty disengaging from unsuccessful approaches.",
      quote:
        "I get a little bit too focused on a task that I don’t sit back and see the whole picture",
    },
  ];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "18px",
      marginTop: "20px",
      marginBottom: "22px",
    }}>
      <h3 style={{
        ...styles.theoryFeatureTitle,
        margin: "0 0 20px",
      }}>
        From awareness to regulatory action
      </h3>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
        gap: "14px",
        alignItems: "stretch",
      }}>
        {participants.map(item => {
          const person = RQ3_PARTICIPANTS.find(
            row => row.name === item.name
          );

          const color = rq2GroupColor(item.group);

          return (
            <article
              key={item.name}
              style={{
                ...methodologyPanel,
                padding: "18px",
                borderTop: `2px solid ${color}`,
                display: "flex",
                flexDirection: "column",
                minWidth: 0,
              }}
            >
              <h3 style={{
                ...styles.modelTitle,
                color,
                fontSize: "1.25rem",
                margin: "0 0 6px",
              }}>
                {item.name}
              </h3>

              <div style={{
                color,
                fontSize: "0.85rem",
                marginBottom: "16px",
              }}>
                {rq2GroupLabel(item.group)}
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                marginBottom: "18px",
              }}>
                {[
                  [
                    "Mindfulness",
                    person.mindfulness.toFixed(2),
                  ],
                  [
                    "Completion time",
                    `${person.time} min`,
                  ],
                ].map(([label, value]) => (
                  <div key={label} style={{
                    background: `${color}09`,
                    border: `1px solid ${color}30`,
                    borderRadius: "6px",
                    padding: "10px",
                    textAlign: "center",
                  }}>
                    <div style={{
                      color,
                      fontSize: "1.4rem",
                      fontVariantNumeric: "tabular-nums",
                      marginBottom: "6px",
                    }}>
                      {value}
                    </div>

                    <div style={{
                      ...styles.note,
                      fontSize: "0.78rem",
                      textAlign: "center",
                    }}>
                      {label}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                color: "#ead7a4",
                fontSize: "1rem",
                marginBottom: "8px",
              }}>
                Awareness identified
              </div>

              <p style={{
                ...styles.findingBody,
                textAlign: "left",
                margin: 0,
                lineHeight: 1.45,
              }}>
                {item.awareness}
              </p>

              <div
                aria-hidden="true"
                style={{
                  color: "#c9a56a",
                  textAlign: "center",
                  fontSize: "1.65rem",
                  padding: "10px 0",
                }}
              >
                ↓
              </div>

              <div style={{
                color: "#ead7a4",
                fontSize: "1rem",
                marginBottom: "8px",
              }}>
                Regulatory response
              </div>

              <p style={{
                ...styles.findingBody,
                textAlign: "left",
                margin: "0 0 18px",
                lineHeight: 1.45,
              }}>
                {item.response}
              </p>

              <div style={{ flex: 1 }} />

              <blockquote style={{
                margin: 0,
                padding: "12px 0 0 12px",
                borderLeft: `2px solid ${color}`,
                color: "#d8d0c0",
                fontSize: "0.9rem",
                fontStyle: "italic",
                lineHeight: 1.45,
                textAlign: "left",
              }}>
                “{item.quote}”
              </blockquote>
            </article>
          );
        })}
      </div>

      <div style={{
        ...methodologyGoldPanel,
        padding: "14px 18px",
        marginTop: "18px",
      }}>
        <p style={{
          ...styles.findingBody,
          textAlign: "left",
          margin: 0,
        }}>
          All three participants demonstrated awareness,
          but differed in how they translated that awareness
          into adjustments to their problem-solving approaches.
        </p>
      </div>
    </div>
  );
}

function RQ3IntegratedFindings() {
  return (
    <section id="rq3" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          RQ3 — Integrated findings
        </div>

        <h2 style={styles.h2}>
          Emotion regulation as an explanatory mechanism
        </h2>

        <p style={styles.noteLarge}>
          How do differences in emotion regulation help
          explain the relationship between mindfulness
          traits and problem-solving performance among
          undergraduate engineering students?
        </p>
      </div>

      <p style={styles.noteLarge}>
        The quantitative phase identified a moderate
        positive relationship between overall mindfulness
        traits and average course grades. The qualitative
        phase provided insight into how students manage
        emotional difficulties, recover from disruptions,
        and adjust their approaches during problem solving.
      </p>

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Integration of mindfulness traits and
        problem-solving performance
      </RQ3Subheading>

      <RQ3ParticipantIntegration />

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
        gap: "24px",
        marginTop: "24px",
      }}>
        <div>
          <ResearchIntegrityHeading>
            Puzzle performance
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            All six higher-mindfulness participants
            completed the puzzle within 26 minutes.
            Lower-mindfulness participants required
            between 42 and 92 minutes. Completion times
            did not overlap in this qualitative sample.
          </p>
        </div>

        <div>
          <ResearchIntegrityHeading>
            Problem-solving performance
          </ResearchIntegrityHeading>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
          }}>
            Average course grades were slightly higher
            in the higher-mindfulness group, but grades
            overlapped substantially. Paul achieved an
            average grade of 4.00 despite belonging
            to the lower-mindfulness group.
          </p>
        </div>
      </div>

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Emotion regulation as a link between mindfulness
        traits and problem-solving performance
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        Participants in both mindfulness groups
          demonstrated emotional and metacognitive awareness.
          However, they differed in how they translated that
          awareness into regulatory action. These findings
          suggest that the contribution of mindfulness to
          problem-solving performance may involve the
          coordination of awareness, acceptance,
          nonreactivity, and deliberate attention.
      </p>

      <RQ3AwarenessEvidence />

        <RQ3FacetViewer />

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Interrupting unproductive emotional
        and cognitive cycles
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        Control-Value Theory explains how perceived control
        and subjective value contribute to achievement
        emotions. Repeated unsuccessful attempts may
        undermine confidence and contribute to frustration,
        which can interfere with concentration and the
        consideration of alternative approaches.
      </p>

      <RQ3RegulatoryCycle />

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Managing cognitive resources and supporting
        productive persistence
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        Cognitive Load Theory provides a complementary
        interpretation of the findings. Emotional concerns,
        distracting thoughts, and repetitive thinking may
        compete with the limited cognitive resources
        available for problem solving.
      </p>

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
        gap: "26px",
        margin: "24px 0",
      }}>
        {[
          [
            "Persistence",
            "Continuing effort toward a goal.",
            "#c9a56a",
          ],
          [
            "Productive persistence",
            "Monitoring progress, evaluating the current approach, and adjusting effort when necessary.",
            "#8fbca0",
          ],
        ].map(([title, description, color]) => (
          <div key={title} style={{
            borderTop: `2px solid ${color}`,
            paddingTop: "16px",
          }}>
            <h3 style={{
              ...styles.modelTitle,
              color,
              margin: "0 0 12px",
            }}>
              {title}
            </h3>

            <p style={{
              ...styles.findingBody,
              textAlign: "left",
            }}>
              {description}
            </p>
          </div>
        ))}
      </div>

      <p style={styles.noteLarge}>
        Emotion regulation may support the redirection of
        cognitive resources toward task-relevant information,
        allowing students to reconsider assumptions and
        evaluate alternative approaches.
      </p>

      <p style={{
        ...styles.noteLarge,
        color: "#bfb6a5",
        fontStyle: "italic",
      }}>
        Working memory capacity and cognitive load were
        not directly measured in this study.
      </p>

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Regulatory demand and its relationship with
        problem-solving efficiency
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        A greater number of coded regulatory responses
        did not consistently correspond to more efficient
        problem solving.
      </p>

      <RQ3RegulatoryDemand />

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Explaining the moderate positive relationship
      </RQ3Subheading>

      <RQ3SharedVariance />

      <div style={{ marginTop: "24px" }}>
        <ResearchIntegrityHeading>
          Why the relationship is not stronger
        </ResearchIntegrityHeading>

        <ResearchIntegrityRows rows={[
          [
            "Awareness",
            "Emotional and metacognitive awareness were identified in both mindfulness groups.",
          ],
          [
            "Regulatory strategies",
            "Deliberate emotion regulation was not exclusive to participants with higher mindfulness traits.",
          ],
          [
            "Regulatory demand",
            "More coded regulatory responses did not consistently correspond to better performance.",
          ],
          [
            "Individual variation",
            "Course grades overlapped substantially. Strong academic achievement was possible among participants with lower mindfulness traits.",
          ],
        ]} />
      </div>

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Integrated explanatory model
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        The model brings together the empirical association
        identified in RQ1, the regulatory processes examined
        in RQ2, and the integrated explanation developed
        in RQ3.
      </p>

      <RQ3IntegratedModel />

      <ResearchIntegrityDivider />

      <RQ3Subheading>
        Summary of findings for RQ3
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        Emotion regulation may help explain the relationship
        between mindfulness traits and problem-solving
        performance through its role in managing emotional
        disruptions and supporting recovery from difficulties.
      </p>

      <p style={styles.noteLarge}>
        The participant-level findings indicate that the
        contribution of regulation depends on how responses
        address the demands of the problem, rather than
        simply how frequently regulatory responses occur.
        Participants' accounts of engineering coursework
        connect these processes with the management of
        attention, time, and effort in academic contexts.
      </p>

      <RQ2KeyFinding>
        Emotion regulation provides a proposed partial
        explanation of how mindfulness-related characteristics
        become relevant to problem-solving performance.
        The explanatory model integrates quantitative and
        qualitative evidence but does not establish causal
        relationships or statistical mediation.
      </RQ2KeyFinding>
    </section>
  );
}



function FinalChapterNumberedRows({ rows }) {
  return (
    <div style={{
      display: "grid",
      gap: 0,
    }}>
      {rows.map((row, index) => (
        <div
          key={row.title}
          style={{
            display: "grid",
            gridTemplateColumns: "48px minmax(0, 1fr)",
            alignItems: "start",
            gap: "18px",
            padding: "22px 0",
            borderTop: index === 0
              ? "none"
              : "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div style={{
            color: "#c9a56a",
            fontSize: "1.7rem",
            fontWeight: 400,
            lineHeight: 1.2,
            fontVariantNumeric: "tabular-nums",
          }}>
            {String(index + 1).padStart(2, "0")}
          </div>

          <div>
            <h3 style={{
              ...styles.modelTitle,
              color: "#eee8dc",
              margin: "0 0 12px",
              fontSize: "1.17rem",
              lineHeight: 1.3,
            }}>
              {row.title}
            </h3>

            <p style={{
              ...styles.noteLarge,
              margin: 0,
            }}>
              {row.description}
            </p>

            {row.detail ? (
              <p style={{
                ...styles.noteLarge,
                margin: "12px 0 0",
              }}>
                {row.detail}
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

const DISCUSSION_THEORIES = [
  {
    key: "control-value",
    title: [
      "Control-Value Theory",
    ],
    question: "Why emotions arise",
    detail: [
      "Perceived control",
      "Subjective value",
      "Achievement emotions",
    ],
    citation: "Pekrun (2006)",
  },
  {
    key: "process-model",
    title: [
      "Process Model of",
      "Emotion Regulation",
    ],
    question: "How emotions are regulated",
    detail: [
      "Attentional deployment",
      "Cognitive change",
      "Response modulation",
    ],
    citation: "Gross (2002, 2015)",
  },
  {
    key: "cognitive-load",
    title: [
      "Cognitive Load Theory",
    ],
    question: "Why regulation matters",
    detail: [
      "Limited working memory",
      "Competing cognitive demands",
      "Task-directed attention",
    ],
    citation: "Sweller (2011)",
  },
];



function DiscussionInstructionalScaffolding() {
  const cards = [
    {
      title: "Technical scaffolding",
      subtitle: "Developing knowledge",
      points: [
        "Identify relevant information.",
        "Formulate and apply equations.",
        "Evaluate reasoning and solutions.",
      ],
    },
    {
      title: "Emotional scaffolding",
      subtitle: "Supporting knowledge application",
      points: [
        "Recognize emotional difficulties.",
        "Reappraise difficulty and redirect attention.",
        "Decide when to persist or adapt.",
      ],
    },
  ];

  return (
    <div style={{
      ...styles.theoryTabsCard,
      padding: "18px",
    }}>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "16px",
      }}>
        {cards.map(card => (
          <article
            key={card.title}
            style={{
              ...methodologyPanel,
              padding: "16px",
              minWidth: 0,
              textAlign: "left",
            }}
          >
            <h3 style={{
              ...styles.modelTitle,
              color: "#ead7a4",
              margin: "0 0 8px",
            }}>
              {card.title}
            </h3>

            <div style={{
              color: "#c9a56a",
              marginBottom: "16px",
            }}>
              {card.subtitle}
            </div>

            <div style={{
              display: "grid",
              gap: "10px",
            }}>
              {card.points.map(point => (
                <div key={point} style={{
                  display: "grid",
                  gridTemplateColumns: "8px minmax(0, 1fr)",
                  gap: "10px",
                  alignItems: "start",
                }}>
                  <span style={{ color: "#c9a56a" }}>
                    •
                  </span>

                  <span style={{
                    ...styles.findingBody,
                    textAlign: "left",
                    margin: 0,
                    lineHeight: 1.4,
                  }}>
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <svg
        viewBox="0 0 1000 38"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          display: "block",
          width: "100%",
          height: "38px",
        }}
      >
        <path
          d="M250 0 V13 H750 V0 M500 13 V33"
          fill="none"
          stroke="#c9a56a"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />

        <path
          d="M493 26 L500 33 L507 26"
          fill="none"
          stroke="#c9a56a"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div style={{
        ...methodologyGoldPanel,
        padding: "16px",
        textAlign: "center",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: "0 0 10px",
          textAlign: "center",
        }}>
          Engineering problem-solving competence
        </h3>

        <p style={{
          ...styles.findingBody,
          textAlign: "center",
          margin: 0,
        }}>
          Technical knowledge · Emotion regulation ·
          Productive persistence
        </p>
      </div>
    </div>
  );
}

function DissertationDiscussion() {
  const discussionRows = [
    {
      title:
        "The relationship between mindfulness traits and engineering problem-solving performance",
      description:
        "The moderate positive relationship extends research on mindfulness and problem-solving performance into foundational engineering mechanics courses, where students primarily solve well-structured technical problems.",
      detail:
        "Mindfulness does not replace domain-specific knowledge, mathematical skills, or appropriate problem-solving strategies. Its relevance concerns the conditions under which students access and apply these competencies.",
    },
    {
      title:
        "From emotional awareness to regulatory action",
      description:
        "Students across both mindfulness groups recognized emotional and cognitive difficulties. The more noticeable distinction concerned how students interpreted these experiences and translated awareness into regulatory responses.",
      detail:
        "The concept of meta-affect helps explain why recognizing frustration as information about an unsuccessful approach provides a different basis for action than interpreting it as evidence of personal inability.",
    },
    {
      title:
        "Emotion regulation as an explanatory mechanism",
      description:
        "Attentional deployment, cognitive change, and response modulation provide ways of addressing emotional disruptions that may interfere with problem solving. Their contribution lies in supporting the application of technical knowledge when students encounter difficulties.",
      detail:
        "The integrated findings position emotion regulation as a proposed explanatory mechanism, rather than a statistically established mediator of the mindfulness–performance relationship.",
    },
    {
      title:
        "Regulatory effort, flexibility, and productive persistence",
      description:
        "The presence or number of regulatory responses does not establish their effectiveness. Their contribution depends on the purpose, timing, and appropriateness of the response to the demands of the problem.",
      detail:
        "Productive persistence involves evaluating progress and adapting effort when necessary. Temporarily disengaging, reconsidering assumptions, or redirecting attention may support continued problem solving without abandoning the overall goal.",
    },
  ];

  return (
    <section id="discussion" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Discussions
        </div>

        <h2 style={styles.h2}>
          Understanding the emotional dimension
          of engineering problem solving
        </h2>

        <p style={styles.noteLarge}>
          The integrated findings contribute to
          understanding how emotional and regulatory
          processes become relevant to engineering
          problem-solving performance, particularly
          when students encounter uncertainty,
          unsuccessful attempts, and cognitive difficulties.
        </p>
      </div>

      <FinalChapterNumberedRows
        rows={discussionRows}
      />

      <ResearchIntegrityDivider />

      <RQ3Subheading number="Individual variation">
        Understanding the moderate relationship
      </RQ3Subheading>

      <p style={styles.noteLarge}>
        Mindfulness traits do not determine regulatory
        behavior in every situation. Participants with
        higher mindfulness traits also experienced
        frustration and attentional fixation, while
        participants with lower mindfulness traits
        demonstrated deliberate regulatory strategies.
      </p>

      <p style={styles.noteLarge}>
        The proposed explanation therefore emphasizes
        the interaction between dispositional mindfulness
        characteristics, situational regulatory responses,
        task demands, and existing technical competencies.
        Differences in puzzle completion times cannot
        be attributed exclusively to emotion regulation.
      </p>

      <ResearchIntegrityDivider />

      <div id="implications">
        <RQ3Subheading>
          Implications for engineering education
        </RQ3Subheading>
      </div>

      <DiscussionInstructionalScaffolding />

      <div style={{ marginTop: "22px" }}>
        <ResearchIntegrityRows rows={[
          [
            "Integrate emotion regulation",
            "Incorporate emotion regulation into existing engineering problem-solving instruction.",
          ],
          [
            "Move beyond awareness",
            "Normalize frustration and confusion while teaching practical regulatory strategies.",
          ],
          [
            "Encourage productive persistence",
            "Encourage reflection and strategic adjustment rather than repeated unsuccessful effort.",
          ],
        ]} />
      </div>

      <p style={{
        ...styles.note,
        textAlign: "left",
        marginTop: "16px",
        fontStyle: "italic",
      }}>
        Proposed instructional implications, not tested
        intervention effects.
      </p>
    </section>
  );
}

function DissertationConclusions() {
  const conclusions = [
    {
      question: "RQ1",
      title: "The relationship",
      description:
        "Overall mindfulness traits were moderately and positively associated with average course grades in Statics, Dynamics, and Mechanics of Materials.",
      evidence:
        "Pearson r = .37; p < .001; quantitative sample n = 128.",
    },
    {
      question: "RQ2",
      title: "The distinction",
      description:
        "Students in both mindfulness groups experienced similar emotional difficulties. Differences were more apparent in how participants translated awareness into regulatory actions, selected strategies, and adapted their problem-solving approaches.",
      evidence:
        "Four qualitative themes developed from the experiences of ten participants.",
    },
    {
      question: "RQ3",
      title: "The explanation",
      description:
        "Emotion regulation offers a proposed partial explanation of how mindfulness-related characteristics become relevant to performance through recovery from emotional disruptions, task-directed attention, strategy adjustment, and productive persistence.",
      evidence:
        "Integrated quantitative and qualitative findings; causal relationships and statistical mediation were not established.",
    },
  ];

  return (
    <section id="conclusions" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Conclusions
        </div>

        <h2 style={styles.h2}>
          Mindfulness, emotion regulation,
          and engineering problem solving
        </h2>

        <p style={styles.noteLarge}>
          This explanatory sequential mixed-methods
          study examined the relationship between
          mindfulness traits and problem-solving
          performance and explored the role of
          emotion regulation in explaining that relationship.
        </p>
      </div>

      <div style={{
        display: "grid",
        gap: 0,
        margin: "16px 0",
      }}>
        {conclusions.map((item, index) => (
          <div
            key={item.question}
            style={{
              display: "grid",
              gridTemplateColumns:
                "64px minmax(0, 1fr)",
              alignItems: "start",
              gap: "22px",
              padding: "22px 0",
              borderTop: index === 0
                ? "none"
                : "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={{
              color: "#c9a56a",
              fontSize: "1.6rem",
              fontWeight: 400,
              lineHeight: 1.25,
            }}>
              {item.question}
            </div>

            <div>
              <h3 style={{
                ...styles.modelTitle,
                fontSize: "1.2rem",
                margin: "0 0 12px",
              }}>
                {item.title}
              </h3>

              <p style={{
                ...styles.noteLarge,
                margin: "0 0 12px",
              }}>
                {item.description}
              </p>

              <div style={{
                ...styles.note,
                color: "#c9a56a",
              }}>
                {item.evidence}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ResearchIntegrityDivider />

      <ResearchIntegrityHeading>
        Beyond the performance outcome
      </ResearchIntegrityHeading>

      <p style={styles.noteLarge}>
        Students who achieve similar academic outcomes
        may experience different emotional challenges
        throughout the problem-solving process. The
        consequences of these experiences could extend
        beyond immediate performance to emotional
        well-being and motivation to learn.
      </p>

      <p style={styles.noteLarge}>
        This study contributes to engineering education
        by bringing attention to the emotional dimension
        of well-structured problem solving and providing
        a foundation for future research and instructional
        practices that integrate mindfulness and emotion
        regulation.
      </p>

      <div style={{
        margin: "30px 0 6px",
        borderTop:
          "1px solid rgba(201,165,106,0.45)",
        borderBottom:
          "1px solid rgba(201,165,106,0.45)",
        padding: "30px 16px",
        textAlign: "center",
      }}>
        <p style={{
          color: "#ead7a4",
          fontSize: "clamp(1.15rem, 2vw, 1.65rem)",
          lineHeight: 1.5,
          fontWeight: 400,
          maxWidth: "940px",
          margin: "0 auto",
          textWrap: "balance",
        }}>
          Engineering education should consider both
          the outcomes of problem solving and the
          experiences students undergo in achieving
          those outcomes.
        </p>
      </div>
    </section>
  );
}

function DissertationFutureResearch() {
  const directions = [
    {
      title:
        "Examining the individual contributions of mindfulness facets",
      description:
        "Investigate how Observing, Describing, Acting with Awareness, Nonjudging, and Nonreactivity individually relate to engineering problem-solving performance and the selection and application of emotion regulation strategies.",
      detail:
        "Longitudinal research and statistical mediation analysis could provide further evidence concerning the explanatory role of emotion regulation.",
    },
    {
      title:
        "Extending research beyond problem-solving performance",
      description:
        "Examine students' emotional experiences during and after problem solving, including differences in frustration, anxiety, satisfaction, and emotional exhaustion that may not be reflected in course grades.",
      detail:
        "Investigate how mindfulness and emotion regulation relate to emotional well-being, sustained motivation to learn, and continued engagement in engineering education.",
    },
    {
      title:
        "Developing and evaluating instructional approaches",
      description:
        "Investigate how brief mindfulness practices, emotional reflection activities, and explicit instruction in emotion regulation can be incorporated into existing engineering curricula.",
      detail:
        "Evaluate these interventions through problem-solving performance, emotional well-being, motivation, attitudes toward challenging problems, and the transfer of regulatory skills across learning contexts.",
    },
  ];

  return (
    <section id="future-research" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>
          Recommendations for Future Research
        </div>

        <h2 style={styles.h2}>
          Extending the research
        </h2>

        <p style={styles.noteLarge}>
          The findings identify three directions
          for further investigating mindfulness,
          emotion regulation, and engineering education.
        </p>
      </div>

      <FinalChapterNumberedRows
        rows={directions}
      />

      <ResearchIntegrityDivider />

      <ResearchIntegrityHeading>
        Beyond problem-solving performance
      </ResearchIntegrityHeading>

      <p style={styles.noteLarge}>
        Future research should examine improvements in problem-solving performance alongside students’ well-being, motivation to learn, and ability to independently regulate their emotional responses across different learning contexts.
      </p>


      <div style={{
        ...methodologyGoldPanel,
        marginTop: "28px",
        marginBottom: "28px",
        padding: "22px",
      }}>
        <h3 style={{
          ...styles.modelTitle,
          color: "#ead7a4",
          margin: "0 0 20px",
          fontSize: "1.25rem",
        }}>
          Extending the impact of this research
        </h3>

        <div style={{
          display: "grid",
          gridTemplateColumns: "140px minmax(0, 1fr)",
          gap: "24px",
          alignItems: "center",
        }}>
          <div style={{
            textAlign: "center",
            borderRight:
              "1px solid rgba(201,165,106,0.35)",
            paddingRight: "20px",
          }}>
            <div style={{
              color: "#ead7a4",
              fontSize: "3.2rem",
              lineHeight: 1.1,
              marginBottom: "10px",
            }}>
              2
            </div>

            <div style={{
              color: "#c9a56a",
              fontSize: "0.95rem",
              lineHeight: 1.4,
            }}>
              NSF proposals submitted
            </div>
          </div>

          <p style={{
            ...styles.findingBody,
            textAlign: "left",
            lineHeight: 1.5,
            margin: 0,
          }}>
            Building on the findings of this dissertation,
            Dr. McCall and I have submitted two research
            proposals to the National Science Foundation (NSF).
          </p>
        </div>
      </div>


      <div style={{
        padding: "35px 16px 18px",
        textAlign: "center",
        marginTop: "22px",
      }}>
        <h2 style={{
          ...styles.h2,
          fontWeight: 400,
          color: "#ead7a4",
          fontSize: "2rem",
          margin: "0 0 12px",
        }}>
          Thank you
        </h2>

        <div style={{
          color: "#eee8dc",
          fontSize: "1.15rem",
          marginBottom: "7px",
        }}>
          Vanessa Tran
        </div>

        <div style={styles.note}>
          Questions and discussion
        </div>
      </div>
    </section>
  );
}


export default function PublicStudyPage({ data }) {
  if (!data) {
    return (
      <main id="top" className="mindfulness-public-page" style={styles.page}>
        <ResponsivePageCSS />
        <section style={styles.hero}>
          <h1 className="mindfulness-page-title" style={styles.title}>Mindfulness Engineering Study</h1>
          <p style={styles.lede}>
            Presentation data not found. Run <code>python3 scripts/build_public_page_data.py</code>.
          </p>
        </section>
      </main>
    );
  }

  const summary = data.dataset_summary || {};
  const counts = summary.grade_counts || {};

  return (
    <main id="top" className="mindfulness-public-page" style={styles.page}>
      <ResponsivePageCSS />
      <StudySectionMenu />

      <DissertationCover />


      <WhyEmotionRegulationMatters />

      <KeyConceptsSection />

      <ResearchGapSection />

      <ResearchQuestionsSection data={data} />

      <LiteratureResearchSection />

      <ConceptualModelSection data={data} />

      <PilotStudySection />

      <MixedMethodsDesignSection data={data} />

      <MethodsMeasuresSection data={data} summary={summary} counts={counts} />

      <QuantitativeMeasurementSection />

      <section id="data-analysis" style={styles.section}>
        <div style={styles.sectionIntro}>
          <div style={styles.sectionKicker}>Data Analysis</div>
          <h2 style={styles.h2}>Quantitative phase details</h2>
          <p style={styles.note}>
            The dissertation's primary quantitative analysis
            examines overall mindfulness in relation to
            average engineering assignment grades.
          </p>
        </div>

        <QuantitativeAnalysisWorkflow />

      </section>

      <QualitativePhaseSection data={data} />

      <ResearchQualitySection />

      <ResearchEthicsSection />

      <ResearchBiasSection />

      <section id="limitations" style={styles.section}>
        <div style={styles.sectionIntro}>
          <h2 style={styles.h2}>Limitations</h2>
        </div>

        <div style={{
          display: "grid",
          gap: "10px",
        }}>
          {[
            [
              "Correlational design",
              "Causation and statistical mediation were not established. Facet-level explanations remain theoretical.",
            ],
            [
              "Performance measurement",
              "Course grades reflect more than problem-solving performance.",
            ],
            [
              "Puzzle versus coursework",
              "The puzzle differs from engineering coursework. Interviews helped contextualize these differences.",
            ],
            [
              "Code counts",
              "Counts depend on verbalization and task duration, not necessarily regulatory ability or effectiveness.",
            ],
            [
              "Sample and generalizability",
              "One institution and a small qualitative sample limit broader applicability.",
            ],
          ].map(([title, description], index) => (
            <article
              key={title}
              style={{
                ...methodologyPanel,
                display: "grid",
                gridTemplateColumns:
                  "38px minmax(0, 1fr)",
                gap: "14px",
                padding: "14px 18px",
                alignItems: "start",
              }}
            >
              <div style={{
                color: "#c9a56a",
                fontSize: "1.45rem",
                lineHeight: 1.2,
              }}>
                {String(index + 1).padStart(2, "0")}
              </div>

              <div>
                <h3 style={{
                  ...styles.modelTitle,
                  color: "#ead7a4",
                  fontSize: "1.1rem",
                  margin: "0 0 6px",
                }}>
                  {title}
                </h3>

                <p style={{
                  ...styles.findingBody,
                  textAlign: "left",
                  lineHeight: 1.4,
                  margin: 0,
                }}>
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p style={styles.privacy}>{data.privacy_note}</p>
      </section>

      <section id="findings" style={styles.section}>
        <div style={styles.sectionIntro}>
          <div style={styles.sectionKicker}>
            RQ1 — Quantitative findings
          </div>
          <h2 style={styles.h2}>
            Mindfulness traits and problem-solving performance
          </h2>
          <p style={styles.note}>
            These findings identify the quantitative relationships that the qualitative phase will later explain through emotion regulation.
          </p>
        </div>
        <RQ1DissertationFindings data={data} />

        <div style={{
          ...methodologyGoldPanel,
          marginTop: "22px",
        }}>
          <div style={styles.sectionKicker}>
            Transition to Phase 2
          </div>

          <h3 style={styles.theoryFeatureTitle}>
            What explains this relationship?
          </h3>

          <p style={styles.findingBody}>
            The quantitative phase identifies a moderate
            positive relationship between mindfulness
            traits and problem-solving performance.
            The qualitative phase investigates how
            students respond to emotional and cognitive
            difficulties during problem solving, providing
            evidence that may help explain this relationship.
          </p>
        </div>
      </section>







      <RQ2Introduction />

      <RQ2ThemeOne />

      <RQ2ThemeTwo />

      <RQ2ThemeThree />

      <RQ2ThemeFour />

      <RQ3IntegratedFindings />

      <DissertationDiscussion />

      <DissertationConclusions />

      <DissertationFutureResearch />

    </main>
  );
}

function ResearchDesignMethodFigure() {
  return (
    <div style={styles.methodFigureCard}>
      <div style={styles.methodFigureIntro}>
        <p style={styles.methodFigureKicker}>Method</p>
      </div>

      <figure style={styles.methodFigure}>
        <img
          src="/images/mindfulness-study/research-design-method-flowchart.png"
          alt="Flowchart showing the quantitative phase, qualitative phase, and RQ3 integration pathway for the mindfulness and engineering problem-solving study."
          style={styles.methodFigureImage}
        />
        <figcaption style={styles.methodFigureCaption}>
          Method flow from Phase 1 quantitative analysis to Phase 2 qualitative
          follow-up and final mixed-methods integration.
        </figcaption>
      </figure>
    </div>
  );
}


const styles = {
  theoryImageFigure: {
    margin: 0,
    width: "100%",
    height: "100%",
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  theoryImage: {
    width: "auto",
    height: "auto",
    maxWidth: "100%",
    maxHeight: "100%",
    boxSizing: "border-box",
    objectFit: "contain",
    display: "block",
    borderRadius: "14px",
    border: "1px solid rgba(234,215,164,0.18)",
    boxShadow: "0 20px 70px rgba(0,0,0,0.30)",
  },
  theoryTabsCard: {
    marginTop: "28px",
    padding: "0",
    borderRadius: "20px",
    border: "1px solid rgba(201,165,106,0.24)",
    background:
      "linear-gradient(145deg, rgba(255,255,255,0.045), rgba(255,255,255,0.015))",
    boxShadow: "0 24px 80px rgba(0,0,0,0.28)",
    overflow: "hidden",
  },
  theorySingleFigureFrame: {
    padding: "18px",
    background:
      "radial-gradient(circle at top left, rgba(201,165,106,0.10), transparent 26rem), rgba(7,10,14,0.52)",
  },
  theoryTabsIntro: {
    maxWidth: "980px",
    marginBottom: "18px",
  },
  theoryTabsTitle: {
    margin: "6px 0 8px",
    color: "#fff7e8",
    fontSize: "clamp(1.45rem, 2.2vw, 2.15rem)",
    lineHeight: 1.08,
    fontWeight: 700,
  },
  theoryTabButtonRow: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "8px",
    margin: "0",
    padding: "14px 16px 16px",
    borderTop: "1px solid rgba(234,215,164,0.16)",
    background: "rgba(0,0,0,0.22)",
  },
  theoryTabButton: {
    border: "1px solid rgba(234,215,164,0.28)",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.04)",
    color: "rgba(238,232,220,0.76)",
    padding: "8px 12px",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.92rem",
    lineHeight: 1,
    cursor: "pointer",
    transition: "border-color 180ms ease, background 180ms ease, color 180ms ease, box-shadow 180ms ease",
    ...studyGlassButton(false),
  },
  theoryTabButtonActive: {
    border: "1px solid rgba(234,215,164,0.95)",
    background: "rgba(201,165,106,0.20)",
    color: "#fff6df",
    boxShadow: "0 0 0 1px rgba(234,215,164,0.16), 0 10px 26px rgba(0,0,0,0.24)",
    ...studyGlassButton(true),
  },
  theoryFeaturePanel: {
    borderRadius: "18px",
    border: "1px solid rgba(255,255,255,0.10)",
    background:
      "radial-gradient(circle at top left, rgba(201,165,106,0.13), transparent 22rem), rgba(7,10,14,0.58)",
    padding: "20px",
  },
  theoryFeatureHeader: {
    maxWidth: "980px",
    marginBottom: "18px",
  },
  theoryFeatureEyebrow: {
    color: "#c9a56a",
    textTransform: "uppercase",
    letterSpacing: "0.12em",
    fontSize: "0.76rem",
    fontWeight: 700,
  },
  theoryFeatureTitle: {
    margin: "6px 0 8px",
    color: "#fff6df",
    fontSize: "clamp(1.35rem, 2vw, 1.9rem)",
    lineHeight: 1.1,
  },
  theoryFeaturePremise: {
    margin: 0,
    color: "rgba(238,232,220,0.84)",
    fontSize: "1.02rem",
    lineHeight: 1.55,
  },
  theoryExplanationGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "12px",
    marginTop: "16px",
  },
  theoryExplanationBox: {
    borderRadius: "14px",
    border: "1px solid rgba(234,215,164,0.18)",
    background: "rgba(255,255,255,0.04)",
    padding: "14px",
    color: "rgba(238,232,220,0.84)",
    fontSize: "0.98rem",
    lineHeight: 1.45,
  },
  generalTheoryChart: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "10px",
    alignItems: "center",
    margin: "18px 0 8px",
  },
  generalTheoryStepWrap: {
    display: "grid",
    gridTemplateColumns: "1fr auto",
    alignItems: "center",
    gap: "10px",
  },
  generalTheoryStep: {
    minHeight: "96px",
    borderRadius: "16px",
    border: "1px solid rgba(234,215,164,0.36)",
    background:
      "linear-gradient(145deg, rgba(201,165,106,0.15), rgba(255,255,255,0.035))",
    display: "grid",
    alignContent: "center",
    justifyItems: "center",
    gap: "8px",
    padding: "14px",
    color: "#fff6df",
    textAlign: "center",
    fontSize: "1rem",
    lineHeight: 1.18,
  },
  generalTheoryStepNumber: {
    width: "28px",
    height: "28px",
    display: "grid",
    placeItems: "center",
    borderRadius: "999px",
    border: "1px solid rgba(234,215,164,0.72)",
    color: "#eac978",
    fontWeight: 700,
  },
  generalTheoryArrow: {
    color: "#eac978",
    fontSize: "1.6rem",
    fontWeight: 700,
  },
  processTheoryChart: {
    overflowX: "auto",
    padding: "20px 10px 10px",
    borderRadius: "16px",
    border: "1px solid rgba(234,215,164,0.18)",
    background: "rgba(0,0,0,0.20)",
  },
  processTheoryTopLabels: {
    minWidth: "980px",
    display: "grid",
    gridTemplateColumns: "1fr 1.2fr 1fr 1.4fr",
    color: "#f0d38d",
    fontSize: "1.35rem",
    fontWeight: 700,
    textAlign: "center",
    marginBottom: "16px",
  },
  processTheoryPath: {
    minWidth: "980px",
    display: "grid",
    gridTemplateColumns: "0.72fr 42px 0.86fr 42px 0.88fr 42px 0.70fr 42px 0.92fr 42px 0.26fr 1.32fr",
    alignItems: "center",
    gap: "6px",
  },
  processTheoryChoiceColumn: {
    display: "grid",
    justifyContent: "center",
    gap: "7px",
    fontSize: "1.08rem",
    lineHeight: 1,
  },
  processTheoryChoiceActive: {
    color: "#fff6df",
    fontWeight: 700,
    textShadow: "0 0 16px rgba(234,215,164,0.35)",
  },
  processTheoryChoiceMuted: {
    color: "rgba(238,232,220,0.52)",
  },
  processTheoryArrow: {
    color: "#eac978",
    fontSize: "2rem",
    fontWeight: 700,
    textAlign: "center",
  },
  processTheoryResponseBox: {
    borderRadius: "14px",
    border: "1px solid rgba(234,215,164,0.62)",
    color: "#fff6df",
    padding: "18px 10px",
    textAlign: "center",
    lineHeight: 1.22,
    fontSize: "1.02rem",
    boxShadow: "0 0 24px rgba(201,165,106,0.12)",
  },
  processTheoryBrace: {
    color: "#f0d38d",
    fontSize: "6.6rem",
    lineHeight: 0.75,
    transform: "scaleX(0.82)",
  },
  processTheoryResponses: {
    display: "grid",
    gap: "12px",
    color: "#fff6df",
    fontSize: "1.05rem",
  },
  processTheorySign: {
    color: "#eac978",
    marginRight: "10px",
    marginLeft: "10px",
    fontWeight: 700,
  },
  processTheoryStageRow: {
    minWidth: "980px",
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: "12px",
    marginTop: "28px",
    color: "#fff6df",
    textAlign: "center",
    fontSize: "1.02rem",
    lineHeight: 1.15,
  },
  processTheoryStrategyRow: {
    minWidth: "980px",
    display: "grid",
    gridTemplateColumns: "2fr auto 1fr auto",
    alignItems: "center",
    gap: "14px",
    marginTop: "18px",
  },
  processTheoryRegulationBand: {
    borderTop: "1px solid rgba(234,215,164,0.66)",
    color: "#eac978",
    textAlign: "center",
    paddingTop: "12px",
    fontSize: "1.05rem",
    fontWeight: 700,
  },
  processTheoryRegulationBandRight: {
    borderTop: "1px solid rgba(234,215,164,0.66)",
    color: "#eac978",
    textAlign: "center",
    paddingTop: "12px",
    fontSize: "1.05rem",
    fontWeight: 700,
  },
  processTheoryStrategy: {
    border: "1px solid rgba(234,215,164,0.70)",
    borderRadius: "12px",
    color: "#fff6df",
    padding: "8px 18px",
    fontStyle: "italic",
    fontWeight: 700,
    boxShadow: "0 0 20px rgba(201,165,106,0.14)",
  },
  sectionNavShell: {
    position: "fixed",
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 260,
    display: "grid",
    gridTemplateRows: "auto 1fr",
    gap: "8px",
    padding: "12px 7px",
    borderRight: "1px solid rgba(255,255,255,0.12)",
    background:
      "linear-gradient(180deg, rgba(18,19,21,0.98), rgba(13,14,15,0.96))",
    boxShadow: "10px 0 30px rgba(0,0,0,0.26)",
    backdropFilter: "blur(14px)",
    transition: "width 220ms ease",
    overflow: "hidden",
    fontFamily: "Times New Roman, Times, serif",
  },
  sectionNavToggleIcon: {
    width: "40px",
    height: "40px",
    display: "block",
    pointerEvents: "none",
  },
  sectionNavToggle: {
    width: "40px",
    height: "40px",
    display: "grid",
    placeItems: "center",
    borderRadius: "999px",
    border: "none",
    background: "transparent",
    color: "#ead7a4",
    cursor: "pointer",
    padding: 0,
    outline: "none",
    fontFamily: "Times New Roman, Times, serif",
    lineHeight: 1,
    filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.38))",
    ...studyGlassButton(false),
  },
  sectionNavPanel: {
    width: "100%",
    minWidth: 0,
    maxWidth: "100%",
    display: "grid",
    alignContent: "start",
    gap: "8px",
    padding: "2px 0 8px",
    boxSizing: "border-box",
  },
  sectionNavHeader: {
    color: "#c9a451",
    fontSize: "0.76rem",
    fontWeight: 800,
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    padding: "6px 6px 2px",
  },
  sectionNavButtonStack: {
    width: "100%",
    minWidth: 0,
    display: "grid",
    gap: "6px",
    boxSizing: "border-box",
  },
  sectionNavButton: {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    padding: "7px 6px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.045)",
    color: "#eee8dc",
    cursor: "pointer",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.76rem",
    lineHeight: 1.08,
    textAlign: "left",
    whiteSpace: "normal",
    overflowWrap: "break-word",
    ...studyGlassButton(false),
  },
  sectionNavHint: {
    marginTop: "3px",
    padding: "0 2px",
    color: "#9f9484",
    fontSize: "0.68rem",
    lineHeight: 1.18,
    overflowWrap: "break-word",
  },
  page: {
    minHeight: "100vh",
    padding: "34px 12px 34px 68px",
    background:
      "radial-gradient(circle at top left, rgba(201,165,106,0.20), transparent 32rem), #101112",
    color: "#eee8dc",
    fontFamily: "Times New Roman, Times, serif",
  },
  methodFigureCard: {
    marginTop: "22px",
    marginBottom: "24px",
    padding: "18px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.12)",
    background:
      "linear-gradient(180deg, rgba(255,255,255,0.045), rgba(255,255,255,0.025))",
    boxShadow: "0 18px 50px rgba(0,0,0,0.22)",
  },
  methodFigureIntro: {
    display: "grid",
    gap: "6px",
    marginBottom: "14px",
  },
  methodFigureKicker: {
    margin: 0,
    color: "#c9a451",
    fontSize: "0.78rem",
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    fontWeight: 700,
  },
  methodFigureTitle: {
    margin: 0,
    color: "#f3ead7",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "clamp(1.25rem, 2.4vw, 1.75rem)",
    lineHeight: 1.12,
  },
  methodFigureCopy: {
    margin: 0,
    maxWidth: "78ch",
    color: "#cfc4b3",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "clamp(0.98rem, 1.35vw, 1.1rem)",
    lineHeight: 1.45,
  },
  methodFigure: {
    margin: 0,
    display: "grid",
    gap: "10px",
  },
  methodFigureImage: {
    width: "100%",
    height: "auto",
    display: "block",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "#020916",
  },
  methodFigureCaption: {
    color: "#a99d8d",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.92rem",
    lineHeight: 1.35,
    textAlign: "center",
  },
  hero: {
    maxWidth: "none",
    marginBottom: "24px",
  },
  kicker: {
    color: "#c9a56a",
    letterSpacing: "0.13em",
    textTransform: "uppercase",
    fontSize: "0.76rem",
    marginBottom: "10px",
  },
  titleFitWrap: {
    width: "100%",
    maxWidth: "100%",
    overflow: "visible",
  },
  title: {
    margin: 0,
    lineHeight: 1.02,
    maxWidth: "100%",
    whiteSpace: "nowrap",
    letterSpacing: "-0.028em",
  },
  lede: {
    maxWidth: "840px",
    fontSize: "1.02rem",
    lineHeight: 1.42,
    color: "#d8d0c0",
    margin: "10px 0 0",
  },
  heroEquation: {
    display: "none",
  },
  heroEquationItem: {
    display: "inline-flex",
    alignItems: "center",
    gap: "12px",
  },
  heroArrow: {
    color: "#c9a56a",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "12px",
    marginBottom: "22px",
    maxWidth: "1120px",
  },
  statCard: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "14px",
    minHeight: "132px",
  },
  statLabel: {
    color: "#c8bda9",
    fontSize: "0.84rem",
    marginBottom: "8px",
  },
  statValue: {
    color: "#fff6e8",
    fontSize: "1.85rem",
    lineHeight: 1,
  },
  statSub: {
    color: "#a99f90",
    marginTop: "8px",
    fontSize: "0.84rem",
  },
  prioritySection: {
    marginTop: "22px",
    padding: "20px",
    background: "rgba(201,165,106,0.065)",
    border: "1px solid rgba(201,165,106,0.22)",
    borderRadius: "8px",
  },
  section: {
    marginTop: "22px",
    padding: "18px",
    background: "rgba(255,255,255,0.045)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
  },
  sectionIntro: {
    maxWidth: "840px",
    marginBottom: "16px",
  },
  sectionKicker: {
    color: "#c9a56a",
    letterSpacing: "0.11em",
    textTransform: "uppercase",
    fontSize: "0.68rem",
    marginBottom: "7px",
  },
  h2: {
    margin: "0 0 8px",
    fontSize: "1.42rem",
    lineHeight: 1.1,
  },
  note: {
    margin: 0,
    color: "#cfc4b1",
    lineHeight: 1.45,
  },
  noteLarge: {
    textAlign: "justify",
    textAlignLast: "left",
    color: "#d8d0c0",
    lineHeight: 1.55,
    fontSize: "1rem",
    maxWidth: "920px",
  },
  pathwayBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    alignItems: "center",
    margin: "18px 0",
    padding: "16px",
    borderRadius: "8px",
    background: "rgba(201,165,106,0.075)",
    border: "1px solid rgba(201,165,106,0.22)",
  },
  pathwayItem: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    color: "#fff3dd",
    fontSize: "0.96rem",
    fontWeight: 700,
  },
  pathwayArrow: {
    color: "#c9a56a",
  },
  designGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    gap: "16px",
    marginTop: "18px",
  },
  designCard: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "16px",
  },
  questionList: {
    margin: 0,
    paddingLeft: "20px",
    color: "#d8d0c0",
    lineHeight: 1.45,
  },
  questionItem: {
    marginBottom: "10px",
  },
  phaseList: {
    display: "grid",
    gap: "12px",
  },
  phaseItem: {
    borderTop: "1px solid rgba(255,255,255,0.09)",
    paddingTop: "10px",
  },
  phaseName: {
    color: "#c9a56a",
    fontWeight: 700,
  },
  phaseLabel: {
    color: "#fff3dd",
    fontSize: "1.04rem",
    marginTop: "2px",
  },
  phaseDescription: {
    textAlign: "left",
    color: "#d8d0c0",
    lineHeight: 1.45,
    margin: "6px 0 0",
  },
  questionListLarge: {
    display: "grid",
    gap: "10px",
    marginTop: "14px",
  },
  questionItemLarge: {
    display: "grid",
    gridTemplateColumns: "32px 1fr",
    gap: "10px",
    alignItems: "start",
    color: "#eee8dc",
    lineHeight: 1.42,
    fontSize: "0.98rem",
  },
  questionNumber: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "rgba(201,165,106,0.18)",
    border: "1px solid rgba(201,165,106,0.35)",
    color: "#ead7a4",
    fontSize: "0.82rem",
    fontWeight: 700,
    lineHeight: 1,
  },
  whyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "18px",
  },
  conceptualGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "12px",
  },
  conceptualStep: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "14px",
  },
  stepNumber: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "rgba(201,165,106,0.18)",
    color: "#ead7a4",
    fontWeight: 700,
    marginBottom: "10px",
  },
  phaseCards: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "14px",
  },
  phaseCard: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "15px",
  },
  methodsStatGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "12px",
    marginBottom: "18px",
  },
  detailStack: {
    display: "grid",
    gap: "16px",
    marginTop: "16px",
  },
  phaseOneGraphStack: {
    display: "grid",
    gap: "16px",
    margin: "0 0 18px",
  },
  findingGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "12px",
  },
  findingCard: {
    background: "rgba(201,165,106,0.075)",
    border: "1px solid rgba(201,165,106,0.24)",
    borderRadius: "8px",
    padding: "14px",
  },
  findingKind: {
    color: "#c9a56a",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    fontSize: "0.72rem",
    marginBottom: "8px",
  },
  findingTitle: {
    margin: "0 0 10px",
    color: "#fff3dd",
    fontSize: "1.08rem",
    lineHeight: 1.15,
  },
  findingBody: {
    textAlign: "justify",
    textAlignLast: "left",
    margin: 0,
    color: "#d8d0c0",
    lineHeight: 1.45,
  },

  whyMattersDiagram: {
    display: "grid",
    gap: "22px",
    marginTop: "18px",
  },
  whyMattersFlowScroller: {
    overflowX: "auto",
    paddingBottom: "4px",
  },
  whyMattersFlowWrap: {
    position: "relative",
    width: "100%",
    minWidth: "0",
    paddingTop: "28px",
  },
  whyMattersFeedbackArrow: {
    position: "absolute",
    top: "0",
    left: "2.5%",
    width: "73%",
    height: "36px",
    pointerEvents: "none",
    opacity: 0.98,
  },
  whyMattersFeedbackSvg: {
    display: "block",
    width: "100%",
    height: "100%",
    overflow: "visible",
  },
  whyMattersFlow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "clamp(6px, 1.2vw, 18px)",
    width: "100%",
    minWidth: "0",
  },
  whyMattersFlowItem: {
    display: "flex",
    alignItems: "center",
    gap: "clamp(6px, 1vw, 18px)",
    minWidth: 0,
    flex: "1 1 0",
  },
  whyMattersStageBox: {
    flex: "1 1 auto",
    minWidth: "0",
    minHeight: "clamp(46px, 5.2vw, 62px)",
    padding: "clamp(8px, 1.1vw, 12px) clamp(10px, 1.6vw, 18px)",
    display: "grid",
    placeItems: "center",
    boxSizing: "border-box",
    borderRadius: "7px",
    border: "1px solid rgba(201,165,106,0.42)",
    background: "rgba(0,0,0,0.18)",
    color: "#fff3dd",
    fontSize: "clamp(0.78rem, 1.35vw, 1.08rem)",
    fontWeight: 700,
    lineHeight: 1.12,
    textAlign: "center",
    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.02)",
  },
  whyMattersArrow: {
    color: "#d84a2d",
    fontSize: "clamp(1rem, 1.8vw, 1.7rem)",
    fontWeight: 700,
    lineHeight: 1,
    flex: "0 0 auto",
  },
  whyMattersImageGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "clamp(6px, 1.8vw, 20px)",
    alignItems: "start",
  },
  whyMattersFigure: {
    margin: 0,
    display: "grid",
    gridTemplateRows: "auto 1fr",
    gap: "clamp(5px, 1.2vw, 10px)",
    alignItems: "start",
    minWidth: 0,
  },
  whyMattersImageButton: {
    appearance: "none",
    border: "none",
    padding: 0,
    margin: 0,
    width: "100%",
    minWidth: 0,
    display: "block",
    alignSelf: "start",
    background: "transparent",
    cursor: "zoom-in",
    fontFamily: "Times New Roman, Times, serif",
  },
  whyMattersImageFrame: {
    position: "relative",
    aspectRatio: "4 / 3",
    width: "100%",
    minWidth: 0,
    borderRadius: "clamp(5px, 1.2vw, 8px)",
    overflow: "hidden",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(255,255,255,0.03)",
  },
  whyMattersImageFallback: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "18px",
    textAlign: "center",
    color: "#d8d0c0",
    fontSize: "1rem",
    lineHeight: 1.2,
    background:
      "linear-gradient(135deg, rgba(201,165,106,0.10), rgba(255,255,255,0.04))",
  },
  whyMattersImage: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  whyMattersCaption: {
    alignSelf: "start",
    minHeight: "clamp(3.2em, 8vw, 4.2em)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    color: "#bfb4a3",
    fontSize: "clamp(0.54rem, 2.05vw, 0.95rem)",
    lineHeight: 1.22,
    textAlign: "center",
    textWrap: "balance",
  },
  imageLightbox: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    display: "grid",
    placeItems: "center",
    padding: "28px",
    background: "rgba(0,0,0,0.78)",
    backdropFilter: "blur(5px)",
  },
  imageLightboxCard: {
    position: "relative",
    width: "min(1040px, 94vw)",
    maxHeight: "92vh",
    display: "grid",
    gap: "12px",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid rgba(201,165,106,0.34)",
    background: "rgba(16,17,18,0.96)",
    boxShadow: "0 24px 70px rgba(0,0,0,0.62)",
  },
  imageLightboxClose: {
    position: "absolute",
    top: "8px",
    right: "10px",
    zIndex: 2,
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: "1px solid rgba(255,255,255,0.22)",
    background: "rgba(0,0,0,0.48)",
    color: "#fff3dd",
    fontSize: "1.45rem",
    lineHeight: 1,
    cursor: "pointer",
    ...studyGlassButton(false),
  },
  imageLightboxImageWrap: {
    width: "100%",
    maxHeight: "76vh",
    borderRadius: "8px",
    overflow: "hidden",
    background: "rgba(255,255,255,0.03)",
  },
  imageLightboxImage: {
    display: "block",
    width: "100%",
    maxHeight: "76vh",
    objectFit: "contain",
  },
  imageLightboxCaption: {
    display: "grid",
    gap: "4px",
    color: "#d8d0c0",
    fontSize: "1rem",
    lineHeight: 1.35,
    textAlign: "center",
  },
  participantOverviewGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "12px",
    margin: "18px 0 18px",
  },
  participantOverviewCard: {
    padding: "16px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(255,255,255,0.045)",
  },
  participantDemoWindow: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "16px",
    alignItems: "start",
    marginTop: "18px",
    padding: "16px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(0,0,0,0.18)",
    overflow: "hidden",
  },
  participantDemoMain: {
    minWidth: 0,
  },
  participantDemoSingleDisplay: {
    display: "grid",
    gap: "14px",
    marginTop: "14px",
  },
  participantDemoUpperDisplay: {
    display: "grid",
    gridTemplateColumns: "minmax(280px, 0.72fr) minmax(430px, 1.28fr)",
    gap: "14px",
    alignItems: "stretch",
  },
  participantDemoChartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "12px",
    marginTop: "14px",
  },
  participantDemoChartCard: {
    padding: "14px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.035)",
    minWidth: 0,
    height: "100%",
  },
  participantDemoChartHeader: {
    display: "flex",
    justifyContent: "flex-start",
    gap: "12px",
    alignItems: "baseline",
    marginBottom: "10px",
  },
  participantDemoChartN: {
    color: "#c9a56a",
    fontSize: "0.9rem",
    whiteSpace: "nowrap",
  },
  participantDemoPieControlGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(145px, 180px) 180px",
    gap: "14px",
    alignItems: "center",
  },
  participantDemoInlineStats: {
    display: "grid",
    gap: "4px",
    padding: "2px 4px",
    color: "#fff3dd",
    fontFamily: "Times New Roman, Times, serif",
  },
  participantDemoInlineStatNumber: {
    fontSize: "1.1rem",
    lineHeight: 1.2,
  },
  participantDemoPieLayout: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "14px",
    alignItems: "center",
    justifyItems: "center",
  },
  participantDemoPieSvgWrap: {
    display: "grid",
    placeItems: "center",
    width: "100%",
    minWidth: 0,
  },
  participantDemoPieSvg: {
    width: "min(240px, 82%)",
    maxWidth: "100%",
    height: "auto",
    aspectRatio: "1 / 1",
    display: "block",
  },
  participantDemoPieCenterLabel: {
    fill: "#bfb4a3",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "8px",
    fontStyle: "italic",
  },
  participantDemoPieCenterValue: {
    fill: "#fff3dd",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "11px",
    fontWeight: 700,
  },
  participantDemoPieLegend: {
    display: "grid",
    gap: "7px",
    width: "100%",
    maxWidth: "430px",
    minWidth: 0,
  },
  participantDemoPieLegendRow: {
    display: "grid",
    gridTemplateColumns: "10px minmax(0, 1fr) max-content",
    gap: "7px",
    alignItems: "center",
    minWidth: 0,
  },
  participantDemoPieSwatch: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    boxShadow: "0 0 0 1px rgba(255,255,255,0.18)",
  },
  participantDemoPieLegendLabel: {
    color: "#fff3dd",
    fontSize: "0.86rem",
    lineHeight: 1.15,
    minWidth: 0,
  },
  participantDemoPieLegendValue: {
    color: "#d8d0c0",
    fontSize: "0.82rem",
    whiteSpace: "nowrap",
  },
  participantDemoBars: {
    display: "grid",
    gap: "10px",
  },
  participantDemoBarRow: {
    display: "grid",
    gap: "4px",
  },
  participantDemoBarTopLine: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    alignItems: "baseline",
  },
  participantDemoBarLabel: {
    color: "#fff3dd",
    fontSize: "0.92rem",
    lineHeight: 1.15,
  },
  participantDemoBarValue: {
    color: "#d8d0c0",
    fontSize: "0.84rem",
    whiteSpace: "nowrap",
  },
  participantDemoBarPercent: {
    color: "#a99d8c",
  },
  participantDemoBarTrack: {
    height: "9px",
    borderRadius: "999px",
    overflow: "hidden",
    background: "rgba(255,255,255,0.08)",
  },
  participantDemoBarFill: {
    height: "100%",
    borderRadius: "999px",
    background: "linear-gradient(90deg, rgba(201,165,106,0.82), rgba(234,215,164,0.96))",
  },
  participantPeopleCard: {
    padding: "14px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.035)",
    minWidth: 0,
    height: "100%",
  },
  participantPeopleHeader: {
    marginBottom: "10px",
  },
  participantPeopleField: {
    position: "relative",
    height: "430px",
    borderRadius: "8px",
    overflow: "hidden",
    border: "1px solid rgba(255,255,255,0.08)",
    background:
      "radial-gradient(circle at 50% 50%, rgba(234,215,164,0.055), rgba(0,0,0,0.08) 58%, rgba(0,0,0,0.16))",
  },
  participantLandingSpot: {
    position: "absolute",
    width: "13px",
    height: "17px",
    transform: "translate(-50%, -50%)",
    border: "1px dashed currentColor",
    borderRadius: "999px 999px 4px 4px",
    opacity: 0.38,
    boxShadow: "0 0 8px currentColor",
    pointerEvents: "none",
  },
  participantPersonMarker: {
    position: "absolute",
    width: "11px",
    height: "15px",
    transform: "translate(-50%, -50%)",
    transition:
      "left 760ms cubic-bezier(0.22, 1, 0.36, 1), top 760ms cubic-bezier(0.22, 1, 0.36, 1), color 240ms ease, opacity 240ms ease",
    opacity: 0.94,
    filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.40))",
  },
  participantPersonSvg: {
    display: "block",
    width: "100%",
    height: "100%",
  },
  participantDemoBottomControls: {
    display: "grid",
    gridTemplateColumns: "minmax(220px, 310px) 1fr",
    gap: "12px",
    alignItems: "center",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.14)",
  },
  participantDemoControlPanel: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "7px",
    padding: 0,
    border: "none",
    background: "transparent",
    boxShadow: "none",
  },
  participantDemoChip: {
    appearance: "none",
    width: "auto",
    minWidth: "max-content",
    padding: "7px 12px",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.18)",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.78rem",
    fontWeight: 800,
    lineHeight: 1.05,
    textAlign: "left",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "background 140ms ease, color 140ms ease, opacity 140ms ease, border-color 140ms ease",
    ...studyGlassButton(false),
  },
  participantDemoControlStats: {
    marginTop: "3px",
    paddingTop: "9px",
    borderTop: "1px solid rgba(255,255,255,0.14)",
    color: "#fff3dd",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "1rem",
  },
  participantDemoControlNote: {
    marginTop: "5px",
    color: "#bfb4a3",
    fontSize: "0.78rem",
    lineHeight: 1.25,
  },
  matrixCard: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "16px",
    marginBottom: "16px",
  },
  matrixHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    alignItems: "start",
    marginBottom: "10px",
  },
  matrixToggleButton: {
    appearance: "none",
    border: "1px solid rgba(201,165,106,0.34)",
    background: "rgba(201,165,106,0.10)",
    color: "#ead7a4",
    borderRadius: "7px",
    padding: "7px 10px",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
    whiteSpace: "nowrap",
    ...studyGlassButton(false),
  },
  matrixCollapsedNote: {
    color: "#bfb4a3",
    fontSize: "0.84rem",
    lineHeight: 1.35,
    borderTop: "1px solid rgba(255,255,255,0.08)",
    paddingTop: "10px",
  },
  matrixWrap: {
    overflowX: "auto",
  },
  matrixGrid: {
    display: "grid",
    gridTemplateColumns: "170px repeat(6, minmax(116px, 1fr))",
    gap: "7px",
    minWidth: "920px",
  },
  matrixCorner: {
    minHeight: "42px",
  },
  matrixHeaderCell: {
    minHeight: "42px",
    display: "flex",
    alignItems: "end",
    justifyContent: "center",
    textAlign: "center",
    color: "#ead7a4",
    fontSize: "0.78rem",
    lineHeight: 1.15,
    padding: "6px",
    borderBottom: "1px solid rgba(201,165,106,0.22)",
  },
  matrixOutcomeCell: {
    display: "flex",
    alignItems: "center",
    color: "#fff3dd",
    fontWeight: 700,
    fontSize: "0.9rem",
    padding: "8px",
    borderRight: "1px solid rgba(201,165,106,0.22)",
  },
  matrixCell: {
    minHeight: "54px",
    display: "grid",
    placeItems: "center",
    gap: "2px",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "6px",
    color: "#fff3dd",
    fontSize: "0.86rem",
    lineHeight: 1.1,
    padding: "6px",
  },
  interactivePlotCard: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "16px",
    overflow: "hidden",
  },
  interactivePlotMain: {
    minWidth: 0,
  },
  plotStage: {
    position: "relative",
    width: "100%",
    paddingRight: "168px",
    boxSizing: "border-box",
  },
  plotControlPanel: {
    position: "absolute",
    top: "10px",
    right: "10px",
    zIndex: 5,
    width: "148px",
    display: "grid",
    gap: "5px",
    padding: "7px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.20)",
    background: "rgba(16,17,18,0.84)",
    backdropFilter: "blur(7px)",
    boxShadow: "0 12px 28px rgba(0,0,0,0.36)",
  },
  traitChip: {
    appearance: "none",
    width: "100%",
    padding: "5px 6px",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.18)",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.72rem",
    fontWeight: 800,
    lineHeight: 1.08,
    textAlign: "left",
    cursor: "pointer",
    transition: "background 140ms ease, color 140ms ease, opacity 140ms ease, border-color 140ms ease, transform 140ms ease",
    ...studyGlassButton(false),
  },
  controlDivider: {
    height: "1px",
    background: "rgba(255,255,255,0.16)",
    margin: "2px 0 1px",
  },
  outcomeChip: {
    appearance: "none",
    width: "100%",
    padding: "4px 6px",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.18)",
    fontFamily: "Times New Roman, Times, serif",
    fontSize: "0.68rem",
    fontWeight: 800,
    lineHeight: 1.05,
    textAlign: "left",
    cursor: "pointer",
    transition: "background 140ms ease, color 140ms ease, opacity 140ms ease, border-color 140ms ease",
    ...studyGlassButton(false),
  },
  chartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "16px",
  },
  chartCard: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "16px",
    overflow: "hidden",
  },
  chartHeader: {
    marginBottom: "10px",
  },
  chartTitle: {
    margin: "0 0 6px",
    color: "#fff3dd",
    fontSize: "1.08rem",
  },
  chartNote: {
    margin: 0,
    color: "#bfb4a3",
    lineHeight: 1.4,
  },
  svg: {
    width: "100%",
    height: "auto",
    display: "block",
  },
  controlStats: {
    marginTop: "4px",
    paddingTop: "8px",
    borderTop: "1px solid rgba(255,255,255,0.16)",
    display: "grid",
    gap: "3px",
  },
  controlStatLine: {
    display: "grid",
    gridTemplateColumns: "18px 12px 1fr",
    alignItems: "baseline",
    columnGap: "4px",
    color: "#fff3dd",
    fontFamily: "Times New Roman, Times, serif",
  },
  controlStatVar: {
    fontStyle: "italic",
    fontSize: "1.08rem",
    lineHeight: 1,
    color: "#fff6e8",
  },
  controlStatEquals: {
    fontSize: "0.96rem",
    color: "#cfc4b1",
    lineHeight: 1,
  },
  controlStatValue: {
    fontSize: "1.08rem",
    fontVariantNumeric: "tabular-nums",
    color: "#fff6e8",
    lineHeight: 1,
  },
  chartFooter: {
    color: "#bfb4a3",
    fontSize: "0.84rem",
    marginTop: "8px",
  },
  barList: {
    display: "grid",
    gap: "12px",
  },
  barRow: {
    display: "grid",
    gridTemplateColumns: "210px minmax(120px, 1fr) 180px",
    gap: "12px",
    alignItems: "center",
  },
  barLabel: {
    color: "#fff3dd",
    fontWeight: 700,
  },
  barTrack: {
    height: "12px",
    background: "rgba(255,255,255,0.11)",
    borderRadius: "8px",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    background: "linear-gradient(90deg, #b58c4a, #ead7a4)",
    borderRadius: "8px",
  },
  barValue: {
    color: "#d8d0c0",
    whiteSpace: "nowrap",
  },
  pill: {
    marginLeft: "8px",
    padding: "2px 7px",
    borderRadius: "8px",
    background: "rgba(201,165,106,0.15)",
    color: "#ead7a4",
    fontSize: "0.76rem",
  },
  tableWrap: {
    overflowX: "auto",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "760px",
    fontSize: "0.84rem",
  },
  th: {
    textAlign: "left",
    padding: "11px 12px",
    borderBottom: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(255,255,255,0.07)",
    color: "#f1dfbd",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "10px 12px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    color: "#e8dfd0",
    whiteSpace: "nowrap",
  },
  tdStrong: {
    padding: "10px 12px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    color: "#fff3dd",
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  regressionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "12px",
  },
  modelCard: {
    background: "rgba(0,0,0,0.18)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "8px",
    padding: "16px",
  },
  modelTitle: {
    margin: "0 0 8px",
    color: "#fff3dd",
    fontSize: "1rem",
  },
  modelMeta: {
    color: "#c9a56a",
    marginBottom: "12px",
  },
  termList: {
    display: "grid",
    gap: "8px",
  },
  termRow: {
    display: "grid",
    gridTemplateColumns: "1fr auto auto",
    gap: "10px",
    alignItems: "center",
    color: "#d8d0c0",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    paddingTop: "8px",
  },
  twoColumn: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "18px",
    alignItems: "start",
  },
  dl: {
    margin: 0,
  },
  dlRow: {
    marginBottom: "16px",
  },
  dt: {
    color: "#c9a56a",
    fontWeight: 700,
    textTransform: "capitalize",
    marginBottom: "4px",
  },
  dd: {
    margin: 0,
    color: "#d8d0c0",
    lineHeight: 1.45,
  },
  limitList: {
    margin: 0,
    paddingLeft: "20px",
    color: "#d8d0c0",
    lineHeight: 1.5,
  },
  limitItem: {
    marginBottom: "10px",
  },
  closing: {
    marginTop: "22px",
    padding: "28px",
    border: "1px solid rgba(201,165,106,0.28)",
    background: "rgba(201,165,106,0.07)",
    borderRadius: "8px",
  },
  qualGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "16px",
  },
  qualPill: {
    padding: "7px 11px",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff3dd",
  },
  privacy: {
    marginTop: "18px",
    color: "#bfb4a3",
    lineHeight: 1.45,
    fontSize: "0.96rem",
  },
};
