"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { graphsHeaderButton } from "../explorer-button-styles";
import ExplorerHeader from "../ExplorerHeader";
import RootDecomposition from "../root-decomposition/RootDecomposition";

import {
  RecipeInline,
  ConstantSymbol,
  SvgCalibrationProvider,
} from "../RecipeMath";

import { CandidateMath } from
  "../../closed-forms/_components/Explorer";

import closedFormStyles from
  "../../closed-forms/_components/explorer-layout.module.css";

import mathStyles from "../symmetry.module.css";
import layout from "./statistics.module.css";
import approvedCalibration from "../approved-calibrations-20261205.json";


import {
  findInversionGroups,
  GROUP_SIGMA_LIMIT,
} from "../error/inversion-groups";

import {
  normalizeInversionRows,
} from "../error/inversion-root-patterns";

import {
  GEOMETRIC_FAMILIES,
  PLANCK_DIVISORS,
  parameterNames,
  geometryParameters,
  geometryText,
  familyIds,
  transformMembers,
  planckColumnCoverage,
} from "./parameter-families";

const panel = {
  border: "1px solid #43536a",
  borderRadius: 8,
  background: "rgba(18,26,39,.92)",
  padding: 10,
};

const cell = {
  textAlign: "left",
  padding: "7px 10px",
  borderBottom: "1px solid #43536a",
  verticalAlign: "top",
};

const muted = "#b8c8da";
const green = "#95d6af";
const amber = "#efc17f";

import rootActions from
  "../../closed-forms/_components/root-actions.json";
import {
  posterGroups,
  posterAudit,
  canonicalRootAction,
  generateMoves,
  discoverAffinities,
  consolidationPlans,
  rankMoves,
  groupSearchTasks,
  searchPermissions,
  taskUnlocked,
} from "./poster-moves.mjs";

import {
  discoverLeftAffinities,
} from "./left-patterns.mjs";

import {
  compoundSeeds,
  COMPOUND_SEED_LIMIT,
} from "./geometric-seeds.mjs";

import {
  assembleTransactions,
  candidateSignature,
  validationPayload,
} from "./poster-transactions.mjs";
import {
  localClosedFormRequest
} from "../../closed-forms/_components/closed-form-local";

import {
  countSearchMonomials
} from "@/lib/closed-form-count";

import {
  certifyFractionalTop1000
} from "@/lib/closed-form-fractional-stop";

import {
  selectableMissingNumbers,
  requiredNumberSeeds,
  missingNumberTasks,
  posterParameterNames,
  posterNumberInventory,
  familyCompletionScore,
  missingFamilyPriority,
  posterNamesAfterChanges,
} from "./missing-number-search.mjs";

import {
  findGroupPatterns,
} from "./missing-group-patterns.mjs";

const SEARCH_DEPTHS = [4, 5];

const DEFAULT_REQUEST_BUDGET = 250;
const BATCH_SIZE = 1000;

import {
  compareCandidatePreference,
  compareCandidateGroupPreference,
  fractionalGroupRank,
} from "@/lib/closed-form-preference";

import {
  TOP_COUNT,
  columnParameters,
  extractionSeeds,
  mergeClosedFormBatch,
  rankedCandidates,
  topListCertified,
  recombine,
  rationalRemainders,
  qualifies,
} from "./adaptive-search";
// Search the complete enabled library.

function PosterMath({ value, kind = "statistics_symbol" }) {
  return (
    <span
      className={mathStyles.recipeDialog}
      style={{
        all: "unset",
        display: "inline-flex",
        alignItems: "center",
        verticalAlign: "middle",
        color: "inherit",
      }}
    >
      <span
        className={
          `${mathStyles.recipeMathExpression} ${layout.mathValue}`
        }
      >
        <RecipeInline value={value} kind={kind} />
      </span>
    </span>
  );
}

function FamilySymbol({ token }) {
  const ratio = /^4pi\/(8|18|32|35|44)$/.exec(token);

  if (ratio) {
    return (
      <PosterMath
        kind="external_geometry"
        value={{
          numerator: ["4", "pi"],
          denominator: [ratio[1]],
        }}
      />
    );
  }

  const aliases = {
    e_pi: "e^pi",
    e_gamma: "e^γ",
    zeta_2: "zeta(2)",
    zeta_3: "zeta(3)",
  };

  return (
    <PosterMath
      value={{
        numerator: [aliases[token] || token],
        denominator: [],
      }}
    />
  );
}

function FamilySymbolList({ tokens, empty = "None" }) {
  if (!tokens.length) return <span>{empty}</span>;

  return (
    <span style={{
      display: "inline-flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "4px 9px",
      verticalAlign: "middle",
      marginLeft: 8,
      fontSize: 16,
    }}>
      {tokens.map(token => (
        <span
          key={token}
          title={token}
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 22,
          }}
        >
          <FamilySymbol token={token} />
        </span>
      ))}
    </span>
  );
}

