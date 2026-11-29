"use client";

import { useEffect, useRef, useState } from "react";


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
        padding-left: calc(var(--study-section-nav-width, 56px) + 12px) !important;
        padding-right: 12px !important;
        transition: padding-left 220ms ease;
      }


      @media (max-width: 760px) {
        .mindfulness-public-page {
          padding-left: calc(var(--study-section-nav-width, 56px) + 12px) !important;
        }

        .study-section-nav {
          width: 52px !important;
        }

        .study-section-nav[data-open="true"] {
          width: min(238px, 82vw) !important;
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

function StatCard({ label, value, sub }) {
  return (
    <div style={styles.statCard}>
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
    title: "Academic Performance",
    caption: "Course grades and academic success may be shaped by problem-solving performance.",
    image: "/images/mindfulness-study/why-it-matters-academic-performance.png",
    alt: "Image representing academic performance, such as a graded exam.",
    fallback: "Academic Performance",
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
            <span>{question}</span>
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
  {
    key: "performance",
    label: "Performance",
    title: "Problem-Solving Performance",
    description:
      "The extent to which an individual successfully moves from a current state toward a desired goal.",
    relevance:
      "The quantitative phase uses academic grades as a performance indicator. The qualitative phase examines problem-solving processes and performance during a puzzle-based activity.",
    reference: "Hardin (2003)",
  },
  {
    key: "achievement-emotions",
    label: "Achievement Emotions",
    title: "Achievement Emotions",
    description:
      "Emotions directly tied to achievement activities or achievement outcomes that are judged according to competence-based standards of quality.",
    relevance:
      "During problem solving, emotions can arise from the activity itself or from anticipated and experienced outcomes.",
    reference: "Pekrun (2024)",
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

function TraitStateIllustration() {
  return (
    <div
      style={{
        padding: "14px",
        borderRadius: "10px",
        border: "1px solid rgba(255,255,255,0.10)",
        background: "rgba(0,0,0,0.18)",
      }}
    >
      <svg
        viewBox="0 0 680 220"
        role="img"
        aria-label="Conceptual illustration showing momentary mindfulness fluctuating over time around a relatively stable trait tendency."
        style={{ width: "100%", display: "block" }}
      >
        {[45, 85, 125, 165].map((y) => (
          <line
            key={y}
            x1="65"
            y1={y}
            x2="650"
            y2={y}
            stroke="rgba(255,255,255,0.08)"
          />
        ))}

        <path
          d="M 65 20 V 180 H 650"
          fill="none"
          stroke="#847e73"
          strokeWidth="1.2"
        />

        <line
          x1="65"
          y1="96"
          x2="650"
          y2="96"
          stroke="#c9a56a"
          strokeWidth="2.5"
          strokeDasharray="8 6"
        />

        <path
          d="M65 128
             C90 145 115 45 145 64
             S195 160 230 119
             S285 30 320 58
             S365 140 400 122
             S460 42 495 70
             S550 157 585 125
             S625 65 650 90"
          fill="none"
          stroke="#52a7dd"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <text
          x="350"
          y="203"
          fill="#cfc4b1"
          fontSize="15"
          textAnchor="middle"
        >
          Time
        </text>

        <text
          transform="translate(23 100) rotate(-90)"
          fill="#cfc4b1"
          fontSize="15"
          textAnchor="middle"
        >
          Mindfulness
        </text>
      </svg>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "20px",
          fontSize: "0.94rem",
        }}
      >
        <span style={{ color: "#c9a56a" }}>
          ┄ Trait tendency
        </span>
        <span style={{ color: "#52a7dd" }}>
          ━ Momentary state
        </span>
      </div>

      <p
        style={{
          ...styles.methodFigureCaption,
          margin: "12px 0 0",
        }}
      >
        Conceptual illustration, not measured participant data.
      </p>
    </div>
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

              <div style={{ marginTop: "18px" }}>
                <TraitStateIllustration />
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

function ConceptualModelSection({ data }) {
  const modelSteps = [
    {
      label: "Mindfulness traits",
      body: "Students differ in their tendency to notice, describe, accept, and respond deliberately to present-moment experience.",
    },
    {
      label: "Emotion regulation",
      body: "Those traits may shape reappraisal, nonreactivity, reduced rumination, frustration recovery, and emotional clarity.",
    },
    {
      label: "Problem-solving process",
      body: "Regulation may influence self-talk, persistence, strategy shifts, cognitive flexibility, and willingness to continue through uncertainty.",
    },
    {
      label: "Problem-solving performance",
      body: "The study then examines how these processes relate to structured engineering performance outcomes.",
    },
  ];

  return (
    <section id="conceptual-framework" style={styles.section}>
      <div style={styles.sectionIntro}>
        <div style={styles.sectionKicker}>Conceptual framework</div>
        <h2 style={styles.h2}>Emotion regulation is the proposed bridge</h2>
        <p style={styles.noteLarge}>
          {data.conceptual_model?.description ||
            "Mindfulness traits may support problem solving by shaping how students notice, interpret, and regulate achievement emotions during difficult tasks."}
        </p>
      </div>

            <div style={styles.conceptualGrid}>
        {modelSteps.map((step, index) => (
          <article key={step.label} style={styles.conceptualStep}>
            <div style={styles.stepNumber}>{index + 1}</div>
            <h3 style={styles.modelTitle}>{step.label}</h3>
            <p style={styles.findingBody}>{step.body}</p>
          </article>
        ))}
      </div>

      <ConceptualModelFigure />

      <TheoryFoundationsTabs />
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
      <div style={styles.theorySingleFigureFrame}>
        {activeTheory.key === "process-model" ? (
          <ProcessModelTheoryChart />
        ) : (
          <GeneralTheoryChart theory={activeTheory} />
        )}
      </div>

      <div style={styles.theoryTabButtonRow} role="tablist" aria-label="Theoretical foundations">
        {THEORY_FOUNDATIONS.map((theory) => {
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
    key: "mindfulness",
    label: "Trait vs. state",
    before: "Brief guided mindfulness intervention",
    instrument: "Seven-minute breathing and attention practice",
    observation:
      "The participant expressed more positive and exploratory language after the mindfulness practice, but solution accuracy and completion time remained similar.",
    rationale:
      "The intervention targeted state mindfulness, whereas the research questions concerned enduring mindfulness traits. These are related but distinct constructs.",
    after: "Trait mindfulness without intervention",
    implementation:
      "The main study examines individual differences in trait mindfulness using the Five Facet Mindfulness Questionnaire (FFMQ).",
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
          The participant first completed the FFMQ, PSI, and CERQ
          questionnaires to assess mindfulness traits, perceived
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

        <div style={{ ...goldPanel, marginTop: "16px" }}>
          <div style={styles.sectionKicker}>
            Central observation
          </div>

          <p style={styles.noteLarge}>
            Similar performance outcomes can conceal different
            emotional and cognitive experiences during problem solving.
          </p>

          <p
            style={{
              ...styles.note,
              fontSize: "0.9rem",
              marginBottom: 0,
            }}
          >
            These observations come from a single participant.
            They informed the research design but do not establish
            a causal effect of mindfulness practice.
          </p>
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

      <p
        style={{
          ...styles.methodFigureCaption,
          marginTop: "18px",
        }}
      >
        Source: Dissertation, Chapter 3 — Pilot Study.
      </p>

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
    label: "Field observations",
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
      {
        title: "Video documentation",
        body:
          "The activity and subsequent interview were recorded continuously. The camera captured the hands and puzzle workspace rather than participants' faces.",
      },
    ],
    takeaway:
      "Puzzle performance indicators contextualized emotion regulation during the activity. They were not substitutes for course-based performance or direct measures of RQ3.",
    reference:
      "Dissertation, Section 4.1.3.2",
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
    reference:
      "Dissertation, Section 4.1.3.2.2",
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
  const [selected, setSelected] = useState("all");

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
            const visible =
              selected === "all" ||
              selected === group.key;

            return (
              <g
                key={group.key}
                opacity={visible ? 1 : 0.25}
              >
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
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "10px",
          marginTop: "12px",
        }}>
          {[
            {
              key: "all",
              label: "All participants",
              color: "#ead7a4",
            },
            ...groups,
          ].map(group => (
            <button
              key={group.key}
              type="button"
              aria-pressed={selected === group.key}
              onClick={() => setSelected(group.key)}
              style={{
                ...studyGlassButton(
                  selected === group.key,
                  group.color
                ),
                padding: "9px 14px",
                fontFamily: "inherit",
                fontSize: "0.95rem",
                cursor: "pointer",
              }}
            >
              {group.label}
            </button>
          ))}
        </div>

        <p style={{
          ...styles.methodFigureCaption,
          marginTop: "15px",
        }}>
          Classification threshold: Phase 1 mean FFMQ score = 3.21.
          Groups are relative to the study sample, not clinical
          classifications of mindfulness.
        </p>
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
          think-aloud activity, field observations, and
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

          <div style={{
            ...methodologyGoldPanel,
            borderLeft: `3px solid ${active.color}`,
          }}>
            <div style={styles.sectionKicker}>
              Methodological significance
            </div>

            <p style={styles.findingBody}>
              {active.takeaway}
            </p>
          </div>

          <div style={{
            color: "#a99d8d",
            fontSize: "0.82rem",
          }}>
            {active.reference}
          </div>
        </div>
      </div>
    </section>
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
            "repeat(auto-fit, minmax(min(100%, 135px), 1fr))",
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
                  padding: "12px 8px",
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

                <span style={styles.findingBody}>
                  {detail}
                </span>
              </div>
            ))}
          </div>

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

        <div style={styles.qualGrid}>
          {observed.map(item => (
            <span
              key={item}
              style={styles.qualPill}
            >
              {item}
            </span>
          ))}
        </div>

        <div style={{
          ...methodologyGoldPanel,
          marginTop: "20px",
        }}>
          <div style={styles.sectionKicker}>
            Purpose of Phase 2
          </div>

          <p style={styles.findingBody}>
            Explore differences in emotion regulation
            across mindfulness groups (RQ2) and
            investigate how these differences may
            help explain the quantitative relationship
            identified in Phase 1 (RQ3).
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
      { label: "Man", count: 88 },
      { label: "Woman", count: 30 },
      { label: "Prefer not to answer", count: 10 },
    ],
  },
  {
    key: "race_ethnicity",
    label: "Race / ethnicity",
    n: 128,
    items: [
      { label: "White", count: 108 },
      { label: "Hispanic or Latino", count: 7 },
      { label: "Asian", count: 1 },
      { label: "Prefer not to answer", count: 2 },
      { label: "Other / unclear", count: 10 },
    ],
  },
  {
    key: "academic_level",
    label: "Academic level",
    n: 128,
    items: [
      { label: "Second-year", count: 83 },
      { label: "Third-year", count: 27 },
      { label: "First-year", count: 5 },
      { label: "Fourth-year", count: 3 },
      { label: "Other", count: 10 },
    ],
  },
  {
    key: "major",
    label: "Major",
    n: 128,
    items: [
      { label: "Mechanical Engineering", count: 87 },
      { label: "Civil Engineering", count: 19 },
      { label: "Biological Engineering", count: 11 },
      { label: "Other", count: 11 },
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
    academic_level: "participantWanderLevel",
    major: "participantWanderMajor",
  };

  return names[activeKey] || "participantWanderGender";
}

const WANDERING_PERSON_CATEGORY_INDEX_BY_KEY = {
  gender: 0,
  race_ethnicity: 1,
  academic_level: 2,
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
        <h3 style={styles.chartTitle}>128 participant units</h3>
        <p style={styles.chartNote}>
          Each icon represents one cleaned record. Icons regroup by the selected demographic variable.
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
  const total = demographic.items.reduce((sum, item) => sum + item.count, 0);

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
    const angle = total > 0 ? (item.count / total) * 360 : 0;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    return {
      ...item,
      color: DEMO_PIE_COLORS[index % DEMO_PIE_COLORS.length],
      percent: total > 0 ? (item.count / total) * 100 : 0,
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
                <title>{`${slice.label}: ${slice.count} (${fmt(slice.percent, 1)}%)`}</title>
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
                {slice.count} <span style={styles.participantDemoBarPercent}>({fmt(slice.percent, 1)}%)</span>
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
                Blank demographic responses are included in the appropriate not reported / other category.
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

      <p style={styles.methodFigureCaption}>
        Source: Dissertation, Section 4.1.2.2 — Data Collection.
      </p>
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

      <p style={{
        ...styles.methodFigureCaption,
        marginTop: "12px",
      }}>
        Source: Dissertation, Section 4.1.2.3 — Data Analysis.
      </p>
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
    label: "Chapter 1: Introduction",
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
        key: "research-questions",
        label: "Research questions",
        target: "research-questions",
      },
    ],
  },
  {
    key: "chapter-2",
    label: "Chapter 2: Literature review",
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
    label: "Chapter 3: Pilot Study",
    target: "pilot-study",
  },
  {
    key: "chapter-4",
    label: "Chapter 4: Research Methods",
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
        key: "positionality",
        label: "Positionality",
        target: "positionality",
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
    label: "Chapter 5: Findings",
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
    label: "Chapter 6: Discussions",
    target: "discussion",
  },
  {
    key: "chapter-7",
    label: "Chapter 7: Conclusions",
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
      isOpen ? "238px" : "56px"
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
        width: isOpen ? "238px" : "56px",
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
    caption: "Dissertation — Figure 8",
  },
  grades: {
    image:
      "/images/mindfulness-study/rq1-grade-distribution.png",
    title: "Distribution of overall grades",
    caption: "Dissertation — Figure 9",
  },
  correlation: {
    image:
      "/images/mindfulness-study/rq1-correlation.png",
    title:
      "Relationship between mindfulness traits and problem-solving performance",
    caption: "Dissertation — Figure 10",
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
        confidence intervals. Source: Dissertation, Table 8.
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

        <div style={methodologyGrid}>
          <StatCard
            label="Participants"
            value="128"
            sub="Complete paired observations"
          />

          <StatCard
            label="Pearson correlation"
            value="0.37"
            sub="p < .001"
          />

          <StatCard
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

          <p style={styles.methodFigureCaption}>
            Source: Dissertation, Sections 5.1.1–5.1.4,
            Tables 7–11 and Figures 8–10.
          </p>
        </div>
      </div>

      <RQ1DataConsistency
        points={data.visualization_points || []}
      />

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

      <ResearchQuestionsSection data={data} />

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

        <div style={{
          ...methodologyGoldPanel,
          marginBottom: "16px",
        }}>
          <div style={styles.sectionKicker}>
            Supplementary exploratory analyses
          </div>

          <p style={styles.findingBody}>
            The following facet-level correlations,
            course-specific relationships, and regression
            models provide additional opportunities for
            exploration. They are distinct from the
            dissertation's primary overall-mindfulness
            correlation analysis.
          </p>
        </div>

        <div style={styles.detailStack}>
          <FacetBarChart rows={data.overall_facet_bars || []} />
          <CourseCorrelationMatrix rows={data.course_correlation_matrix || []} />
          <RegressionSummary rows={data.regression_summary || []} />
          <ReliabilityTable rows={data.reliability_summary || []} />
        </div>
      </section>

      <QualitativePhaseSection data={data} />

      <section id="limitations" style={styles.closing}>
        <div style={styles.sectionKicker}>Interpretation boundaries</div>
        <h2 style={styles.h2}>Limitations and privacy</h2>
        <ul style={styles.limitList}>
          {(data.limitations || []).map((item) => (
            <li key={item} style={styles.limitItem}>{item}</li>
          ))}
        </ul>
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
          ...methodologyPanel,
          marginBottom: "18px",
        }}>
          <div style={styles.sectionKicker}>
            Interactive exploration
          </div>

          <h3 style={styles.theoryFeatureTitle}>
            Explore mindfulness and performance
          </h3>

          <p style={styles.note}>
            The following interactive plots extend the
            dissertation's primary analysis by allowing
            individual mindfulness facets and engineering
            course outcomes to be selected. These
            supplementary analyses should not be confused
            with the final dissertation results above.
          </p>
        </div>

        <div style={styles.phaseOneGraphStack}>
          <InteractiveMindfulnessPlot points={data.visualization_points || []} />
        </div>

        <CorrelationMatrixGraph rows={data.course_correlation_matrix || []} />

        <div style={{ marginTop: "22px" }}>
          <div style={styles.sectionKicker}>
            Supplementary generated findings
          </div>

          <p style={styles.note}>
            Additional results generated by the website's
            analysis pipeline.
          </p>

          <FindingCards findings={data.top_findings || []} />
        </div>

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
  },
  theoryImage: {
    width: "100%",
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