function Metrics({ items }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
      gap: 8,
      margin: "10px 0",
    }}>
      {items.map(([label, value, details]) => (
        <div key={label} style={panel}>
          <div style={{ color: muted, fontSize: 12 }}>{label}</div>
          <div style={{ fontSize: 20, marginTop: 4 }}>
            {value}
          </div>

          {details && (
            <div style={{
              fontSize: 13,
              lineHeight: 1.35,
              marginTop: 6,
              color: "#eff4fb",
            }}>
              {details.map(line => (
                <div key={line}>{line}</div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Table({ headings, children }) {
  return (
    <div style={{
      ...panel,
      padding: 0,
      overflowX: "auto",
      margin: "12px 0",
    }}>
      <table style={{
        width: "100%",
        borderCollapse: "collapse",
      }}>
        <thead>
          <tr>
            {headings.map(h => (
              <th key={h} style={{ ...cell, color: muted }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function inventory(recipes, layer) {
  const result = new Map();

  for (const recipe of recipes) {
    for (const token of geometryParameters(recipe[layer])) {
      if (!result.has(token)) result.set(token, []);

      result.get(token).push({
        number: Number(recipe.recipe_number),
        id: recipe.constant_id,
        name: recipe.display_name,
        column: Number(recipe.column),
      });
    }
  }

  return result;
}

function rankedTokens(map) {
  return [...map.keys()].sort((a, b) =>
    map.get(b).length - map.get(a).length ||
    a.localeCompare(b)
  );
}

function numeric(value) {
  if (value == null || String(value).trim() === "") return NaN;

  return Number(String(value).replace(/−/g, "-"));
}

function numberLabel(value) {
  return Number.isFinite(value)
    ? value.toPrecision(12)
    : "—";
}

function buildRows(recipes, numerical) {
  return recipes.map(recipe => {
    const record = numerical[recipe.constant_id];

    if (!record) return null;

    return {
      number: Number(recipe.recipe_number),
      id: recipe.constant_id,
      label: recipe.constant_id,
      column: Number(recipe.column),

      rootId: canonicalRootAction(
        recipe.root_transform
      ),

      center: numeric(record.inversion_calculated),
      sigma: numeric(record.inversion_uncertainty),

      rootReal: record.root_real,
      rootImag: record.root_imag,
      rootAxis: record.root_axis,
    };
  }).filter(Boolean);
}

function magnitudeRow(row) {
  return {
    ...row,
    searchSign:
      row.searchSign ?? (row.center < 0 ? -1 : 1),
    center: Math.abs(row.center),
  };
}

function singletonTask(row, key, description, repair = false) {
  const member = magnitudeRow(row);
  const delta = GROUP_SIGMA_LIMIT * member.sigma;

  return {
    key,
    description,
    repair,
    rootId: member.rootId,
    column: member.column,
    members: [member],
    center: member.center,
    lower: Math.max(0, member.center - delta),
    upper: member.center + delta,
    maxResidual: 0,
  };
}

function buildSearchTasks(rows, normalized) {
  const buckets = new Map();
  const tasks = [];

  // Explicit first repair target:
  // preserve the common action of 219–222
  // while searching for a replacement for 223.

  const peers = rows.filter(row =>
    [219, 220, 221, 222].includes(row.number)
  );

  const outlier = rows.find(row => row.number === 223);

  let repairAvailable = false;

  if (
    peers.length === 4 &&
    outlier &&
    peers.every(row =>
      row.column === 7 &&
      row.rootId === "zhe_1^2-zhe_2^2"
    ) &&
    outlier.column === 7 &&
    outlier.rootId !== peers[0].rootId
  ) {
    const peer = peers[0];

    const repaired = normalizeInversionRows([{
      ...outlier,
      rootId: peer.rootId,
      rootReal: peer.rootReal,
      rootImag: peer.rootImag,
      rootAxis: peer.rootAxis,
    }])[0];

    if (repaired) {
      tasks.push(singletonTask(
        repaired,
        "repair-223",
        "Column 7 · Root repair · Recipe 223",
        true
      ));

      repairAvailable = true;
    }
  }

  for (const row of normalized) {
    if (!row.rootId) continue;

    // Do not reinforce the flagged root choice.
    if (repairAvailable && row.number === 223) continue;

    const key = `${row.column}|${row.rootId}`;

    if (!buckets.has(key)) buckets.set(key, []);

    buckets.get(key).push(magnitudeRow(row));
  }

  const regular = [];

  for (const members of buckets.values()) {
    const groups = findInversionGroups(members, true);
    const represented = new Set();

    for (const group of groups) {
      const first = group.members[0];

      for (const member of group.members) {
        represented.add(member.number);
      }

      regular.push({
        ...group,
        key: `common-root:${group.key}`,
        rootId: first.rootId,
        column: first.column,
        description:
          `Column ${first.column} · ` +
          `${group.members.length} equations`,
        repair: false,
      });
    }

    // Keep isolated equations searchable.
    for (const member of members) {
      if (represented.has(member.number)) continue;

      regular.push(singletonTask(
        member,
        `single:${member.number}`,
        `Column ${member.column} · Recipe ${member.number}`
      ));
    }
  }

  regular.sort((a, b) =>
    b.members.length - a.members.length ||
    a.column - b.column
  );

  return [...tasks, ...regular];
}

function planckPenalty(rows) {
  return rows.reduce(
    (sum, row) =>
      sum + Math.min(row.coverage, 5 - row.coverage),
    0
  );
}

function unwrapWallExpression(value) {
  let text = String(value).trim();

  while (text.startsWith("(") && text.endsWith(")")) {
    let depth = 0;
    let enclosed = true;

    for (let i = 0; i < text.length; i++) {
      if (text[i] === "(") depth++;
      if (text[i] === ")") depth--;

      if (depth === 0 && i < text.length - 1) {
        enclosed = false;
        break;
      }
    }

    if (!enclosed) break;

    text = text.slice(1, -1);
  }

  return text;
}

function wallFormula(expression) {
  const numerator = [];
  const denominator = [];
  let negative = false;

  function collect(raw, direction) {
    let text = unwrapWallExpression(raw);

    if (text.startsWith("-")) {
      negative = !negative;
      collect(text.slice(1), direction);
      return;
    }

    let depth = 0;
    let start = 0;
    let operator = "*";
    let found = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];

      if (ch === "(") depth++;
      if (ch === ")") depth--;

      if (depth === 0 && (ch === "*" || ch === "/")) {
        collect(
          text.slice(start, i),
          operator === "/" ? -direction : direction
        );

        operator = ch;
        start = i + 1;
        found = true;
      }
    }

    if (found) {
      collect(
        text.slice(start),
        operator === "/" ? -direction : direction
      );
      return;
    }

    text = text.replace(
      /^sqrt\((\d+)\)$/,
      "sqrt_$1"
    );

    if (!text || text === "1") return;

    (direction > 0 ? numerator : denominator).push(text);
  }

  collect(expression, 1);

  const order = (a, b) => {
    const rank = token =>
      /^\d/.test(token) ? 0 :
      /^sqrt_/.test(token) ? 1 : 2;

    return rank(a) - rank(b) || a.localeCompare(b);
  };

  numerator.sort(order);
  denominator.sort(order);

  return (negative ? "-" : "") +
    (numerator.join("*") || "1") +
    (denominator.length
      ? "/(" + denominator.join("*") + ")"
      : "");
}

function proposalFormula(proposal) {
  const expressions = [
    ...new Set(
      proposal.changes.map(row =>
        wallFormula(row.proposed)
      )
    ),
  ];

  // For a group with different signs, display the
  // shared magnitude. Individual signs remain visible
  // in the expandable equation details.

  return expressions.length === 1
    ? expressions[0]
    : wallFormula(proposal.expression);
}

function mergeWallProposal(job, proposal, compare) {
  const key = proposal.value.toPrecision(15);

  const previous = job.proposals.get(key);

  if (!previous) {
    job.proposals.set(key, {
      ...proposal,
      wallAlternatives: [],
    });
    return;
  }

  const distinct = new Map();

  for (const item of [
    previous,
    ...(previous.wallAlternatives || []),
    proposal,
  ]) {
    const formula = proposalFormula(item);

    const { wallAlternatives, ...flat } = item;

    const old = distinct.get(formula);

    if (!old || compare(flat, old) < 0) {
      distinct.set(formula, flat);
    }
  }

  const ranked = [...distinct.values()].sort(compare);

  job.proposals.set(key, {
    ...ranked[0],
    wallAlternatives: ranked.slice(1),
  });
}

function familyUnits(tokens, dictionary) {
  const result = new Set();

  for (const token of tokens) {
    const known = familyIds(token, dictionary);

    if (known.length) {
      for (const id of known) result.add(id);
    } else {
      result.add("unclassified:" + token);
    }
  }

  return result;
}

export default function StatisticsExplorer({
  recipes,
  numerical,
  numericalError,
  sourceHash,
  mode = "statistics",
  initialTab = "families",
  rootPopulation = null,
}) {
  const [mathCalibration, setMathCalibration] =
    useState(approvedCalibration);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("288-svg-calibration-profiles-v10");

      if (!raw) return;

      const saved = JSON.parse(raw);
      const combined = { ...approvedCalibration };

      for (const [mode, entries] of Object.entries(saved)) {
        const profile = { ...(combined[mode] || {}) };

        for (const [token, axes] of Object.entries(entries || {})) {
          profile[token] = {
            ...(profile[token] || {}),
            ...axes,
          };
        }

        combined[mode] = profile;
      }

      setMathCalibration(combined);
    } catch {
      // Keep the approved calibration if browser
      // settings are unavailable or malformed.
    }
  }, []);

  const [library, setLibrary] = useState([]);
  const [libraryError, setLibraryError] = useState("");
  const [tab, setTab] = useState(
    mode === "engine" ? "run" : initialTab
  );

  function selectAnalysisTab(value) {
    setTab(value);

    const url = new URL(window.location.href);
    url.searchParams.set("view", value);

    window.history.replaceState(
      window.history.state,
      "",
      url.toString()
    );
  }
  const [running, setRunning] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState("all");

  const [missingToken, setMissingToken] = useState("");
  const [missingLeft, setMissingLeft] = useState(true);
  const [missingRight, setMissingRight] = useState(true);

  const [missingGroupKey, setMissingGroupKey] =
    useState("");

  const [missingGroupReviews, setMissingGroupReviews] =
    useState([]);
  const [moveAnchor, setMoveAnchor] = useState("");
  const [moveKey, setMoveKey] = useState("");
  const [proposals, setProposals] = useState([]);
  const [transactions, setTransactions] = useState(null);
  const [focusedCandidate, setFocusedCandidate] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [investigatedOptions, setInvestigatedOptions] = useState([]);
  const [copyStatus, setCopyStatus] = useState("");
  const [progress, setProgress] = useState("");
  const [searchError, setSearchError] = useState("");
  const controller = useRef(null);
  const sessionRef = useRef(null);

  const [qualitySigma, setQualitySigma] = useState(1);
  const [qualityComplexity, setQualityComplexity] = useState(5);
  const [requestBudget, setRequestBudget] =
    useState(DEFAULT_REQUEST_BUDGET);

  const [searchSummary, setSearchSummary] = useState(null);
  const [computationMinutes, setComputationMinutes] = useState(1);

  useEffect(() => {
    let active = true;

    fetch("/api/closed-form", { cache: "no-store" })
      .then(async response => {
        const data = await response.json();

        if (!response.ok || !Array.isArray(data.constants)) {
          throw new Error(data.error || "Library unavailable");
        }

        if (active) setLibrary(data.constants);
      })
      .catch(error => {
        if (active) setLibraryError(error.message);
      });

    return () => {
      active = false;
      controller.current?.abort();
    };
  }, []);

  const recipeByNumber = useMemo(
    () => new Map(recipes.map(r => [Number(r.recipe_number), r])),
    [recipes]
  );

  const dictionary = useMemo(() =>
    GEOMETRIC_FAMILIES.map(family => ({
      ...family,
      members: [...new Set([
        ...family.members,
        ...(
          family.id === "feigenbaum"
          ? library.filter(r =>
              /feigenbaum/i.test(String(r.name || ""))
            ).map(r => r.token)
          : []
        ),
      ])],
    })),
    [library]
  );

  const external = useMemo(
    () => inventory(recipes, "external_geometry"),
    [recipes]
  );

  const internal = useMemo(
    () => inventory(recipes, "inversion_geometry"),
    [recipes]
  );

  const boundaries = useMemo(
    () => inventory(recipes, "external_boundary"),
    [recipes]
  );

  const tokens = useMemo(
    () => [...new Set([...external.keys(), ...internal.keys()])],
    [external, internal]
  );

  const transformByColumn = useMemo(() =>
    Array.from({ length: 8 }, (_, index) => {
      const column = index + 1;
      const used = new Set();

      for (const recipe of recipes) {
        if (Number(recipe.column) !== column) continue;

        for (const key of [
          "external_geometry",
          "inversion_geometry",
        ]) {
          for (const member of transformMembers(recipe[key])) {
            used.add(member);
          }
        }
      }

      return { column, used };
    }),
    [recipes]
  );

  const planckCoverage = useMemo(
    () => planckColumnCoverage(recipes),
    [recipes]
  );

  const transformUsed = new Set(
    transformByColumn.flatMap(row => [...row.used])
  );

  const canonicalGroups = useMemo(
    () => posterGroups(recipes), [recipes]
  );

  const canonicalAudit = useMemo(
    () => posterAudit(canonicalGroups),
    [canonicalGroups]
  );

  const leftAffinities = useMemo(
    () => discoverLeftAffinities(
      canonicalGroups, moveAnchor
    ),
    [canonicalGroups, moveAnchor]
  );

  const affinities = useMemo(
    () => discoverAffinities(
      canonicalGroups,
      buildRows(recipes, numerical),
      moveAnchor,
      GROUP_SIGMA_LIMIT
    ).map(match => ({
      ...match,
      leftEvidence: leftAffinities.find(
        left => left.targetKey === match.targetKey
      ) || null,
    })),
    [
      canonicalGroups,
      recipes,
      numerical,
      moveAnchor,
      leftAffinities,
    ]
  );

  const movePlans = useMemo(
    () => [
      ...consolidationPlans(
        canonicalGroups, affinities
      ),
      ...rankMoves(
        generateMoves(
          canonicalGroups, moveAnchor
        ),
        affinities
      ),
    ],
    [
      canonicalGroups,
      moveAnchor,
      affinities,
    ]
  );

  const activeMove = missingToken ? null : (
    movePlans.find(plan => plan.key === moveKey) || null
  );

  const groups = useMemo(() => {
    const rows = buildRows(recipes, numerical);
    const normalized = normalizeInversionRows(rows);

    return {
      rows,
      normalized,
      cartesian: findInversionGroups(rows, false),
      polar: findInversionGroups(normalized, true),
      search: groupSearchTasks({
        groups: canonicalGroups,
        rows,
        actions: rootActions,
        normalize: normalizeInversionRows,
        sigmaLimit: GROUP_SIGMA_LIMIT,
        plan: activeMove,
      }).filter(task =>
        activeMove ||
        !moveAnchor ||
        task.posterGroup === moveAnchor
      ),
    };
  }, [
    recipes, numerical,
    canonicalGroups, activeMove, moveAnchor
  ]);

  const posterNumbers = useMemo(
    () => posterNumberInventory(recipes),
    [recipes]
  );

  const usedParameters = new Set(
    posterNumbers.keys()
  );

  const preferredMissing = [
    "C_QA",
    "L_LL",
  ];

  const preferredRank = token => {
    const index = preferredMissing.indexOf(token);

    return index < 0
      ? preferredMissing.length
      : index;
  };

  const missingLibrary = selectableMissingNumbers(library)
    .sort((a, b) =>
      Number(usedParameters.has(a.token)) -
      Number(usedParameters.has(b.token)) ||

      missingFamilyPriority(
        b.token, usedParameters, dictionary
      ) -
      missingFamilyPriority(
        a.token, usedParameters, dictionary
      ) ||

      preferredRank(a.token) -
      preferredRank(b.token) ||

      a.token.localeCompare(b.token)
    );

  const missingScope = canonicalGroups.find(
    group => group.key === moveAnchor
  );

  const missingSearch = missingNumberTasks({
    recipes: moveAnchor ? (missingScope?.members || []) : recipes,
    numerical,
    permissions: searchPermissions(),
    token: missingToken,
    left: missingLeft,
    right: missingRight,
    sigmaLimit: GROUP_SIGMA_LIMIT,
  });

  function completeMissingGroupTasks(groupKey) {
    if (moveAnchor && groupKey !== moveAnchor) return [];
    const group = canonicalGroups.find(
      row => row.key === groupKey
    );

    if (!group) return [];

    return groupSearchTasks({
      groups: [group],
      rows: groups.rows,
      actions: rootActions,
      normalize: normalizeInversionRows,
      sigmaLimit: GROUP_SIGMA_LIMIT,
    }).filter(task =>
      !task.partial &&
      task.members.length === group.numbers.length
    ).map(task => ({
      ...task,
      requiredToken: missingToken,
      groupSearch: true,
    }));
  }

  const requestedTargets = missingToken
    ? missingGroupKey
      ? completeMissingGroupTasks(missingGroupKey)
      : missingSearch.tasks
    : groups.search;

  // One authoritative scope for both search modes.
  // Explicit balanced movement plans are the only exception.
  const scopeNumbers = new Set(
    (missingScope?.numbers || []).map(Number)
  );

  const searchTargets = moveAnchor && !activeMove
    ? requestedTargets.filter(task =>
        Boolean(missingScope) &&
        task.posterGroup === moveAnchor &&
        Number(task.column) === Number(missingScope.column) &&
        task.members.length > 0 &&
        task.members.every(member =>
          scopeNumbers.has(Number(member.number))
        ) &&
        (task.requiredNumbers || []).every(number =>
          scopeNumbers.has(Number(number))
        )
      )
    : requestedTargets;

  const unclassified = tokens.filter(
    token => !familyIds(token, dictionary).length
  );

  const populatedFamilies = dictionary.filter(family =>
    family.id === "transform-space"
      ? transformUsed.size > 0
      : tokens.some(token =>
          familyIds(token, dictionary).includes(family.id)
        )
  );

  function inventoryTable(map) {
    return (
      <Table headings={[
        "Parameter", "Equations", "Family", "Membership",
      ]}>
        {rankedTokens(map).map(token => (
          <tr key={token}>
            <td style={{ ...cell, fontSize: 16 }}>
              <FamilySymbol token={token} />
            </td>
            <td style={cell}>{map.get(token).length}</td>
            <td style={cell}>
              {familyIds(token, dictionary).map(
                id => dictionary.find(f => f.id === id)?.label
              ).join(", ") || "Unclassified"}
            </td>
            <td style={cell}>
              <details>
                <summary style={{ cursor: "pointer" }}>
                  Show equations
                </summary>
                <div style={{ lineHeight: 1.8 }}>
                  {map.get(token).map(row => (
                    <div key={row.number}>
                      {String(row.number).padStart(3, "0")}
                      {" · "}{row.id}{" · C"}{row.column}
                      {" · "}{row.name}
                    </div>
                  ))}
                </div>
              </details>
            </td>
          </tr>
        ))}
      </Table>
    );
  }

  function groupTable(list) {
    return (
      <Table headings={[
        "Population", "Shared target", "Maximum σ", "Members",
      ]}>
        {list.map(group => (
          <tr key={group.key}>
            <td style={cell}>{group.members.length}</td>
            <td style={cell}>{numberLabel(group.center)}</td>
            <td style={cell}>{group.maxResidual.toFixed(3)}</td>
            <td style={cell}>
              {group.members.map(m =>
                recipeByNumber.get(m.number)?.constant_id
              ).join(" · ")}
            </td>
          </tr>
        ))}
      </Table>
    );
  }

  function candidateIngredients(group) {
    const available = new Set(
      library.map(row => row.token)
    );

    const local = new Map();

    for (const member of group.members) {
      const recipe = recipeByNumber.get(member.number);

      for (const token of geometryParameters(
        recipe.inversion_geometry
      )) {
        local.set(token, (local.get(token) || 0) + 1);
      }
    }

    const roots = [...local.keys()].sort(
      (a, b) => local.get(b) - local.get(a)
    );

    const preferredFamilies = new Set(
      roots.flatMap(token => familyIds(token, dictionary))
    );

    const relatedUsed = rankedTokens(internal).filter(
      token => familyIds(token, dictionary).some(
        id => preferredFamilies.has(id)
      )
    );

    const relatedUnused = library.map(r => r.token).filter(
      token => familyIds(token, dictionary).some(
        id => preferredFamilies.has(id)
      )
    );

    return [...new Set([
      ...roots,

      ...columnParameters(
        recipes,
        group.column,
        geometryParameters
      ),

      ...relatedUsed,
      ...relatedUnused,
      ...rankedTokens(internal),
      ...rankedTokens(external),
      ...library.map(row => row.token),
    ])].filter(token => available.has(token));
  }

  function assessMissingNumber(group, candidate) {
    if (
      !Number.isFinite(candidate.value) ||
      candidate.value <= 0 ||
      !candidate.expression
    ) return null;

    const expression = candidate.expression.replace(
      /\bsqrt_(\d+)\b/g,
      "sqrt($1)"
    );

    if (
      !parameterNames(expression)
        .includes(group.requiredToken)
    ) return null;

    const member = group.members[0];
    const recipe = recipeByNumber.get(member.number);

    if (!recipe) return null;

    const sign = Math.sign(group.signedCenter);

    const predicted = sign * candidate.value;

    const residual = (
      predicted - group.signedCenter
    ) / group.targetSigma;

    if (
      !Number.isFinite(residual) ||
      Math.abs(residual) > GROUP_SIGMA_LIMIT
    ) return null;

    const layer = group.side === "left"
      ? "external_geometry"
      : "inversion_geometry";

    let replacement = sign < 0
      ? `-(${expression})`
      : expression;

    if (group.phase === 1) {
      replacement = `i*(${replacement})`;
    }

    if (group.side === "left") {
      const fixed = geometryText(
        group.fixedGeometry
      );

      if (fixed !== "1") {
        replacement =
          `(${replacement})*(${fixed})`;
      }
    }

    const old = geometryText(recipe[layer]);

    if (
      old.replace(/\s/g, "") ===
      replacement.replace(/\s/g, "")
    ) return null;

    const remaining = new Set();

    // Preserve every occurrence except the specific
    // equation layer being replaced.

    for (const [name, occurrences] of posterNumbers) {
      if (occurrences.some(row =>
        row.number !== member.number ||
        row.layer !== layer
      )) {
        remaining.add(name);
      }
    }

    for (const name of posterParameterNames(replacement)) {
      remaining.add(name);
    }

    const selectedFamilies = dictionary.filter(
      family =>
        family.finite &&
        family.members.includes(group.requiredToken)
    );

    const completion = selectedFamilies.map(family => ({
      label: family.label,

      before: family.members.filter(
        token => usedParameters.has(token)
      ).length,

      after: family.members.filter(
        token => remaining.has(token)
      ).length,

      total: family.members.length,
    }));

    const familyScore = familyCompletionScore(
      usedParameters,
      remaining,
      dictionary
    );

    const hypothetical = recipes.map(row =>
      Number(row.recipe_number) === member.number
        ? {
            ...row,
            [layer]: {
              numerator: [],
              denominator: [],
              structure: replacement,
            },
          }
        : row
    );

    const nextCoverage =
      planckColumnCoverage(hypothetical);

    return {
      expression,
      value: candidate.value,
      signedValue: predicted,
      requiredToken: group.requiredToken,
      side: group.side,
      population: 1,
      rootRepairs: 0,
      column: group.column,

      planckDelta:
        planckPenalty(nextCoverage) -
        planckPenalty(planckCoverage),

      coverageBefore: planckCoverage.find(
        row => row.column === group.column
      )?.coverage,

      coverageAfter: nextCoverage.find(
        row => row.column === group.column
      )?.coverage,

      parameterDelta:
        remaining.size - usedParameters.size,

      familyDelta:
        familyUnits([...remaining], dictionary).size -
        familyUnits(
          [...usedParameters], dictionary
        ).size,

      familyGain: familyScore.familyGain,
      familyGapGain: familyScore.familyGapGain,
      completion: familyScore.completion.length
        ? familyScore.completion
        : completion,

      allColumnsBalanced:
        nextCoverage.every(row => row.balanced),

      complexity: candidate.complexity,
      partial: true,
      movePlan: null,
      maxResidual: Math.abs(residual),

      changes: [{
        number: member.number,
        id: recipe.constant_id,
        oldRoot: group.rootId,
        root: group.rootId,
        layer,
        old,
        proposed: replacement,
        predicted,
        residual,
      }],
    };
  }

  function assess(group, candidate) {
    if (
      group.requiredToken &&
      !group.groupSearch
    ) {
      return assessMissingNumber(group, candidate);
    }

    if (
      group.groupSearch &&
      !posterParameterNames(candidate.expression)
        .includes(group.requiredToken)
    ) return null;

    if (
      !Number.isFinite(candidate.value) ||
      !candidate.expression
    ) return null;

    if (
      candidate.value < 0 ||
      !group.rootId ||
      group.members.some(member =>
        member.rootId !== group.rootId
      )
    ) return null;

    const expression = candidate.expression.replace(
      /\bsqrt_(\d+)\b/g,
      "sqrt($1)"
    );

    const affected = new Set(
      group.members.map(member => member.number)
    );

    const changes = [];

    for (const member of group.members) {
      const signedValue =
        candidate.value *
        member.searchSign *
        (member.patternFactor || 1);

      const predicted =
        signedValue * member.rootDivisor;

      const residual = (
        predicted - member.originalCenter
      ) / member.originalSigma;

      if (
        !Number.isFinite(residual) ||
        Math.abs(residual) > GROUP_SIGMA_LIMIT
      ) return null;

      const recipe = recipeByNumber.get(member.number);

      if (!recipe) return null;

      const currentRoot = canonicalRootAction(
        recipe.root_transform
      );

      if (
        !group.movePlan &&
        currentRoot !== group.rootId
      ) {
        // Reject any accidental root reassignment.
        return null;
      }

      const patternedExpression =
        member.patternExpression &&
        member.patternExpression !== "1"
          ? `(${member.patternExpression})*(${expression})`
          : expression;

      const signedExpression =
        member.searchSign < 0
          ? `-(${patternedExpression})`
          : patternedExpression;

      const replacement = member.internalPhase === 1
        ? `i*(${signedExpression})`
        : signedExpression;

      changes.push({
        number: member.number,
        id: recipe.constant_id,
        oldRoot: currentRoot,

        root: group.movePlan
          ? group.rootId
          : currentRoot,
        old: geometryText(recipe.inversion_geometry),
        proposed: replacement,
        predicted,
        residual,
      });
    }

    const compact = value => String(value)
      .replace(/\s/g, "")
      .replace(/\*\*/g, "^");

    if (!group.movePlan && changes.every(row =>
      compact(row.old) === compact(row.proposed) &&
      compact(row.oldRoot) === compact(row.root)
    )) return null;

    const remaining = new Set();

    for (const [token, members] of internal) {
      if (members.some(m => !affected.has(m.number))) {
        remaining.add(token);
      }
    }

    for (const token of parameterNames(expression)) {
      remaining.add(token);
    }

    const baseline = familyUnits(
      [...internal.keys()],
      dictionary
    );

    const proposed = familyUnits([...remaining], dictionary);

    const replacements = new Map(
      changes.map(row => [row.number, row])
    );

    const hypothetical = recipes.map(recipe => {
      const change = replacements.get(
        Number(recipe.recipe_number)
      );

      if (!change) return recipe;

      return {
        ...recipe,

        inversion_geometry: {
          numerator: [],
          denominator: [],
          structure: change.proposed,
        },

        root_transform:
          canonicalRootAction(recipe.root_transform)
            === change.root
            ? recipe.root_transform
            : {
                id: change.root,
                structure: change.root,
              },
      };
    });

    const destinations = new Map(
      (group.movePlan?.moves || []).flatMap(
        move => move.numbers.map(
          number => [number, move.to]
        )
      )
    );

    const relocated = hypothetical.map(recipe => ({
      ...recipe,
      column: destinations.get(
        Number(recipe.recipe_number)
      ) ?? recipe.column,
    }));

    const nextCoverage =
      planckColumnCoverage(relocated);

    const planckDelta =
      planckPenalty(nextCoverage) -
      planckPenalty(planckCoverage);

    const rootRepairs = changes.filter(row =>
      compact(row.oldRoot) !== compact(row.root)
    ).length;

    const familyScore = familyCompletionScore(
      usedParameters,
      posterNamesAfterChanges(
        posterNumbers, changes
      ),
      dictionary
    );

    return {
      ...familyScore,
      expression,
      value: candidate.value,
      population: changes.length,

      rootRepairs,
      planckDelta,

      coverageBefore: planckCoverage.find(
        row => row.column === group.column
      )?.coverage,

      coverageAfter: nextCoverage.find(
        row => row.column === group.column
      )?.coverage,

      column: group.column,
      changes,
      parameterDelta: remaining.size - internal.size,
      familyDelta: proposed.size - baseline.size,
      complexity: candidate.complexity +
        Math.max(
          0,
          ...group.members.map(m => m.patternCost || 0)
        ),
      partial: group.partial,
      movePlan: group.movePlan,
      allColumnsBalanced:
        nextCoverage.every(row => row.balanced),
      maxResidual: Math.max(
        ...changes.map(row => Math.abs(row.residual))
      ),
    };
  }

  function compare(a, b) {
    return (
      Number(Boolean(b.qualified)) -
      Number(Boolean(a.qualified)) ||
      b.rootRepairs - a.rootRepairs ||
      a.planckDelta - b.planckDelta ||
      (b.familyGain || 0) - (a.familyGain || 0) ||
      (b.familyGapGain || 0) -
        (a.familyGapGain || 0) ||
      a.familyDelta - b.familyDelta ||
      a.parameterDelta - b.parameterDelta ||
      a.complexity - b.complexity ||
      (b.columnReuse || 0) - (a.columnReuse || 0) ||
      a.maxResidual - b.maxResidual ||
      b.population - a.population
    );
  }


  function summarize(session) {
    setSearchSummary({
      positions: session.positions,
      requests: session.requests,
      completed: session.completed,
      certified: session.certified,
      evaluated: session.evaluated,
      extracted: session.extracted,
      qualified: session.qualified,
    });
  }

  function investigationContext(session) {
    if (session.focus) {
      return session.focus;
    }

    if (
      session.plan &&
      session.index >= session.jobs.length
    ) {
      return {
        plan: session.plan,
        jobs: session.jobs,
        pinned: null,
      };
    }

    return null;
  }

  function optionKey(option) {
    return JSON.stringify([
      option.targetKey,
      candidateSignature(option),
    ]);
  }

  function optionIsSelected(option) {
    return selectedOptions.some(
      item => optionKey(item) === optionKey(option)
    );
  }

  function toggleCandidate(option) {
    if (running) return;

    const key = optionKey(option);

    setSelectedOptions(previous =>
      previous.some(item => optionKey(item) === key)
        ? previous.filter(item => optionKey(item) !== key)
        : [...previous, option]
    );
  }

  function reviewMissingDiscoveries() {
    if (running || !selectedOptions.length) return;

    const permissions = searchPermissions();

    const reviews = selectedOptions.map(option => {
      const change = option.changes[0];

      const group = canonicalGroups.find(row =>
        row.numbers.includes(Number(change.number))
      );

      if (!group) return null;

      const candidates = completeMissingGroupTasks(
        group.key
      );

      const task = candidates[0];

      const unlocked = group.numbers.every(
        number =>
          permissions[String(number)]?.right === false
      );

      let preview = null;
      let status = "";

      if (option.side === "left") {
        status =
          "Left geometry discovery. Review the complete " +
          "group's existing external geometries. " +
          "A shared left-side reconstruction has not " +
          "yet been established.";
      } else if (!task) {
        status =
          "No complete shared proportional target " +
          "has been established for this group.";
      } else {
        const member = task.members.find(row =>
          Number(row.number) === Number(change.number)
        );

        if (member) {
          const factor =
            member.patternFactor || 1;

          const ratio =
            member.patternExpression || "1";

          const expression = ratio === "1"
            ? option.expression
            : `(${option.expression})/(${ratio})`;

          preview = assess(task, {
            expression,
            value: option.value / factor,
            complexity:
              option.complexity +
              (member.patternCost || 0),
          });
        }

        status = preview
          ? "Selected expression matches the complete " +
            "group's current proportional target."
          : "Selected expression does not satisfy " +
            "every member of the existing shared target.";
      }

      return {
        key: group.key,
        option,
        group,
        preview,
        unlocked,
        canSearch:
          option.side === "right" &&
          Boolean(task) &&
          unlocked,
        status,
      };
    }).filter(Boolean);

    setMissingGroupReviews(reviews);
  }

  function startCompleteMissingGroup(groupKey) {
    if (running) return;

    const eligible = completeMissingGroupTasks(
      groupKey
    ).some(task =>
      taskUnlocked(task, searchPermissions())
    );

    if (!eligible) {
      setSearchError(
        "No complete unlocked shared group target."
      );
      return;
    }

    resetSearch();
    setSelectedGroup("all");
    setMoveAnchor(groupKey);
    setMoveKey("");
    setMissingGroupKey(groupKey);
  }

  async function copyMissingDiscoveries() {
    if (running || !selectedOptions.length) return;

    try {
      await navigator.clipboard.writeText(
        JSON.stringify({
          schema: 1,
          kind: "missing-number-discoveries",
          sourceHash,
          requiredToken: missingToken,
          preliminary: true,
          candidates: selectedOptions,
        }, null, 2)
      );

      setCopyStatus(
        `${selectedOptions.length} missing-number ` +
        `discoveries copied for further validation.`
      );
    } catch (error) {
      setCopyStatus(error.message);
    }
  }

  function investigateCandidate(selection) {
    selection = Array.isArray(selection)
      ? selection
      : [selection];

    if (!selection.length) return;

    const proposal = selection[0];
    if (running) return;

    const session = sessionRef.current;

    setFocusedCandidate(proposal);
    setInvestigatedOptions(selection);
    setTransactions(null);
    setCopyStatus("");

    const currentKey = JSON.stringify([
      moveKey,
      moveAnchor,
      searchPermissions(),
      selectedGroup,
      qualitySigma,
      qualityComplexity,
      ...(missingToken
        ? [
            missingToken,
            missingLeft,
            missingRight,
            missingGroupKey,
          ]
        : []),
    ]);

    if (!session || session.key !== currentKey) {
      setTransactions({
        status:
          "Search settings changed. Run the current search " +
          "before investigating a candidate.",
        proposals: [],
      });
      return;
    }

    session.focus = null;

    const selectedJob = session.jobs.find(
      job => job.group.key === proposal.targetKey
    );

    if (!selectedJob) {
      setTransactions({
        status: "The selected search target is no longer available.",
        proposals: [],
      });
      return;
    }

    let plan = session.plan;
    let relevantJobs = session.jobs;

    if (!plan) {
      const selectedNumbers = new Set(
        proposal.changes.map(change => Number(change.number))
      );

      const group = canonicalGroups.find(group =>
        [...selectedNumbers].every(number =>
          group.numbers.includes(number)
        )
      );

      if (!group) {
        setTransactions({
          status: "Unable to identify a single canonical group.",
          proposals: [],
        });
        return;
      }

      const rootId = proposal.changes[0]?.root;

      const rootMatches = proposal.changes.every(change => {
        const recipe = recipes.find(recipe =>
          Number(recipe.recipe_number) ===
            Number(change.number)
        );

        return Boolean(recipe) &&
          canonicalRootAction(
            recipe.root_transform
          ) === change.root;
      });

      if (!rootMatches) {
        setTransactions({
          status:
            "This option changes the root. Select a balanced " +
            "movement plan for its group and investigate it there.",
          proposals: [],
        });
        return;
      }

      const groupNumbers = new Set(group.numbers);

      relevantJobs = session.jobs.filter(job =>
        job.group.members.length > 0 &&
        job.group.members.every(member =>
          groupNumbers.has(Number(member.number))
        ) &&
        job.group.rootId === selectedJob.group.rootId
      );

      const represented = new Set(
        relevantJobs.flatMap(job =>
          job.group.members.map(member => Number(member.number))
        )
      );

      if (
        represented.size !== groupNumbers.size ||
        [...groupNumbers].some(number =>
          !represented.has(number)
        )
      ) {
        setTransactions({
          status:
            "The current search does not cover every member " +
            "of this group. Search the complete unlocked group.",
          proposals: [],
        });
        return;
      }

      plan = {
        key: `in-place:${group.key}`,
        type: "Same-root investigation",
        description: "Retain the existing poster positions",
        inPlace: true,
        merge: null,
        moves: [{
          groupKey: group.key,
          from: group.column,
          to: group.column,
          size: group.numbers.length,
          numbers: [...group.numbers],
          rootId,
        }],
      };
    }

    const relevantKeys = new Set(
      relevantJobs.map(job => job.group.key)
    );

    if (
      selection.some(option =>
        !relevantKeys.has(option.targetKey)
      )
    ) {
      setTransactions({
        status:
          "Select alternatives within one complete group " +
          "or one balanced movement plan.",
        proposals: [],
      });
      return;
    }

    const required = new Set(relevantJobs);

    session.focus = {
      plan,
      jobs: relevantJobs,
      pinned: selection,
    };

    // Keep completed jobs intact. Bring the unfinished jobs
    // required by the chosen investigation to the front.
    const completed = session.jobs.slice(0, session.index);
    const pending = session.jobs.slice(session.index);

    const priority = pending.filter(job => required.has(job));

    priority.sort((a, b) =>
      Number(b === selectedJob) - Number(a === selectedJob)
    );

    session.jobs = [
      ...completed,
      ...priority,
      ...pending.filter(job => !required.has(job)),
    ];

    // Immediately try the retained certified lists.
    publish(session);

    setProgress(
      `Investigating ${selection.length} selected options.`
    );

    if (priority.length) {
      void run();
    }
  }

  function clearInvestigation() {
    const session = sessionRef.current;

    if (session) session.focus = null;

    setFocusedCandidate(null);
      setSelectedOptions([]);
      setInvestigatedOptions([]);
    setTransactions(null);
    setCopyStatus("");

    if (session && !running) publish(session);
  }

  function publish(session) {
    if (session !== sessionRef.current) return;
    const all = session.jobs.flatMap(job => {
      const visible = {
        proposals: new Map(job.proposals),
      };

      for (const proposal of job.preview || []) {
        mergeWallProposal(visible, proposal, compare);
      }

      return [...visible.proposals.values()]
        .sort(compare)
        .slice(0, TOP_COUNT);
    });

    setProposals(all.sort(compare));
    summarize(session);

    const context = investigationContext(session);

    if (context) {
      setTransactions(assembleTransactions({
        recipes,
        groups: canonicalGroups,
        plan: context.plan,
        jobs: context.jobs,
        pinned: context.pinned,
        permissions: searchPermissions(),
        sigmaLimit: GROUP_SIGMA_LIMIT,
        evaluate: hypothetical => {
          const names = new Set(
            hypothetical.flatMap(recipe =>
              geometryParameters(
                recipe.inversion_geometry
              )
            )
          );

          const families = familyUnits(
            [...names], dictionary
          );

          const coverage =
            planckColumnCoverage(hypothetical);

          const hypotheticalNames = new Set(
            posterNumberInventory(
              hypothetical
            ).keys()
          );

          const familyScore = familyCompletionScore(
            usedParameters,
            hypotheticalNames,
            dictionary
          );

          return {
            ...familyScore,
            internalCount: names.size,
            internalChange:
              names.size - internal.size,
            familyCount: families.size,
            targetDistance: Math.min(
              Math.abs(names.size - 35),
              Math.abs(names.size - 44)
            ),
            planckBalanced:
              coverage.every(row => row.balanced),
            coverage: coverage.map(row => ({
              column: row.column,
              coverage: row.coverage,
              balanced: row.balanced,
            })),
          };
        },
      }));
    }
  }

  function rankBranch(active) {
    const ranked = [...active.retained.values()]
      .sort(compareCandidateGroupPreference);

    if (ranked.length > 1000) {
      const cutoff = fractionalGroupRank(ranked[999]);

      for (const candidate of ranked.slice(1000)) {
        const potential = fractionalGroupRank(
          candidate, true
        );

        // Retain groups that may still improve through
        // discovery of equivalent expressions.
        if (potential <= cutoff + 1e-10) continue;

        active.discardedFloor = Math.min(
          active.discardedFloor, potential
        );

        active.retained.delete(
          candidate.value.toPrecision(15)
        );
      }
    }

    const outsideTop500Floor = ranked
      .slice(TOP_COUNT)
      .reduce(
        (minimum, candidate) => Math.min(
          minimum,
          fractionalGroupRank(candidate, true)
        ),
        active.discardedFloor
      );

    return {
      candidates: ranked.slice(0, TOP_COUNT),
      outsideTop500Floor,
    };
  }

  function evaluateBranch(
    session,
    job,
    active,
    branch,
    candidates,
    certified,
    completed
  ) {
    const seed = branch.seed;
    const group = job.group;
    const proposals = [];

    for (const candidate of candidates) {
      const reconstructed = recombine(seed, candidate);

      if (!reconstructed) continue;

      const cacheKey = JSON.stringify([
        reconstructed.expression,
        reconstructed.value,
        reconstructed.complexity,
      ]);

      if (!active.cache.has(cacheKey)) {
        session.evaluated++;

        const base = assess(group, reconstructed);

        active.cache.set(cacheKey, base);
      }

      const base = active.cache.get(cacheKey);

      if (!base) continue;

      const proposal = { ...base };

      const parameters = new Set(
        parameterNames(proposal.expression)
      );

      proposal.columnReuse = job.tokens.filter(
        token => parameters.has(token)
      ).length;

      proposal.searchMethod = seed
        ? `Extracted ${seed.expression}`
        : "Independent closed-form search";

      proposal.closedFormDepth = branch.depth;
      proposal.certifiedList = certified;
      proposal.targetKey = group.key;

      // A partial list must not terminate the search.
      proposal.qualified =
        !group.partial &&
        !group.movePlan &&
        proposal.allColumnsBalanced &&
        completed &&
        certified &&
        (!group.repair || proposal.rootRepairs > 0) &&
        qualifies(
          proposal,
          qualitySigma,
          qualityComplexity
        );

      if (proposal.qualified) {
        job.qualified = true;
      }

      proposals.push(proposal);
    }

    return proposals;
  }

  function makeBranches(job) {
    const depth = SEARCH_DEPTHS[job.stage];

    return [
      ...(job.group.requiredToken
        ? []
        : [{ seed: null, depth }]),

      ...job.seeds.map(seed => ({
        seed,

        // The fixed parameter already contributes
        // to the total expression complexity.
        depth: Math.max(1, depth - (seed.cost || 1)),
      })),
    ];
  }

  function rotateMissingTarget(session) {
    if (
      missingToken &&
      session.index + 1 < session.jobs.length
    ) {
      const [job] = session.jobs.splice(
        session.index, 1
      );

      session.jobs.push(job);
    }
  }

  function selectPosterGroup(groupKey) {
    resetSearch();
    setMoveAnchor(groupKey);
    setMoveKey("");
    setMissingGroupKey("");
    setSelectedGroup("all");
  }

  function resetSearch() {
    setMissingGroupReviews([]);
    sessionRef.current = null;
    setProposals([]);
      setFocusedCandidate(null);
      setSelectedOptions([]);
      setInvestigatedOptions([]);
      setTransactions(null);
      setCopyStatus("");
    setSearchSummary(null);
    setSearchError("");
    setProgress("");
  }

  async function run() {
    if (running || numericalError || !library.length) return;

    const permissions = searchPermissions();

    const key = JSON.stringify([
      moveKey,
      moveAnchor,
      permissions,
      selectedGroup,
      qualitySigma,
      qualityComplexity,
      ...(missingToken
        ? [
            missingToken,
            missingLeft,
            missingRight,
            missingGroupKey,
          ]
        : []),
    ]);

    let session = sessionRef.current;

    if (!session || session.key !== key) {
      const queue = searchTargets.filter(group =>
        (
          group.requiredToken && !group.groupSearch
            ? permissions[
                String(group.members[0].number)
              ]?.[group.side] === false
            : taskUnlocked(group, permissions)
        ) &&
        Number.isFinite(group.lower) &&
        Number.isFinite(group.upper) &&
        group.upper > group.lower &&
        (
          selectedGroup === "all" ||
          selectedGroup === group.key
        )
      );

      if (!queue.length) {
        setSearchError(
          missingToken
            ? "No usable unlocked sides in the selected scope."
            : "No eligible unlocked group targets. " +
              "Unlock the right sides of every affected " +
              "group member before starting."
        );
        return;
      }

      session = {
        key,
        plan: missingToken ? null : activeMove,
        index: 0,
        positions: 0,
        requests: 0,
        completed: 0,
        certified: 0,
        evaluated: 0,
        extracted: 0,
        qualified: 0,

        jobs: queue.map(group => {
          const tokens = columnParameters(
            recipes,
            group.column,
            geometryParameters
          );

          const coverage = planckCoverage.find(
            row => row.column === group.column
          );

          // A completely empty column is already
          // consistent with the all-or-none rule.
          const missing =
            coverage?.coverage > 0 &&
            coverage.coverage < 5
              ? coverage.missing
              : [];

          return {
            group,
            tokens,
            ingredients: candidateIngredients(group),
            seeds: (() => {
              const anchors = [
                ...compoundSeeds({
                  recipes,
                  groupNumbers:
                    group.requiredNumbers ||
                    group.members.map(m => m.number),
                  column: group.column,
                  library,
                  geometryText,
                }),
                ...extractionSeeds(
                  tokens, library, missing
                ),
              ];

              return group.requiredToken
                ? requiredNumberSeeds(
                    group.requiredToken,
                    library,
                    anchors
                  )
                : anchors;
            })(),

            stage: 0,
            branchIndex: 0,
            branches: null,
            active: null,
            proposals: new Map(),
            qualified: false,
          };
        }),
      };

      sessionRef.current = session;
      setProposals([]);
      setFocusedCandidate(null);
      setSelectedOptions([]);
      setInvestigatedOptions([]);
      setTransactions(null);
      setCopyStatus("");
    }

    if (session.index >= session.jobs.length) {
      setProgress(
        "Search finished. Reset or change the quality " +
        "criteria to begin another search."
      );
      return;
    }

    const aborter = new AbortController();
    controller.current = aborter;

    setRunning(true);
    setSearchError("");

    const budget = Math.max(
      1,
      Math.min(250, Number(requestBudget) || 60)
    );

    let requestsThisPass = 0;

    const limitMs = Math.max(
      0.25,
      Math.min(30, Number(computationMinutes) || 1)
    ) * 60000;

    const deadline = Date.now() + limitMs;
    let timeExpired = false;

    const deadlineTimer = setTimeout(() => {
      timeExpired = true;
      aborter.abort();
    }, limitMs);

    try {
      while (
        session.index < session.jobs.length &&
        requestsThisPass < budget &&
        Date.now() < deadline &&
        !aborter.signal.aborted
      ) {
        const job = session.jobs[session.index];
        const group = job.group;

        job.branches ||= makeBranches(job);

        // Advance to a deeper search only after all
        // branches in this layer have been completed.

        if (job.branchIndex >= job.branches.length) {
          if (
            job.qualified ||
            job.stage + 1 >= SEARCH_DEPTHS.length
          ) {
            if (job.qualified) session.qualified++;
            session.index++;
          } else {
            job.stage++;
            job.branchIndex = 0;
            job.branches = null;
          }

          publish(session);
          continue;
        }

        const branch = job.branches[job.branchIndex];
        const seed = branch.seed;
        const factor = seed?.value || 1;

        const lower = group.lower / factor;
        const upper = group.upper / factor;

        const center = lower + (upper - lower) / 2;
        const oneSigma = (upper - lower) / 10;

        if (
          !Number.isFinite(center) ||
          !(oneSigma > 0)
        ) {
          job.branchIndex++;
          job.active = null;
          continue;
        }

        job.active ||= {
          cursor: 0,
          retained: new Map(),
          discardedFloor: Infinity,
          matches: 0,
          batchSize: BATCH_SIZE,
          cache: new Map(),
          previewAt: 0,
        };

        const active = job.active;

        // Exclude the already extracted parameter from
        // the remainder search to avoid trivial
        // cancellation and duplicated named factors.

        const ingredients = job.ingredients.filter(
          token =>
            token !== seed?.token &&
            !(seed?.tokens || []).includes(token)
        );

        setProgress(
          `Target ${session.index + 1}/${session.jobs.length} · ` +
          `Depth ${SEARCH_DEPTHS[job.stage]} · ` +
          `Branch ${job.branchIndex + 1}/${job.branches.length} · ` +
          `${seed ? "Extract " + seed.expression : "Independent search"} · ` +
          `${session.positions.toLocaleString()} positions`
        );


        const totalPositions = countSearchMonomials(
          ingredients.length,
          branch.depth
        );

        const batchStartedAt = Date.now();

        setProgress(
          `Target ${session.index + 1}/${session.jobs.length} · ` +
          `Depth ${branch.depth} · ` +
          `${ingredients.length} parameters · ` +
          `${seed ? "Extract " + seed.expression : "Independent Full Run"} · ` +
          `${(100 * active.cursor / totalPositions).toFixed(3)}% · ` +
          `${active.cursor.toLocaleString()} / ` +
          `${totalPositions.toLocaleString()} positions`
        );

        const response = await localClosedFormRequest({
          center,
          oneSigma,
          sigma: 5,

          complexity: branch.depth,
          fullSearchDepth: branch.depth,

          mode: "full-batch",
          rootAction: "",
          tokens: ingredients,
          numbers: [],

          startMonomial: active.cursor,
          batchSize: active.batchSize,
        }, library, aborter.signal);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Search failed");
        }

        if (
          result.batchStartCursor !== active.cursor ||
          !Number.isSafeInteger(result.nextCursor) ||
          result.nextCursor <= active.cursor ||
          result.totalMonomialPositions !== totalPositions ||
          result.nextCursor > totalPositions ||
          !Array.isArray(result.reserveCandidates) ||
          !(
            result.discardedPotentialFloor === null ||
            Number.isFinite(result.discardedPotentialFloor)
          )
        ) {
          throw new Error("Invalid local Full Run checkpoint.");
        }

        const elapsed = Math.max(
          1, Date.now() - batchStartedAt
        );

        const completedPositions =
          result.nextCursor - active.cursor;

        active.batchSize = Math.max(
          100,
          Math.min(
            25000,
            active.batchSize * 3,
            Math.round(completedPositions * 1000 / elapsed)
          )
        );

        active.matches += Number(result.totalMatches || 0);

        requestsThisPass++;
        session.requests++;

        session.positions += Number(
          result.positionsProcessed || 0
        );

        mergeClosedFormBatch(
          active.retained,
          result,
          compareCandidatePreference
        );

        if (
          typeof result.discardedPotentialFloor === "number"
        ) {
          active.discardedFloor = Math.min(
            active.discardedFloor,
            result.discardedPotentialFloor
          );
        }


        active.cursor = result.nextCursor;

        const ranking = rankBranch(active);
        const ranked = ranking.candidates;

        const earlyCertificate =
          result.incomplete
            ? certifyFractionalTop1000({
                candidates: ranked,
                topCount: TOP_COUNT,
                matches: active.matches,
                factorCount: ingredients.length,
                hasCustomNumbers: ingredients.includes("i"),
                searchDepth: branch.depth,
                cursors: [active.cursor],

                discardedPotentialFloor:
                  Number.isFinite(
                    ranking.outsideTop500Floor
                  )
                    ? ranking.outsideTop500Floor
                    : null,
              })
            : null;

        const finished =
          active.cursor >= totalPositions ||
          Boolean(earlyCertificate);

        if (!finished) {
          // Update the wall during a Full Run without
          // permanently admitting transient rankings.

          if (Date.now() >= active.previewAt) {
            job.preview = evaluateBranch(
              session,
              job,
              active,
              branch,
              ranked,
              false,
              false
            );

            active.previewAt = Date.now() + 1500;

            publish(session);
          } else {
            summarize(session);
          }

          rotateMissingTarget(session);
          continue;
        }

        const certified =
          Boolean(earlyCertificate) ||
          topListCertified(
            ranked,
            active.discardedFloor,
            fractionalGroupRank
          );

        session.completed++;

        if (certified) session.certified++;
        if (seed) session.extracted++;

        const options = [
          ...ranked,

          ...((seed?.token || seed?.compound)
            ? rationalRemainders(lower, upper)
            : []),
        ];

        const completedProposals = evaluateBranch(
          session,
          job,
          active,
          branch,
          options,
          certified,
          true
        );

        for (const proposal of completedProposals) {
          mergeWallProposal(
            job,
            proposal,
            compare
          );
        }

        job.preview = [];

        job.proposals = new Map(
          [...job.proposals.values()]
            .sort(compare)
            .slice(0, TOP_COUNT)
            .map(p => [p.value.toPrecision(15), p])
        );

        job.branchIndex++;
        job.active = null;

        publish(session);
        rotateMissingTarget(session);
      }

      // Finish a completed layer even when the request
      // budget expires on its final branch.

      while (session.index < session.jobs.length) {
        const job = session.jobs[session.index];

        if (
          !job.branches ||
          job.branchIndex < job.branches.length
        ) break;

        if (
          job.qualified ||
          job.stage + 1 >= SEARCH_DEPTHS.length
        ) {
          if (job.qualified) session.qualified++;
          session.index++;
        } else {
          job.stage++;
          job.branchIndex = 0;
          job.branches = null;
          break;
        }
      }

      publish(session);

      if (session.index >= session.jobs.length) {
        setProgress(
          `Search finished · ` +
          `${session.qualified}/${session.jobs.length} ` +
          `targets met the quality criteria · ` +
          `${session.evaluated.toLocaleString()} candidates evaluated`
        );
      } else {
        setProgress(
          `Search paused at its computation limit · ` +
          `${session.positions.toLocaleString()} positions · ` +
          `Click Run / Continue to resume.`
        );
      }

    } catch (error) {
      if (error.name === "AbortError") {
        setProgress(
          timeExpired
            ? "Computation time limit reached. Click Run / Continue."
            : "Search paused. Completed batches and proposals retained."
        );
      } else {
        setSearchError(error.message);
      }

      publish(session);

    } finally {
      clearTimeout(deadlineTimer);
      controller.current = null;
      setRunning(false);
    }
  }



  const wallTargets = searchTargets.filter(group =>
    group.upper > group.lower &&
    Number.isFinite(group.lower) &&
    Number.isFinite(group.upper) &&
    (
      selectedGroup === "all" ||
      selectedGroup === group.key
    )
  );

  function candidateDetails(proposal) {
    return (
      <details style={{
        marginTop: 9,
        color: "#b2c3d7",
        fontSize: 13,
      }}>

        <summary style={{ cursor: "pointer" }}>
          Symmetry details
        </summary>

        <div style={{
          padding: "8px 0",
          lineHeight: 1.6,
        }}>

          <div>{proposal.searchMethod}</div>

          {proposal.partial && (
            <div style={{ color: amber }}>
              {proposal.requiredToken
                ? "Preliminary missing-number candidate"
                : "Partial group candidate"}
            </div>
          )}

          {(proposal.completion || []).map(row => (
            <div
              key={row.label}
              style={{
                color: row.after > row.before
                  ? green : muted,
              }}
            >
              {row.label}: {row.before}/{row.total}
              {" → "}
              {row.after}/{row.total}
            </div>
          ))}

          {proposal.movePlan && (
            <div style={{ color: amber }}>
              Preliminary move component.
              Complete exchange validation pending.
            </div>
          )}

          <div>
            Complexity: {proposal.complexity}
          </div>

          <div>
            Reused column parameters: {proposal.columnReuse}
          </div>

          <div>
            Root changes: {proposal.rootRepairs}
          </div>

          <div>
            Named parameter change: {proposal.parameterDelta}
          </div>

          <div>
            Family change: {proposal.familyDelta}
          </div>

          <div>
            {proposal.certifiedList
              ? "Ranked list certified"
              : "Ranked list provisional"}
          </div>

          {proposal.changes.map(row => (
            <div
              key={row.number}
              style={{
                borderTop: "1px solid #334156",
                marginTop: 9,
                paddingTop: 9,
              }}
            >
              <strong>{row.number} · {row.id}</strong>

              <div style={{ marginTop: 5 }}>
                Current:
              </div>

              <div style={{ overflowX: "auto" }}>
                <PosterMath value={row.old} />
              </div>

              <div>Proposed:</div>

              <div style={{ overflowX: "auto" }}>
                <CandidateMath
                  expression={wallFormula(row.proposed)}
                  hasRoot={false}
                />
              </div>

              {row.oldRoot?.replace(/\s/g, "") !==
                row.root?.replace(/\s/g, "") && (
                <div>
                  <PosterMath
                    kind="root_transform"
                    value={{ id: row.oldRoot || "" }}
                  />
                  {" → "}
                  <PosterMath
                    kind="root_transform"
                    value={{ id: row.root || "" }}
                  />
                </div>
              )}

              <div>
                {proposal.requiredToken
                  ? "Geometry coefficient"
                  : "Inversion"}
                {" "}{numberLabel(row.predicted)}
              </div>

              <div>
                Residual {row.residual.toFixed(4)}σ
              </div>
            </div>
          ))}

        </div>

      </details>
    );
  }

  function candidateTile(proposal, index) {
    const alternatives = proposal.wallAlternatives || [];

    const selected = optionIsSelected(proposal);

    return (
      <div
        key={`${proposal.targetKey}:${proposal.value.toPrecision(15)}`}
        tabIndex={running ? -1 : 0}
        onKeyDown={event => {
          if (
            event.target === event.currentTarget &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            toggleCandidate(proposal);
          }
        }}
        onClick={event => {
          if (
            event.target.closest(
              "button, summary, details, a, input, select"
            )
          ) return;

          toggleCandidate(proposal);
        }}
        style={{
          padding: "12px 8px",
          borderBottom: "1px solid #334156",
          minWidth: 0,
          cursor: running ? "default" : "pointer",
          borderRadius: 6,
          outline: selected
            ? "2px solid #ffd54a"
            : "none",
          background: selected
            ? "rgba(255, 213, 74, 0.06)"
            : "transparent",
        }}
      >

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 7,
          minWidth: 0,
        }}>

          <strong style={{ flex: "0 0 auto" }}>
            {index + 1}.
          </strong>

          <div style={{
            minWidth: 0,
            overflowX: "auto",
            padding: "4px 2px",
            flex: "1 1 auto",
          }}>

            <CandidateMath
              expression={proposalFormula(proposal)}
              hasRoot={false}
            />

          </div>

        </div>

        <div style={{
          color: "#b2c3d7",
          fontSize: 13,
          lineHeight: 1.5,
        }}>

          <div>
            Value {proposal.requiredToken
              ? proposal.signedValue.toPrecision(15)
              : proposal.changes.length === 1
              ? (proposal.changes[0].proposed.startsWith("-")
                  ? "-"
                  : "") + proposal.value.toPrecision(15)
              : proposal.value.toPrecision(15)}
          </div>

          <div>
            Error {proposal.maxResidual.toPrecision(4)}σ
          </div>

          <div style={{
            color: proposal.planckDelta < 0
              ? green
              : muted,
          }}>
            Planck {proposal.coverageBefore}/5
            {" → "}
            {proposal.coverageAfter}/5
          </div>

          {(proposal.completion || []).map(row => (
            <div
              key={row.label}
              style={{
                color: row.after > row.before
                  ? green : muted,
              }}
            >
              {row.label}: {row.before}/{row.total}
              {" → "}
              {row.after}/{row.total}
            </div>
          ))}

          {proposal.qualified && (
            <div style={{ color: green }}>
              Meets quality criteria
            </div>
          )}

        </div>

        {alternatives.length > 0 && (
          <details style={{
            marginTop: 10,
            color: "#ffd39b",
            fontSize: 13,
          }}>

            <summary style={{
              cursor: "pointer",
              userSelect: "none",
              fontWeight: 400,
            }}>
              Equivalent forms ({alternatives.length})
            </summary>

            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: 9,
              padding: "12px 0 4px 14px",
            }}>

              {alternatives.map((alternative, i) => (
                <div
                  key={i}
                  tabIndex={running ? -1 : 0}
                  onClick={event => {
                    event.stopPropagation();

                    if (event.target.closest("summary, button, a")) {
                      return;
                    }

                    toggleCandidate(alternative);
                  }}
                  onKeyDown={event => {
                    if (
                      event.target === event.currentTarget &&
                      (event.key === "Enter" || event.key === " ")
                    ) {
                      event.preventDefault();
                      toggleCandidate(alternative);
                    }
                  }}
                  style={{
                    cursor: running ? "default" : "pointer",
                    borderRadius: 5,
                    padding: 6,
                    outline: optionIsSelected(alternative)
                      ? "2px solid #ffd54a"
                      : "none",
                    maxWidth: "100%",
                    overflowX: "auto",
                  }}
                >
                  <CandidateMath
                    expression={proposalFormula(alternative)}
                    hasRoot={false}
                  />

                  <div style={{
                    color: muted,
                    fontSize: 12,
                  }}>
                    Error {alternative.maxResidual.toPrecision(4)}σ
                    {" · "}
                    Planck {alternative.coverageAfter}/5
                  </div>

                  

                  {candidateDetails(alternative)}

                </div>
              ))}

            </div>
          </details>
        )}

        

        {candidateDetails(proposal)}

      </div>
    );
  }

  const patternTargetKey = searchTargets
    .map(task => task.key).join("|");

  const missingGroupPatterns = useMemo(
    () => (
      missingToken &&
      moveAnchor && !missingGroupKey
        ? findGroupPatterns(
            proposals,
            searchTargets,
            missingToken
          )
        : []
    ),
    [
      proposals,
      missingToken,
      moveAnchor,
      patternTargetKey,
    ]
  );

  function toggleGroupPattern(pattern) {
    if (running) return;

    const keys = new Set(
      pattern.options.map(optionKey)
    );

    setSelectedOptions(previous => {
      const existing = new Set(
        previous.map(optionKey)
      );

      if ([...keys].every(key => existing.has(key))) {
        return previous.filter(
          option => !keys.has(optionKey(option))
        );
      }

      return [
        ...previous,
        ...pattern.options.filter(
          option => !existing.has(optionKey(option))
        ),
      ];
    });
  }

  function candidateWall() {
    return (
      <div>

        <details style={{ ...panel, margin: "10px 0" }}>
          <summary style={{
            cursor: "pointer",
            fontSize: 18,
            userSelect: "none",
            padding: "3px 0"
          }}>
            Component candidates · Root actions
            ({wallTargets.length})
          </summary>

          <div style={{ marginTop: 14 }}>

          {wallTargets.map(group => (
            <div
              key={group.key}
              style={{
                borderBottom: "1px solid #334156",
                padding: "8px 0",
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 18,
              }}
            >

              <span>{group.description}</span>

              <PosterMath
                kind="root_transform"
                value={{ id: group.rootId }}
              />

              <span style={{ color: muted, fontSize: 13 }}>
                {group.members.map(row => row.id).join(" · ")}
              </span>

              <span style={{ color: muted, fontSize: 13 }}>
                Target {numberLabel(group.center)}
              </span>

            </div>
          ))}

        </div>
        </details>

        {!proposals.length && (
          <p style={{ color: muted }}>
            No proposals from the current search yet.
          </p>
        )}

        {wallTargets.map(group => {
          const answers = proposals.filter(
            proposal => proposal.targetKey === group.key
          );

          if (!answers.length) return null;

          return (
            <div
              key={group.key}
              style={{
                ...panel,
                marginBottom: 14,
                padding: 12,
              }}
            >

              <div style={{
                maxHeight: "75vh",
                overflowY: "auto",
                paddingRight: 8,
              }}>

                <section className={closedFormStyles.verifiedPanel}>

                  <div>

                    <h2 style={{
                      margin: 0,
                      fontSize: 20,
                    }}>
                      Suggested options ({answers.length})
                    </h2>

                    <div style={{
                      color: muted,
                      fontSize: 13,
                      marginTop: 5,
                    }}>
                      {group.description}

                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 12,
                        marginLeft: 18,
                      }}>
                        <span>Root:</span>

                        <PosterMath
                          kind="root_transform"
                          value={{ id: group.rootId }}
                        />

                        <span>
                          Target magnitude: {numberLabel(group.center)}
                        </span>
                      </span>
                    </div>

                  </div>

                  {answers.map(candidateTile)}

                </section>

              </div>
            </div>
          );
        })}

        {proposals.length > 0 && (
          <p style={{ color: muted, fontSize: 13 }}>
            Preliminary inversion candidates.
            Equivalent forms are grouped by numerical value,
            not assumed to be exact algebraic identities.
            High-precision validation is required before
            adopting any proposed change.
          </p>
        )}

      </div>
    );
  }


  return (
    <SvgCalibrationProvider
      offsets={mathCalibration}
      denominatorShift={{
    ordinary: -2.5,
    power: 1.5
  }}
    >
    <main data-symmetry-page="outer" className={layout.page} style={{
      color: "#eff4fb",
      minHeight: "100dvh",
      fontSize: 13,
      lineHeight: 1.4,
      fontFamily: "'Times New Roman', Times, serif",
      padding: "12px clamp(12px,2vw,28px)",
      background:
        "linear-gradient(rgba(0,0,0,.73),rgba(0,0,0,.73))," +
        "url('/physics_monastery_background.jpg') center/cover fixed",
    }}>

      <ExplorerHeader
        view={mode === "engine" ? "engine" : "statistics"}
        section={mode === "engine" ? "run" : undefined}
        title={mode === "engine" ? "Symmetry Engine" : undefined}
      />

      {mode !== "engine" && (
        <>
      <Metrics items={[
        ["Canonical constants", recipes.length],
        [
          "External parameters",
          "Target 35",
          [
            "18 geometries",
            "5 units",
            "5 derived units",
            "7 limits",
          ],
        ],
        [
          "Internal parameters",
          "Target 35 or 44",
          [
            `Current named count: ${internal.size}`,
          ],
        ],
        ["Classified active families", populatedFamilies.length],
        ["Unclassified parameters", unclassified.length],
      ]} />

      <div style={{
        ...panel,
        display: "flex",
        gap: 8,
        flexWrap: "wrap",
      }}>
        {[
          ["families", "Parameter Families"],
          ["external", "External Geometry"],
          ["internal", "Inversion Geometry"],
          ["boundaries", "Boundaries"],
          ["groups", "Inversion Groups"],
          ["root", "Root Decomposition"],
        ].map(([value, label]) => (
          <button
            key={value}
            style={{
              ...graphsHeaderButton(tab === value),
              fontSize: 12,
              height: 32,
              padding: "0 10px",
            }}
            onClick={() => selectAnalysisTab(value)}
          >
            {label}
          </button>
        ))}
        <a
          href="/288-symmetry-explorer/relations"
          style={{
            ...graphsHeaderButton(false),
            fontSize: 12,
            height: 32,
            padding: "0 10px",
            textDecoration: "none"
          }}
        >
          NIST Relations
        </a>
      </div>
        </>
      )}

      {tab === "families" && (
        <section>
          <h2>Geometric Parameter Families</h2>

          <p style={{ color: muted }}>
            Family classifications are editable.
            Unknown parameters remain unclassified rather
            than being assigned invented relationships.
          </p>

          {dictionary.map(family => {
            const roster = [...new Set([
              ...family.members,
              ...tokens.filter(t =>
                familyIds(t, dictionary).includes(family.id)
              ),
              ...library.map(row => row.token).filter(t =>
                familyIds(t, dictionary).includes(family.id)
              ),
            ])];

            const used = roster.filter(token =>
              family.id === "transform-space"
                ? transformUsed.has(token)
                : external.has(token) || internal.has(token)
            );

            const missing = roster.filter(
              token => !used.includes(token)
            );

            return (
              <article
                key={family.id}
                style={{ ...panel, margin: "8px 0" }}
              >
                <h3>{family.label}</h3>

                <div style={{ color: green }}>
                  Used:
                  <FamilySymbolList
                    tokens={used}
                    empty="None detected"
                  />
                </div>

                <div style={{ color: amber, marginTop: 8 }}>
                  {family.finite
                    ? "Missing from defined roster: "
                    : "Unused related parameters: "}
                  <FamilySymbolList tokens={missing} />
                </div>

                <div style={{ color: muted, marginTop: 8 }}>
                  External equations:{" "}
                  {family.id === "transform-space"
                    ? recipes.filter(r =>
                        transformMembers(r.external_geometry).length > 0
                      ).length
                    : new Set(
                        used.flatMap(token =>
                          (external.get(token) || []).map(r => r.number)
                        )
                      ).size}
                  {" · Internal equations: "}
                  {family.id === "transform-space"
                    ? recipes.filter(r =>
                        transformMembers(r.inversion_geometry).length > 0
                      ).length
                    : new Set(
                        used.flatMap(token =>
                          (internal.get(token) || []).map(r => r.number)
                        )
                      ).size}
                  {family.id === "transform-space" &&
                    " (ratio occurrences shown separately below)"}
                </div>
              </article>
            );
          })}

          <h2>Planck Divisor Symmetry by Column</h2>

          <Metrics items={[
            ["Complete columns",
              planckCoverage.filter(r => r.coverage === 5).length],
            ["Empty columns",
              planckCoverage.filter(r => r.coverage === 0).length],
            ["Columns with exceptions",
              planckCoverage.filter(r => !r.balanced).length],
          ]} />

          <Table headings={[
            "Column",
            ...[44, 35, 18, 32, 8].map(String),
            "Coverage",
          ]}>
            {planckCoverage.map(row => (
              <tr key={row.column}>
                <td style={cell}>{row.column}</td>

                {[44, 35, 18, 32, 8].map(divisor => {
                  const matches = row.members[divisor];

                  return (
                    <td key={divisor} style={{
                      ...cell,
                      color: matches.length ? green : muted,
                    }}>
                      {matches.length ? (
                        <details>
                          <summary style={{
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}>
                            ✓ {matches.length}
                          </summary>

                          <div style={{
                            marginTop: 8,
                            minWidth: 140,
                          }}>
                            {matches.map(match => (
                              <div
                                key={match.number}
                                style={{
                                  padding: "7px 0",
                                  borderBottom: "1px solid #43536a",
                                }}
                              >
                                <div style={{ color: "#eff4fb" }}>
                                  {match.number} · {match.id}
                                </div>

                                {[
                                  ["External", match.external],
                                  ["Internal", match.internal],
                                ].map(([label, entries]) =>
                                  entries.length > 0 && (
                                    <div
                                      key={label}
                                      style={{
                                        color: muted,
                                        fontSize: 11,
                                        marginTop: 4,
                                      }}
                                    >
                                      {label}:{" "}
                                      {entries.map((entry, index) => (
                                        <div key={index}>
                                          {entry.side}:{" "}
                                          <PosterMath value={
                                            entry.expression
                                          } />
                                        </div>
                                      ))}
                                    </div>
                                  )
                                )}
                              </div>
                            ))}
                          </div>
                        </details>
                      ) : "—"}
                    </td>
                  );
                })}

                <td style={{
                  ...cell,
                  color: row.balanced ? green : amber,
                }}>
                  {row.coverage}/5
                  {!row.balanced && (
                    <div style={{
                      fontSize: 11,
                      marginTop: 4,
                    }}>
                      Missing: {row.missing.join(", ")}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </Table>

          <p style={{ color: muted }}>
            Counts indicate the number of equations containing
            an explicit divisor in either geometric layer.
            Expand a count to inspect the actual factors.
          </p>

          <details style={{ margin: "12px 0" }}>
          <summary style={{
            cursor: "pointer",
            fontSize: 15,
          }}>
            Explicit Transform-Space Ratios by Column
          </summary>

          <Table headings={[
            "Column",
            ...PLANCK_DIVISORS.map(String),
            "Coverage",
          ]}>
            {transformByColumn.map(row => (
              <tr key={row.column}>
                <td style={cell}>{row.column}</td>
                {PLANCK_DIVISORS.map(n => (
                  <td
                    key={n}
                    style={{
                      ...cell,
                      color: row.used.has(`4pi/${n}`)
                        ? green
                        : muted,
                    }}
                  >
                    {row.used.has(`4pi/${n}`) ? "✓" : "—"}
                  </td>
                ))}
                <td style={{
                  ...cell,
                  color: [0, 5].includes(row.used.size)
                    ? green : amber,
                }}>
                  {row.used.size}/5
                </td>
              </tr>
            ))}
          </Table>

          <p style={{ color: muted }}>
            This separate audit requires the
            transform-space ratio or its reciprocal.
          </p>
          </details>

          <h2>Unclassified Parameters</h2>
          <div style={panel}>
            <FamilySymbolList tokens={unclassified} />
          </div>
        </section>
      )}

      {tab === "external" && (
        <section>
          <h2>External Geometry</h2>
          {inventoryTable(external)}
        </section>
      )}

      {tab === "internal" && (
        <section>
          <h2>Inversion Geometry</h2>
          {inventoryTable(internal)}
        </section>
      )}

      {tab === "boundaries" && (
        <section>
          <h2>External Boundary Parameters</h2>
          {inventoryTable(boundaries)}
        </section>
      )}

      {tab === "groups" && (
        <section>
          <Metrics items={[
            ["Cartesian interval groups", groups.cartesian.length],
            ["Root-normalized interval groups", groups.polar.length],
            ["Root-normalized eligible equations",
              groups.normalized.length],
          ]} />

          <p style={{ color: muted }}>
            Detected maximal interval groups can overlap.
            These counts are not yet verified partitions
            into the target 44 and 14 groups.
          </p>

          <h2>Cartesian Groups</h2>
          {groupTable(groups.cartesian)}

          <h2>Root-Normalized Groups</h2>
          {groupTable(groups.polar)}
        </section>
      )}

      {mode !== "engine" && tab === "root" && (
        <section style={{ marginTop: 14 }}>
          {rootPopulation?.data ? (
            <RootDecomposition data={rootPopulation.data} />
          ) : (
            <div style={{ ...panel, color: amber }}>
              <h2>Root Decomposition unavailable</h2>
              <p>
                {rootPopulation?.error || "Snapshot unavailable."}
              </p>
              <code>
                python symmetry_engine/src/root_decomposition.py
              </code>
            </div>
          )}
        </section>
      )}

      {mode === "engine" && tab === "run" && (
        <section>
          <h2>Symmetry Search</h2>

          <Metrics items={[
            ["Polar poster groups", canonicalAudit.polar],
            ["Cartesian poster groups", canonicalAudit.cartesian],
            ["Cartesian group target", 44],
            ["Mixed root groups", canonicalAudit.mixedRoots],
          ]} />

          <div style={{
            ...panel,
            margin: "10px 0",
          }}>
            <h3>Group Movement</h3>

            <p style={{
              color: activeMove ? amber : green,
              margin: "6px 0 12px",
            }}>
              {activeMove
                ? activeMove.moves.every(move =>
                    move.oldRoot === move.rootId
                  )
                  ? "Current roots preserved; group movement enabled."
                  : "Root changes enabled by the selected movement plan."
                : "Current root assignments preserved."}
            </p>

            <label>Select a group: </label>

            <select
              value={moveAnchor}
              disabled={running}
              onChange={event =>
                selectPosterGroup(event.target.value)
              }
              style={{
                background: "#131c2a",
                color: "#fff",
                padding: 8,
              }}
            >
              <option value="">
                All current groups
              </option>

              {canonicalGroups.map(group => (
                <option
                  key={group.key}
                  value={group.key}
                >
                  Column {group.column} ·
                  Group {group.island} ·
                  {group.size} constants
                </option>
              ))}
            </select>

            {moveAnchor && (
              <>
                <h3>External Structure Affinities</h3>

                <details style={{ padding: "8px 0" }}>
                  <summary>
                    {leftAffinities.length} related external structures
                  </summary>

                  <div style={{
                    maxHeight: 300,
                    overflowY: "auto",
                  }}>
                    {leftAffinities.map(match => (
                      <div
                        key={match.targetKey}
                        style={{ padding: "6px 0" }}
                      >
                        Column {match.targetColumn} ·
                        Group {match.targetIsland}
                        {" · Planck structure: "}
                        {Math.round(
                          100 * match.boundaryCoverage
                        )}%
                        {" · Shared geometry: "}
                        {match.sharedGeometry.join(", ") ||
                          "None"}
                      </div>
                    ))}
                  </div>
                </details>

                <h3>Inversion Affinities</h3>

                <p style={{ color: muted }}>
                  {affinities.length} compatible target groups
                  {" · "}
                  {affinities.filter(
                    a => a.commonPattern
                  ).length} common proportional patterns
                </p>

                <div style={{
                  maxHeight: 360,
                  overflowY: "auto",
                }}>
                  {affinities.map(match => (
                    <details
                      key={match.targetKey}
                      style={{
                        padding: "8px 0",
                        borderBottom: "1px solid #43536a",
                      }}
                    >
                      <summary style={{
                        cursor: "pointer",
                      }}>
                        Column {match.targetColumn} ·
                        Group {match.targetIsland} ·
                        {" "}{match.covered}/{match.sourceSize}
                        {" "}members matched ·
                        {" "}{match.sameRoot
                          ? "Same root"
                          : "Different root"}

                        {match.commonPattern && (
                          <span style={{
                            color: green,
                            marginLeft: 10,
                          }}>
                            Common pattern
                          </span>
                        )}
                      </summary>

                      <PosterMath
                        kind="root_transform"
                        value={{
                          id: match.targetRoot
                        }}
                      />

                      <div style={{
                        padding: "5px 0",
                        color: muted,
                      }}>
                        Shared Planck boundary structure:
                        {" "}
                        {Math.round(
                          100 * (
                            match.leftEvidence
                              ?.boundaryCoverage || 0
                          )
                        )}%
                        {" · "}
                        Shared external parameters:
                        {" "}
                        {(match.leftEvidence
                          ?.sharedGeometry || [])
                          .join(", ") || "None"}
                      </div>

                      {match.pairs.map(
                        (pair, index) => (
                          <div
                            key={index}
                            style={{
                              padding: "4px 0",
                              color: muted,
                            }}
                          >
                            {pair.sourceNumber} ·
                            {" "}{pair.sourceId}
                            {" ↔ "}
                            {pair.targetNumber} ·
                            {" "}{pair.targetId}
                            {" · "}
                            {pair.equal
                              ? "Equal magnitude"
                              : `× ${pair.expression}`}
                            {" · "}
                            {numberLabel(
                              pair.sourceMagnitude
                            )}
                            {" / "}
                            {numberLabel(
                              pair.targetMagnitude
                            )}
                          </div>
                        )
                      )}
                    </details>
                  ))}
                </div>

                <p>
                  {movePlans.length} balanced plans,
                  ranked by numerical affinity
                </p>

                <select
                  value={moveKey}
                  disabled={running || Boolean(missingToken)}
                  onChange={event => {
                    setMoveKey(event.target.value);
                    setSelectedGroup("all");
                    resetSearch();
                  }}
                  style={{
                    background: "#131c2a",
                    color: "#fff",
                    padding: 8,
                    maxWidth: "100%",
                  }}
                >
                  <option value="">
                    Search current root assignments
                  </option>

                  {movePlans.map(plan => (
                    <option
                      key={plan.key}
                      value={plan.key}
                    >
                      {plan.type} · {plan.description}
                    </option>
                  ))}
                </select>
              </>
            )}

            {activeMove && (
              <div style={{ marginTop: 12 }}>
                <strong>{activeMove.type} move</strong>

                {activeMove.moves.map(move => (
                  <div
                    key={move.groupKey}
                    style={{ padding: "8px 0" }}
                  >
                    C{move.from} → C{move.to} ·
                    {" "}{move.size} constants ·
                    {" "}Recipes {move.numbers.join(", ")}

                    <div>
                      <PosterMath
                        kind="root_transform"
                        value={{ id: move.oldRoot }}
                      />
                      {" → "}
                      <PosterMath
                        kind="root_transform"
                        value={{ id: move.rootId }}
                      />
                    </div>
                  </div>
                ))}

                <p style={{ color: green }}>
                  All eight columns retain 36 constants.
                  {activeMove.merge
                    ? "Proposed consolidation: one fewer group."
                    : "All group memberships are preserved."}
                </p>
              </div>
            )}
          </div>

          <div style={{
            ...panel,
            margin: "12px 0",
          }}>
            <h2 style={{ marginTop: 0 }}>
              Missing Number Search
            </h2>

            <div style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
            }}>
              <select
                value={missingToken}
                disabled={running}
                onChange={event => {
                  resetSearch();
                  setSelectedGroup("all");
                  setMissingGroupKey("");
                  setMissingGroupReviews([]);
                  setMoveKey("");
                  setMissingToken(event.target.value);
                }}
                style={{
                  padding: 10,
                  background: "#131c2a",
                  color: "#fff",
                  maxWidth: "100%",
                }}
              >
                <option value="">
                  Ordinary symmetry search
                </option>

                {missingLibrary.map(row => (
                  <option
                    key={row.token}
                    value={row.token}
                  >
                    {row.token}
                    {" · "}
                    {row.name || row.token}
                    {usedParameters.has(row.token)
                      ? " · Present (" +
                        new Set(
                          posterNumbers.get(row.token)
                            .map(r => r.number)
                        ).size +
                        " equations)"
                      : " · Missing"}
                  </option>
                ))}
              </select>

              <label>
                <input
                  type="checkbox"
                  checked={missingLeft}
                  disabled={running || !missingToken}
                  onChange={event => {
                    resetSearch();
                    setSelectedGroup("all");
                    setMissingGroupKey("");
                  setMissingGroupReviews([]);
                  setMissingLeft(event.target.checked);
                  }}
                />
                {" "}Unlocked left sides
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={missingRight}
                  disabled={running || !missingToken}
                  onChange={event => {
                    resetSearch();
                    setSelectedGroup("all");
                    setMissingGroupKey("");
                  setMissingGroupReviews([]);
                  setMissingRight(event.target.checked);
                  }}
                />
                {" "}Unlocked right sides
              </label>
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 14,
            }}>
              <label htmlFor="missing-search-by">
                Search by:
              </label>

              <select
                id="missing-search-by"
                value={moveAnchor}
                disabled={running || !missingToken}
                onChange={event =>
                  selectPosterGroup(event.target.value)
                }
                style={{
                  background: "#131c2a",
                  color: "#fff",
                  padding: "9px 12px",
                  maxWidth: "100%",
                }}
              >
                <option value="">
                  All unlocked equations
                </option>

                {Array.from(
                  {length: 8},
                  (_, index) => index + 1
                ).map(column => (
                  <optgroup
                    key={column}
                    label={`Column ${column}`}
                  >
                    {canonicalGroups.filter(group =>
                      Number(group.column) === column
                    ).map(group => (
                      <option
                        key={group.key}
                        value={group.key}
                      >
                        Group {group.island}
                        {" · "}{group.size} equations
                        {" · "}
                        {group.members.slice(0, 2)
                          .map(recipe =>
                            recipe.display_name ||
                            recipe.constant_id
                          ).join(" / ")}
                        {group.size > 2 ? " …" : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {missingToken && missingScope && (
              <div style={{
                color: muted,
                marginTop: 12,
                lineHeight: 1.7,
              }}>
                <strong>
                  Column {missingScope.column}
                  {" · Group "}{missingScope.island}
                </strong>

                {missingScope.members.map(recipe => (
                  <div key={recipe.recipe_number}>
                    {recipe.recipe_number}
                    {" · "}{recipe.constant_id}
                    {" · "}{recipe.display_name}
                  </div>
                ))}

                <p>
                  Search the group members independently,
                  then compare their closed forms.
                </p>
              </div>
            )}

            {missingToken && (
              <div style={{
                color: muted,
                marginTop: 12,
                lineHeight: 1.8,
              }}>
                <div>
                  Required geometric constant:
                  {" "}
                  <FamilySymbol token={missingToken} />
                </div>

                {dictionary.filter(family =>
                  family.members.includes(missingToken)
                ).map(family => (
                  <div key={family.id}>
                    {family.label}
                    {" · "}
                    {family.members.filter(token =>
                      usedParameters.has(token)
                    ).length}
                    /{family.members.length}
                    {" present"}
                  </div>
                ))}

                <div>
                  {missingGroupKey
                    ? "Complete group targets:"
                    : "Eligible unlocked sides:"}
                  {" "}{searchTargets.length}
                </div>

                {missingGroupKey && (
                  <div style={{ marginTop: 10 }}>
                    <strong style={{ color: green }}>
                      Complete group search · {missingGroupKey}
                    </strong>

                    <button
                      type="button"
                      disabled={running}
                      onClick={() => {
                        resetSearch();
                        setSelectedGroup("all");
                        setMissingGroupKey("");
                      }}
                      style={{
                        ...graphsHeaderButton(false),
                        marginLeft: 12,
                      }}
                    >
                      Return to individual targets
                    </button>
                  </div>
                )}

                {posterNumbers.has(missingToken) && (
                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: "pointer" }}>
                      Show existing poster occurrences
                      {" "}
                      ({
                        new Set(
                          posterNumbers.get(missingToken)
                            .map(row => row.number)
                        ).size
                      } equations)
                    </summary>

                    {posterNumbers.get(missingToken).map(row => (
                      <div
                        key={`${row.number}:${row.layer}`}
                      >
                        {row.number}
                        {" · "}{row.id}
                        {" · Column "}{row.column}
                        {" · Group "}{row.island}
                        {" · "}
                        {{
                          external_geometry: "Left geometry",
                          external_boundary: "Left boundary",
                          inversion_geometry: "Right geometry",
                          root_transform: "Root action",
                        }[row.layer]}
                      </div>
                    ))}
                  </details>
                )}

                {missingSearch.unavailable.length > 0 && (
                  <details>
                    <summary>
                      Unsupported targets
                      {" "}
                      ({missingSearch.unavailable.length})
                    </summary>

                    {missingSearch.unavailable.map(row => (
                      <div key={`${row.number}:${row.side}`}>
                        {row.number} · {row.id}
                        {" · "}{row.side}
                        {" · "}{row.reason}
                      </div>
                    ))}
                  </details>
                )}
              </div>
            )}
          </div>

          <p style={{ color: muted }}>
            {missingToken
              ? "Search for closed forms containing the required " +
                "constant. Dimensional boundaries and current " +
                "right-side roots remain fixed."
              : "Search independently and by extracting parameters " +
                "already present in the same column. External " +
                "geometries and boundaries remain fixed."}
            {" "}Each completed search evaluates up to
            500 available closed-form candidate groups.
          </p>

          {moveAnchor && !activeMove && (
            <p style={{ ...panel, color: green }}>
              {missingScope
                ? `Active search: Column ${missingScope.column} · Group ${missingScope.island} · Recipes ${missingScope.numbers.join(", ")} · Current roots only`
                : "Selected group unavailable. No search targets."}
            </p>
          )}

          <Metrics items={[
            ["Discovery tolerance", `${GROUP_SIGMA_LIMIT}σ`],
            ["Search targets", searchTargets.length],
            ["Initial positions per batch", BATCH_SIZE],
            ["Available search parameters", library.length],
            ["Compound anchors per target", COMPOUND_SEED_LIMIT],
          ]} />

          {(numericalError || libraryError) && (
            <div style={{ ...panel, color: amber }}>
              {numericalError || libraryError}
            </div>
          )}

          <div style={{
            ...panel,
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
          }}>
            <select
              value={selectedGroup}
              disabled={running}
              onChange={e => {
                resetSearch();
                setSelectedGroup(e.target.value);
              }}
              style={{
                padding: 8,
                color: "#fff",
                background: "#131c2a",
              }}
            >
              <option value="all">
                {missingToken
                  ? "All eligible unlocked sides"
                  : "Priority search pass"}
              </option>
              {searchTargets.map(group => (
                <option key={group.key} value={group.key}>
                  {group.description} ·
                  {" "}{numberLabel(group.center)}
                </option>
              ))}
            </select>

            <button
              style={graphsHeaderButton(running)}
              disabled={
                running || !!numericalError ||
                !library.length || !searchTargets.length
              }
              onClick={run}
            >
              {running ? "Searching..." : "Run / Continue"}
            </button>

            <button
              style={graphsHeaderButton(false)}
              disabled={!running}
              onClick={() => controller.current?.abort()}
            >
              Stop
            </button>
          </div>

          <div style={{
            ...panel,
            marginTop: 10,
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            alignItems: "center",
          }}>

            <label>
              Desired σ
              {" "}
              <input
                type="number"
                min="0.1"
                max="5.2"
                step="0.1"
                value={qualitySigma}
                disabled={running}
                onChange={e => setQualitySigma(
                  Math.max(0.1, Math.min(
                    5.2, Number(e.target.value)
                  ))
                )}
                style={{ width: 70 }}
              />
            </label>

            <label>
              Maximum desired complexity
              {" "}
              <input
                type="number"
                min="1"
                max="10"
                step="1"
                value={qualityComplexity}
                disabled={running}
                onChange={e => setQualityComplexity(
                  Math.max(1, Math.min(
                    10, Number(e.target.value)
                  ))
                )}
                style={{ width: 65 }}
              />
            </label>

            <label>
              Maximum batches per pass
              {" "}
              <input
                type="number"
                min="1"
                max="250"
                step="1"
                value={requestBudget}
                disabled={running}
                onChange={e => setRequestBudget(
                  Math.max(1, Math.min(
                    250, Number(e.target.value)
                  ))
                )}
                style={{ width: 75 }}
              />
            </label>

            <label>
              Computation limit (minutes)
              {" "}
              <input
                type="number"
                min="0.25"
                max="30"
                step="0.25"
                value={computationMinutes}
                disabled={running}
                onChange={e => setComputationMinutes(
                  Math.max(
                    0.25,
                    Math.min(30, Number(e.target.value))
                  )
                )}
                style={{ width: 70 }}
              />
            </label>

            <button
              style={graphsHeaderButton(false)}
              disabled={running}
              onClick={resetSearch}
            >
              Reset Search
            </button>

          </div>

          {searchSummary && (
            <div style={{ marginTop: 10 }}>
              <Metrics items={[
                ["Search positions",
                  searchSummary.positions.toLocaleString()],
                ["Completed closed-form searches",
                  searchSummary.completed],
                ["Certified ranked lists",
                  searchSummary.certified],
                ["Candidates evaluated",
                  searchSummary.evaluated.toLocaleString()],
                ["Completed extraction searches",
                  searchSummary.extracted],
                ["Quality targets satisfied",
                  searchSummary.qualified],
              ]} />
            </div>
          )}

          <p>{progress}</p>

          {searchError && (
            <p style={{ color: amber }}>{searchError}</p>
          )}

          <h2>Suggested Solutions</h2>
            <section style={{
              ...panel,
              marginTop: 12,
            }}>
              {focusedCandidate && (
                <div style={{
                  border: "1px solid #8fc4df",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                  background: "rgba(83, 142, 177, 0.12)",
                }}>
                  <strong>
                    {investigatedOptions.length} selected options
                  </strong>

                  <div style={{
                    margin: "12px 0",
                    fontSize: 20,
                  }}>
                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 16,
                    }}>
                      {investigatedOptions.map(option => (
                        <div
                          key={optionKey(option)}
                          style={{
                            border: "1px solid #ffd54a",
                            borderRadius: 6,
                            padding: 10,
                          }}
                        >
                          <CandidateMath
                            expression={proposalFormula(option)}
                            hasRoot={false}
                          />

                          <div style={{
                            color: muted,
                            fontSize: 12,
                          }}>
                            {option.changes.map(
                              change => change.id
                            ).join(" · ")}
                            {" · "}
                            {option.maxResidual.toPrecision(4)}σ
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ color: muted }}>
                    First selected option: {focusedCandidate.maxResidual.toPrecision(4)}σ
                    {" · "}
                    {focusedCandidate.changes.length}
                    {" affected constants"}
                  </div>

                  <button
                    type="button"
                    disabled={running}
                    onClick={clearInvestigation}
                    style={{
                      ...graphsHeaderButton(false),
                      marginTop: 10,
                    }}
                  >
                    Clear investigation
                  </button>
                </div>
              )}

              <p style={{ color: muted }}>
                {transactions?.status ||
                  (focusedCandidate
                    ? "Investigating the selected expression."
                    : activeMove
                      ? "Complete the component searches to assemble this move."
                      : "Select a closed-form option or a movement plan to investigate a complete poster solution.")}
              </p>

              {transactions && !transactions.proposals.length && (
                <p style={{ color: muted }}>
                  No complete solution available for this investigation yet.
                </p>
              )}

              {transactions?.proposals.map(
                (proposal, index) => (
                  <div
                    key={index}
                    style={{
                      borderTop: "1px solid #43536a",
                      padding: "12px 0",
                    }}
                  >
                    <strong>Proposal {index + 1}</strong>

                    <Metrics items={[
                      ["Affected equations",
                        proposal.changes.length],
                      ["Cartesian groups",
                        `${proposal.before.cartesian} → ${proposal.after.cartesian}`],
                      ["Internal parameters",
                        proposal.metrics.internalCount],
                      ["Maximum preliminary residual",
                        `${proposal.maxResidual.toPrecision(4)}σ`],
                      ["Complexity estimate",
                        proposal.complexity],
                    ]} />

                    <p style={{
                      color: proposal.structuralPass
                        ? green : amber,
                    }}>
                      {proposal.structuralPass
                        ? "Structural checks passed"
                        : "Structural checks incomplete or failed"}
                      {" · High-precision numerical validation pending"}
                    </p>

                    {proposal.partialPattern && (
                      <p style={{ color: amber }}>
                        Group-level algebraic pattern
                        remains unresolved.
                      </p>
                    )}

                    {(proposal.metrics.completion || [])
                      .map(row => (
                        <p
                          key={row.id}
                          style={{
                            color: row.completionGain > 0
                              ? green
                              : muted,
                          }}
                        >
                          {row.label}
                          {": "}
                          {row.before}/{row.total}
                          {" → "}
                          {row.after}/{row.total}
                        </p>
                      ))}

                    <p>
                      Planck divisor coverage:
                      {" "}
                      {proposal.metrics.coverage.map(
                        row =>
                          `C${row.column}: ${row.coverage}/5`
                      ).join(" · ")}
                    </p>

                    <details>
                      <summary>Complete equation changes</summary>

                      {proposal.changes.map(change => (
                        <div
                          key={change.number}
                          style={{ padding: "6px 0" }}
                        >
                          {change.number} · {change.id}
                          {" · "}
                          <PosterMath value={change.old} />
                          {" → "}
                          <PosterMath value={change.proposed} />
                        </div>
                      ))}
                    </details>

                    <details>
                      <summary>New poster positions</summary>

                      {proposal.layout.filter(
                        row =>
                          row.oldNumber !== row.newNumber
                      ).map(row => (
                        <div key={row.id}>
                          {row.id} ·
                          {" "}{row.oldNumber} → {row.newNumber}
                          {" · C"}{row.column}
                          {" G"}{row.island}
                        </div>
                      ))}
                    </details>

                    <button
                      style={graphsHeaderButton(false)}
                      disabled={!proposal.structuralPass}
                      onClick={async () => {
                        try {
                          const payload = validationPayload(
                            proposal, sourceHash
                          );

                          await navigator.clipboard.writeText(
                            JSON.stringify(payload, null, 2)
                          );

                          setCopyStatus(
                            "Complete validation transaction copied."
                          );
                        } catch (error) {
                          setCopyStatus(error.message);
                        }
                      }}
                    >
                      Copy validation transaction
                    </button>
                  </div>
                )
              )}

              {copyStatus && (
                <p>{copyStatus}</p>
              )}
            </section>

          {missingToken &&
            missingGroupReviews.length > 0 && (
              <section style={{
                ...panel,
                margin: "14px 0",
              }}>
                <h2>Selected discovery group reviews</h2>

                {missingGroupReviews.map((review, index) => (
                  <div
                    key={`${review.key}:${index}`}
                    style={{
                      borderTop: "1px solid #43536a",
                      padding: "14px 0",
                    }}
                  >
                    <strong>
                      Group {review.key}
                      {" · "}
                      {review.group.numbers.length} equations
                    </strong>

                    <p style={{
                      color: review.preview
                        ? green
                        : amber,
                    }}>
                      {review.status}
                    </p>

                    {review.preview && (
                      <p>
                        Maximum preliminary group residual:
                        {" "}
                        {review.preview.maxResidual
                          .toPrecision(4)}σ
                      </p>
                    )}

                    <details>
                      <summary>
                        Examine every group equation
                      </summary>

                      {review.group.numbers.map(number => {
                        const recipe =
                          recipeByNumber.get(number);

                        const proposed =
                          review.preview?.changes.find(
                            row => row.number === number
                          );

                        return (
                          <div
                            key={number}
                            style={{
                              borderTop:
                                "1px solid #334156",
                              padding: "12px 0",
                            }}
                          >
                            <strong>
                              {number} · {recipe.constant_id}
                            </strong>

                            <div>
                              Left geometry:
                              {" "}
                              <PosterMath
                                value={geometryText(
                                  recipe.external_geometry
                                )}
                              />
                            </div>

                            <div>
                              Right geometry:
                              {" "}
                              <PosterMath
                                value={geometryText(
                                  recipe.inversion_geometry
                                )}
                              />
                            </div>

                            {proposed && (
                              <div style={{ color: green }}>
                                Proposed:
                                {" "}
                                <PosterMath
                                  value={proposed.proposed}
                                />
                                {" · "}
                                {proposed.residual
                                  .toPrecision(4)}σ
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </details>

                    {!review.unlocked && (
                      <p style={{ color: amber }}>
                        One or more group right sides
                        remain locked.
                      </p>
                    )}

                    {review.canSearch && (
                      <button
                        type="button"
                        disabled={running}
                        style={{
                          ...graphsHeaderButton(false),
                          marginTop: 10,
                        }}
                        onClick={() =>
                          startCompleteMissingGroup(
                            review.key
                          )
                        }
                      >
                        Search This Complete Group
                      </button>
                    )}
                  </div>
                ))}
              </section>
            )}

          {missingToken &&
            moveAnchor && !missingGroupKey && (
              <section style={{
                ...panel,
                margin: "14px 0",
              }}>
                <h2>
                  Matching Group Patterns
                  {" "}({missingGroupPatterns.length})
                </h2>

                <p style={{color: muted}}>
                  Left and right geometries are compared
                  independently. Relationships shown are
                  between geometric magnitudes.
                </p>

                {!missingGroupPatterns.length && (
                  <p style={{color: muted}}>
                    No supported matching patterns yet.
                    Continue the independent searches.
                  </p>
                )}

                <div style={{
                  maxHeight: "65vh",
                  overflowY: "auto",
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: 12,
                }}>
                  {missingGroupPatterns.map(pattern => {
                    const selected = pattern.options.every(
                      optionIsSelected
                    );

                    return (
                      <div
                        key={pattern.key}
                        role="button"
                        tabIndex={running ? -1 : 0}
                        aria-pressed={selected}
                        aria-disabled={running}
                        onClick={() =>
                          toggleGroupPattern(pattern)
                        }
                        onKeyDown={event => {
                          if (
                            event.key === "Enter" ||
                            event.key === " "
                          ) {
                            event.preventDefault();
                            toggleGroupPattern(pattern);
                          }
                        }}
                        style={{
                          border: selected
                            ? "2px solid #ffd54a"
                            : "1px solid #43536a",
                          borderRadius: 8,
                          padding: 12,
                          cursor: running
                            ? "default" : "pointer",
                          background: selected
                            ? "rgba(255,213,74,.06)"
                            : "rgba(15,23,36,.65)",
                        }}
                      >
                        <strong>
                          {pattern.side === "left"
                            ? "Left geometry"
                            : "Right geometry"}
                        </strong>

                        <div style={{color: green}}>
                          {pattern.coverage}/
                          {pattern.eligibleTargets}
                          {" eligible equations"}
                        </div>

                        {pattern.options.map(option => (
                          <div
                            key={optionKey(option)}
                            style={{
                              padding: "10px 0",
                              borderBottom:
                                "1px solid #334156",
                            }}
                          >
                            <div>
                              {option.changes[0].number}
                              {" · "}
                              {option.changes[0].id}
                            </div>

                            <div style={{
                              padding: "10px 0",
                              fontSize: 21,
                              overflowX: "auto",
                            }}>
                              <CandidateMath
                                expression={
                                  proposalFormula(option)
                                }
                                hasRoot={false}
                              />
                            </div>

                            <div style={{color: muted}}>
                              Error
                              {" "}
                              {option.maxResidual
                                .toPrecision(4)}σ
                            </div>
                          </div>
                        ))}

                        {pattern.relations.map(
                          (relation, index) => (
                            <div
                              key={index}
                              style={{
                                paddingTop: 9,
                                color:
                                  relation.strength >= 3
                                    ? green : amber,
                              }}
                            >
                              <div>{relation.kind}</div>

                              <div>
                                A: recipe {relation.from}
                                {" · "}
                                B: recipe {relation.to}
                              </div>

                              <div>
                                {relation.description}
                              </div>
                            </div>
                          )
                        )}

                        <p style={{color: muted}}>
                          Maximum error:
                          {" "}
                          {pattern.maxResidual.toPrecision(4)}σ
                          {" · "}
                          {pattern.certified
                            ? "Certified component lists"
                            : "Provisional component lists"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

          <h2>Suggested Options</h2>

          <div style={{
            ...panel,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            padding: 12,
            marginBottom: 10,
          }}>
            <span style={{
              color: selectedOptions.length ? "#ffd54a" : muted,
            }}>
              {selectedOptions.length
                ? `${selectedOptions.length} selected options`
                : "Click closed forms to select options"}
            </span>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}>
              <button
                type="button"
                disabled={running || !selectedOptions.length}
                onClick={() => setSelectedOptions([])}
                style={graphsHeaderButton(false)}
              >
                Clear Selection
              </button>

              {missingToken && !missingGroupKey && (
                <button
                  type="button"
                  disabled={
                    running || !selectedOptions.length
                  }
                  onClick={reviewMissingDiscoveries}
                  style={graphsHeaderButton(false)}
                >
                  Review Selected Groups
                </button>
              )}

              <button
                type="button"
                disabled={running || !selectedOptions.length}
                onClick={() =>
                  missingToken && !missingGroupKey
                    ? copyMissingDiscoveries()
                    : investigateCandidate(selectedOptions)
                }
                style={{
                  ...graphsHeaderButton(Boolean(selectedOptions.length)),
                  color: selectedOptions.length ? "#ffd54a" : muted,
                }}
              >
                {missingToken && !missingGroupKey
                  ? "Copy Selected Discoveries"
                  : "Continue with Selected Options"}
              </button>
            </div>
          </div>
          {candidateWall()}


        </section>
      )}
    </main>
    </SvgCalibrationProvider>
  );
}
