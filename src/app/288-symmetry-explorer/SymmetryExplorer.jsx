'use client';
import ExplorerHeader from './ExplorerHeader';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RecipeInline, SvgCalibrationProvider } from './RecipeMath';
import styles from './symmetry.module.css';
import APPROVED_CALIBRATIONS_20261205 from './approved-calibrations-20261205.json';
import APPROVED_SIDE_LOCK_DEFAULTS from './approved-side-lock-defaults.json';
import COLUMN_ROOT_OPTIONS from './column-root-options.json';
import VERIFIED_POSTER_ORDER from './poster-order-verified-20261203.json';

const LAYERS = [
  ['external_geometry', 'Left geometry'],
  ['external_boundary', 'Left boundary'],
  ['inversion_geometry', 'Right geometry'],
  ['root_transform', 'Root action'],
];

const ALL_KEYS = LAYERS.map(([key]) => key);

const GREEK_MAP = {
  Delta: 'Δ',
  Omega: 'Ω',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  omega: 'ω',
  phi: 'φ',
  pi: 'π',
  psi: 'ψ',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
};

const FULL_SYMBOL_OVERRIDES = {
  'N_mom': { base: '𝒩', subs: ['mom'], sup: '' },
  "N_mom'": { base: '𝒩', subs: ['mom'], sup: '′' },
};

function parseSymbolToken(token) {
  let raw = String(token ?? '');
  let sup = '';

  while (raw.endsWith("'")) {
    sup = '′' + sup;
    raw = raw.slice(0, -1);
  }

  return {
    core: GREEK_MAP[raw] || raw,
    sup,
  };
}

function renderSymbolParts(base, subs = [], sup = '', keyPrefix = 'sym') {
  const uprightMass =
    base === 'A' &&
    subs.some(sub => sub.core === 'mass');

  return (
    <span
      className={[
        styles.symbolExpr,
        uprightMass ? styles.uprightMassSymbol : ''
      ].filter(Boolean).join(' ')}
      key={keyPrefix}
    >
      <span className={styles.symbolBase}>{base}</span>
      {subs.length > 0 && (
        <sub className={styles.symbolSub}>
          {subs.map((sub, index) => (
            <span className={styles.symbolSubChunk} key={`${keyPrefix}-sub-${index}`}>
              {sub.core}
              {sub.sup && (
                <sup className={styles.inlinePrime}>{sub.sup}</sup>
              )}
            </span>
          ))}
        </sub>
      )}
      {sup ? <sup className={styles.symbolSup}>{sup}</sup> : null}
    </span>
  );
}



function ColumnRootOptions({ column }) {
  const options = COLUMN_ROOT_OPTIONS[String(column)] || [];

  if (!options.length) return null;

  return (
    <div className={styles.columnRootPanel}>
      <span className={styles.columnRootLabel}>
        Allowed root actions · Column {column}
      </span>

      <div className={styles.columnRootChoices}>
        {options.map(({ token, power }) => (
          <span
            className={styles.columnRootChoice}
            key={`${token}-${power}`}
          >
            <span className={styles.recipeMathExpression}>
              <RecipeInline
                value={{ id: `${token}^${power}` }}
                kind="root_transform"
              />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}


const FIRST_ISLAND_CONSTANT_SVGS = {
  1: '/equations/hyperfine_symbol.svg',
  6: '/equations/h-bar-dot.svg',
  7: '/equations/h-bar_symbol.svg',
  8: '/equations/h_symbol.svg',
  9: '/equations/q_c_symbol.svg',
  13: '/equations/inverse_of_conductance_quantum_symbol.svg',
  14: '/equations/conductance_quantum_symbol.svg',
};

function ConstantSlotSymbol({ recipe }) {
  // The canonical constant_id is authoritative.
  // Only the explicitly verified first-island symbols
  // retain their dedicated SVG artwork.
  const firstIsland =
    String(recipe.column) === '1' &&
    String(recipe.island) === '1';

  const asset = firstIsland
    ? FIRST_ISLAND_CONSTANT_SVGS[recipe.recipe_number]
    : null;

  if (asset) {
    return (
      <img
        src={asset}
        alt={recipe.constant_id}
        className={styles.slotSymbolSvg}
        draggable={false}
      />
    );
  }

  return renderConstantId(recipe.constant_id);
}

function renderConstantId(rawId) {
  if (!rawId) return null;

  const override = FULL_SYMBOL_OVERRIDES[rawId];
  if (override) {
    const subs = (override.subs || []).map(part => parseSymbolToken(part));
    return (
      <span className={styles.symbolText}>
        {renderSymbolParts(
          override.base,
          subs,
          override.sup || '',
          `override-${rawId}`
        )}
      </span>
    );
  }

  const ratioParts = String(rawId).split('/');

  return (
    <span className={styles.symbolText}>
      {ratioParts.map((part, partIndex) => {
        const pieces = part.split('_').filter(Boolean);
        const [baseRaw, ...subRaws] = pieces.length ? pieces : [part];
        const base = parseSymbolToken(baseRaw);
        const subs = subRaws.map(parseSymbolToken);

        return (
          <Fragment key={`${rawId}-${partIndex}`}>
            {partIndex > 0 && (
              <span className={styles.symbolSlash}>/</span>
            )}
            {renderSymbolParts(
              base.core,
              subs,
              base.sup,
              `${rawId}-${partIndex}`
            )}
          </Fragment>
        );
      })}
    </span>
  );
}


// Stable signatures for exact structural comparisons.
// Object key order is normalized; array order is preserved.
function canonical(value) {
  if (Array.isArray(value)) {
    return '[' + value.map(canonical).join(',') + ']';
  }
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(
      key => JSON.stringify(key) + ':' + canonical(value[key])
    ).join(',') + '}';
  }
  return JSON.stringify(value);
}

// Provisional description-length cost.
// A named token costs one unit. A numeric literal costs
// its significant written digit count, minimum one.
// Structural punctuation is not charged in this first audit.
function tokenCost(signature) {
  const terms = signature.match(
    /-?\d+(?:\.\d+)?|[A-Za-z_][A-Za-z_0-9]*/g
  ) || [];

  return terms.reduce((sum, token) => {
    if (/^-?\d/.test(token)) {
      const digits = token.replace(/\D/g, '').replace(/^0+/, '');
      return sum + Math.max(1, digits.length);
    }
    return sum + 1;
  }, 0);
}

function analyze(recipes) {
  const signatures = new Map();

  for (const recipe of recipes) {
    for (const [key, label] of LAYERS) {
      const signature = canonical(recipe[key]);
      const id = key + ':' + signature;
      const old = signatures.get(id);

      if (old) {
        old.count++;
        old.recipes.push(recipe.recipe_number);
      } else {
        signatures.set(id, {
          id, label, signature,
          count: 1,
          cost: tokenCost(signature),
          recipes: [recipe.recipe_number]
        });
      }
    }
  }

  const groups = [...signatures.values()];
  const rawCost = groups.reduce(
    (sum, g) => sum + g.cost * g.count, 0
  );

  // A shared definition costs its original expression cost;
  // each additional reference costs one unit.
  const sharedCost = groups.reduce(
    (sum, g) => sum + g.cost +
      (g.count > 1 ? g.count - 1 : 0), 0
  );

  return {
    rawCost,
    sharedCost,
    savings: rawCost - sharedCost,
    unique: groups.length,
    repeated: groups.filter(g => g.count > 1).length,
    groups: groups.filter(g => g.count > 1)
      .sort((a, b) =>
        (b.count - 1) * (b.cost - 1) -
        (a.count - 1) * (a.cost - 1)
      )
  };
}

const CALIBRATION_TOKENS = [
  '4',
  'l_p', 'm_p', 't_p', 'q_p', 'm_e', 'm_+', 'second', 'coulomb', 'zhe_1'
];

const CALIBRATION_MODES = [
  ['numeratorOrdinary', 'Numerators without powers'],
  ['denominatorOrdinary', 'Denominators without powers'],
  ['numeratorPower', 'Numerators with powers'],
  ['denominatorPower', 'Denominators with powers']
];

const CALIBRATION_AXES = ['x', 'y', 'powerX', 'powerY'];

function normalizeCalibrationProfile(source) {
  if (!source || typeof source !== 'object' ||
      Array.isArray(source)) return {};

  const result = {};

  for (const [token, entry] of Object.entries(source)) {
    if (token === '__proto__' ||
        token === 'constructor' ||
        token === 'prototype') continue;

    if (!entry || typeof entry !== 'object' ||
        Array.isArray(entry)) continue;

    const values = {};

    for (const axis of CALIBRATION_AXES) {
      const value = entry[axis];

      if (typeof value === 'number' &&
          Number.isFinite(value)) {
        values[axis] = value;
      }
    }

    if (Object.keys(values).length) {
      result[token] = values;
    }
  }

  return result;
}

function normalizeCalibrationProfiles(source) {
  if (!source || typeof source !== 'object' ||
      Array.isArray(source)) {
    throw new Error('Expected a calibration JSON object.');
  }

  const result = {};

  for (const [mode] of CALIBRATION_MODES) {
    result[mode] = normalizeCalibrationProfile(source[mode]);
  }

  return result;
}

// Approved calibration from recipe 1, column 1, island 1.
// Original SVG coordinates; no source SVG artwork is modified.
// Approved calibration for the 288-equation system.
// Shared symbol settings apply across all recipes.
// Original mathematical recipes are unchanged.
const FIRST_ISLAND_CALIBRATION_DEFAULTS = APPROVED_CALIBRATIONS_20261205;

// Combine saved work with the approved defaults.
// Existing v2 browser settings win when loading v2.
// During older-key migration, the approved defaults win.
function mergeCalibrationDefaults(saved, preferDefaults = false) {
  const normalized = normalizeCalibrationProfiles(saved);
  const result = {};

  for (const [mode] of CALIBRATION_MODES) {
    const baseline = FIRST_ISLAND_CALIBRATION_DEFAULTS[mode] || {};
    const existing = normalized[mode] || {};
    const tokens = new Set([
      ...Object.keys(baseline),
      ...Object.keys(existing)
    ]);

    result[mode] = {};

    for (const token of tokens) {
      result[mode][token] = preferDefaults
        ? { ...existing[token], ...baseline[token] }
        : { ...baseline[token], ...existing[token] };
    }
  }

  return result;
}



// Fractional digit-position comparison against the
// significant digits explicitly supplied by the recipe.
// This is not a claim of precision beyond those digits.
function exactDigitMatch(recipe, computed) {
  const referenceDigits = String(recipe.expected_digits || '')
    .replace(/\D/g, '');

  if (!referenceDigits || !computed) return 'N/A';

  // Accept the engine's × 10^9 formatting and
  // mathematical superscript-exponent formatting.
  const match = String(computed).trim().match(
    /^([+-]?)(\d)\.(\d+)\s*×\s*10(?:\^)?([+-]?\d+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/
  );

  if (!match) return 'N/A';

  const superscripts = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3',
    '⁴': '4', '⁵': '5', '⁶': '6',
    '⁷': '7', '⁸': '8', '⁹': '9',
    '⁻': '-', '⁺': '+'
  };

  const exponentText = [...match[4]]
    .map(ch => superscripts[ch] ?? ch)
    .join('');

  const predictedExponent = Number(exponentText);
  const expectedValue = Number(recipe.expected_value);

  if (
    !Number.isInteger(predictedExponent) ||
    !Number.isFinite(expectedValue) ||
    expectedValue === 0
  ) return 'N/A';

  const expectedExponent = Math.floor(
    Math.log10(Math.abs(expectedValue))
  );

  // The engine displays 15 significant digits.
  // Never invent additional predicted digits.
  const precision = 15;
  const predictedDigits = (match[2] + match[3])
    .slice(0, precision);

  if (predictedDigits.length !== precision) {
    return 'N/A';
  }

  // An exact SI definition has zeros beyond its
  // supplied final digit, not an uncertainty interval.
  const exactDigits = referenceDigits
    .slice(0, precision)
    .padEnd(precision, '0');

  const predictedSign = match[1] === '-' ? -1n : 1n;
  const referenceSign = expectedValue < 0 ? -1n : 1n;

  // Put both normalized mantissas on a common
  // power-of-ten scale, including exponent changes.
  const sharedExponent = Math.min(
    predictedExponent,
    expectedExponent
  );

  const predictedInteger =
    predictedSign *
    BigInt(predictedDigits) *
    10n ** BigInt(predictedExponent - sharedExponent);

  const referenceInteger =
    referenceSign *
    BigInt(exactDigits) *
    10n ** BigInt(expectedExponent - sharedExponent);

  // If every explicitly listed reference digit matches,
  // report exactly that number of matching digits.
  // Do not count unlisted predicted digits.
  if (
    referenceDigits.length <= predictedDigits.length &&
    predictedExponent === expectedExponent &&
    predictedSign === referenceSign &&
    predictedDigits.startsWith(referenceDigits)
  ) {
    return referenceDigits.length + ' digits';
  }

  const difference = predictedInteger >= referenceInteger
    ? predictedInteger - referenceInteger
    : referenceInteger - predictedInteger;

  if (difference === 0n) {
    return '≥ 15.00 digits';
  }

  // Locate the first significant position of the
  // numerical discrepancy, including borrow/carry.
  const differenceText = difference.toString();
  const differenceExponent =
    sharedExponent - (precision - 1) +
    differenceText.length - 1;

  const position =
    expectedExponent - differenceExponent + 1;

  // Use all discrepancy digits to determine the
  // fractional contribution at that position.
  const leading = Number(differenceText.slice(0, 15)) /
    10 ** (Math.min(differenceText.length, 15) - 1);

  const score = Math.max(0, position - leading / 10);

  return score.toFixed(2) + ' digits';
}

function renderScientificNotation(value) {
  const text = String(value);

  const parts = text.split(
    /(×\s*10\^[0-9+\-⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/
  );

  const superscriptDigits = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3',
    '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7',
    '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−'
  };

  return parts.map((part, index) => {
    const match = part.match(
      /^(×\s*10)\^([0-9+\-⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)$/
    );

    if (!match) {
      return part;
    }

    const exponent = [...match[2]]
      .map(char => superscriptDigits[char] ?? (
        char === '-' ? '−' : char
      ))
      .join('');

    return (
      <span key={index} style={{ whiteSpace: 'nowrap' }}>
        {match[1]}
        <sup
          style={{
            fontSize: '0.7em',
            lineHeight: 0,
            verticalAlign: 'super'
          }}
        >
          {exponent}
        </sup>
      </span>
    );
  });
}

function formatCodata2022(recipe, value) {
  if (value == null) return value;

  // Remove the engine's classification annotation.
  const cleaned = String(value).replace(
    /\s*\(SI (?:measured|exact \(defined\))\)\s*$/,
    ''
  );

  // Measured references retain their published
  // precision and parenthetical uncertainties.
  if (
    String(recipe.expected_kind).toLowerCase() !== 'exact'
  ) {
    return cleaned;
  }

  // Preserve all significant digits supplied by
  // the recipe, including meaningful trailing zeros.
  const digits = String(recipe.expected_digits || '')
    .replace(/\D/g, '');

  if (!digits) return cleaned;

  // Keep the scientific exponent and dimension
  // already supplied by the Constant Engine.
  const match = cleaned.match(
    /^([+-]?\d)(?:\.(\d+))?(\s*×\s*10.*)$/
  );

  if (!match) return cleaned;

  const [, first, decimals = '', remainder] = match;

  const available = first.replace(/\D/g, '') + decimals;

  // Do not substitute digits if source data disagrees.
  if (!available.startsWith(digits)) {
    return cleaned;
  }

  const mantissa = (
    first +
    (digits.length > 1 ? '.' + digits.slice(1) : '')
  );

  return mantissa + remainder;
}

// Expand unit abbreviations in Equation information only.
// Preserve operators, powers, and unfamiliar symbols.
const DIMENSION_UNIT_NAMES = {
  Hz: 'hertz',
  kHz: 'kilohertz',
  MHz: 'megahertz',
  GHz: 'gigahertz',
  J: 'joules',
  kJ: 'kilojoules',
  eV: 'electron volts',
  keV: 'kiloelectron volts',
  MeV: 'megaelectron volts',
  GeV: 'gigaelectron volts',
  E_h: 'hartrees',
  kg: 'kg',
  g: 'grams',
  u: 'atomic mass units',
  m: 'm',
  cm: 'centimeters',
  mm: 'millimeters',
  nm: 'nanometers',
  s: 's',
  ms: 'milliseconds',
  C: 'C',
  A: 'amperes',
  K: 'K',
  N: 'newtons',
  Pa: 'pascals',
  W: 'watts',
  V: 'volts',
  ohm: 'ohms',
  Ohm: 'ohms',
  Ω: 'ohms',
  S: 'siemens',
  F: 'farads',
  H: 'henries',
  T: 'teslas',
  Wb: 'webers',
  cd: 'candelas',
  lm: 'lumens',
  mol: 'moles',
  rad: 'radians',
  sr: 'steradians'
};

function formatDimensionNames(dimension) {
  const value = String(dimension || '').trim();

  if (!value || value === '-') return 'dimensionless';

  return value.replace(
    /[A-Za-z_]+|[Ω]/g,
    token => DIMENSION_UNIT_NAMES[token] || token
  ).replace(
    /\^(-?\d+)/g,
    (_, power) => {
      const superscripts = {
        '-': '⁻', '0': '⁰', '1': '¹', '2': '²',
        '3': '³', '4': '⁴', '5': '⁵', '6': '⁶',
        '7': '⁷', '8': '⁸', '9': '⁹'
      };
      return [...power].map(ch => superscripts[ch] || ch).join('');
    }
  );
}

function NumericalComparison({
  recipe,
  numericalResults,
  numericalError
}) {
  const result = numericalResults[String(recipe.constant_id)];
  const exact = String(recipe.expected_kind || '').toLowerCase()
    === 'exact';

  const comparison = exact
    ? exactDigitMatch(recipe, result?.computed)
    : result?.sigma;

  const fields = [
    ['Geometric prediction', result?.computed],
    [
      'CODATA 2022',
      formatCodata2022(recipe, result?.codata2022)
    ],
    ['CODATA 2018', result?.codata2018],
    [
      exact ? 'Digit match' : 'Signed σ (2022)',
      comparison
    ]
  ];

  return (
    <div
      className={styles.recipeDetailsNumerical}
      style={{
        gridColumn: '2',
        minWidth: 0
      }}
    >
      <h3>Numerical comparison</h3>

      {numericalError && (
        <p role="status" style={{ color: '#dfb77c' }}>
          {numericalError}
        </p>
      )}

      <div className={styles.recipeNumericalGrid}>
        {fields.map(([label, value]) => (
          <div className={styles.recipeNumericalField} key={label}>
            <div className={styles.recipeNumericalLabel}>
              {label}
            </div>

            <div className={styles.recipeNumericalValue}>
              {value != null ? renderScientificNotation(value) : (
                label === 'CODATA 2018'
                  ? 'Historical reference not yet loaded'
                  : label.startsWith('Signed')
                    ? 'N/A'
                    : 'Not available'
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Supply initial positions without overwriting saved adjustments.
function completeSymbolCalibrations(saved, tokens) {
  const result = mergeCalibrationDefaults(saved);

  const ordinaryY = {
    numeratorOrdinary: -2,
    denominatorOrdinary: 0,
    numeratorPower: -2,
    denominatorPower: 2
  };

  const rootY = {
    numeratorOrdinary: 1,
    denominatorOrdinary: 3,
    numeratorPower: 0,
    denominatorPower: 5
  };

  const modes = CALIBRATION_MODES.map(([mode]) => mode);

  for (const token of tokens) {
    const reference = token.startsWith('zhe_')
      ? rootY
      : ordinaryY;

    for (const mode of modes) {
      const existing = result[mode]?.[token] || {};

      if (Number.isFinite(existing.y)) continue;

      const donor = modes.find(other =>
        other !== mode &&
        Number.isFinite(result[other]?.[token]?.y)
      );

      const y = donor
        ? result[donor][token].y
          + reference[mode] - reference[donor]
        : reference[mode];

      result[mode] = {
        ...result[mode],
        [token]: { ...existing, y }
      };
    }
  }

  return result;
}


function migrateProvisionalCalibration(saved) {
  if (!saved || typeof saved !== 'object') {
    return saved;
  }

  const result = { ...saved };
  const newPositions = {"K": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "C_d": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "omega_2": {"numeratorOrdinary": -0.4, "denominatorOrdinary": 1.6, "numeratorPower": -0.4, "denominatorPower": 3.6}, "S": {"numeratorOrdinary": -2, "denominatorOrdinary": 0, "numeratorPower": -2, "denominatorPower": 2}, "C_CFP": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 1.3, "denominatorPower": 5.3}, "m_n": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "zhe_r": {"numeratorOrdinary": 1, "denominatorOrdinary": 3, "numeratorPower": 0, "denominatorPower": 5}, "P_up": {"numeratorOrdinary": 2.2, "denominatorOrdinary": 4.2, "numeratorPower": 2.2, "denominatorPower": 6.2}, "m_tri": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "D_Do": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "GeV": {"numeratorOrdinary": -2, "denominatorOrdinary": 0, "numeratorPower": -2, "denominatorPower": 2}, "P": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "G_Ga": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 1.3, "denominatorPower": 5.3}, "G_Gi": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 1.3, "denominatorPower": 5.3}, "D_d": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "m_de": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "omega_1": {"numeratorOrdinary": -0.4, "denominatorOrdinary": 1.6, "numeratorPower": -0.4, "denominatorPower": 3.6}, "m_he": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "V_fe": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "kilogram": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}};
  const ordinarySeeds = {"numeratorOrdinary": -2, "denominatorOrdinary": 0, "numeratorPower": -2, "denominatorPower": 2};
  const rootSeeds = {"numeratorOrdinary": 1, "denominatorOrdinary": 3, "numeratorPower": 0, "denominatorPower": 5};

  for (const [token, positions] of Object.entries(newPositions)) {
    for (const [mode, newY] of Object.entries(positions)) {
      const existing = result[mode]?.[token];

      if (!existing) continue;

      const seed = token.startsWith('zhe_')
        ? rootSeeds[mode]
        : ordinarySeeds[mode];

      // Migrate only an untouched provisional position.
      // Preserve all customized X, Y and power offsets.
      if (
        Object.keys(existing).length === 1 &&
        existing.y === seed
      ) {
        result[mode] = {
          ...result[mode],
          [token]: {
            ...existing,
            y: newY
          }
        };
      }
    }
  }

  return result;
}


function applyOpticalCalibrationPass(saved) {
  if (!saved || typeof saved !== 'object') {
    return saved;
  }

  const before = {"K": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "C_d": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "omega_2": {"numeratorOrdinary": -0.4, "denominatorOrdinary": 1.6, "numeratorPower": -0.4, "denominatorPower": 3.6}, "S": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "C_CFP": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 1.3, "denominatorPower": 5.3}, "m_n": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "zhe_r": {"numeratorOrdinary": 1.0, "denominatorOrdinary": 3.0, "numeratorPower": 0.0, "denominatorPower": 5.0}, "P_up": {"numeratorOrdinary": 2.2, "denominatorOrdinary": 4.2, "numeratorPower": 2.2, "denominatorPower": 6.2}, "m_tri": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "D_Do": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "GeV": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "P": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "G_Ga": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 1.3, "denominatorPower": 5.3}, "G_Gi": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 1.3, "denominatorPower": 5.3}, "D_d": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "m_de": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "omega_1": {"numeratorOrdinary": -0.4, "denominatorOrdinary": 1.6, "numeratorPower": -0.4, "denominatorPower": 3.6}, "m_he": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "V_fe": {"numeratorOrdinary": 1.2, "denominatorOrdinary": 3.2, "numeratorPower": 1.2, "denominatorPower": 5.2}, "kilogram": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}};
  const after = {"K": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "C_d": {"numeratorOrdinary": 1.7, "denominatorOrdinary": 3.7, "numeratorPower": 1.7, "denominatorPower": 5.7}, "omega_2": {"numeratorOrdinary": 0.0, "denominatorOrdinary": 2.0, "numeratorPower": 0.0, "denominatorPower": 4.0}, "S": {"numeratorOrdinary": -1.8, "denominatorOrdinary": 0.2, "numeratorPower": -1.8, "denominatorPower": 2.2}, "C_CFP": {"numeratorOrdinary": 1.8, "denominatorOrdinary": 3.8, "numeratorPower": 1.8, "denominatorPower": 5.8}, "m_n": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "zhe_r": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 0.3, "denominatorPower": 5.3}, "P_up": {"numeratorOrdinary": 2.8, "denominatorOrdinary": 4.8, "numeratorPower": 2.8, "denominatorPower": 6.8}, "m_tri": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "D_Do": {"numeratorOrdinary": 1.6, "denominatorOrdinary": 3.6, "numeratorPower": 1.6, "denominatorPower": 5.6}, "GeV": {"numeratorOrdinary": -1.8, "denominatorOrdinary": 0.2, "numeratorPower": -1.8, "denominatorPower": 2.2}, "P": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "G_Ga": {"numeratorOrdinary": 1.7, "denominatorOrdinary": 3.7, "numeratorPower": 1.7, "denominatorPower": 5.7}, "G_Gi": {"numeratorOrdinary": 1.7, "denominatorOrdinary": 3.7, "numeratorPower": 1.7, "denominatorPower": 5.7}, "D_d": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}, "m_de": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "omega_1": {"numeratorOrdinary": 0.0, "denominatorOrdinary": 2.0, "numeratorPower": 0.0, "denominatorPower": 4.0}, "m_he": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "V_fe": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}, "kilogram": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}};
  const result = { ...saved };

  for (const [token, modes] of Object.entries(before)) {
    for (const [mode, oldY] of Object.entries(modes)) {
      const current = result[mode]?.[token];
      const newY = after[token][mode];

      if (!current) {
        result[mode] = {
          ...result[mode],
          [token]: { y: newY }
        };
        continue;
      }

      if (
        typeof current.y === 'number' &&
        Math.abs(current.y - oldY) < 0.000001
      ) {
        result[mode] = {
          ...result[mode],
          [token]: {
            ...current,
            y: newY
          }
        };
      }
    }
  }

  return result;
}


function alignCurrentSymbolsToApprovedReferences(saved) {
  const result = mergeCalibrationDefaults(saved);

  const previous = {"K": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "C_d": {"numeratorOrdinary": 1.7, "denominatorOrdinary": 3.7, "numeratorPower": 1.7, "denominatorPower": 5.7}, "omega_2": {"numeratorOrdinary": 0.0, "denominatorOrdinary": 2.0, "numeratorPower": 0.0, "denominatorPower": 4.0}, "S": {"numeratorOrdinary": -1.8, "denominatorOrdinary": 0.2, "numeratorPower": -1.8, "denominatorPower": 2.2}, "C_CFP": {"numeratorOrdinary": 1.8, "denominatorOrdinary": 3.8, "numeratorPower": 1.8, "denominatorPower": 5.8}, "m_n": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "zhe_r": {"numeratorOrdinary": 1.3, "denominatorOrdinary": 3.3, "numeratorPower": 0.3, "denominatorPower": 5.3}, "P_up": {"numeratorOrdinary": 2.8, "denominatorOrdinary": 4.8, "numeratorPower": 2.8, "denominatorPower": 6.8}, "m_tri": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "D_Do": {"numeratorOrdinary": 1.6, "denominatorOrdinary": 3.6, "numeratorPower": 1.6, "denominatorPower": 5.6}, "GeV": {"numeratorOrdinary": -1.8, "denominatorOrdinary": 0.2, "numeratorPower": -1.8, "denominatorPower": 2.2}, "P": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "G_Ga": {"numeratorOrdinary": 1.7, "denominatorOrdinary": 3.7, "numeratorPower": 1.7, "denominatorPower": 5.7}, "G_Gi": {"numeratorOrdinary": 1.7, "denominatorOrdinary": 3.7, "numeratorPower": 1.7, "denominatorPower": 5.7}, "D_d": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}, "m_de": {"numeratorOrdinary": -0.5, "denominatorOrdinary": 1.5, "numeratorPower": -0.5, "denominatorPower": 3.5}, "omega_1": {"numeratorOrdinary": 0.0, "denominatorOrdinary": 2.0, "numeratorPower": 0.0, "denominatorPower": 4.0}, "m_he": {"numeratorOrdinary": -0.3, "denominatorOrdinary": 1.7, "numeratorPower": -0.3, "denominatorPower": 3.7}, "V_fe": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}, "kilogram": {"numeratorOrdinary": 1.5, "denominatorOrdinary": 3.5, "numeratorPower": 1.5, "denominatorPower": 5.5}};
  const approved = {"K": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "C_d": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "omega_2": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "S": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "C_CFP": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "m_n": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "zhe_r": {"numeratorOrdinary": 1.0, "denominatorOrdinary": 3.0, "numeratorPower": 0.0, "denominatorPower": 5.0}, "P_up": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "m_tri": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "D_Do": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "GeV": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "P": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "G_Ga": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "G_Gi": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "D_d": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "m_de": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "omega_1": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "m_he": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "V_fe": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}, "kilogram": {"numeratorOrdinary": -2.0, "denominatorOrdinary": 0.0, "numeratorPower": -2.0, "denominatorPower": 2.0}};
  const nudges = {"K": 0.0, "C_d": 0.5, "omega_2": 0.4, "S": 0.2, "C_CFP": 0.5, "m_n": 0.0, "zhe_r": 0.3, "P_up": 0.6, "m_tri": 0.0, "D_Do": 0.4, "GeV": 0.2, "P": 0.2, "G_Ga": 0.4, "G_Gi": 0.4, "D_d": 0.3, "m_de": 0.0, "omega_1": 0.4, "m_he": 0.0, "V_fe": 0.3, "kilogram": 0.0};

  const ordinarySeeds = {
    numeratorOrdinary: -2,
    denominatorOrdinary: 0,
    numeratorPower: -2,
    denominatorPower: 2
  };

  const rootSeeds = {
    numeratorOrdinary: 1,
    denominatorOrdinary: 3,
    numeratorPower: 0,
    denominatorPower: 5
  };

  for (const [token, positions] of Object.entries(approved)) {
    for (const [mode, targetY] of Object.entries(positions)) {
      const current = result[mode]?.[token] || {};
      const y = current.y;

      const original = previous[token]?.[mode];
      const nudge = nudges[token] || 0;

      const seeds = token.startsWith('zhe_')
        ? rootSeeds
        : ordinarySeeds;

      const seed = seeds[mode];

      // These are the positions previously generated
      // by our automatic calibration passes.
      const generated = [
        original,
        typeof original === 'number'
          ? original - nudge
          : undefined,
        seed,
        seed + nudge
      ].filter(value => typeof value === 'number');

      const matchesGenerated =
        typeof y !== 'number' ||
        generated.some(value =>
          Math.abs(y - value) < 0.000001
        );

      if (!matchesGenerated) {
        // A different vertical position is treated
        // as an intentional manual adjustment.
        continue;
      }

      result[mode] = {
        ...result[mode],
        [token]: {
          ...current,
          y: targetY
        }
      };
    }
  }

  return result;
}


function applySecondVisualCalibrationPass(saved) {
  const result = mergeCalibrationDefaults(saved);

  const before = {"K": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "C_d": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "omega_2": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "S": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "C_CFP": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "m_n": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "zhe_r": {"numeratorOrdinary": {"y": 1.0, "powerY": 0}, "denominatorOrdinary": {"y": 3.0, "powerY": 0}, "numeratorPower": {"y": 0.0, "powerY": 0}, "denominatorPower": {"y": 5.0, "powerY": 0}}, "P_up": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "m_tri": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "D_Do": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "GeV": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "P": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "G_Ga": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "G_Gi": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "D_d": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "m_de": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "omega_1": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "m_he": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "V_fe": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "kilogram": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}};
  const after = {"K": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "C_d": {"numeratorOrdinary": {"y": -1.0, "powerY": 0}, "denominatorOrdinary": {"y": 1.0, "powerY": 0}, "numeratorPower": {"y": -1.0, "powerY": 1.0}, "denominatorPower": {"y": 3.0, "powerY": 1.0}}, "omega_2": {"numeratorOrdinary": {"y": -2.6, "powerY": 0}, "denominatorOrdinary": {"y": -0.6, "powerY": 0}, "numeratorPower": {"y": -2.6, "powerY": 1.0}, "denominatorPower": {"y": 1.4, "powerY": 1.0}}, "S": {"numeratorOrdinary": {"y": -1.5, "powerY": 0}, "denominatorOrdinary": {"y": 0.5, "powerY": 0}, "numeratorPower": {"y": -1.5, "powerY": 1.0}, "denominatorPower": {"y": 2.5, "powerY": 1.0}}, "C_CFP": {"numeratorOrdinary": {"y": -0.5, "powerY": 0}, "denominatorOrdinary": {"y": 1.5, "powerY": 0}, "numeratorPower": {"y": -0.5, "powerY": 2.0}, "denominatorPower": {"y": 3.5, "powerY": 2.0}}, "m_n": {"numeratorOrdinary": {"y": -1.5, "powerY": 0}, "denominatorOrdinary": {"y": 0.5, "powerY": 0}, "numeratorPower": {"y": -1.5, "powerY": 0}, "denominatorPower": {"y": 2.5, "powerY": 0}}, "zhe_r": {"numeratorOrdinary": {"y": 1.5, "powerY": 0}, "denominatorOrdinary": {"y": 3.5, "powerY": 0}, "numeratorPower": {"y": 0.5, "powerY": 0}, "denominatorPower": {"y": 5.5, "powerY": 0}}, "P_up": {"numeratorOrdinary": {"y": 0.5, "powerY": 0}, "denominatorOrdinary": {"y": 2.5, "powerY": 0}, "numeratorPower": {"y": 0.5, "powerY": 3.0}, "denominatorPower": {"y": 4.5, "powerY": 3.0}}, "m_tri": {"numeratorOrdinary": {"y": -1.5, "powerY": 0}, "denominatorOrdinary": {"y": 0.5, "powerY": 0}, "numeratorPower": {"y": -1.5, "powerY": 0}, "denominatorPower": {"y": 2.5, "powerY": 0}}, "D_Do": {"numeratorOrdinary": {"y": -1.0, "powerY": 0}, "denominatorOrdinary": {"y": 1.0, "powerY": 0}, "numeratorPower": {"y": -1.0, "powerY": 1.0}, "denominatorPower": {"y": 3.0, "powerY": 1.0}}, "GeV": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}, "P": {"numeratorOrdinary": {"y": -1.5, "powerY": 0}, "denominatorOrdinary": {"y": 0.5, "powerY": 0}, "numeratorPower": {"y": -1.5, "powerY": 0}, "denominatorPower": {"y": 2.5, "powerY": 0}}, "G_Ga": {"numeratorOrdinary": {"y": -1.0, "powerY": 0}, "denominatorOrdinary": {"y": 1.0, "powerY": 0}, "numeratorPower": {"y": -1.0, "powerY": 1.0}, "denominatorPower": {"y": 3.0, "powerY": 1.0}}, "G_Gi": {"numeratorOrdinary": {"y": -1.0, "powerY": 0}, "denominatorOrdinary": {"y": 1.0, "powerY": 0}, "numeratorPower": {"y": -1.0, "powerY": 1.0}, "denominatorPower": {"y": 3.0, "powerY": 1.0}}, "D_d": {"numeratorOrdinary": {"y": -1.0, "powerY": 0}, "denominatorOrdinary": {"y": 1.0, "powerY": 0}, "numeratorPower": {"y": -1.0, "powerY": 1.0}, "denominatorPower": {"y": 3.0, "powerY": 1.0}}, "m_de": {"numeratorOrdinary": {"y": -1.5, "powerY": 0}, "denominatorOrdinary": {"y": 0.5, "powerY": 0}, "numeratorPower": {"y": -1.5, "powerY": 0}, "denominatorPower": {"y": 2.5, "powerY": 0}}, "omega_1": {"numeratorOrdinary": {"y": -2.5, "powerY": 0}, "denominatorOrdinary": {"y": -0.5, "powerY": 0}, "numeratorPower": {"y": -2.5, "powerY": 1.0}, "denominatorPower": {"y": 1.5, "powerY": 1.0}}, "m_he": {"numeratorOrdinary": {"y": -1.5, "powerY": 0}, "denominatorOrdinary": {"y": 0.5, "powerY": 0}, "numeratorPower": {"y": -1.5, "powerY": 0}, "denominatorPower": {"y": 2.5, "powerY": 0}}, "V_fe": {"numeratorOrdinary": {"y": -1.0, "powerY": 0}, "denominatorOrdinary": {"y": 1.0, "powerY": 0}, "numeratorPower": {"y": -1.0, "powerY": 1.0}, "denominatorPower": {"y": 3.0, "powerY": 1.0}}, "kilogram": {"numeratorOrdinary": {"y": -2.0, "powerY": 0}, "denominatorOrdinary": {"y": 0.0, "powerY": 0}, "numeratorPower": {"y": -2.0, "powerY": 0}, "denominatorPower": {"y": 2.0, "powerY": 0}}};

  const ordinary = {
    numeratorOrdinary: -2,
    denominatorOrdinary: 0,
    numeratorPower: -2,
    denominatorPower: 2
  };

  const roots = {
    numeratorOrdinary: 1,
    denominatorOrdinary: 3,
    numeratorPower: 0,
    denominatorPower: 5
  };

  const close = (a, b) =>
    typeof a === 'number' &&
    typeof b === 'number' &&
    Math.abs(a - b) < 0.000001;

  for (const [token, contexts] of Object.entries(after)) {
    for (const [mode, target] of Object.entries(contexts)) {
      const entry = result[mode]?.[token] || {};
      const original = before[token][mode];

      const reference = token.startsWith('zhe_')
        ? roots[mode]
        : ordinary[mode];

      const next = { ...entry };

      // Update only known automatic baseline values.
      // Preserve an independently adjusted vertical position.
      if (
        entry.y === undefined ||
        close(entry.y, original.y) ||
        close(entry.y, reference)
      ) {
        next.y = target.y;
      }

      if (mode.endsWith('Power')) {
        // Preserve custom exponent offsets.
        if (
          entry.powerY === undefined ||
          close(entry.powerY, original.powerY)
        ) {
          next.powerY = target.powerY;
        }
      }

      result[mode] = {
        ...result[mode],
        [token]: next
      };
    }
  }

  return result;
}


function applyMeasuredBarCalibration(saved) {
  const key = '288-measured-bar-alignment-v1';
  const positions = {"K":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.261,"numeratorPower":-2,"denominatorPower":-0.261},"C_d":{"numeratorOrdinary":-2,"denominatorOrdinary":1.156,"numeratorPower":-2,"denominatorPower":3.156},"omega_2":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.125,"numeratorPower":-2,"denominatorPower":-0.125},"C_CFP":{"numeratorOrdinary":-2,"denominatorOrdinary":1.188,"numeratorPower":-2,"denominatorPower":3.188},"m_n":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.031,"numeratorPower":-2,"denominatorPower":-0.031},"P_up":{"numeratorOrdinary":-2,"denominatorOrdinary":3.063,"numeratorPower":-2,"denominatorPower":5.063},"m_tri":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.031,"numeratorPower":-2,"denominatorPower":-0.031},"D_Do":{"numeratorOrdinary":-2,"denominatorOrdinary":1.031,"numeratorPower":-2,"denominatorPower":3.031},"P":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.261,"numeratorPower":-2,"denominatorPower":-0.261},"G_Ga":{"numeratorOrdinary":-2,"denominatorOrdinary":1.188,"numeratorPower":-2,"denominatorPower":3.188},"G_Gi":{"numeratorOrdinary":-2,"denominatorOrdinary":1.188,"numeratorPower":-2,"denominatorPower":3.188},"D_d":{"numeratorOrdinary":-2,"denominatorOrdinary":1.031,"numeratorPower":-2,"denominatorPower":3.031},"m_de":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.34,"numeratorPower":-2,"denominatorPower":-0.34},"omega_1":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.125,"numeratorPower":-2,"denominatorPower":-0.125},"m_he":{"numeratorOrdinary":-2,"denominatorOrdinary":-2.031,"numeratorPower":-2,"denominatorPower":-0.031},"V_fe":{"numeratorOrdinary":-2,"denominatorOrdinary":1.031,"numeratorPower":-2,"denominatorPower":3.031},"kilogram":{"numeratorOrdinary":-2,"denominatorOrdinary":1.754,"numeratorPower":-2,"denominatorPower":3.754}};

  const result = mergeCalibrationDefaults(saved);

  if (localStorage.getItem(key) === 'done') {
    return result;
  }

  for (const [token, contexts] of Object.entries(positions)) {
    for (const [mode, y] of Object.entries(contexts)) {
      const previous = result[mode]?.[token] || {};

      result[mode] = {
        ...result[mode],
        [token]: {
          ...previous,
          y
        }
      };
    }
  }

  localStorage.setItem(key, 'done');
  return result;
}

export default function SymmetryExplorer({ navigation,
  snapshot,
  numericalResults = {},
  numericalError = null
}) {
  const recipes = snapshot.recipes;

  // Previously calibrated reference symbols.
  // Their stored settings remain unchanged.
  // Current group: the twenty symbols awaiting calibration.
  // Earlier calibration profiles remain saved and active.
  // Calibrated references plus current calibration group.
  // Approved references followed by the current group.
  // Approved references followed by the current 20.
  // Approved references plus the current twenty symbols.
  // TWELVE SYMBOL CALIBRATION BATCH 2
  // Nine approved references and twelve new symbols.
  // Previously calibrated symbols remain saved.
  // CALIBRATION_BATCH_3_12_SYMBOLS
  // Previous profiles remain saved; these tokens are
  // the current calibration practice group.
  // FINAL_CALIBRATION_BATCH_20261204
  // Nine references and twelve final-batch factors.
  const firstIslandCalibrationTokens = useMemo(
    () => ["m_μ", "m_τ", "m_α", "φ", "γ", "α_F", "δ_F", "i", "Γ(5)", "zeta(2)", "zeta(3)", "!5", "q_p", "L_2", "coulomb", "zhe_2", "D_Do"],
    []
  );

  const availableCalibrationTokens = useMemo(() => {
    const tokens = new Set(CALIBRATION_TOKENS);

    const excluded = new Set([
      'sqrt', 'log', 'ln', 'exp', 'sin', 'cos',
      'tan', 'Re', 'Im', 'Gamma', 'zeta'
    ]);

    const collect = expression => {
      for (const token of
        String(expression ?? '').match(
          /[A-Za-z_][A-Za-z_0-9]*(?:\+)?/g
        ) || []
      ) {
        if (!excluded.has(token)) tokens.add(token);
      }
    };

    for (const recipe of recipes) {
      for (const key of [
        'external_geometry',
        'external_boundary',
        'inversion_geometry'
      ]) {
        const part = recipe[key] || {};

        for (const factor of [
          ...(part.numerator || []),
          ...(part.denominator || [])
        ]) {
          collect(factor);
        }
      }

      collect(recipe.root_transform?.id);
    }

    return [...tokens].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [recipes]);

  const [selected, setSelected] = useState(null);
  // CALIBRATION_GEAR_DIALOG_3_ROWS_V1
  const [calibrationOpen, setCalibrationOpen] = useState(false);

  // GLOBAL_CALIBRATION_SHIFT_NAV_V1
  // Screen navigation, independent of selected symbols.
  useEffect(() => {
    if (!calibrationOpen) return;

    const navigate = event => {
      if (
        !event.shiftKey ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        !['ArrowLeft', 'ArrowRight'].includes(event.key)
      ) return;

      event.preventDefault();
      event.stopPropagation();

      const direction =
        event.key === 'ArrowRight' ? 1 : -1;

      const distance = direction * 180;

      const panel = calibrationPanelRef.current;

      const sections = panel
        ? Array.from(
            panel.querySelectorAll(
              '[data-calibration-practice-scroll]'
            )
          )
        : [];

      // Move every practice section by the same
      // actual horizontal distance in pixels.
      sections.forEach(element => {
        element.scrollLeft += distance;
      });

      // If browser zoom makes the enclosing dialog
      // horizontally scrollable, navigate it too.
      const dialog = panel?.closest('[role="dialog"]');

      if (
        dialog &&
        dialog.scrollWidth > dialog.clientWidth + 1
      ) {
        dialog.scrollLeft += distance;
      }

      // Also accommodate horizontal overflow in the
      // document itself at high browser zoom levels.
      const page = document.scrollingElement;

      if (
        page &&
        page.scrollWidth > page.clientWidth + 1
      ) {
        window.scrollBy({
          left: distance,
          top: 0,
          behavior: 'instant'
        });
      }
    };

    // Capture at window level: no element focus required.
    window.addEventListener('keydown', navigate, true);

    return () => {
      window.removeEventListener('keydown', navigate, true);
    };
  }, [calibrationOpen]);


  const [rootMenuOpen, setRootMenuOpen] = useState(false);
  const rootActionFieldRef = useRef(null);
  const [rootActionPreviews, setRootActionPreviews] = useState({});

  const [calibration, setCalibration] = useState(
    () => mergeCalibrationDefaults({})
  );

  // GLOBAL_DENOMINATOR_OFFSETS_FINAL_V1
  // Approved global offsets in the existing 1/16-em units.
  //
  // Applied additively to every denominator factor.
  // Individual symbol calibration profiles are unchanged.
  // Approved global denominator Y offsets.
  // Individual symbol and exponent calibrations remain unchanged.
  const denominatorShift = {
    ordinary: -2.5,
    power: 1.5
  };


  
  // ALL_CALIBRATION_SYMBOLS_GEAR_V1
  // Display inventory only. Do not mutate saved profiles
  // or rerun calibration migrations when this list changes.
  const allCalibrationDisplayTokens = useMemo(() => {
    const tokens = new Set(CALIBRATION_TOKENS);

    for (const token of firstIslandCalibrationTokens) {
      tokens.add(token);
    }

    for (const [mode] of CALIBRATION_MODES) {
      for (const token of Object.keys(
        FIRST_ISLAND_CALIBRATION_DEFAULTS[mode] || {}
      )) {
        tokens.add(token);
      }

      for (const token of Object.keys(
        calibration[mode] || {}
      )) {
        tokens.add(token);
      }
    }

    return [...tokens]
      .filter(token =>
        token &&
        !token.startsWith('__') &&
        token !== '__proto__' &&
        token !== 'constructor' &&
        token !== 'prototype'
      )
      .sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      );
  }, [calibration, firstIslandCalibrationTokens]);

  const [calibrationReady, setCalibrationReady] = useState(false);
  const [calibrationMode, setCalibrationMode] =
    useState('denominatorPower');
  const [calibrationToken, setCalibrationToken] = useState('K');

  // CALIBRATION_HORIZONTAL_NAVIGATION_V2
  // View-only control. Does not alter symbol calibration.
  const [calibrationHorizontalView, setCalibrationHorizontalView] =
    useState(0);

  const calibrationPanelRef = useRef(null);

  const moveCalibrationHorizontalView = value => {
    const percentage = Math.max(
      0,
      Math.min(100, Number(value))
    );

    setCalibrationHorizontalView(percentage);

    calibrationPanelRef.current
      ?.querySelectorAll(
        '[data-calibration-practice-scroll]'
      )
      .forEach(element => {
        const maximum = Math.max(
          0,
          element.scrollWidth - element.clientWidth
        );

        element.scrollLeft = maximum * percentage / 100;
      });
  };


  
  // Which part responds to arrow keys?
  const [calibrationEditTarget, setCalibrationEditTarget] =
    useState('svg');

const [calibrationImport, setCalibrationImport] = useState('');

  // PERMANENT_GREEN_GUIDE_SEPARATION_V1
  // Both guides remain anchored to the fraction bar.
  // One is 5 px above; the other is 5 px below.
  const [calibrationGuideDistance, setCalibrationGuideDistance] =
    useState(9);

  // Yellow line measured downward from the same divisor.
  const [calibrationYellowDistance, setCalibrationYellowDistance] =
    useState(32);

  // POWER_PINK_REFERENCE_GUIDES_V1
  // Distance upward from each of two existing references.
  const [calibrationPinkDistance, setCalibrationPinkDistance] =
    useState(16);


  // PERSIST_CALIBRATION_GUIDES_20261205_V1
  // Approved defaults: green +/-9 px; yellow +27 px.
  // Persist subsequent slider changes across page reloads.
  // Independent of the symbol calibration reset controls.
  const [guideSettingsLoaded, setGuideSettingsLoaded] =
    useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        '288-calibration-guide-settings-20261205-v2'
      );

      if (saved) {
        const settings = JSON.parse(saved);

        if (
          typeof settings.green === 'number' &&
          Number.isFinite(settings.green) &&
          settings.green >= 0 &&
          settings.green <= 30
        ) {
          setCalibrationGuideDistance(settings.green);
        }

        if (
          typeof settings.yellow === 'number' &&
          Number.isFinite(settings.yellow) &&
          settings.yellow >= 0 &&
          settings.yellow <= 40
        ) {
          setCalibrationYellowDistance(settings.yellow);
        }
      }
    } catch (error) {
      console.warn('Guide settings load:', error);
    }

    setGuideSettingsLoaded(true);
  }, []);

  useEffect(() => {
    if (!guideSettingsLoaded) return;

    try {
      localStorage.setItem(
        '288-calibration-guide-settings-20261205-v2',
        JSON.stringify({
          green: calibrationGuideDistance,
          yellow: calibrationYellowDistance
        })
      );
    } catch (error) {
      console.warn('Guide settings save:', error);
    }
  }, [
    calibrationGuideDistance,
    calibrationYellowDistance,
    guideSettingsLoaded
  ]);


  const [calibrationMessage, setCalibrationMessage] = useState('');

  useEffect(() => {
    try {
      const current = localStorage.getItem(
        '288-svg-calibration-profiles-v10'
      );

      if (current !== null) {
        // Preserve adjustments made after v10 approval.
        setCalibration(
          applyMeasuredBarCalibration(
applySecondVisualCalibrationPass(
alignCurrentSymbolsToApprovedReferences(
            applyOpticalCalibrationPass(
            completeSymbolCalibrations(
            migrateProvisionalCalibration(JSON.parse(current)),
            firstIslandCalibrationTokens
          )
          )
          )
          )
          )
        );
      } else {
        // Migrate earlier settings, retaining unrelated
        // calibrations while enforcing approved positions.
        const previous =
          localStorage.getItem(
            '288-svg-calibration-profiles-v9'
          ) ??
          localStorage.getItem(
            '288-svg-calibration-profiles-v7'
          );

        setCalibration(
          completeSymbolCalibrations(
            mergeCalibrationDefaults(
              previous ? JSON.parse(previous) : {},
              true
            ),
            firstIslandCalibrationTokens
          )
        );
      }
    } catch (error) {
      setCalibration(
        completeSymbolCalibrations(
          FIRST_ISLAND_CALIBRATION_DEFAULTS,
          firstIslandCalibrationTokens
        )
      );
      setCalibrationMessage(
        'Calibration load failed: ' + error.message
      );
    }

    setCalibrationReady(true);
  }, [firstIslandCalibrationTokens]);


  // One-time initialization for the current calibration group.
  // Approved reference symbols are never modified.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = '288-auto-ink-calibration-v1';
      if (localStorage.getItem(marker)) return;

      const targets = ["K","C_d","omega_2","S","C_CFP","m_n","zhe_r","P_up","m_tri","D_Do","GeV","P","G_Ga","G_Gi","D_d","m_de","omega_1","m_he","V_fe","kilogram"];
      const ordinary = {"numeratorOrdinary":-2,"denominatorOrdinary":0,"numeratorPower":-2,"denominatorPower":2};
      const roots = {"numeratorOrdinary":1,"denominatorOrdinary":3,"numeratorPower":0,"denominatorPower":5};

      setCalibration(previous => {
        const next = { ...previous };

        for (const mode of Object.keys(ordinary)) {
          next[mode] = { ...previous[mode] };

          for (const token of targets) {
            const current = next[mode][token] || {};
            const reference = token.startsWith('zhe_')
              ? roots[mode]
              : ordinary[mode];

            next[mode][token] = {
              ...current,
              y: reference
            };
          }
        }

        return next;
      });

      localStorage.setItem(marker, '1');
    } catch (error) {
      console.error('Automatic symbol calibration:', error);
    }
  }, [calibrationReady]);

  useEffect(() => {
    if (!calibrationReady) return;

    try {
      localStorage.setItem(
        '288-svg-calibration-profiles-v10',
        JSON.stringify(calibration)
      );
    } catch (error) {
      setCalibrationMessage(
        'Could not save calibration: ' + error.message
      );
    }
  }, [calibration, calibrationReady]);


  // CALIBRATION_82_APPROVED_20261204_V1: approved 82-symbol calibration.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = 'CALIBRATION_82_APPROVED_20261204_V1';

      if (localStorage.getItem(marker) === 'done') return;

      const approved = {"numeratorOrdinary": {"t_p": {"x": 0, "y": -2}, "zhe_1": {"x": 0, "y": 3}, "q_p": {"y": -2}, "m_p": {"y": -2}, "second": {"y": 0}, "pi": {"y": 0}, "joule": {"y": -2}, "eV": {"y": -2.2}, "l_p": {"y": -2}, "m_e": {"y": -2}, "m_+": {"y": -1}, "zhe_theta": {"y": 1}, "E_1": {"y": -2}, "coulomb": {"y": 0}, "K": {"y": -5}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.6}, "S": {"y": 0}, "C_CFP": {"y": -0.5}, "m_n": {"y": -1.5}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0}, "m_tri": {"y": -1.5}, "D_Do": {"y": -1}, "GeV": {"y": 0}, "P": {"y": -5}, "G_Ga": {"y": -1}, "G_Gi": {"y": -1}, "D_d": {"y": -1}, "m_de": {"y": -1.5}, "omega_1": {"y": -2.5}, "m_he": {"y": -1.5}, "V_fe": {"y": -1}, "kilogram": {"y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"y": 0}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"x": 0, "y": 3}, "zhe_3": {"x": 0, "y": 3}, "zhe_4": {"x": 0, "y": 3}, "A_mass": {"y": -0.5}, "C_U": {"y": 3.5}, "T_p": {"y": -0.5}, "V_5_2": {"y": 4.5}, "V_6_1": {"y": 4.5}, "kelvin": {"y": -1}, "volt": {"y": -1}, "watt": {"y": -1.5}, "W_We": {"y": 2}, "C_CF": {"y": 4}, "C_Q": {"y": 6}, "L": {"y": 0}, "L_Li": {"y": 3}, "T_0": {"y": 3.5}, "f_1": {"y": 3.5}, "ipt": {"y": 2}, "lambda_peak": {"y": 5}, "nu_peak": {"y": 5}, "p_0": {"y": 3}, "p_1": {"y": 3}, "x_infinity": {"y": 1.5}, "m_μ": {"y": 5}, "m_τ": {"y": 3}, "m_α": {"y": 3}, "φ": {"y": 2.5}, "γ": {"y": 2.5}, "α_F": {"y": 3}, "δ_F": {"y": 3}, "i": {"y": 0}, "Γ(5)": {"y": 2}, "zeta(2)": {"y": 2}, "zeta(3)": {"y": 2}, "!5": {"y": -1}}, "denominatorOrdinary": {"t_p": {"x": 0, "y": 0}, "m_e": {"y": 0}, "m_+": {"y": 0}, "second": {"y": 0}, "zhe_1": {"y": 3}, "zhe_theta": {"y": 3}, "K": {"y": -5.5}, "C_d": {"y": -2}, "omega_2": {"y": -2.5}, "S": {"y": 0.5}, "C_CFP": {"y": -2}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.5}, "P_up": {"y": 2.5}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2}, "GeV": {"y": 0}, "P": {"y": -5.5}, "G_Ga": {"y": -2}, "G_Gi": {"y": -2}, "D_d": {"y": -2}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2}, "q_p": {"y": 0}, "m_p": {"y": 0}, "pi": {"y": 0}, "joule": {"y": 1}, "eV": {"y": -0.2}, "l_p": {"y": 0}, "E_1": {"y": 0}, "coulomb": {"y": -0.1}, "ampere": {"y": 0}, "e": {"y": 0}, "farad": {"y": 0}, "fm": {"y": 0}, "henry": {"y": 0}, "L_1": {"y": 0}, "L_2": {"y": 0}, "meter": {"y": 0}, "MeV": {"y": 0}, "MHz": {"y": 0}, "ohm": {"y": 0}, "s": {"y": 0}, "zhe_2": {"y": 3}, "zhe_3": {"y": 3}, "zhe_4": {"y": 3}, "A_mass": {"y": 0}, "C_U": {"y": 3}, "T_p": {"y": 0}, "V_5_2": {"y": 5}, "V_6_1": {"y": 5}, "kelvin": {"y": 0}, "volt": {"y": 0}, "watt": {"y": 0}, "W_We": {"y": 3}, "C_CF": {"y": 4}, "C_Q": {"y": 6}, "L": {"y": 1}, "L_Li": {"y": 4}, "T_0": {"y": 4.5}, "f_1": {"y": 4.5}, "ipt": {"y": 3}, "lambda_peak": {"y": 5}, "nu_peak": {"y": 5}, "p_0": {"y": 3}, "p_1": {"y": 3}, "x_infinity": {"y": 1.5}, "m_μ": {"y": 5}, "m_τ": {"y": 3}, "m_α": {"y": 3}, "φ": {"y": 3}, "γ": {"y": 3}, "α_F": {"y": 3}, "δ_F": {"y": 3}, "i": {"y": 0}, "Γ(5)": {"y": 3}, "zeta(2)": {"y": 3}, "zeta(3)": {"y": 3}, "!5": {"y": 0}}, "numeratorPower": {"l_p": {"powerX": -2, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "y": -2}, "q_p": {"y": -2}, "coulomb": {"powerX": 3, "powerY": 2, "x": 0, "y": -1}, "joule": {"powerX": 1, "powerY": 0, "y": -2}, "eV": {"powerX": 2, "y": -2}, "E_1": {"powerX": -1, "powerY": 0.8, "y": -2}, "m_e": {"y": -2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_theta": {"powerY": 3, "y": 0}, "m_+": {"powerX": 0, "powerY": 0, "x": 0, "y": -2}, "K": {"powerX": 2, "powerY": 5.5, "y": -4.5}, "C_d": {"powerY": 2, "y": -1}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -2.6}, "S": {"powerX": 3.6, "powerY": 4, "y": 0.5}, "C_CFP": {"powerY": 2, "y": -0.5}, "m_n": {"powerX": -3, "powerY": 2, "y": -1.5}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2.3, "powerY": -1, "y": 0}, "m_tri": {"powerX": -2, "powerY": 1, "y": -1.5}, "D_Do": {"powerY": 2, "y": -1}, "GeV": {"powerX": 3, "powerY": 0, "y": 0}, "P": {"powerX": 2.3, "powerY": 2, "y": -5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -1}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -1}, "D_d": {"powerY": 1, "y": -1}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -1.5}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2.5}, "m_he": {"powerX": -2.6, "powerY": 0, "y": -1.5}, "V_fe": {"powerX": 2, "powerY": 1, "y": -1}, "kilogram": {"powerX": 2, "powerY": 0, "y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"powerX": 1, "powerY": 4, "y": -2}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_3": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_4": {"powerX": -4, "powerY": -1, "y": 1}, "A_mass": {"y": -2, "powerY": 1, "powerX": -3}, "C_U": {"y": 2, "powerY": -6, "powerX": -3}, "T_p": {"y": -2}, "V_5_2": {"powerX": -7, "powerY": -8, "y": 3}, "V_6_1": {"powerX": -7, "powerY": -8, "y": 3}, "kelvin": {"y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "W_We": {"y": 1, "powerY": -5, "powerX": -3}, "C_CF": {"y": 1, "powerY": -1}, "C_Q": {"y": 2.5, "powerY": -3}, "L": {"y": -3, "powerY": 6}, "L_Li": {"y": 0.5}, "T_0": {"y": 1, "powerY": -1}, "f_1": {"y": 1, "powerY": -1}, "ipt": {"y": 1, "powerY": -1}, "lambda_peak": {"y": 3, "powerY": -5}, "nu_peak": {"y": 3, "powerY": -5}, "p_0": {"y": 1, "powerY": -2}, "p_1": {"y": 1, "powerY": -2}, "x_infinity": {"y": 0}, "m_μ": {"y": 3, "powerY": -4, "powerX": -3}, "m_τ": {"y": 1, "powerX": -3}, "m_α": {"y": 1, "powerX": -3}, "φ": {"y": 1, "powerX": 3}, "γ": {"y": 1, "powerX": 2.9}, "α_F": {"y": 2, "powerY": -2, "powerX": -3}, "δ_F": {"y": 2, "powerY": -2, "powerX": -3}, "i": {"y": 0, "powerY": 1, "powerX": 2}, "Γ(5)": {"y": 2.5, "powerY": -3, "powerX": 3}, "zeta(2)": {"y": 2.5, "powerY": -3, "powerX": 3}, "zeta(3)": {"y": 2.5, "powerY": -3, "powerX": 3}, "!5": {"y": 0, "powerY": 1, "powerX": 2}}, "denominatorPower": {"l_p": {"powerX": -2, "x": 0, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "powerY": 0, "x": 0, "y": -2}, "q_p": {"y": 2}, "m_+": {"powerX": -4, "x": 0, "y": -2}, "coulomb": {"powerX": 3.5, "powerY": 3, "x": 0, "y": -1.5}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "E_1": {"powerX": -1, "powerY": 0.8, "y": 2}, "eV": {"powerX": 2.8, "powerY": 1, "y": 2}, "joule": {"powerX": 0, "powerY": 1, "y": 2}, "m_e": {"y": 2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_theta": {"powerY": 2, "y": 5}, "K": {"powerX": 2, "powerY": 5.5, "y": -7}, "C_d": {"powerY": 2.5, "y": -4}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -4}, "S": {"powerX": 3.6, "powerY": 5, "y": -2}, "C_CFP": {"powerY": 2, "y": -3.5}, "m_n": {"powerX": -3, "powerY": 1, "y": -2}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2, "powerY": -1, "y": 0}, "m_tri": {"powerX": -1.5, "powerY": 1, "y": -2}, "D_Do": {"powerX": 0, "powerY": 1, "y": -2}, "GeV": {"powerX": 3, "powerY": 2, "y": 0}, "P": {"powerX": 2.3, "powerY": 4, "y": -5.5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -2}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -2}, "D_d": {"powerY": 1, "y": -2}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -2}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2}, "m_he": {"powerX": -2.6, "powerY": 1, "y": -2}, "V_fe": {"powerX": 2, "powerY": 1, "y": -2}, "kilogram": {"powerX": 2, "powerY": 0, "y": -1.5}, "ampere": {"y": 2}, "e": {"y": 2}, "farad": {"y": 2}, "fm": {"y": 2}, "henry": {"y": 2}, "L_1": {"y": 2}, "L_2": {"y": 2}, "meter": {"powerX": 2.1, "powerY": 4, "y": -2}, "MeV": {"y": 2}, "MHz": {"y": 2}, "ohm": {"y": 2}, "s": {"y": 2}, "zhe_2": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_3": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_4": {"powerX": -4, "powerY": 0, "y": 1}, "A_mass": {"y": 2}, "C_U": {"y": 2}, "T_p": {"y": 2}, "V_5_2": {"powerX": -5, "powerY": -9, "y": 7.5}, "V_6_1": {"powerX": -5, "powerY": -9, "y": 7.5}, "kelvin": {"y": 2}, "volt": {"y": 2}, "watt": {"y": 2}, "W_We": {"powerX": -3, "powerY": -5, "y": 5}, "C_CF": {"y": 2, "powerY": -2.5}, "C_Q": {"y": 2, "powerY": -2}, "L": {"y": 2, "powerY": -2}, "L_Li": {"y": 2, "powerY": -2}, "T_0": {"y": 2, "powerY": -2}, "f_1": {"y": 2, "powerY": -2}, "ipt": {"y": 2, "powerY": -2}, "lambda_peak": {"y": 2, "powerY": -2}, "nu_peak": {"y": 2, "powerY": -2}, "p_0": {"y": 2, "powerY": -2}, "p_1": {"y": 2, "powerY": -2}, "x_infinity": {"y": 2, "powerY": -2}, "m_μ": {"y": 2}, "m_τ": {"y": 2}, "m_α": {"y": 2}, "φ": {"y": 2}, "γ": {"y": 2}, "α_F": {"y": 2}, "δ_F": {"y": 2}, "i": {"y": 2}, "Γ(5)": {"y": 2}, "zeta(2)": {"y": 2}, "zeta(3)": {"y": 2}, "!5": {"y": 2}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...(previous[mode] || {}) };

          for (const [token, axes] of Object.entries(entries)) {
            profile[token] = { ...axes };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Approved calibration update:', error);
    }
  }, [calibrationReady]);




  // 288-approved-calibrations-20261204-230317-v1: exact approved calibration update.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = '288-approved-calibrations-20261204-230317-v1';

      if (localStorage.getItem(marker) === 'done') return;

      const approved = {"numeratorOrdinary": {"t_p": {"x": 0, "y": -2}, "zhe_1": {"x": 0, "y": 3}, "q_p": {"y": -2}, "m_p": {"y": -2}, "second": {"y": 0}, "pi": {"y": 0}, "joule": {"y": -2}, "eV": {"y": -2.2}, "l_p": {"y": -2}, "m_e": {"y": -2}, "m_+": {"y": -1}, "zhe_theta": {"y": 1}, "E_1": {"y": -2}, "coulomb": {"y": 0}, "K": {"y": -5}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.6}, "S": {"y": 0}, "C_CFP": {"y": -0.5}, "m_n": {"y": -1.5}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0}, "m_tri": {"y": -1.5}, "D_Do": {"y": -1}, "GeV": {"y": 0}, "P": {"y": -5}, "G_Ga": {"y": -1}, "G_Gi": {"y": -1}, "D_d": {"y": -1}, "m_de": {"y": -1.5}, "omega_1": {"y": -2.5}, "m_he": {"y": -1.5}, "V_fe": {"y": -1}, "kilogram": {"y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"y": 0}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"x": 0, "y": 3}, "zhe_3": {"x": 0, "y": 3}, "zhe_4": {"x": 0, "y": 3}, "A_mass": {"y": -0.5}, "C_U": {"y": 3.5}, "T_p": {"y": -0.5}, "V_5_2": {"y": 4.5}, "V_6_1": {"y": 4.5}, "kelvin": {"y": -1}, "volt": {"y": -1}, "watt": {"y": -1.5}, "W_We": {"y": 2}, "C_CF": {"y": 4}, "C_Q": {"y": 6}, "L": {"y": 0}, "L_Li": {"y": 3}, "T_0": {"y": 3.5}, "f_1": {"y": 3.5}, "ipt": {"y": 2}, "lambda_peak": {"y": 5}, "nu_peak": {"y": 5}, "p_0": {"y": 3}, "p_1": {"y": 3}, "x_infinity": {"y": 1.5}}, "denominatorOrdinary": {"t_p": {"x": 0, "y": 0}, "m_e": {"y": 0}, "m_+": {"y": 0}, "second": {"y": 0}, "zhe_1": {"y": 3}, "zhe_theta": {"y": 3}, "K": {"y": -5.5}, "C_d": {"y": -2}, "omega_2": {"y": -2.5}, "S": {"y": 0.5}, "C_CFP": {"y": -2}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.5}, "P_up": {"y": 2.5}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2}, "GeV": {"y": 0}, "P": {"y": -5.5}, "G_Ga": {"y": -2}, "G_Gi": {"y": -2}, "D_d": {"y": -2}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2}, "q_p": {"y": 0}, "m_p": {"y": 0}, "pi": {"y": 0}, "joule": {"y": 1}, "eV": {"y": -0.2}, "l_p": {"y": 0}, "E_1": {"y": 0}, "coulomb": {"y": -0.1}, "ampere": {"y": 0}, "e": {"y": 0}, "farad": {"y": 0}, "fm": {"y": 0}, "henry": {"y": 0}, "L_1": {"y": 0}, "L_2": {"y": 0}, "meter": {"y": 0}, "MeV": {"y": 0}, "MHz": {"y": 0}, "ohm": {"y": 0}, "s": {"y": 0}, "zhe_2": {"y": 3}, "zhe_3": {"y": 3}, "zhe_4": {"y": 3}, "A_mass": {"y": 0}, "C_U": {"y": 3}, "T_p": {"y": 0}, "V_5_2": {"y": 5}, "V_6_1": {"y": 5}, "kelvin": {"y": 0}, "volt": {"y": 0}, "watt": {"y": 0}, "W_We": {"y": 3}, "C_CF": {"y": 4}, "C_Q": {"y": 6}, "L": {"y": 1}, "L_Li": {"y": 4}, "T_0": {"y": 4.5}, "f_1": {"y": 4.5}, "ipt": {"y": 3}, "lambda_peak": {"y": 5}, "nu_peak": {"y": 5}, "p_0": {"y": 3}, "p_1": {"y": 3}, "x_infinity": {"y": 1.5}}, "numeratorPower": {"l_p": {"powerX": -2, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "y": -2}, "q_p": {"y": -2}, "coulomb": {"powerX": 3, "powerY": 2, "x": 0, "y": -1}, "joule": {"powerX": 1, "powerY": 0, "y": -2}, "eV": {"powerX": 2, "y": -2}, "E_1": {"powerX": -1, "powerY": 0.8, "y": -2}, "m_e": {"y": -2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_theta": {"powerY": 3, "y": 0}, "m_+": {"powerX": 0, "powerY": 0, "x": 0, "y": -2}, "K": {"powerX": 2, "powerY": 5.5, "y": -4.5}, "C_d": {"powerY": 2, "y": -1}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -2.6}, "S": {"powerX": 3.6, "powerY": 4, "y": 0.5}, "C_CFP": {"powerY": 2, "y": -0.5}, "m_n": {"powerX": -3, "powerY": 2, "y": -1.5}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2.3, "powerY": -1, "y": 0}, "m_tri": {"powerX": -2, "powerY": 1, "y": -1.5}, "D_Do": {"powerY": 2, "y": -1}, "GeV": {"powerX": 3, "powerY": 0, "y": 0}, "P": {"powerX": 2.3, "powerY": 2, "y": -5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -1}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -1}, "D_d": {"powerY": 1, "y": -1}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -1.5}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2.5}, "m_he": {"powerX": -2.6, "powerY": 0, "y": -1.5}, "V_fe": {"powerX": 2, "powerY": 1, "y": -1}, "kilogram": {"powerX": 2, "powerY": 0, "y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"powerX": 1, "powerY": 4, "y": -2}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_3": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_4": {"powerX": -4, "powerY": -1, "y": 1}, "A_mass": {"y": -2, "powerY": 1, "powerX": -3}, "C_U": {"y": 2, "powerY": -6, "powerX": -3}, "T_p": {"y": -2}, "V_5_2": {"powerX": -7, "powerY": -8, "y": 3}, "V_6_1": {"powerX": -7, "powerY": -8, "y": 3}, "kelvin": {"y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "W_We": {"y": 1, "powerY": -5, "powerX": -3}, "C_CF": {"y": 1, "powerY": -1}, "C_Q": {"y": 2.5, "powerY": -3}, "L": {"y": -3, "powerY": 6}, "L_Li": {"y": 0.5}, "T_0": {"y": 1, "powerY": -1}, "f_1": {"y": 1, "powerY": -1}, "ipt": {"y": 1, "powerY": -1}, "lambda_peak": {"y": 3, "powerY": -5}, "nu_peak": {"y": 3, "powerY": -5}, "p_0": {"y": 1, "powerY": -2}, "p_1": {"y": 1, "powerY": -2}, "x_infinity": {"y": 0}}, "denominatorPower": {"l_p": {"powerX": -2, "x": 0, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "powerY": 0, "x": 0, "y": -2}, "q_p": {"y": 2}, "m_+": {"powerX": -4, "x": 0, "y": -2}, "coulomb": {"powerX": 3.5, "powerY": 3, "x": 0, "y": -1.5}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "E_1": {"powerX": -1, "powerY": 0.8, "y": 2}, "eV": {"powerX": 2.8, "powerY": 1, "y": 2}, "joule": {"powerX": 0, "powerY": 1, "y": 2}, "m_e": {"y": 2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_theta": {"powerY": 2, "y": 5}, "K": {"powerX": 2, "powerY": 5.5, "y": -7}, "C_d": {"powerY": 2.5, "y": -4}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -4}, "S": {"powerX": 3.6, "powerY": 5, "y": -2}, "C_CFP": {"powerY": 2, "y": -3.5}, "m_n": {"powerX": -3, "powerY": 1, "y": -2}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2, "powerY": -1, "y": 0}, "m_tri": {"powerX": -1.5, "powerY": 1, "y": -2}, "D_Do": {"powerX": 0, "powerY": 1, "y": -2}, "GeV": {"powerX": 3, "powerY": 2, "y": 0}, "P": {"powerX": 2.3, "powerY": 4, "y": -5.5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -2}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -2}, "D_d": {"powerY": 1, "y": -2}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -2}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2}, "m_he": {"powerX": -2.6, "powerY": 1, "y": -2}, "V_fe": {"powerX": 2, "powerY": 1, "y": -2}, "kilogram": {"powerX": 2, "powerY": 0, "y": -1.5}, "ampere": {"y": 2}, "e": {"y": 2}, "farad": {"y": 2}, "fm": {"y": 2}, "henry": {"y": 2}, "L_1": {"y": 2}, "L_2": {"y": 2}, "meter": {"powerX": 2.1, "powerY": 4, "y": -2}, "MeV": {"y": 2}, "MHz": {"y": 2}, "ohm": {"y": 2}, "s": {"y": 2}, "zhe_2": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_3": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_4": {"powerX": -4, "powerY": 0, "y": 1}, "A_mass": {"y": 2}, "C_U": {"y": 2}, "T_p": {"y": 2}, "V_5_2": {"powerX": -5, "powerY": -9, "y": 7.5}, "V_6_1": {"powerX": -5, "powerY": -9, "y": 7.5}, "kelvin": {"y": 2}, "volt": {"y": 2}, "watt": {"y": 2}, "W_We": {"powerX": -3, "powerY": -5, "y": 5}, "C_CF": {"y": 2, "powerY": -2.5}, "C_Q": {"y": 2, "powerY": -2}, "L": {"y": 2, "powerY": -2}, "L_Li": {"y": 2, "powerY": -2}, "T_0": {"y": 2, "powerY": -2}, "f_1": {"y": 2, "powerY": -2}, "ipt": {"y": 2, "powerY": -2}, "lambda_peak": {"y": 2, "powerY": -2}, "nu_peak": {"y": 2, "powerY": -2}, "p_0": {"y": 2, "powerY": -2}, "p_1": {"y": 2, "powerY": -2}, "x_infinity": {"y": 2, "powerY": -2}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...(previous[mode] || {}) };

          for (const [token, axes] of Object.entries(entries)) {
            profile[token] = { ...axes };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Calibration update:', error);
    }
  }, [calibrationReady]);




  // 288-calibration-approved-20261204-223854-v1: approved calibration update.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = '288-calibration-approved-20261204-223854-v1';

      if (localStorage.getItem(marker) === 'done') {
        return;
      }

      const approved = {"numeratorOrdinary": {"t_p": {"x": 0, "y": -2}, "zhe_1": {"x": 0, "y": 3}, "q_p": {"y": -2}, "m_p": {"y": -2}, "second": {"y": 0}, "pi": {"y": 0}, "joule": {"y": -2}, "eV": {"y": -2.2}, "l_p": {"y": -2}, "m_e": {"y": -2}, "m_+": {"y": -1}, "zhe_theta": {"y": 1}, "E_1": {"y": -2}, "coulomb": {"y": 0}, "K": {"y": -5}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.6}, "S": {"y": 0}, "C_CFP": {"y": -0.5}, "m_n": {"y": -1.5}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0}, "m_tri": {"y": -1.5}, "D_Do": {"y": -1}, "GeV": {"y": 0}, "P": {"y": -5}, "G_Ga": {"y": -1}, "G_Gi": {"y": -1}, "D_d": {"y": -1}, "m_de": {"y": -1.5}, "omega_1": {"y": -2.5}, "m_he": {"y": -1.5}, "V_fe": {"y": -1}, "kilogram": {"y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"y": 0}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"x": 0, "y": 3}, "zhe_3": {"x": 0, "y": 3}, "zhe_4": {"x": 0, "y": 3}, "A_mass": {"y": -0.5}, "C_U": {"y": 3.5}, "T_p": {"y": -0.5}, "V_5_2": {"y": 4.5}, "V_6_1": {"y": 4.5}, "kelvin": {"y": -1}, "volt": {"y": -1}, "watt": {"y": -1.5}, "W_We": {"y": 2}}, "denominatorOrdinary": {"t_p": {"x": 0, "y": 0}, "m_e": {"y": 0}, "m_+": {"y": 0}, "second": {"y": 0}, "zhe_1": {"y": 3}, "zhe_theta": {"y": 3}, "K": {"y": -5.5}, "C_d": {"y": -2}, "omega_2": {"y": -2.5}, "S": {"y": 0.5}, "C_CFP": {"y": -2}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.5}, "P_up": {"y": 2.5}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2}, "GeV": {"y": 0}, "P": {"y": -5.5}, "G_Ga": {"y": -2}, "G_Gi": {"y": -2}, "D_d": {"y": -2}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2}, "q_p": {"y": 0}, "m_p": {"y": 0}, "pi": {"y": 0}, "joule": {"y": 1}, "eV": {"y": -0.2}, "l_p": {"y": 0}, "E_1": {"y": 0}, "coulomb": {"y": -0.1}, "ampere": {"y": 0}, "e": {"y": 0}, "farad": {"y": 0}, "fm": {"y": 0}, "henry": {"y": 0}, "L_1": {"y": 0}, "L_2": {"y": 0}, "meter": {"y": 0}, "MeV": {"y": 0}, "MHz": {"y": 0}, "ohm": {"y": 0}, "s": {"y": 0}, "zhe_2": {"y": 3}, "zhe_3": {"y": 3}, "zhe_4": {"y": 3}, "A_mass": {"y": 0}, "C_U": {"y": 3}, "T_p": {"y": 0}, "V_5_2": {"y": 5}, "V_6_1": {"y": 5}, "kelvin": {"y": 0}, "volt": {"y": 0}, "watt": {"y": 0}, "W_We": {"y": 3}}, "numeratorPower": {"l_p": {"powerX": -2, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "y": -2}, "q_p": {"y": -2}, "coulomb": {"powerX": 3, "powerY": 4, "x": 0, "y": -1}, "joule": {"powerX": 1, "powerY": 0, "y": -2}, "eV": {"powerX": 2, "y": -2}, "E_1": {"powerX": -1, "powerY": 0.8, "y": -2}, "m_e": {"y": -2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_theta": {"powerY": 3, "y": 0}, "m_+": {"powerX": 0, "powerY": 0, "x": 0, "y": -2}, "K": {"powerX": 2, "powerY": 5.5, "y": -4.5}, "C_d": {"powerY": 2, "y": -1}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -2.6}, "S": {"powerX": 3.6, "powerY": 4, "y": 0.5}, "C_CFP": {"powerY": 2, "y": -0.5}, "m_n": {"powerX": -3, "powerY": 2, "y": -1.5}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2.3, "powerY": -1, "y": 0}, "m_tri": {"powerX": -2, "powerY": 1, "y": -1.5}, "D_Do": {"powerY": 2, "y": -1}, "GeV": {"powerX": 3, "powerY": 0, "y": 0}, "P": {"powerX": 2.3, "powerY": 2, "y": -5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -1}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -1}, "D_d": {"powerY": 1, "y": -1}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -1.5}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2.5}, "m_he": {"powerX": -2.6, "powerY": 0, "y": -1.5}, "V_fe": {"powerX": 2, "powerY": 1, "y": -1}, "kilogram": {"powerX": 2, "powerY": 0, "y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"powerX": 1, "powerY": 4, "y": -2}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_3": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_4": {"powerX": -4, "powerY": -1, "y": 1}, "A_mass": {"y": -2, "powerY": 1, "powerX": -3}, "C_U": {"y": 2, "powerY": -6, "powerX": -3}, "T_p": {"y": -2}, "V_5_2": {"powerX": -7, "powerY": -8, "y": 3}, "V_6_1": {"powerX": -7, "powerY": -8, "y": 3}, "kelvin": {"y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "W_We": {"y": 1, "powerY": -5, "powerX": -3}}, "denominatorPower": {"l_p": {"powerX": -2, "x": 0, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "powerY": 0, "x": 0, "y": -2}, "q_p": {"y": 2}, "m_+": {"powerX": -4, "x": 0, "y": -2}, "coulomb": {"powerX": 3.5, "powerY": 3, "x": 0, "y": -1.5}, "zhe_1": {"powerX": -4, "powerY": 0, "y": 1}, "E_1": {"powerX": -1, "powerY": 0.8, "y": 2}, "eV": {"powerX": 2.8, "powerY": 1, "y": 2}, "joule": {"powerX": 0, "powerY": 1, "y": 2}, "m_e": {"y": 2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_theta": {"powerY": 2, "y": 5}, "K": {"powerX": 2, "powerY": 5.5, "y": -7}, "C_d": {"powerY": 2.5, "y": -4}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -4}, "S": {"powerX": 3.6, "powerY": 5, "y": -2}, "C_CFP": {"powerY": 2, "y": -3.5}, "m_n": {"powerX": -3, "powerY": 1, "y": -2}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2, "powerY": -1, "y": 0}, "m_tri": {"powerX": -1.5, "powerY": 1, "y": -2}, "D_Do": {"powerX": 0, "powerY": 1, "y": -2}, "GeV": {"powerX": 3, "powerY": 2, "y": 0}, "P": {"powerX": 2.3, "powerY": 4, "y": -5.5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -2}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -2}, "D_d": {"powerY": 1, "y": -2}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -2}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2}, "m_he": {"powerX": -2.6, "powerY": 1, "y": -2}, "V_fe": {"powerX": 2, "powerY": 1, "y": -2}, "kilogram": {"powerX": 2, "powerY": 0, "y": -1.5}, "ampere": {"y": 2}, "e": {"y": 2}, "farad": {"y": 2}, "fm": {"y": 2}, "henry": {"y": 2}, "L_1": {"y": 2}, "L_2": {"y": 2}, "meter": {"powerX": 2.1, "powerY": 4, "y": -2}, "MeV": {"y": 2}, "MHz": {"y": 2}, "ohm": {"y": 2}, "s": {"y": 2}, "zhe_2": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_3": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_4": {"powerX": -4, "powerY": 0, "y": 1}, "A_mass": {"y": 2}, "C_U": {"y": 2}, "T_p": {"y": 2}, "V_5_2": {"powerX": -5, "powerY": -9, "y": 7.5}, "V_6_1": {"powerX": -5, "powerY": -9, "y": 7.5}, "kelvin": {"y": 2}, "volt": {"y": 2}, "watt": {"y": 2}, "W_We": {"powerX": -3, "powerY": -5, "y": 5}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...(previous[mode] || {}) };

          for (const [token, axes] of Object.entries(entries)) {
            profile[token] = { ...axes };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Approved calibration update:', error);
    }
  }, [calibrationReady]);




  // 288-calibration-20261204-222723-v1
  // Apply the latest approved calibration once.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = '288-calibration-20261204-222723-v1';

      if (localStorage.getItem(marker) === 'done') {
        return;
      }

      const approved = {"denominatorOrdinary": {"A_mass": {"y": 0}, "C_CFP": {"y": -2}, "C_U": {"y": 3}, "C_d": {"y": -2}, "D_Do": {"y": -2}, "D_d": {"y": -2}, "E_1": {"y": 0}, "G_Ga": {"y": -2}, "G_Gi": {"y": -2}, "GeV": {"y": 0}, "K": {"y": -5.5}, "L_1": {"y": 0}, "L_2": {"y": 0}, "MHz": {"y": 0}, "MeV": {"y": 0}, "P": {"y": -5.5}, "P_up": {"y": 2.5}, "S": {"y": 0.5}, "T_p": {"y": 0}, "V_5_2": {"y": 5}, "V_6_1": {"y": 5}, "V_fe": {"y": -2.5}, "W_We": {"y": 3}, "ampere": {"y": 0}, "coulomb": {"y": -0.1}, "e": {"y": 0}, "eV": {"y": -0.2}, "farad": {"y": 0}, "fm": {"y": 0}, "henry": {"y": 0}, "joule": {"y": 1}, "kelvin": {"y": 0}, "kilogram": {"y": -2}, "l_p": {"y": 0}, "m_+": {"y": 0}, "m_de": {"y": -2.34}, "m_e": {"y": 0}, "m_he": {"y": -2.031}, "m_n": {"y": -2.031}, "m_p": {"y": 0}, "m_tri": {"y": -2.031}, "meter": {"y": 0}, "ohm": {"y": 0}, "omega_1": {"y": -2.125}, "omega_2": {"y": -2.5}, "pi": {"y": 0}, "q_p": {"y": 0}, "s": {"y": 0}, "second": {"y": 0}, "t_p": {"x": 0, "y": 0}, "volt": {"y": 0}, "watt": {"y": 0}, "zhe_1": {"y": 3}, "zhe_2": {"y": 3}, "zhe_3": {"y": 3}, "zhe_4": {"y": 3}, "zhe_r": {"y": 3.5}, "zhe_theta": {"y": 3}}, "denominatorPower": {"A_mass": {"y": 2}, "C_CFP": {"powerY": 2, "y": -3.5}, "C_U": {"y": 2}, "C_d": {"powerY": 2.5, "y": -4}, "D_Do": {"powerX": 0, "powerY": 1, "y": -2}, "D_d": {"powerY": 1, "y": -2}, "E_1": {"powerX": -1, "powerY": 0.8, "y": 2}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -2}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -2}, "GeV": {"powerX": 3, "powerY": 2, "y": 0}, "K": {"powerX": 2, "powerY": 5.5, "y": -7}, "L_1": {"y": 2}, "L_2": {"y": 2}, "MHz": {"y": 2}, "MeV": {"y": 2}, "P": {"powerX": 2.3, "powerY": 4, "y": -5.5}, "P_up": {"powerX": -2, "powerY": -1, "y": 0}, "S": {"powerX": 3.6, "powerY": 5, "y": -2}, "T_p": {"y": 2}, "V_5_2": {"powerX": -5, "powerY": -9, "y": 7.5}, "V_6_1": {"powerX": -5, "powerY": -9, "y": 7.5}, "V_fe": {"powerX": 2, "powerY": 1, "y": -2}, "W_We": {"powerX": 0, "powerY": -4, "y": 5}, "ampere": {"y": 2}, "coulomb": {"powerX": 3.5, "powerY": 3, "x": 0, "y": -1.5}, "e": {"y": 2}, "eV": {"powerX": 2.8, "powerY": 1, "y": 2}, "farad": {"y": 2}, "fm": {"y": 2}, "henry": {"y": 2}, "joule": {"powerX": 0, "powerY": 1, "y": 2}, "kelvin": {"y": 2}, "kilogram": {"powerX": 2, "powerY": 0, "y": -1.5}, "l_p": {"powerX": -2, "x": 0, "y": -2}, "m_+": {"powerX": -4, "x": 0, "y": -2}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -2}, "m_e": {"y": 2}, "m_he": {"powerX": -2.6, "powerY": 1, "y": -2}, "m_n": {"powerX": -3, "powerY": 1, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "m_tri": {"powerX": -1.5, "powerY": 1, "y": -2}, "meter": {"powerX": 2.1, "powerY": 4, "y": -2}, "ohm": {"y": 2}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -4}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "q_p": {"y": 2}, "s": {"y": 2}, "second": {"powerX": 3, "y": -2}, "t_p": {"powerX": -2, "powerY": 0, "x": 0, "y": -2}, "volt": {"y": 2}, "watt": {"y": 2}, "zhe_1": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_2": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_3": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_4": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "zhe_theta": {"powerY": 2, "y": 5}}, "numeratorOrdinary": {"A_mass": {"y": -2}, "C_CFP": {"y": -0.5}, "C_U": {"y": -2}, "C_d": {"y": -2.1}, "D_Do": {"y": -1}, "D_d": {"y": -1}, "E_1": {"y": -2}, "G_Ga": {"y": -1}, "G_Gi": {"y": -1}, "GeV": {"y": 0}, "K": {"y": -5}, "L_1": {"y": -2}, "L_2": {"y": -2}, "MHz": {"y": -2}, "MeV": {"y": -2}, "P": {"y": -5}, "P_up": {"y": 0}, "S": {"y": 0}, "T_p": {"y": -2}, "V_5_2": {"y": -2}, "V_6_1": {"y": -2}, "V_fe": {"y": -1}, "W_We": {"y": 1}, "ampere": {"y": -2}, "coulomb": {"y": 0}, "e": {"y": -2}, "eV": {"y": -2.2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "joule": {"y": -2}, "kelvin": {"y": -2}, "kilogram": {"y": -2}, "l_p": {"y": -2}, "m_+": {"y": -1}, "m_de": {"y": -1.5}, "m_e": {"y": -2}, "m_he": {"y": -1.5}, "m_n": {"y": -1.5}, "m_p": {"y": -2}, "m_tri": {"y": -1.5}, "meter": {"y": 0}, "ohm": {"y": -2}, "omega_1": {"y": -2.5}, "omega_2": {"y": -2.6}, "pi": {"y": 0}, "q_p": {"y": -2}, "s": {"y": -2}, "second": {"y": 0}, "t_p": {"x": 0, "y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "zhe_1": {"x": 0, "y": 3}, "zhe_2": {"x": 0, "y": 3}, "zhe_3": {"x": 0, "y": 3}, "zhe_4": {"x": 0, "y": 3}, "zhe_r": {"y": 3.5}, "zhe_theta": {"y": 1}}, "numeratorPower": {"A_mass": {"y": -2}, "C_CFP": {"powerY": 2, "y": -0.5}, "C_U": {"y": 2}, "C_d": {"powerY": 2, "y": -1}, "D_Do": {"powerY": 2, "y": -1}, "D_d": {"powerY": 1, "y": -1}, "E_1": {"powerX": -1, "powerY": 0.8, "y": -2}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -1}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -1}, "GeV": {"powerX": 3, "powerY": 0, "y": 0}, "K": {"powerX": 2, "powerY": 5.5, "y": -4.5}, "L_1": {"y": -2}, "L_2": {"y": -2}, "MHz": {"y": -2}, "MeV": {"y": -2}, "P": {"powerX": 2.3, "powerY": 2, "y": -5}, "P_up": {"powerX": -2.3, "powerY": -1, "y": 0}, "S": {"powerX": 3.6, "powerY": 4, "y": 0.5}, "T_p": {"y": -2}, "V_5_2": {"powerX": -7, "powerY": -8, "y": 3}, "V_6_1": {"powerX": -7, "powerY": -8, "y": 3}, "V_fe": {"powerX": 2, "powerY": 1, "y": -1}, "W_We": {"y": 1}, "ampere": {"y": -2}, "coulomb": {"powerX": 3, "powerY": 4, "x": 0, "y": -1}, "e": {"y": -2}, "eV": {"powerX": 2, "y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "joule": {"powerX": 1, "powerY": 0, "y": -2}, "kelvin": {"y": -2}, "kilogram": {"powerX": 2, "powerY": 0, "y": -2}, "l_p": {"powerX": -2, "y": -2}, "m_+": {"powerX": 0, "powerY": 0, "x": 0, "y": -2}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -1.5}, "m_e": {"y": -2}, "m_he": {"powerX": -2.6, "powerY": 0, "y": -1.5}, "m_n": {"powerX": -3, "powerY": 2, "y": -1.5}, "m_p": {"powerX": -2, "y": -2}, "m_tri": {"powerX": -2, "powerY": 1, "y": -1.5}, "meter": {"powerX": 1, "powerY": 4, "y": -2}, "ohm": {"y": -2}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2.5}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -2.6}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "q_p": {"y": -2}, "s": {"y": -2}, "second": {"powerX": 3, "y": -2}, "t_p": {"powerX": -2, "y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_2": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_3": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_4": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "zhe_theta": {"powerY": 3, "y": 0}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...(previous[mode] || {}) };

          for (const [token, axes] of Object.entries(entries)) {
            profile[token] = { ...axes };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Calibration update:', error);
    }
  }, [calibrationReady]);




  // 288-approved-calibration-batch2-20261204-v1: install the approved batch 2 profiles once.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = '288-approved-calibration-batch2-20261204-v1';
      if (localStorage.getItem(marker) === 'done') return;

      const approved = {"numeratorOrdinary": {"t_p": {"x": 0, "y": -2}, "zhe_1": {"x": 0, "y": 3}, "q_p": {"y": -2}, "m_p": {"y": -2}, "second": {"y": 0}, "pi": {"y": 0}, "joule": {"y": -2}, "eV": {"y": -2.2}, "l_p": {"y": -2}, "m_e": {"y": -2}, "m_+": {"y": -1}, "zhe_theta": {"y": 1}, "E_1": {"y": -2}, "coulomb": {"y": 0}, "K": {"y": -5}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.6}, "S": {"y": 0}, "C_CFP": {"y": -0.5}, "m_n": {"y": -1.5}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0}, "m_tri": {"y": -1.5}, "D_Do": {"y": -1}, "GeV": {"y": 0}, "P": {"y": -5}, "G_Ga": {"y": -1}, "G_Gi": {"y": -1}, "D_d": {"y": -1}, "m_de": {"y": -1.5}, "omega_1": {"y": -2.5}, "m_he": {"y": -1.5}, "V_fe": {"y": -1}, "kilogram": {"y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"y": 0}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"x": 0, "y": 3}, "zhe_3": {"x": 0, "y": 3}, "zhe_4": {"x": 0, "y": 3}, "A_mass": {"y": -2}, "C_U": {"y": -2}, "T_p": {"y": -2}, "V_5_2": {"y": -2}, "V_6_1": {"y": -2}, "kelvin": {"y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "W_We": {"y": 1}}, "denominatorOrdinary": {"t_p": {"x": 0, "y": 0}, "m_e": {"y": 0}, "m_+": {"y": 0}, "second": {"y": 0}, "zhe_1": {"y": 3}, "zhe_theta": {"y": 3}, "K": {"y": -5.5}, "C_d": {"y": -2}, "omega_2": {"y": -2.5}, "S": {"y": 0.5}, "C_CFP": {"y": -2}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.5}, "P_up": {"y": 2.5}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2}, "GeV": {"y": 0}, "P": {"y": -5.5}, "G_Ga": {"y": -2}, "G_Gi": {"y": -2}, "D_d": {"y": -2}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2}, "q_p": {"y": 0}, "m_p": {"y": 0}, "pi": {"y": 0}, "joule": {"y": 1}, "eV": {"y": -0.2}, "l_p": {"y": 0}, "E_1": {"y": 0}, "coulomb": {"y": -0.1}, "ampere": {"y": 0}, "e": {"y": 0}, "farad": {"y": 0}, "fm": {"y": 0}, "henry": {"y": 0}, "L_1": {"y": 0}, "L_2": {"y": 0}, "meter": {"y": 0}, "MeV": {"y": 0}, "MHz": {"y": 0}, "ohm": {"y": 0}, "s": {"y": 0}, "zhe_2": {"y": 3}, "zhe_3": {"y": 3}, "zhe_4": {"y": 3}, "A_mass": {"y": 0}, "C_U": {"y": 4}, "T_p": {"y": 1}, "V_5_2": {"y": 0}, "V_6_1": {"y": 0}, "kelvin": {"y": 0}, "volt": {"y": 0}, "watt": {"y": 0}, "W_We": {"y": 3}}, "numeratorPower": {"l_p": {"y": -2, "powerX": -2}, "m_p": {"y": -2, "powerX": -2}, "t_p": {"y": -2, "powerX": -2}, "q_p": {"y": -2}, "coulomb": {"y": -1, "powerX": 3, "powerY": 4, "x": 0}, "joule": {"y": -2, "powerX": 1, "powerY": 0}, "eV": {"y": -2, "powerX": 2}, "E_1": {"y": -2, "powerX": -1, "powerY": 0.8}, "m_e": {"y": -2}, "pi": {"y": -2, "powerX": 3, "powerY": 4}, "second": {"y": -2, "powerX": 3}, "zhe_1": {"y": 1, "powerX": -4, "powerY": -1}, "zhe_theta": {"y": 0, "powerY": 3}, "m_+": {"x": 0, "y": -2, "powerX": 0, "powerY": 0}, "K": {"y": -4.5, "powerX": 2, "powerY": 5.5}, "C_d": {"y": -1, "powerY": 2}, "omega_2": {"y": -2.6, "powerX": -2, "powerY": 2.5}, "S": {"y": 0.5, "powerX": 3.6, "powerY": 4}, "C_CFP": {"y": -0.5, "powerY": 2}, "m_n": {"y": -1.5, "powerX": -3, "powerY": 2}, "zhe_r": {"y": 3, "powerX": -3, "powerY": -2}, "P_up": {"y": 0, "powerX": -2.3, "powerY": -1}, "m_tri": {"y": -1.5, "powerX": -2, "powerY": 1}, "D_Do": {"y": -1, "powerY": 2}, "GeV": {"y": 0, "powerX": 3, "powerY": 0}, "P": {"y": -5, "powerX": 2.3, "powerY": 2}, "G_Ga": {"y": -1, "powerX": -1.5, "powerY": 1}, "G_Gi": {"y": -1, "powerX": 2, "powerY": 1}, "D_d": {"y": -1, "powerY": 1}, "m_de": {"y": -1.5, "powerX": -2.6, "powerY": 1}, "omega_1": {"y": -2.5, "powerX": -1, "powerY": 1}, "m_he": {"y": -1.5, "powerX": -2.6, "powerY": 0}, "V_fe": {"y": -1, "powerX": 2, "powerY": 1}, "kilogram": {"y": -2, "powerX": 2, "powerY": 0}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"y": -2, "powerX": 1, "powerY": 4}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"y": 1, "powerX": -4, "powerY": -1}, "zhe_3": {"y": 1, "powerX": -4, "powerY": -1}, "zhe_4": {"y": 1, "powerX": -4, "powerY": -1}, "A_mass": {"y": -2}, "C_U": {"y": 2}, "T_p": {"y": -2}, "V_5_2": {"y": -2}, "V_6_1": {"y": -2}, "kelvin": {"y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "W_We": {"y": 1}}, "denominatorPower": {"l_p": {"y": -2, "powerX": -2, "x": 0}, "m_p": {"y": -2, "powerX": -2}, "t_p": {"y": -2, "powerX": -2, "powerY": 0, "x": 0}, "q_p": {"y": 2}, "m_+": {"y": -2, "powerX": -4, "x": 0}, "coulomb": {"y": -1.5, "powerX": 3.5, "powerY": 3, "x": 0}, "zhe_1": {"y": 1, "powerX": -4, "powerY": 0}, "E_1": {"y": 2, "powerX": -1, "powerY": 0.8}, "eV": {"y": 2, "powerX": 2.8, "powerY": 1}, "joule": {"y": 2, "powerX": 0, "powerY": 1}, "m_e": {"y": 2}, "pi": {"y": -2, "powerX": 3, "powerY": 4}, "second": {"y": -2, "powerX": 3}, "zhe_theta": {"y": 5, "powerY": 2}, "K": {"y": -7, "powerX": 2, "powerY": 5.5}, "C_d": {"y": -4, "powerY": 2.5}, "omega_2": {"y": -4, "powerX": -2, "powerY": 2.5}, "S": {"y": -2, "powerX": 3.6, "powerY": 5}, "C_CFP": {"y": -3.5, "powerY": 2}, "m_n": {"y": -2, "powerX": -3, "powerY": 1}, "zhe_r": {"y": 3, "powerX": -3, "powerY": -2}, "P_up": {"y": 0, "powerX": -2, "powerY": -1}, "m_tri": {"y": -2, "powerX": -1.5, "powerY": 1}, "D_Do": {"y": -2, "powerX": 0, "powerY": 1}, "GeV": {"y": 0, "powerX": 3, "powerY": 2}, "P": {"y": -5.5, "powerX": 2.3, "powerY": 4}, "G_Ga": {"y": -2, "powerX": -1.5, "powerY": 1}, "G_Gi": {"y": -2, "powerX": 2, "powerY": 1}, "D_d": {"y": -2, "powerY": 1}, "m_de": {"y": -2, "powerX": -2.6, "powerY": 1}, "omega_1": {"y": -2, "powerX": -1, "powerY": 1}, "m_he": {"y": -2, "powerX": -2.6, "powerY": 1}, "V_fe": {"y": -2, "powerX": 2, "powerY": 1}, "kilogram": {"y": -1.5, "powerX": 2, "powerY": 0}, "ampere": {"y": 2}, "e": {"y": 2}, "farad": {"y": 2}, "fm": {"y": 2}, "henry": {"y": 2}, "L_1": {"y": 2}, "L_2": {"y": 2}, "meter": {"y": -2, "powerX": 2.1, "powerY": 4}, "MeV": {"y": 2}, "MHz": {"y": 2}, "ohm": {"y": 2}, "s": {"y": 2}, "zhe_2": {"y": 1, "powerX": -4, "powerY": 0}, "zhe_3": {"y": 1, "powerX": -4, "powerY": 0}, "zhe_4": {"y": 1, "powerX": -4, "powerY": 0}, "A_mass": {"y": 2}, "C_U": {"y": 2}, "T_p": {"y": 2}, "V_5_2": {"y": 2}, "V_6_1": {"y": 2}, "kelvin": {"y": 2}, "volt": {"y": 2}, "watt": {"y": 2}, "W_We": {"y": 5, "powerX": 0, "powerY": -4}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...(previous[mode] || {}) };

          for (const [token, axes] of Object.entries(entries)) {
            profile[token] = { ...axes };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Batch 2 calibration update:', error);
    }
  }, [calibrationReady]);




  // Install the latest approved powered calibration once.
  useEffect(() => {
    if (!calibrationReady) return;

    const marker = '288-power-width-and-calibration-20261204-v3';

    try {
      if (localStorage.getItem(marker) === 'done') return;

      const approved = {"numeratorPower": {"l_p": {"y": -2.0, "powerX": -2.0}, "m_p": {"y": -2.0, "powerX": -2.0}, "t_p": {"y": -2.0, "powerX": -2.0}, "q_p": {"y": -2.0}, "coulomb": {"y": 1.0, "powerX": 3.0, "powerY": 4.0, "x": 0.0}, "joule": {"y": -2.0, "powerX": 1.0, "powerY": 0.0}, "eV": {"y": -2.0, "powerX": 2.0}, "E_1": {"y": -2.0, "powerX": -1.0, "powerY": 0.8}, "m_e": {"y": -2.0}, "pi": {"y": 1.0, "powerX": 3.0, "powerY": 4.0}, "second": {"y": 1.0, "powerX": 3.0}, "zhe_1": {"y": 4.0, "powerX": -4.0, "powerY": -1.0}, "zhe_theta": {"y": 0.0, "powerY": 3.0}, "m_+": {"y": 1.0, "powerX": -4.0}, "K": {"y": -4.5, "powerX": 2.0, "powerY": 5.5}, "C_d": {"y": -1.5, "powerY": 2.0}, "omega_2": {"y": -2.0, "powerX": -2.0, "powerY": 2.5}, "S": {"y": 0.5, "powerX": 3.6, "powerY": 4.0}, "C_CFP": {"y": -1.5, "powerY": 2.0}, "m_n": {"y": -2.0, "powerX": -3.0, "powerY": 2.0}, "zhe_r": {"y": 3.0, "powerX": -3.0, "powerY": -2.0}, "P_up": {"y": 0.0, "powerX": -2.3, "powerY": -1.0}, "m_tri": {"y": -2.0, "powerX": -2.0, "powerY": 1.0}, "D_Do": {"y": -2.0, "powerY": 2.0}, "GeV": {"y": 0.0, "powerX": 3.0, "powerY": 0.0}, "P": {"y": -5.0, "powerX": 2.3, "powerY": 2.0}, "G_Ga": {"y": -2.0, "powerX": -1.5, "powerY": 1.0}, "G_Gi": {"y": -2.0, "powerX": 2.0, "powerY": 1.0}, "D_d": {"y": -2.0, "powerY": 1.0}, "m_de": {"y": -2.0, "powerX": -2.6, "powerY": 1.0}, "omega_1": {"y": -2.0, "powerX": -1.0, "powerY": 1.0}, "m_he": {"y": -2.0, "powerX": -2.6, "powerY": 0.0}, "V_fe": {"y": -2.0, "powerX": 2.0, "powerY": 1.0}, "kilogram": {"y": -2.0, "powerX": 2.0, "powerY": 0.0}, "ampere": {"y": -2.0}, "e": {"y": -2.0}, "farad": {"y": -2.0}, "fm": {"y": -2.0}, "henry": {"y": -2.0}, "L_1": {"y": -2.0}, "L_2": {"y": -2.0}, "meter": {"y": 1.0, "powerX": 1.0, "powerY": 4.0}, "MeV": {"y": -2.0}, "MHz": {"y": -2.0}, "ohm": {"y": -2.0}, "s": {"y": -2.0}}, "denominatorPower": {"l_p": {"y": -2.0, "powerX": -2.0, "x": 0.0}, "m_p": {"y": -2.0, "powerX": -2.0}, "t_p": {"y": -2.0, "powerX": -2.0, "powerY": 0.0, "x": 0.0}, "q_p": {"y": 2.0}, "m_+": {"y": -2.0, "powerX": -4.0, "x": 0.0}, "coulomb": {"y": -1.5, "powerX": 3.5, "powerY": 3.0, "x": 0.0}, "zhe_1": {"y": 1.0, "powerX": -4.0, "powerY": 0.0}, "E_1": {"y": 2.0, "powerX": -1.0, "powerY": 0.8}, "eV": {"y": 2.0, "powerX": 2.8, "powerY": 1.0}, "joule": {"y": 2.0, "powerX": 0.0, "powerY": 1.0}, "m_e": {"y": 2.0}, "pi": {"y": -2.0, "powerX": 3.0, "powerY": 4.0}, "second": {"y": -2.0, "powerX": 3.0}, "zhe_theta": {"y": 5.0, "powerY": 2.0}, "K": {"y": -7.0, "powerX": 2.0, "powerY": 5.5}, "C_d": {"y": -4.0, "powerY": 2.5}, "omega_2": {"y": -4.0, "powerX": -2.0, "powerY": 2.5}, "S": {"y": -2.0, "powerX": 3.6, "powerY": 5.0}, "C_CFP": {"y": -3.5, "powerY": 2.0}, "m_n": {"y": -2.0, "powerX": -3.0, "powerY": 1.0}, "zhe_r": {"y": 3.0, "powerX": -3.0, "powerY": -2.0}, "P_up": {"y": 0.0, "powerX": -2.0, "powerY": -1.0}, "m_tri": {"y": -2.0, "powerX": -1.5, "powerY": 1.0}, "D_Do": {"y": -2.0, "powerX": 0.0, "powerY": 1.0}, "GeV": {"y": 0.0, "powerX": 3.0, "powerY": 2.0}, "P": {"y": -5.5, "powerX": 2.3, "powerY": 4.0}, "G_Ga": {"y": -2.0, "powerX": -1.5, "powerY": 1.0}, "G_Gi": {"y": -2.0, "powerX": 2.0, "powerY": 1.0}, "D_d": {"y": -2.0, "powerY": 1.0}, "m_de": {"y": -2.0, "powerX": -2.6, "powerY": 1.0}, "omega_1": {"y": -2.0, "powerX": -1.0, "powerY": 1.0}, "m_he": {"y": -2.0, "powerX": -2.6, "powerY": 1.0}, "V_fe": {"y": -2.0, "powerX": 2.0, "powerY": 1.0}, "kilogram": {"y": -1.5, "powerX": 2.0, "powerY": 0.0}, "ampere": {"y": 2.0}, "e": {"y": 2.0}, "farad": {"y": 2.0}, "fm": {"y": 2.0}, "henry": {"y": 2.0}, "L_1": {"y": 2.0}, "L_2": {"y": 2.0}, "meter": {"y": -2.0, "powerX": 2.1, "powerY": 4.0}, "MeV": {"y": 2.0}, "MHz": {"y": 2.0}, "ohm": {"y": 2.0}, "s": {"y": 2.0}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...previous[mode] };

          for (const [token, settings] of Object.entries(entries)) {
            // Use the complete newly approved powered
            // profile, including the absence of axes.
            profile[token] = { ...settings };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Powered calibration update:', error);
    }
  }, [calibrationReady]);



  // Install the user's approved powered calibration once.
  useEffect(() => {
    if (!calibrationReady) return;

    const marker = '288-approved-powered-calibration-20261204-v2';

    try {
      if (localStorage.getItem(marker) === 'done') {
        return;
      }

      const approved = {"numeratorOrdinary": {"t_p": {"y": -2.0, "x": 0.0}, "zhe_1": {"y": 3.0, "x": 0.0}, "q_p": {"y": -2.0}, "m_p": {"y": -2.0}, "second": {"y": 0.0}, "pi": {"y": 0.0}, "joule": {"y": -2.0}, "eV": {"y": -2.2}, "l_p": {"y": -2.0}, "m_e": {"y": -2.0}, "m_+": {"y": -1.0}, "zhe_theta": {"y": 1.0}, "E_1": {"y": -2.0}, "coulomb": {"y": 0.0}, "K": {"y": -5.0}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.0}, "S": {"y": 0.0}, "C_CFP": {"y": -2.0}, "m_n": {"y": -2.0}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0.0}, "m_tri": {"y": -2.0}, "D_Do": {"y": -2.0}, "GeV": {"y": 0.0}, "P": {"y": -5.0}, "G_Ga": {"y": -2.0}, "G_Gi": {"y": -2.0}, "D_d": {"y": -2.0}, "m_de": {"y": -2.0}, "omega_1": {"y": -2.0}, "m_he": {"y": -2.0}, "V_fe": {"y": -2.0}, "kilogram": {"y": -2.0}, "ampere": {"y": -2.0}, "e": {"y": -2.0}, "farad": {"y": -2.0}, "fm": {"y": -2.0}, "henry": {"y": -2.0}, "L_1": {"y": -2.0}, "L_2": {"y": -2.0}, "meter": {"y": 0.0}, "MeV": {"y": -2.0}, "MHz": {"y": -2.0}, "ohm": {"y": -2.0}, "s": {"y": -2.0}}, "denominatorOrdinary": {"t_p": {"y": 0.0, "x": 0.0}, "zhe_1": {"y": 3.0}, "q_p": {"y": 0.0}, "m_p": {"y": 0.0}, "second": {"y": 0.0}, "pi": {"y": 0.0}, "joule": {"y": 1.0}, "eV": {"y": -0.2}, "l_p": {"y": 0.0}, "m_e": {"y": 0.0}, "m_+": {"y": 0.0}, "zhe_theta": {"y": 3.0}, "E_1": {"y": 0.0}, "coulomb": {"y": -0.1}, "K": {"y": -5.5}, "C_d": {"y": -2.0}, "omega_2": {"y": -2.5}, "S": {"y": 0.0}, "C_CFP": {"y": -2.0}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.0}, "P_up": {"y": 0.0}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2.0}, "GeV": {"y": 0.0}, "P": {"y": -5.5}, "G_Ga": {"y": -2.0}, "G_Gi": {"y": -2.0}, "D_d": {"y": -2.0}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2.0}, "ampere": {"y": 0.0}, "e": {"y": 0.0}, "farad": {"y": 0.0}, "fm": {"y": 0.0}, "henry": {"y": 0.0}, "L_1": {"y": 0.0}, "L_2": {"y": 0.0}, "meter": {"y": 0.0}, "MeV": {"y": 0.0}, "MHz": {"y": 0.0}, "ohm": {"y": 0.0}, "s": {"y": 0.0}}, "numeratorPower": {"t_p": {"y": -2.0}, "zhe_1": {"y": 4.0, "powerY": 3.0}, "q_p": {"y": -2.0}, "m_p": {"y": -2.0}, "second": {"y": 1.0, "powerX": 3.0}, "pi": {"y": 1.0, "powerY": 6.8, "powerX": 3.0}, "joule": {"y": -2.0, "powerY": 0.0, "powerX": 1.0}, "eV": {"y": -2.0, "powerX": 2.0}, "l_p": {"y": -2.0}, "m_e": {"y": -2.0}, "m_+": {"y": 1.0}, "zhe_theta": {"y": 0.0, "powerY": 3.0}, "E_1": {"y": -2.0, "powerY": 0.8, "powerX": -1.0}, "coulomb": {"y": 1.0, "powerY": -1.0, "powerX": 2.0, "x": 0.0}, "K": {"y": -4.5, "powerY": 0.0}, "C_d": {"y": -1.5, "powerY": 1.0}, "omega_2": {"y": -2.0, "powerY": 1.0}, "S": {"y": 0.0, "powerY": 1.0}, "C_CFP": {"y": -1.5, "powerY": 2.0}, "m_n": {"y": -2.0, "powerY": 0.0}, "zhe_r": {"y": 3.0, "powerY": 4.0}, "P_up": {"y": 0.0, "powerY": 3.0}, "m_tri": {"y": -2.0, "powerY": 0.0}, "D_Do": {"y": -2.0, "powerY": 1.0}, "GeV": {"y": 0.0, "powerY": 0.0}, "P": {"y": -5.0, "powerY": 0.0}, "G_Ga": {"y": -2.0, "powerY": 1.0}, "G_Gi": {"y": -2.0, "powerY": 1.0}, "D_d": {"y": -2.0, "powerY": 1.0}, "m_de": {"y": -2.0, "powerY": 0.0}, "omega_1": {"y": -2.0, "powerY": 1.0}, "m_he": {"y": -2.0, "powerY": 0.0}, "V_fe": {"y": -2.0, "powerY": 1.0}, "kilogram": {"y": -2.0, "powerY": 0.0}, "ampere": {"y": -2.0}, "e": {"y": -2.0}, "farad": {"y": -2.0}, "fm": {"y": -2.0}, "henry": {"y": -2.0}, "L_1": {"y": -2.0}, "L_2": {"y": -2.0}, "meter": {"y": 1.0}, "MeV": {"y": -2.0}, "MHz": {"y": -2.0}, "ohm": {"y": -2.0}, "s": {"y": -2.0}}, "denominatorPower": {"t_p": {"y": -2.0, "powerY": 0.0, "powerX": 0.0, "x": 0.0}, "zhe_1": {"y": 1.0, "powerY": 2.0}, "q_p": {"y": 2.0}, "m_p": {"y": -2.0}, "second": {"y": -2.0, "powerX": 3.0}, "pi": {"y": -2.0, "powerY": 7.3, "powerX": 3.0}, "joule": {"y": 2.0, "powerY": 1.0, "powerX": 0.0}, "eV": {"y": 2.0, "powerY": 1.0, "powerX": 2.8}, "l_p": {"y": -2.0, "x": 0.0}, "m_e": {"y": 2.0}, "m_+": {"y": -2.0, "x": 0.0}, "zhe_theta": {"y": 5.0, "powerY": 2.0}, "E_1": {"y": 2.0, "powerY": 0.8, "powerX": -1.0}, "coulomb": {"y": -1.5, "powerY": 0.0, "powerX": 0.0, "x": 0.0}, "K": {"y": -7.0, "powerY": 0.0}, "C_d": {"y": -4.0, "powerY": 1.0}, "omega_2": {"y": -4.0, "powerY": 1.0}, "S": {"y": -2.0, "powerY": 1.0}, "C_CFP": {"y": -3.5, "powerY": 2.0}, "m_n": {"y": -2.0, "powerY": 0.0}, "zhe_r": {"y": 3.0, "powerY": 2.0}, "P_up": {"y": 0.0, "powerY": 3.0}, "m_tri": {"y": -2.0, "powerY": 0.0}, "D_Do": {"y": -2.0, "powerY": 1.0}, "GeV": {"y": 0.0, "powerY": 0.0}, "P": {"y": -5.5, "powerY": 0.0}, "G_Ga": {"y": -2.0, "powerY": 1.0}, "G_Gi": {"y": -2.0, "powerY": 1.0}, "D_d": {"y": -2.0, "powerY": 1.0}, "m_de": {"y": -2.0, "powerY": 0.0}, "omega_1": {"y": -2.0, "powerY": 1.0}, "m_he": {"y": -2.0, "powerY": 0.0}, "V_fe": {"y": -2.0, "powerY": 1.0}, "kilogram": {"y": -1.5, "powerY": 0.0}, "ampere": {"y": 2.0}, "e": {"y": 2.0}, "farad": {"y": 2.0}, "fm": {"y": 2.0}, "henry": {"y": 2.0}, "L_1": {"y": 2.0}, "L_2": {"y": 2.0}, "meter": {"y": -2.0}, "MeV": {"y": 2.0}, "MHz": {"y": 2.0}, "ohm": {"y": 2.0}, "s": {"y": 2.0}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, tokens] of Object.entries(approved)) {
          const profile = { ...previous[mode] };

          for (const [token, values] of Object.entries(tokens)) {
            profile[token] = {
              ...profile[token],
              ...values
            };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Powered calibration update:', error);
    }
  }, [calibrationReady]);




  // Install the December 4 approved calibration once.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = '288-approved-calibration-20261204-v1';

      if (localStorage.getItem(marker) === 'done') {
        return;
      }

      const approved = {"numeratorOrdinary": {"t_p": {"y": -2.0}, "zhe_1": {"y": 3.0}, "q_p": {"y": -2.0}, "m_p": {"y": -2.0}, "second": {"y": 0.0}, "pi": {"y": 0.0}, "joule": {"y": -2.0}, "eV": {"y": -2.2}, "l_p": {"y": -2.0}, "m_e": {"y": -2.0}, "m_+": {"y": -1.0}, "zhe_theta": {"y": 1.0}, "E_1": {"y": -2.0}, "coulomb": {"y": 0.0}, "K": {"y": -5.0}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.0}, "S": {"y": 0.0}, "C_CFP": {"y": -2.0}, "m_n": {"y": -2.0}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0.0}, "m_tri": {"y": -2.0}, "D_Do": {"y": -2.0}, "GeV": {"y": 0.0}, "P": {"y": -5.0}, "G_Ga": {"y": -2.0}, "G_Gi": {"y": -2.0}, "D_d": {"y": -2.0}, "m_de": {"y": -2.0}, "omega_1": {"y": -2.0}, "m_he": {"y": -2.0}, "V_fe": {"y": -2.0}, "kilogram": {"y": -2.0}, "ampere": {"y": -2.0}, "e": {"y": -2.0}, "farad": {"y": -2.0}, "fm": {"y": -2.0}, "henry": {"y": -2.0}, "L_1": {"y": -2.0}, "L_2": {"y": -2.0}, "meter": {"y": 0.0}, "MeV": {"y": -2.0}, "MHz": {"y": -2.0}, "ohm": {"y": -2.0}, "s": {"y": -2.0}}, "denominatorOrdinary": {"t_p": {"y": 0.0}, "zhe_1": {"y": 3.0}, "q_p": {"y": 0.0}, "m_p": {"y": 0.0}, "second": {"y": 0.0}, "pi": {"y": 0.0}, "joule": {"y": 1.0}, "eV": {"y": -0.2}, "l_p": {"y": 0.0}, "m_e": {"y": 0.0}, "m_+": {"y": 0.0}, "zhe_theta": {"y": 3.0}, "E_1": {"y": 0.0}, "coulomb": {"y": -0.1}, "K": {"y": -5.5}, "C_d": {"y": -2.0}, "omega_2": {"y": -2.5}, "S": {"y": 0.0}, "C_CFP": {"y": -2.0}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.0}, "P_up": {"y": 0.0}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2.0}, "GeV": {"y": 0.0}, "P": {"y": -5.5}, "G_Ga": {"y": -2.0}, "G_Gi": {"y": -2.0}, "D_d": {"y": -2.0}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2.0}, "ampere": {"y": 0.0}, "e": {"y": 0.0}, "farad": {"y": 0.0}, "fm": {"y": 0.0}, "henry": {"y": 0.0}, "L_1": {"y": 0.0}, "L_2": {"y": 0.0}, "meter": {"y": 0.0}, "MeV": {"y": 0.0}, "MHz": {"y": 0.0}, "ohm": {"y": 0.0}, "s": {"y": 0.0}}, "numeratorPower": {"K": {"y": -5.0, "powerY": 0}, "C_d": {"y": -2.1, "powerY": 1}, "omega_2": {"y": -2.0, "powerY": 1}, "S": {"y": 0.0, "powerY": 1}, "C_CFP": {"y": -2.0, "powerY": 2}, "m_n": {"y": -2.0, "powerY": 0}, "zhe_r": {"y": 0.5, "powerY": 3}, "P_up": {"y": 0.0, "powerY": 3}, "m_tri": {"y": -2.0, "powerY": 0}, "D_Do": {"y": -2.0, "powerY": 1}, "GeV": {"y": 0.0, "powerY": 0}, "P": {"y": -5.0, "powerY": 0}, "G_Ga": {"y": -2.0, "powerY": 1}, "G_Gi": {"y": -2.0, "powerY": 1}, "D_d": {"y": -2.0, "powerY": 1}, "m_de": {"y": -2.0, "powerY": 0}, "omega_1": {"y": -2.0, "powerY": 1}, "m_he": {"y": -2.0, "powerY": 0}, "V_fe": {"y": -2.0, "powerY": 1}, "kilogram": {"y": -2.0, "powerY": 0}}, "denominatorPower": {"K": {"y": -3.5, "powerY": 0}, "C_d": {"y": 0.0, "powerY": 1}, "omega_2": {"y": -0.5, "powerY": 1}, "S": {"y": 2.0, "powerY": 1}, "C_CFP": {"y": 0.0, "powerY": 2}, "m_n": {"y": -0.031, "powerY": 0}, "zhe_r": {"y": 5.0, "powerY": 2}, "P_up": {"y": 2.0, "powerY": 3}, "m_tri": {"y": -0.031, "powerY": 0}, "D_Do": {"y": 0.0, "powerY": 1}, "GeV": {"y": 2.0, "powerY": 0}, "P": {"y": -3.5, "powerY": 0}, "G_Ga": {"y": 0.0, "powerY": 1}, "G_Gi": {"y": 0.0, "powerY": 1}, "D_d": {"y": 0.0, "powerY": 1}, "m_de": {"y": -0.34, "powerY": 0}, "omega_1": {"y": -0.125, "powerY": 1}, "m_he": {"y": -0.031, "powerY": 0}, "V_fe": {"y": -0.5, "powerY": 1}, "kilogram": {"y": 0.0, "powerY": 0}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, tokens] of Object.entries(approved)) {
          const profile = { ...previous[mode] };

          for (const [token, values] of Object.entries(tokens)) {
            profile[token] = {
              ...profile[token],
              ...values
            };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Approved calibration update:', error);
    }
  }, [calibrationReady]);


  // CALIBRATION_82_APPROVED_20261205_001625_V1: latest approved calibration.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = 'CALIBRATION_82_APPROVED_20261205_001625_V1';
      if (localStorage.getItem(marker) === 'done') return;

      const approved = {"numeratorOrdinary": {"t_p": {"x": 0, "y": -2}, "zhe_1": {"x": 0, "y": 3}, "q_p": {"y": -2}, "m_p": {"y": -2}, "second": {"y": 0}, "pi": {"y": 0}, "joule": {"y": -2}, "eV": {"y": -2.2}, "l_p": {"y": -2}, "m_e": {"y": -2}, "m_+": {"y": -1}, "zhe_theta": {"y": 1}, "E_1": {"y": -2}, "coulomb": {"y": 0}, "K": {"y": -5}, "C_d": {"y": -2.1}, "omega_2": {"y": -2.6}, "S": {"y": 0}, "C_CFP": {"y": -0.5}, "m_n": {"y": -1.5}, "zhe_r": {"y": 3.5}, "P_up": {"y": 0}, "m_tri": {"y": -1.5}, "D_Do": {"y": -1}, "GeV": {"y": 0}, "P": {"y": -5}, "G_Ga": {"y": -1}, "G_Gi": {"y": -1}, "D_d": {"y": -1}, "m_de": {"y": -1.5}, "omega_1": {"y": -2.5}, "m_he": {"y": -1.5}, "V_fe": {"y": -1}, "kilogram": {"y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"y": 0}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"x": 0, "y": 3}, "zhe_3": {"x": 0, "y": 3}, "zhe_4": {"x": 0, "y": 3}, "A_mass": {"y": -0.5}, "C_U": {"y": 3.5}, "T_p": {"y": -0.5}, "V_5_2": {"y": 4.5}, "V_6_1": {"y": 4.5}, "kelvin": {"y": -1}, "volt": {"y": -1}, "watt": {"y": -1.5}, "W_We": {"y": 2}, "C_CF": {"y": 4}, "C_Q": {"y": 6}, "L": {"y": 0}, "L_Li": {"y": 3}, "T_0": {"y": 3.5}, "f_1": {"y": 3.5}, "ipt": {"y": 2}, "lambda_peak": {"y": 5}, "nu_peak": {"y": 5}, "p_0": {"y": 3}, "p_1": {"y": 3}, "x_infinity": {"y": 1.5}, "m_μ": {"y": 5}, "m_τ": {"y": 3}, "m_α": {"y": 3}, "φ": {"y": 2.5}, "γ": {"y": 2.5}, "α_F": {"y": 3}, "δ_F": {"y": 3}, "i": {"y": 0}, "Γ(5)": {"y": 2}, "zeta(2)": {"y": 2}, "zeta(3)": {"y": 2}, "!5": {"y": -1}}, "denominatorOrdinary": {"t_p": {"x": 0, "y": 0}, "m_e": {"y": 0}, "m_+": {"y": 0}, "second": {"y": 0}, "zhe_1": {"y": 3}, "zhe_theta": {"y": 3}, "K": {"y": -5.5}, "C_d": {"y": -2}, "omega_2": {"y": -2.5}, "S": {"y": 0.5}, "C_CFP": {"y": -2}, "m_n": {"y": -2.031}, "zhe_r": {"y": 3.5}, "P_up": {"y": 2.5}, "m_tri": {"y": -2.031}, "D_Do": {"y": -2}, "GeV": {"y": 0}, "P": {"y": -5.5}, "G_Ga": {"y": -2}, "G_Gi": {"y": -2}, "D_d": {"y": -2}, "m_de": {"y": -2.34}, "omega_1": {"y": -2.125}, "m_he": {"y": -2.031}, "V_fe": {"y": -2.5}, "kilogram": {"y": -2}, "q_p": {"y": 0}, "m_p": {"y": 0}, "pi": {"y": 0}, "joule": {"y": 1}, "eV": {"y": -0.2}, "l_p": {"y": 0}, "E_1": {"y": 0}, "coulomb": {"y": -0.1}, "ampere": {"y": 0}, "e": {"y": 0}, "farad": {"y": 0}, "fm": {"y": 0}, "henry": {"y": 0}, "L_1": {"y": 0}, "L_2": {"y": 0}, "meter": {"y": 0}, "MeV": {"y": 0}, "MHz": {"y": 0}, "ohm": {"y": 0}, "s": {"y": 0}, "zhe_2": {"y": 3}, "zhe_3": {"y": 3}, "zhe_4": {"y": 3}, "A_mass": {"y": 0}, "C_U": {"y": 3}, "T_p": {"y": 0}, "V_5_2": {"y": 5}, "V_6_1": {"y": 5}, "kelvin": {"y": 0}, "volt": {"y": 0}, "watt": {"y": 0}, "W_We": {"y": 3}, "C_CF": {"y": 4}, "C_Q": {"y": 6}, "L": {"y": 1}, "L_Li": {"y": 4}, "T_0": {"y": 4.5}, "f_1": {"y": 4.5}, "ipt": {"y": 3}, "lambda_peak": {"y": 5}, "nu_peak": {"y": 5}, "p_0": {"y": 3}, "p_1": {"y": 3}, "x_infinity": {"y": 1.5}, "m_μ": {"y": 5}, "m_τ": {"y": 3}, "m_α": {"y": 3}, "φ": {"y": 3}, "γ": {"y": 3}, "α_F": {"y": 3}, "δ_F": {"y": 3}, "i": {"y": 0}, "Γ(5)": {"y": 3}, "zeta(2)": {"y": 3}, "zeta(3)": {"y": 3}, "!5": {"y": 0}}, "numeratorPower": {"l_p": {"powerX": -2, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "y": -2}, "q_p": {"y": -2}, "coulomb": {"powerX": 3, "powerY": 2, "x": 0, "y": -1}, "joule": {"powerX": 1, "powerY": 0, "y": -2}, "eV": {"powerX": 2, "y": -2}, "E_1": {"powerX": -1, "powerY": 0.8, "y": -2}, "m_e": {"y": -2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_theta": {"powerY": 3, "y": 0}, "m_+": {"powerX": 0, "powerY": 0, "x": 0, "y": -2}, "K": {"powerX": 2, "powerY": 5.5, "y": -4.5}, "C_d": {"powerY": 2, "y": -1}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -2.6}, "S": {"powerX": 3.6, "powerY": 4, "y": 0.5}, "C_CFP": {"powerY": 2, "y": -0.5}, "m_n": {"powerX": -3, "powerY": 2, "y": -1.5}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2.3, "powerY": -1, "y": 0}, "m_tri": {"powerX": -2, "powerY": 1, "y": -1.5}, "D_Do": {"powerY": 2, "y": -1}, "GeV": {"powerX": 3, "powerY": 0, "y": 0}, "P": {"powerX": 2.3, "powerY": 2, "y": -5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -1}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -1}, "D_d": {"powerY": 1, "y": -1}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -1.5}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2.5}, "m_he": {"powerX": -2.6, "powerY": 0, "y": -1.5}, "V_fe": {"powerX": 2, "powerY": 1, "y": -1}, "kilogram": {"powerX": 2, "powerY": 0, "y": -2}, "ampere": {"y": -2}, "e": {"y": -2}, "farad": {"y": -2}, "fm": {"y": -2}, "henry": {"y": -2}, "L_1": {"y": -2}, "L_2": {"y": -2}, "meter": {"powerX": 1, "powerY": 4, "y": -2}, "MeV": {"y": -2}, "MHz": {"y": -2}, "ohm": {"y": -2}, "s": {"y": -2}, "zhe_2": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_3": {"powerX": -4, "powerY": -1, "y": 1}, "zhe_4": {"powerX": -4, "powerY": -1, "y": 1}, "A_mass": {"y": -2, "powerY": 1, "powerX": -3}, "C_U": {"y": 2, "powerY": -6, "powerX": -3}, "T_p": {"y": -2}, "V_5_2": {"powerX": -7, "powerY": -8, "y": 3}, "V_6_1": {"powerX": -7, "powerY": -8, "y": 3}, "kelvin": {"y": -2}, "volt": {"y": -2}, "watt": {"y": -2}, "W_We": {"y": 1, "powerY": -5, "powerX": -3}, "C_CF": {"y": 1, "powerY": -1}, "C_Q": {"y": 2.5, "powerY": -3}, "L": {"y": -3, "powerY": 6}, "L_Li": {"y": 0.5}, "T_0": {"y": 1, "powerY": -1}, "f_1": {"y": 1, "powerY": -1}, "ipt": {"y": 1, "powerY": -1}, "lambda_peak": {"y": 3, "powerY": -5}, "nu_peak": {"y": 3, "powerY": -5}, "p_0": {"y": 1, "powerY": -2}, "p_1": {"y": 1, "powerY": -2}, "x_infinity": {"y": 0}, "m_μ": {"y": 3, "powerY": -4, "powerX": -3}, "m_τ": {"y": 1, "powerX": -3}, "m_α": {"y": 1, "powerX": -3}, "φ": {"y": 1, "powerX": 3}, "γ": {"y": 1, "powerX": 2.9}, "α_F": {"y": 2, "powerY": -2, "powerX": -3}, "δ_F": {"y": 2, "powerY": -2, "powerX": -3}, "i": {"y": 0, "powerY": 1, "powerX": 2}, "Γ(5)": {"y": 2.5, "powerY": -3, "powerX": 3}, "zeta(2)": {"y": 2.5, "powerY": -3, "powerX": 3}, "zeta(3)": {"y": 2.5, "powerY": -3, "powerX": 3}, "!5": {"y": 0, "powerY": 1, "powerX": 2}}, "denominatorPower": {"l_p": {"powerX": -2, "x": 0, "y": -2}, "m_p": {"powerX": -2, "y": -2}, "t_p": {"powerX": -2, "powerY": 0, "x": 0, "y": -2}, "q_p": {"y": 2}, "m_+": {"powerX": -4, "x": 0, "y": -2}, "coulomb": {"powerX": 3.5, "powerY": 3, "x": 0, "y": -1.5}, "zhe_1": {"powerX": -4, "powerY": -1, "y": 1}, "E_1": {"powerX": -1, "powerY": 0.8, "y": 2}, "eV": {"powerX": 2.8, "powerY": 1, "y": 2}, "joule": {"powerX": 0, "powerY": 1, "y": 2}, "m_e": {"y": 2}, "pi": {"powerX": 3, "powerY": 4, "y": -2}, "second": {"powerX": 3, "y": -2}, "zhe_theta": {"powerY": 2, "y": 5}, "K": {"powerX": 2, "powerY": 5.5, "y": -7}, "C_d": {"powerY": 2.5, "y": -4}, "omega_2": {"powerX": -2, "powerY": 2.5, "y": -4}, "S": {"powerX": 3.6, "powerY": 5, "y": -2}, "C_CFP": {"powerY": 2, "y": -3.5}, "m_n": {"powerX": -3, "powerY": 1, "y": -2}, "zhe_r": {"powerX": -3, "powerY": -2, "y": 3}, "P_up": {"powerX": -2, "powerY": -1, "y": 0}, "m_tri": {"powerX": -1.5, "powerY": 1, "y": -2}, "D_Do": {"powerX": 0, "powerY": 1, "y": -2}, "GeV": {"powerX": 3, "powerY": 2, "y": 0}, "P": {"powerX": 2.3, "powerY": 4, "y": -5.5}, "G_Ga": {"powerX": -1.5, "powerY": 1, "y": -2}, "G_Gi": {"powerX": 2, "powerY": 1, "y": -2}, "D_d": {"powerY": 1, "y": -2}, "m_de": {"powerX": -2.6, "powerY": 1, "y": -2}, "omega_1": {"powerX": -1, "powerY": 1, "y": -2}, "m_he": {"powerX": -2.6, "powerY": 1, "y": -2}, "V_fe": {"powerX": 2, "powerY": 1, "y": -2}, "kilogram": {"powerX": 2, "powerY": 0, "y": -1.5}, "ampere": {"y": 2}, "e": {"y": 2}, "farad": {"y": 2}, "fm": {"y": 2}, "henry": {"y": 2}, "L_1": {"y": 2}, "L_2": {"y": 2}, "meter": {"powerX": 2.1, "powerY": 4, "y": -2}, "MeV": {"y": 2}, "MHz": {"y": 2}, "ohm": {"y": 2}, "s": {"y": 2}, "zhe_2": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_3": {"powerX": -4, "powerY": 0, "y": 1}, "zhe_4": {"powerX": -4, "powerY": 0, "y": 1}, "A_mass": {"y": 2}, "C_U": {"y": 2}, "T_p": {"y": 2}, "V_5_2": {"powerX": -5, "powerY": -9, "y": 7.5}, "V_6_1": {"powerX": -5, "powerY": -9, "y": 7.5}, "kelvin": {"y": 2}, "volt": {"y": 2}, "watt": {"y": 2}, "W_We": {"powerX": -3, "powerY": -5, "y": 5}, "C_CF": {"y": 2, "powerY": -2.5}, "C_Q": {"y": 2, "powerY": -2}, "L": {"y": 2, "powerY": -2}, "L_Li": {"y": 2, "powerY": -2}, "T_0": {"y": 2, "powerY": -2}, "f_1": {"y": 2, "powerY": -2}, "ipt": {"y": 2, "powerY": -2}, "lambda_peak": {"y": 2, "powerY": -2}, "nu_peak": {"y": 2, "powerY": -2}, "p_0": {"y": 2, "powerY": -2}, "p_1": {"y": 2, "powerY": -2}, "x_infinity": {"y": 2, "powerY": -2}, "m_μ": {"y": 2, "powerY": -2}, "m_τ": {"y": 0, "powerY": 1}, "m_α": {"y": 0, "powerY": 1, "powerX": -3}, "φ": {"y": 0, "powerY": 1, "powerX": 3}, "γ": {"y": 2, "powerY": -2, "powerX": 3}, "α_F": {"y": 2, "powerY": -2, "powerX": -3}, "δ_F": {"y": 2, "powerY": -2, "powerX": -3}, "i": {"y": -0.5, "powerY": 2.5, "powerX": 3}, "Γ(5)": {"y": 2, "powerX": 3, "powerY": -1}, "zeta(2)": {"y": 2, "powerX": 3}, "zeta(3)": {"y": 2, "powerX": 3}, "!5": {"y": 2, "powerX": 1}}};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          const profile = { ...(previous[mode] || {}) };

          for (const [token, axes] of Object.entries(entries)) {
            profile[token] = { ...axes };
          }

          next[mode] = profile;
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Latest calibration update:', error);
    }
  }, [calibrationReady]);


  // CALIBRATION_POWER_DENOMINATOR_20261205_002116_V1
  // Latest approved powered-denominator adjustments.
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker = 'CALIBRATION_POWER_DENOMINATOR_20261205_002116_V1';

      if (localStorage.getItem(marker) === 'done') {
        return;
      }

      const approved = {"γ": {"y": 0, "powerY": 1.5, "powerX": 3}, "α_F": {"y": 0, "powerY": 1, "powerX": -3}, "δ_F": {"y": 0, "powerY": 1, "powerX": -3}, "i": {"y": -3, "powerY": 6, "powerX": 3}};

      setCalibration(previous => ({
        ...previous,
        denominatorPower: {
          ...previous.denominatorPower,
          ...approved
        }
      }));

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Calibration update:', error);
    }
  }, [calibrationReady]);



  // CALIBRATION_DERANGEMENT_POWER_20261205_001737
  useEffect(() => {
    if (!calibrationReady) return;

    try {
      const marker =
        'CALIBRATION_DERANGEMENT_POWER_20261205_001737';

      if (localStorage.getItem(marker) === 'done') return;

      setCalibration(previous => ({
        ...previous,
        denominatorPower: {
          ...previous.denominatorPower,
          '!5': {
            y: -1,
            powerX: 1,
            powerY: 4
          }
        }
      }));

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error('Derangement calibration update:', error);
    }
  }, [calibrationReady]);








  // CALIBRATION_AUDIT_20261205_194513_V1
  // Apply the eight newly approved entries once.
  // All unrelated saved calibration data is preserved.
  useEffect(() => {
    if (!calibrationReady) return;

    const marker =
      'CALIBRATION_AUDIT_20261205_194513_V1';

    try {
      if (localStorage.getItem(marker) === 'done') {
        return;
      }

      const approved = {
  "numeratorPower": {
    "q_p": {
      "y": -2,
      "powerX": -3
    },
    "L_2": {
      "y": 2,
      "powerX": -3,
      "powerY": -2
    }
  },
  "denominatorPower": {
    "q_p": {
      "y": -3,
      "powerX": -3,
      "powerY": 1
    },
    "L_2": {
      "y": 1,
      "powerY": 0,
      "powerX": -3
    },
    "Γ(5)": {
      "y": 0,
      "powerX": 3,
      "powerY": 1
    },
    "zeta(2)": {
      "y": 0,
      "powerX": 3,
      "powerY": 1
    },
    "zeta(3)": {
      "y": 0,
      "powerX": 3,
      "powerY": 1
    },
    "!5": {
      "y": -2,
      "powerX": 1,
      "powerY": 4
    }
  }
};

      setCalibration(previous => {
        const next = { ...previous };

        for (const [mode, entries] of Object.entries(approved)) {
          next[mode] = {
            ...previous[mode]
          };

          for (const [token, axes] of Object.entries(entries)) {
            next[mode][token] = {
              ...previous[mode]?.[token],
              ...axes
            };
          }
        }

        return next;
      });

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error(
        'Latest approved calibration update:',
        error
      );
    }
  }, [calibrationReady]);


  // APPROVED_CALIBRATIONS_AND_YELLOW_GUIDE_20261205
  // The user's 328 uploaded profiles are authoritative.
  // Run once, after the older migration effects.
  useEffect(() => {
    if (!calibrationReady) return;

    const key =
      '288-approved-calibration-20261205-1534-v1';

    try {
      if (localStorage.getItem(key) === 'done') return;

      setCalibration(
        mergeCalibrationDefaults(
          APPROVED_CALIBRATIONS_20261205
        )
      );

      localStorage.setItem(key, 'done');
    } catch (error) {
      console.error(
        'Approved calibration installation:',
        error
      );
    }
  }, [calibrationReady]);


  // APPROVED_KEYBOARD_CALIBRATION_20261205_V1
  // Install the exact 328 approved profiles once.
  useEffect(() => {
    if (!calibrationReady) return;

    const key =
      '288-approved-profiles-20261205-1543-v1';

    try {
      if (localStorage.getItem(key) === 'done') return;

      setCalibration(previous => {
        const next = { ...previous };

        for (const mode of [
          'numeratorOrdinary',
          'denominatorOrdinary',
          'numeratorPower',
          'denominatorPower'
        ]) {
          next[mode] = {
            ...APPROVED_CALIBRATIONS_20261205[mode]
          };
        }

        return next;
      });

      localStorage.setItem(key, 'done');
    } catch (error) {
      console.error(
        'Approved calibration migration:', error
      );
    }
  }, [calibrationReady]);


  // APPROVED_POWER_TOGGLE_20261205_V1
  // The complete uploaded 328-profile calibration.
  // Runs once, after the preceding calibration updates.
  useEffect(() => {
    if (!calibrationReady) return;

    const key =
      '288-approved-calibration-20261205-1601-v1';

    try {
      if (localStorage.getItem(key) === 'done') return;

      setCalibration(previous => {
        const next = { ...previous };

        for (const mode of [
          'numeratorOrdinary',
          'denominatorOrdinary',
          'numeratorPower',
          'denominatorPower'
        ]) {
          next[mode] = {
            ...APPROVED_CALIBRATIONS_20261205[mode]
          };
        }

        return next;
      });

      localStorage.setItem(key, 'done');
    } catch (error) {
      console.error('Approved calibration:', error);
    }
  }, [calibrationReady]);


  // APPROVED_CALIBRATION_20261205_1644_V1
  // Apply all 328 approved profiles once.
  useEffect(() => {
    if (!calibrationReady) return;

    const marker =
      '288-approved-calibration-20261205-1644-v1';

    try {
      if (localStorage.getItem(marker) === 'done') return;

      setCalibration(previous => ({
        ...previous,
        numeratorOrdinary: {
          ...APPROVED_CALIBRATIONS_20261205.numeratorOrdinary
        },
        denominatorOrdinary: {
          ...APPROVED_CALIBRATIONS_20261205.denominatorOrdinary
        },
        numeratorPower: {
          ...APPROVED_CALIBRATIONS_20261205.numeratorPower
        },
        denominatorPower: {
          ...APPROVED_CALIBRATIONS_20261205.denominatorPower
        }
      }));

      localStorage.setItem(marker, 'done');
    } catch (error) {
      console.error(
        'Latest approved calibration migration:',
        error
      );
    }
  }, [calibrationReady]);


  // APPROVED_CALIBRATION_20261205_1730_V1
  useEffect(() => {
    if (!calibrationReady) return;

    const migrationKey =
      '288-approved-calibration-20261205-1730-v1';

    try {
      if (localStorage.getItem(migrationKey) === 'done') {
        return;
      }

      setCalibration(previous => ({
        ...previous,
        numeratorOrdinary: {
          ...APPROVED_CALIBRATIONS_20261205.numeratorOrdinary
        },
        denominatorOrdinary: {
          ...APPROVED_CALIBRATIONS_20261205.denominatorOrdinary
        },
        numeratorPower: {
          ...APPROVED_CALIBRATIONS_20261205.numeratorPower
        },
        denominatorPower: {
          ...APPROVED_CALIBRATIONS_20261205.denominatorPower
        }
      }));

      setCalibrationPinkDistance(
        APPROVED_CALIBRATIONS_20261205
          .__visualCalibration.pinkAbovePx
      );

      localStorage.setItem(migrationKey, 'done');
    } catch (error) {
      console.error(
        'Latest calibration migration failed:',
        error
      );
    }
  }, [calibrationReady]);


  // APPROVED_CALIBRATION_20261205_1747_V1
  useEffect(() => {
    if (!calibrationReady) return;

    const migrationKey =
      '288-approved-calibration-20261205-1747-v1';

    try {
      if (localStorage.getItem(migrationKey) === 'done') {
        return;
      }

      setCalibration(previous => ({
        ...previous,
        numeratorOrdinary: {
          ...APPROVED_CALIBRATIONS_20261205.numeratorOrdinary
        },
        denominatorOrdinary: {
          ...APPROVED_CALIBRATIONS_20261205.denominatorOrdinary
        },
        numeratorPower: {
          ...APPROVED_CALIBRATIONS_20261205.numeratorPower
        },
        denominatorPower: {
          ...APPROVED_CALIBRATIONS_20261205.denominatorPower
        }
      }));

      setCalibrationPinkDistance(
        APPROVED_CALIBRATIONS_20261205
          .__visualCalibration.pinkAbovePx
      );

      localStorage.setItem(migrationKey, 'done');
    } catch (error) {
      console.error(
        'Approved calibration migration failed:',
        error
      );
    }
  }, [calibrationReady]);


  // Install the December 16 approved calibration once.
  // Subsequent user adjustments remain persistent.
  useEffect(() => {
    if (!calibrationReady) return;

    const key =
      '288-approved-calibration-20261216-210600-v1';

    try {
      if (localStorage.getItem(key) === 'done') return;

      setCalibration(
        normalizeCalibrationProfiles(
          APPROVED_CALIBRATIONS_20261205
        )
      );

      const visual =
        APPROVED_CALIBRATIONS_20261205.__visualCalibration;

      setCalibrationGuideDistance(
        visual.guideSeparationPx
      );

      setCalibrationYellowDistance(
        visual.yellowBelowPx
      );

      setCalibrationPinkDistance(
        visual.pinkAbovePx
      );

      localStorage.setItem(key, 'done');
    } catch (error) {
      console.error(
        'December 16 calibration installation:',
        error
      );
    }
  }, [calibrationReady]);

  const adjustSymbol = (axis, value) => {
    setCalibration(previous => ({
      ...previous,
      [calibrationMode]: {
        ...previous[calibrationMode],
        [calibrationToken]: {
          ...previous[calibrationMode]?.[calibrationToken],
          [axis]: value
        }
      }
    }));
  };

  const getCompleteCalibrationExport = () => ({
    ...calibration,
    __visualCalibration: {
      guideSeparationPx: calibrationGuideDistance,
      yellowBelowPx: calibrationYellowDistance,
      pinkAbovePx: calibrationPinkDistance,
      denominatorShift: { ...denominatorShift }
    }
  });

  const copyAllCalibration = () => {
    const contents = JSON.stringify(
      getCompleteCalibrationExport(),
      null,
      2
    );

    navigator.clipboard.writeText(contents)
      .then(() => setCalibrationMessage(
        'All calibration settings copied to clipboard.'
      ))
      .catch(() => setCalibrationMessage(
        'Clipboard access failed. Use the JSON shown below.'
      ));
  };

  const restoreCalibration = () => {
    try {
      const parsed = JSON.parse(calibrationImport);
      const restored = normalizeCalibrationProfiles(parsed);

      setCalibration(restored);

      const pink = parsed.__visualCalibration?.pinkAbovePx;

      if (
        typeof pink === 'number' &&
        Number.isFinite(pink) &&
        pink >= 0 &&
        pink <= 30
      ) {
        setCalibrationPinkDistance(pink);
      }


      const yellow = Number(
        parsed.__visualCalibration?.yellowBelowPx
      );

      if (
        Number.isFinite(yellow) &&
        yellow >= 0 &&
        yellow <= 40
      ) {
        setCalibrationYellowDistance(yellow);
      }


      setCalibrationMessage('Calibration settings restored.');
    } catch (error) {
      setCalibrationMessage(
        'Restore failed: ' + error.message
      );
    }
  };

  // Recipes 1–14 have been visually reviewed and approved.
  // There are two locks per recipe: left and right.
  const [permissions, setPermissions] = useState(() =>
    Object.fromEntries(
      Array.from({ length: 14 }, (_, index) => [
        String(index + 1),
        { left: true, right: true }
      ])
    )
  );

  const [ready, setReady] = useState(false);
  const [showPatterns, setShowPatterns] = useState(true);

  const storageKey = '288-symmetry-side-locks-v7';

  // SAVED_SIDE_LOCK_DEFAULTS_V1
  // Separate approved defaults from live card lock changes.
  const lockDefaultsKey =
    '288-symmetry-approved-side-lock-defaults-v1';

  const [hasSavedLockDefaults, setHasSavedLockDefaults] =
    useState(false);

  const [lockDefaultMessage, setLockDefaultMessage] =
    useState('');

  const normalizeLockDefaults = record => {
    if (
      !record ||
      typeof record !== 'object' ||
      Array.isArray(record)
    ) {
      throw new Error('Invalid lock defaults JSON.');
    }

    return Object.fromEntries(
      Array.from({ length: 288 }, (_, index) => {
        const number = String(index + 1);
        const entry = record[number] || {};

        return [
          number,
          {
            left: entry.left === true,
            right: entry.right === true
          }
        ];
      })
    );
  };


  useEffect(() => {
    const approved = Object.fromEntries(
      Array.from({ length: 14 }, (_, index) => [
        String(index + 1),
        { left: true, right: true }
      ])
    );

    try {
      const versions = [
        ['v7', storageKey],
        ['v6', '288-symmetry-side-locks-v6'],
        ['v5', '288-symmetry-side-locks-v5'],
        ['v4', '288-symmetry-side-locks-v4']
      ];

      let saved = null;
      let version = null;

      for (const [candidateVersion, candidateKey]
        of versions) {
        const candidate = localStorage.getItem(candidateKey);
        if (candidate !== null) {
          saved = candidate;
          version = candidateVersion;
          break;
        }
      }

      const stored = saved ? JSON.parse(saved) : {};

      if (
        !stored ||
        typeof stored !== 'object' ||
        Array.isArray(stored)
      ) {
        throw new Error('Invalid saved lock record.');
      }

      const mapping =
        version === 'v6'
          ? VERIFIED_POSTER_ORDER.v6ToFinal
          : version === 'v5' || version === 'v4'
            ? VERIFIED_POSTER_ORDER.v5ToFinal
            : null;

      const migrated = {};

      for (const [number, value] of
        Object.entries(stored)) {
        const destination = mapping
          ? mapping[number]
          : number;

        if (
          destination === undefined ||
          !Number.isInteger(Number(destination)) ||
          Number(destination) < 1 ||
          Number(destination) > 288
        ) {
          throw new Error(
            'Cannot migrate lock for recipe ' + number
          );
        }

        const targetNumber = String(destination);

        if (targetNumber in migrated) {
          throw new Error(
            'Duplicate migrated lock: ' + targetNumber
          );
        }

        migrated[targetNumber] = value;
      }

      // APPROVED_17_UNLOCKED_SIDES_V1
      const siteDefaultsMigrationKey =
        '288-approved-side-locks-17-open-v1';

      if (
        localStorage.getItem(siteDefaultsMigrationKey)
        !== 'done'
      ) {
        localStorage.setItem(
          lockDefaultsKey,
          JSON.stringify(APPROVED_SIDE_LOCK_DEFAULTS)
        );
        localStorage.setItem(
          siteDefaultsMigrationKey,
          'done'
        );
      }

      const savedDefaultsText =
        localStorage.getItem(lockDefaultsKey);

      if (savedDefaultsText !== null) {
        const defaults = normalizeLockDefaults(
          JSON.parse(savedDefaultsText)
        );

        setPermissions(defaults);
        setHasSavedLockDefaults(true);
      } else {
        setPermissions(
          version === null || version === 'v4'
            ? { ...migrated, ...approved }
            : migrated
        );
        setHasSavedLockDefaults(false);
      }

      setReady(true);
    } catch (error) {
      console.error(
        'Poster lock migration failed; prior saved '
        + 'locks have not been overwritten:',
        error
      );
      setReady(false);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        storageKey, JSON.stringify(permissions)
      );
    } catch {}
  }, [permissions, storageKey, ready]);

  const audit = useMemo(
    () => analyze(recipes),
    [recipes]
  );

  const byColumn = useMemo(() => {
    const result = {};
    for (let col = 1; col <= 8; col++) {
      result[col] = recipes.filter(
        r => Number(r.column) === col
      );
    }
    return result;
  }, [recipes]);


  const isLocked = (recipe, side) =>
    permissions[String(recipe.recipe_number)]?.[side] === true;

  const allowed = recipe => [
    ...(!isLocked(recipe, 'left')
      ? ['external_geometry', 'external_boundary']
      : []),
    ...(!isLocked(recipe, 'right')
      ? ['inversion_geometry', 'root_transform']
      : [])
  ];

  const setSideLock = (recipe, side, value) => {
    setPermissions(previous => ({
      ...previous,
      [String(recipe.recipe_number)]: {
        ...(previous[String(recipe.recipe_number)] || {}),
        [side]: value
      }
    }));
  };

  // Save an exact 288-card snapshot, including unlocked sides.
  const saveCurrentLocksAsDefault = () => {
    try {
      const defaults = normalizeLockDefaults(permissions);

      localStorage.setItem(
        lockDefaultsKey,
        JSON.stringify(defaults)
      );

      setHasSavedLockDefaults(true);
      setLockDefaultMessage(
        'All 576 left/right lock states saved as defaults.'
      );
    } catch (error) {
      setLockDefaultMessage(
        'Could not save defaults: ' + error.message
      );
    }
  };

  const restoreSavedLockDefaults = () => {
    try {
      const saved = localStorage.getItem(lockDefaultsKey);

      if (saved === null) {
        throw new Error('No saved defaults found.');
      }

      const defaults = normalizeLockDefaults(
        JSON.parse(saved)
      );

      setPermissions(defaults);
      setLockDefaultMessage(
        'Saved defaults restored to all 288 cards.'
      );
    } catch (error) {
      setLockDefaultMessage(
        'Could not restore defaults: ' + error.message
      );
    }
  };

  const copySavedLockDefaults = async () => {
    try {
      const saved = localStorage.getItem(lockDefaultsKey);

      if (saved === null) {
        throw new Error('Save defaults first.');
      }

      const defaults = normalizeLockDefaults(
        JSON.parse(saved)
      );

      await navigator.clipboard.writeText(
        JSON.stringify(defaults, null, 2)
      );

      setLockDefaultMessage(
        'Default lock configuration copied to clipboard.'
      );
    } catch (error) {
      setLockDefaultMessage(
        'Could not copy defaults: ' + error.message
      );
    }
  };

  const lockEverything = () => {
    setPermissions(Object.fromEntries(
      recipes.map(recipe => [
        String(recipe.recipe_number),
        { left: true, right: true }
      ])
    ));
  };

  const unlockAll = () => {
    setPermissions({});
  };

  const lockColumnThree = () => {
    setPermissions(previous => ({
      ...previous,
      ...Object.fromEntries(
        recipes
          .filter(recipe => String(recipe.column) === '3')
          .map(recipe => [
            String(recipe.recipe_number),
            { left: true, right: true }
          ])
      )
    }));
  };

  const selectedRecipe = recipes.find(
    r => r.recipe_number === selected
  );

  const displayedRootAction = selectedRecipe
    ? (
        rootActionPreviews[String(selectedRecipe.recipe_number)]
        || selectedRecipe.root_transform
      )
    : null;

  const displayedRootActionId = displayedRootAction
    ? (
        String(displayedRootAction.id) +
        (
          displayedRootAction.power != null
            ? `^${displayedRootAction.power}`
            : ''
        )
      )
    : '';

  useEffect(() => {
    setRootMenuOpen(false);
  }, [selected]);

  useEffect(() => {
    if (!rootMenuOpen) return;

    const handleOutsidePointer = event => {
      if (
        rootActionFieldRef.current &&
        !rootActionFieldRef.current.contains(event.target)
      ) {
        setRootMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointer);

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsidePointer
      );
    };
  }, [rootMenuOpen]);

  useEffect(() => {
    if (selected === null) return;

    const handleEscape = event => {
      if (event.key === 'Escape') setSelected(null);
    };

    window.addEventListener('keydown', handleEscape);

    return () =>
      window.removeEventListener('keydown', handleEscape);
  }, [selected]);

  const lockedCount = recipes.filter(
    r => allowed(r).length === 0
  ).length;

  const editableLayers = recipes.reduce(
    (sum, r) =>
      sum +
      (isLocked(r, 'left') ? 0 : 1) +
      (isLocked(r, 'right') ? 0 : 1),
    0
  );

  const format = n => n.toLocaleString('en-US');

  return (
    <main data-symmetry-page="inner" className={styles.page}>
      <ExplorerHeader
        view="engine"
        section="permissions"
        description="Fixed reference geometry, controlled search permissions, and system-wide structural analysis."
      >
        <div style={{
          color: '#a4b4ca',
          font: '12px/1.8 monospace',
          textAlign: 'right'
        }}>
          <div>Source: {snapshot.source}</div>
          <div>Snapshot: {snapshot.sha256.slice(0, 12)}</div>
          <div>Original recipes: unchanged</div>
        </div>
      </ExplorerHeader>

      <section className={styles.metrics}>
        <div className={styles.metric}>
          <span>Imported equations</span>
          <strong>{recipes.length}</strong>
        </div>
        <div className={styles.metric}>
          <span>Fully locked equations</span>
          <strong>{lockedCount}</strong>
        </div>
        <div className={styles.metric}>
          <span>Unlocked layers</span>
          <strong>{editableLayers}</strong>
        </div>
        <div className={styles.metric}>
          <span>Shared structural patterns</span>
          <strong>{audit.repeated}</strong>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Search permissions</h2>
            <p className={styles.muted}>
              Select a slot to inspect its complete equation
              and approve either side independently.
            </p>
          </div>
          
        </div>

        {/* SAVED_SIDE_LOCK_DEFAULTS_V1 controls */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '14px'
          }}
        >
          {/* LOCK_EVERYTHING_MAIN_BUTTON_V1 */}
          <button
            type="button"
            onClick={lockEverything}
            disabled={!ready}
          >
            Lock Everything
          </button>

          <button
            type="button"
            onClick={saveCurrentLocksAsDefault}
            disabled={!ready}
          >
            Save current locks as default
          </button>

          <button
            type="button"
            onClick={restoreSavedLockDefaults}
            disabled={!ready || !hasSavedLockDefaults}
          >
            Restore saved defaults
          </button>

          <button
            type="button"
            onClick={copySavedLockDefaults}
            disabled={!ready || !hasSavedLockDefaults}
          >
            Copy default locks JSON
          </button>
        </div>

        {lockDefaultMessage && (
          <p
            role="status"
            className={styles.muted}
            style={{ marginBottom: '14px' }}
          >
            {lockDefaultMessage}
          </p>
        )}

        <div className={styles.matrixScroll}>
          <div className={styles.matrix}>
            <div className={styles.corner}>Slot</div>
            {Array.from({length: 8}, (_, i) => (
              <div
                key={i}
                className={styles.columnHead}
              >
                Column {i + 1}

              </div>
            ))}

            {Array.from({length: 36}, (_, row) => (
              <div key={'row-' + row} className={styles.matrixRow}>
                <div className={styles.rowNumber}>
                  {row + 1}
                </div>

                {Array.from({length: 8}, (_, col) => {
                  const recipe = byColumn[col + 1][row];
                  const locked = allowed(recipe).length === 0;
                  const active =
                    selected === recipe.recipe_number;

                  return (
                    <button
                      key={recipe.recipe_number}
                      title={`${recipe.recipe_number}: ${recipe.display_name}`}
                      className={[
                        styles.slot,
                        locked ? styles.locked : '',
                        active ? styles.active : ''
                      ].join(' ')}
                      onClick={() =>
                        setSelected(recipe.recipe_number)
                      }
                    >
                      <span className={styles.slotNumber}>
                        {String(recipe.recipe_number)
                          .padStart(3, '0')}
                      </span>
                      <span className={styles.slotName}>
                        <ConstantSlotSymbol recipe={recipe} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedRecipe && createPortal(
        <div
          className={styles.recipeBackdrop}
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setCalibrationOpen(false);
              setSelected(null);
            }
          }}
        >
          <SvgCalibrationProvider
            offsets={calibration}
            denominatorShift={denominatorShift}
          >
          <section
            className={styles.recipeDialog}
            
            
            role="dialog"
            aria-modal="true"
            aria-label={
              'Recipe ' + selectedRecipe.recipe_number +
              ': ' + selectedRecipe.display_name
            }
          >
            <header className={styles.recipeDialogHeader}>
              <div>
                <small>
                  RECIPE {selectedRecipe.recipe_number}
                  {' · COLUMN '}{selectedRecipe.column}
                  {' · ISLAND '}{selectedRecipe.island}
                </small>
                <h2>{selectedRecipe.display_name}</h2>
                <p className={styles.islandConstantHeading}>
                  <ConstantSlotSymbol
                    recipe={selectedRecipe}
                  />
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <button
                  type="button"
                  aria-label="Open mathematical symbol calibration"
                  title="Mathematical symbol calibration"
                  className={styles.calibrationGearButton}
                  onClick={() => setCalibrationOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/>
              <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-1.88 1.88-.06-.06A1.7 1.7 0 0 0 16 18.4a1.7 1.7 0 0 0-1 1.56V20h-2.66v-.04a1.7 1.7 0 0 0-1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06-1.88-1.88.06-.06A1.7 1.7 0 0 0 7.93 15a1.7 1.7 0 0 0-1.56-1H6.3v-2.66h.07a1.7 1.7 0 0 0 1.56-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06 1.88-1.88.06.06A1.7 1.7 0 0 0 11.34 6a1.7 1.7 0 0 0 1-1.56V4.4H15v.04A1.7 1.7 0 0 0 16 6a1.7 1.7 0 0 0 1.87-.34l.06-.06 1.88 1.88-.06.06a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.56 1h.07v2.66h-.07A1.7 1.7 0 0 0 19.4 15Z"
                transform="translate(-1.33 -0.2)"/>
            </svg>
                </button>

                <button
                  type="button"
                  aria-label="Close popup"
                  onClick={() => {
                    setCalibrationOpen(false);
                    setSelected(null);
                  }}
                >
                  ×
                </button>
              </div>
            </header>

            <div
              className={styles.recipeSides}
              style={{ position: 'relative' }}
            >
              {numericalResults[String(selectedRecipe.constant_id)]?.inversion_display && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    bottom: 'calc(100% + 8px)',
                    color: '#aec9e3',
                    fontSize: '20px',
                    fontFamily: '"Times New Roman", Times, serif',
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                    textAlign: 'right'
                  }}
                >
                  Inversion number:{' '}
                  {numericalResults[String(selectedRecipe.constant_id)].inversion_display.replace(/^-/, '−')}
                </div>
              )}
              {[
                {
                  id: 'left',
                  title: 'Left side',
                  fields: [
                    ['external_geometry', 'External geometry'],
                    ['external_boundary', 'External boundary']
                  ]
                },
                {
                  id: 'right',
                  title: 'Right side',
                  fields: [
                    ['inversion_geometry', 'Inversion geometry'],
                    ['root_transform', 'Root action']
                  ]
                }
              ].map(side => (
                <div className={styles.recipeSide} key={side.id}>
                  <div className={styles.recipeSideHeader}>
                    <h3>{side.title}</h3>

                    <button
                      type="button"
                      className={styles.padlockButton}
                      aria-pressed={isLocked(selectedRecipe, side.id)}
                      aria-label={
                        isLocked(selectedRecipe, side.id)
                          ? `Unlock ${side.title.toLowerCase()}`
                          : `Lock ${side.title.toLowerCase()} as correct`
                      }
                      title={
                        isLocked(selectedRecipe, side.id)
                          ? 'Unlock this side'
                          : 'Lock this side as correct'
                      }
                      onClick={() => setSideLock(
                        selectedRecipe,
                        side.id,
                        !isLocked(selectedRecipe, side.id)
                      )}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect
                          x="5"
                          y="10"
                          width="14"
                          height="11"
                          rx="2"
                        />
                        {isLocked(selectedRecipe, side.id)
                          ? <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                          : <path d="M8 10V7a4 4 0 0 1 7.5-2" />}
                      </svg>
                    </button>
                  </div>

                  {side.fields.map(([key, label]) => (
                    <div
                      className={[
                        styles.recipeField,
                        String(selectedRecipe.column) === '1' &&
                        String(selectedRecipe.island) === '1' &&
                        key === 'inversion_geometry'
                          ? styles.islandInversionField
                          : ''
                      ].filter(Boolean).join(' ')}
                      key={key}
                      ref={
                        key === 'root_transform'
                          ? rootActionFieldRef
                          : undefined
                      }
                      style={
                        key === 'root_transform'
                          ? { position: 'relative' }
                          : undefined
                      }
                    >
                      <h4>{label}</h4>
                      <div className={styles.mathReadout}>
                        {key === 'root_transform' ? (
                          <button
                            type="button"
                            aria-label="Show allowed root actions"
                            aria-haspopup="listbox"
                            aria-expanded={rootMenuOpen}
                            onClick={() =>
                              setRootMenuOpen(open => !open)
                            }
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '100%',
                              height: '100%',
                              minHeight: '100%',
                              padding: 0,
                              margin: 0,
                              border: 'none',
                              borderRadius: 0,
                              background: 'transparent',
                              boxShadow: 'none',
                              outline: 'none',
                              color: 'inherit',
                              font: 'inherit',
                              cursor: 'pointer'
                            }}
                          >
                            <span
                              className={styles.recipeMathExpression}
                              data-calibrated-equation="root_transform"
                            >
                              <RecipeInline
                                value={displayedRootAction}
                                kind="root_transform"
                              />
                            </span>
                          </button>
                        ) : (
                          <span
                            className={styles.recipeMathExpression}
                            data-calibrated-equation={key}
                          >
                            <RecipeInline
                              value={selectedRecipe[key]}
                              kind={key}
                            />
                          </span>
                        )}
                      </div>

                      {key === 'root_transform' && rootMenuOpen && (
                        <div
                          role="listbox"
                          aria-label="Allowed root actions"
                          style={{
                            position: 'absolute',
                            top: 'calc(100% + 4px)',
                            right: 0,
                            width: '100%',
                            minWidth: 0,
                            boxSizing: 'border-box',
                            padding: '6px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            background: '#101b2b',
                            border: '1px solid #6884a4',
                            borderRadius: '8px',
                            boxShadow: '0 14px 35px rgba(0,0,0,0.5)',
                            zIndex: 100,
                            maxHeight: '300px',
                            overflowY: 'auto'
                          }}
                        >
                          {(
                            COLUMN_ROOT_OPTIONS[
                              String(selectedRecipe.column)
                            ] || []
                          ).map(({ token, power }) => {
                            const actionId = `${token}^${power}`;
                            const active =
                              actionId === displayedRootActionId;
                            const locked =
                              isLocked(selectedRecipe, 'right');

                            return (
                              <button
                                type="button"
                                role="option"
                                aria-selected={active}
                                disabled={locked && !active}
                                key={actionId}
                                title={
                                  locked
                                    ? 'Unlock the right side to preview another action'
                                    : active
                                      ? 'Currently selected'
                                      : 'Preview this root action'
                                }
                                onClick={() => {
                                  if (!locked) {
                                    setRootActionPreviews(previous => ({
                                      ...previous,
                                      [String(selectedRecipe.recipe_number)]: {
                                        id: actionId
                                      }
                                    }));
                                  }
                                  setRootMenuOpen(false);
                                }}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  minHeight: '54px',
                                  width: '100%',
                                  padding: '8px',
                                  color: active ? '#ffffff' : '#bcd0e6',
                                  background: active
                                    ? 'linear-gradient(180deg, rgba(112,116,124,0.45) 0%, rgba(44,47,54,0.62) 48%, rgba(14,16,21,0.76) 100%)'
                                    : 'rgba(7,14,24,0.65)',
                                  border: active
                                    ? '1px solid rgba(220,225,232,0.88)'
                                    : '1px solid #344b64',
                                  boxShadow: active
                                    ? 'inset 0 1px 0 rgba(255,255,255,0.31), inset 0 -1px 0 rgba(0,0,0,0.45), 0 0 9px rgba(222,227,235,0.14)'
                                    : 'none',
                                  backdropFilter: active
                                    ? 'blur(8px)'
                                    : 'none',
                                  WebkitBackdropFilter: active
                                    ? 'blur(8px)'
                                    : 'none',
                                  borderRadius: '5px',
                                  cursor: locked
                                    ? 'default'
                                    : 'pointer',
                                  opacity: locked && !active ? 0.7 : 1
                                }}
                              >
                                <span
                                  className={styles.recipeMathExpression}
                                >
                                  <RecipeInline
                                    value={{ id: actionId }}
                                    kind="root_transform"
                                  />
                                </span>

                              </button>
                            );
                          })}
                          {!isLocked(selectedRecipe, 'right') &&
                           displayedRootActionId !== (
                             String(selectedRecipe.root_transform.id) +
                             (
                               selectedRecipe.root_transform.power != null
                                 ? `^${selectedRecipe.root_transform.power}`
                                 : ''
                             )
                           ) && (
                            <button
                              type="button"
                              onClick={() => {
                                setRootActionPreviews(previous => {
                                  const next = { ...previous };
                                  delete next[
                                    String(selectedRecipe.recipe_number)
                                  ];
                                  return next;
                                });
                                setRootMenuOpen(false);
                              }}
                              style={{
                                background: 'transparent',
                                color: '#bcd0e6',
                                border: 'none',
                                padding: '8px',
                                cursor: 'pointer'
                              }}
                            >
                              Restore original action
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>


            {selectedRecipe.combine &&
             !['+', '-'].includes(selectedRecipe.combine) && (
              <p className={styles.compositionWarning}>
                Nonstandard combination rule:
                {' '}{selectedRecipe.combine}.
                Verify against the imported recipe before
                approving this expression.
              </p>
            )}






            


            


            <div className={styles.recipeDetails}>
              <div
                className={styles.recipeDetailsColumns}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)',
                  gap: '24px',
                  alignItems: 'start',
                  width: '100%'
                }}
              >
                <div
                  className={styles.recipeDetailsPrimary}
                  style={{
                    gridColumn: '1',
                    minWidth: 0
                  }}
                >
                  <h3>Equation information</h3>

              <p>
                <strong>Dimensions:</strong>{' '}
                {formatDimensionNames(selectedRecipe.dimension)}
              </p>

              <p>
                <strong>Combination:</strong>{' '}
                {selectedRecipe.combine || 'default'}
              </p>

              <p>
                <strong>Reference type:</strong>{' '}
                {selectedRecipe.expected_kind || '—'}
              </p>

              <details>
                <summary>Complete imported recipe</summary>
                <pre>{JSON.stringify(
                  selectedRecipe,
                  null,
                  2
                )}</pre>
              </details>
                </div>
                <NumericalComparison
                  recipe={selectedRecipe}
                  numericalResults={numericalResults}
                  numericalError={numericalError}
                />
              </div>

            </div>
          </section>

          {calibrationOpen && (
            <div
              role="presentation"
              onMouseDown={event => {
                if (event.target === event.currentTarget) {
                  setCalibrationOpen(false);
                }
              }}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 100001,
                padding: '16px',
                boxSizing: 'border-box',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'rgba(0,0,0,0.78)'
              }}
            >
              <section
                className={styles.recipeDialog}
                role="dialog"
                aria-modal="true"
                aria-label="Mathematical symbol calibration"
                style={{
                  width: 'min(1500px, 100%)',
                  maxWidth: 'none',
                  maxHeight: 'calc(100dvh - 32px)',
                  overflowY: 'auto'
                }}
              >
                <header className={styles.recipeDialogHeader}>
                  <div>
                    <h2>Mathematical symbol calibration</h2>
                  </div>

                  <button
                    type="button"
                    aria-label="Close calibration popup"
                    onClick={() => setCalibrationOpen(false)}
                  >
                    ×
                  </button>
                </header>

            <div ref={calibrationPanelRef}
              className={styles.svgCalibrationPanel}
              onKeyDown={event =>
{
                const key = event.key;

                if (![
                  'ArrowUp',
                  'ArrowDown',
                  'ArrowLeft',
                  'ArrowRight'
                ].includes(key)) return;

                // Preserve keyboard operation of sliders,
                // select menus, and text inputs.
                if (event.target.closest?.(
                  'input, select, textarea, [contenteditable="true"]'
                )) return;

                // Only handle focused practice fractions
                // and the SVG/Power toggle.
                const inPractice = event.target.closest?.(
                  `.${styles.recipeMathExpression}`
                );

                const inToggle = event.target.closest?.(
                  '[data-calibration-arrow-toggle]'
                );

                if (!inPractice && !inToggle) return;

                const editingPower =
                  calibrationEditTarget === 'power';

                if (
                  editingPower &&
                  !calibrationMode.endsWith('Power')
                ) return;

                event.preventDefault();

                const vertical =
                  key === 'ArrowUp' ||
                  key === 'ArrowDown';

                const axis = editingPower
                  ? (vertical ? 'powerY' : 'powerX')
                  : (vertical ? 'y' : 'x');

                const direction =
                  key === 'ArrowDown' ||
                  key === 'ArrowRight'
                    ? 1
                    : -1;

                setCalibration(previous => {
                  const current = Number(
                    previous[calibrationMode]?.[
                      calibrationToken
                    ]?.[axis] ?? 0
                  );

                  // Keep three-decimal legacy values intact
                  // when advancing by a tenth.
                  const next = Math.max(
                    -12,
                    Math.min(
                      12,
                      Math.round(
                        (current + direction * 0.1) * 1000
                      ) / 1000
                    )
                  );

                  return {
                    ...previous,
                    [calibrationMode]: {
                      ...previous[calibrationMode],
                      [calibrationToken]: {
                        ...previous[calibrationMode]?.[
                          calibrationToken
                        ],
                        [axis]: next
                      }
                    }
                  };
                });
              }}
              style={{
                '--calibration-guide-distance-px':
                  calibrationGuideDistance,
                '--calibration-yellow-distance-px': calibrationYellowDistance,
                '--calibration-yellow-distance-length':
                  `${calibrationYellowDistance}px`,
                '--calibration-green-distance-length':
                  `${calibrationGuideDistance}px`,
                '--calibration-pink-distance':
                  `${calibrationPinkDistance}px`
              }}
            >

              
              {/* TEMP_GREEN_GUIDE_SLIDER_V2 */}
              <div
                style={{
                  display: 'grid',
                  gap: '10px',
                  padding: '12px 14px',
                  marginBottom: '20px',
                  border: '1px solid #405168',
                  borderRadius: '7px'
                }}
              >
                <label
                  htmlFor="calibration-guide-separation-v2"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px'
                  }}
                >
                  <span>Green baseline separation</span>
                  <output
                    style={{
                      fontVariantNumeric: 'tabular-nums'
                    }}
                  >
                    {calibrationGuideDistance.toFixed(1)}
                    {' px each side'}
                  </output>
                </label>

                <input
                  id="calibration-guide-separation-v2"
                  type="range"
                  min="0"
                  max="30"
                  step="0.5"
                  value={calibrationGuideDistance}
                  onChange={event =>
                    setCalibrationGuideDistance(
                      Number(event.target.value)
                    )
                  }
                  style={{
                    width: '100%',
                    margin: 0,
                    cursor: 'pointer',
                    accentColor: '#59d68a'
                  }}
                />

                <div
                  style={{
                    display: 'grid',
                    gap: '8px',
                    marginTop: '12px'
                  }}
                >
                  <label
                    htmlFor="calibration-yellow-distance"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px'
                    }}
                  >
                    <span>Yellow line below divisor</span>
                    <output>
                      {calibrationYellowDistance.toFixed(1)}
                      {' px below'}
                    </output>
                  </label>

                  <input
                    id="calibration-yellow-distance"
                    type="range"
                    min="0"
                    max="40"
                    step="0.5"
                    value={calibrationYellowDistance}
                    onChange={event =>
                      setCalibrationYellowDistance(
                        Number(event.target.value)
                      )
                    }
                    style={{
                      width: '100%',
                      margin: 0,
                      cursor: 'pointer',
                      accentColor: '#e6c44f'
                    }}
                  />
                </div>


                                <span
                  style={{
                    color: '#aab9ca',
                    fontSize: '13px'
                  }}
                >
                  Both green lines move equally in opposite
                  directions from each fraction bar.
                  Zero places both lines on the bar.
                </span>
              </div>

                <div
                  style={{
                    display: 'grid',
                    gap: '18px',
                    marginTop: '14px',
                    marginBottom: '20px',
                    minWidth: 0
                  }}
                >
                  {[
                    {
                      title: 'Without powers',
                      powered: false
                    },
                    {
                      title: 'With powers',
                      powered: true
                    }
                  ].map(practice => (
                    <div key={practice.title}>
                      <div
                        style={{
                          color: '#bdc9d8',
                          fontSize: '16px',
                          marginBottom: '10px'
                        }}
                      >
                        {practice.title}
                      </div>

                      <div
                        data-calibration-powered={
                          practice.powered ? 'true' : 'false'
                        }
                        data-calibration-practice-scroll
                        onScroll={event => {
                          const element = event.currentTarget;
                          const maximum = Math.max(
                            0,
                            element.scrollWidth - element.clientWidth
                          );

                          const percentage = maximum
                            ? element.scrollLeft / maximum * 100
                            : 0;

                          setCalibrationHorizontalView(percentage);

                          calibrationPanelRef.current
                            ?.querySelectorAll(
                              '[data-calibration-practice-scroll]'
                            )
                            .forEach(other => {
                              if (other === element) return;

                              const otherMaximum = Math.max(
                                0,
                                other.scrollWidth - other.clientWidth
                              );

                              const destination =
                                otherMaximum * percentage / 100;

                              if (
                                Math.abs(
                                  other.scrollLeft - destination
                                ) > 1
                              ) {
                                other.scrollLeft = destination;
                              }
                            });
                        }}
                        style={{
                          overflowX: 'auto',
                          overflowY: 'hidden',
                          width: '100%',
                          boxSizing: 'border-box',
                          padding: '28px 12px',
                          background: 'rgba(8,13,21,0.34)',
                          border: '1px solid rgba(130,145,161,0.30)',
                          borderRadius: '6px'
                        }}
                      >
                        <div
                          className={styles.recipeMathExpression}
                          tabIndex={-1}
                          onClick={event => {
                            const factor = event.target?.closest?.(
                              '[data-calibration-token]'
                            );

                            if (
                              !factor ||
                              !event.currentTarget.contains(factor)
                            ) return;

                            const token =
                              factor.getAttribute(
                                'data-calibration-token'
                              );

                            const mode =
                              factor.getAttribute(
                                'data-calibration-mode'
                              );

                            if (
                              !token ||
                              !CALIBRATION_MODES.some(
                                ([key]) => key === mode
                              )
                            ) return;

                            setCalibrationMode(mode);
                            setCalibrationToken(token);
                            event.currentTarget.focus({
                              preventScroll: true
                            });
                          }}
                          style={{
                            display: 'grid',
                            gap: '20px',
                            justifyItems: 'start',
                            alignItems: 'center',
                            width: 'max-content',
                            minWidth: '100%',
                            padding: '12px 0'
                          }}
                        >
                          {Array.from({ length: 3 }, (_, line) => {
                            const count = Math.ceil(
                              allCalibrationDisplayTokens.length / 3
                            );
                            const rowTokens = allCalibrationDisplayTokens.slice(
                              line * count,
                              (line + 1) * count
                            );

                            return (
                              <div
                                key={line}
                                style={{ width: 'max-content' }}
                              >
                                <RecipeInline
                                  kind="external_geometry"
                                  value={{
                                    numerator: rowTokens.map(token =>
                                      practice.powered
                                        ? `${token}^2`
                                        : token
                                    ),
                                    denominator: rowTokens.map(token =>
                                      practice.powered
                                        ? `${token}^2`
                                        : token
                                    )
                                  }}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>


                      {/* PINK_SLIDER_BELOW_POWER_FRACTIONS_V1 */}
                      {practice.powered && (
                        <div
                          style={{
                            marginTop: '16px',
                            marginBottom: '8px'
                          }}
                        >
                          {/* Pink guides apply only to powered fractions. */}
                <div
                  style={{
                    display: 'grid',
                    gap: '8px',
                    marginTop: '12px'
                  }}
                >
                  <label
                    htmlFor="calibration-pink-distance"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '16px'
                    }}
                  >
                    <span>
                      Pink power-line separation
                    </span>
                    <output>
                      {calibrationPinkDistance.toFixed(1)}
                      {' px above each reference'}
                    </output>
                  </label>

                  <input
                    id="calibration-pink-distance"
                    type="range"
                    min="0"
                    max="30"
                    step="0.5"
                    value={calibrationPinkDistance}
                    onChange={event =>
                      setCalibrationPinkDistance(
                        Number(event.target.value)
                      )
                    }
                    style={{
                      width: '100%',
                      margin: 0,
                      cursor: 'pointer',
                      accentColor: '#ed92c5'
                    }}
                  />
                </div>
                        </div>
                      )}

                      {!practice.powered && (
                        <div
                          style={{
                            display: 'grid',
                            gap: '12px',
                            marginTop: '20px',
                            marginBottom: '20px',
                            minWidth: 0
                          }}
                        >
                          {/* CLICK_TO_CALIBRATE_SYMBOL_V1 */}
                          <p
                            style={{
                              margin: 0,
                              color: '#aab9ca',
                              fontSize: '13px'
                            }}
                          >
                            Click a symbol in either practice
                            section to select its calibration
                            context and adjust its position.
                          </p>

                <div
                  data-calibration-arrow-toggle
                  role="group"
                  aria-label="Arrow-key editing target"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap',
                    margin: '12px 0'
                  }}
                >
                  <span>Arrow keys edit:</span>

                  {[
                    ['svg', 'SVG'],
                    ['power', 'Power']
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={
                        calibrationEditTarget === value
                      }
                      disabled={
                        value === 'power' &&
                        !calibrationMode.endsWith('Power')
                      }
                      onClick={() =>
                        setCalibrationEditTarget(value)
                      }
                      style={{
                        padding: '7px 18px',
                        border: '1px solid #66809b',
                        borderRadius: '7px',
                        color: '#e5edf6',
                        background:
                          calibrationEditTarget === value
                            ? '#30597e'
                            : '#111a27',
                        opacity:
                          value === 'power' &&
                          !calibrationMode.endsWith('Power')
                            ? 0.45
                            : 1,
                        cursor: 'pointer'
                      }}
                    >
                      {label}
                    </button>
                  ))}

                  <span
                    style={{
                      fontSize: '13px',
                      color: '#aab9ca'
                    }}
                  >
                    {calibrationEditTarget === 'power' &&
                    calibrationMode.endsWith('Power')
                      ? 'Arrows move the exponent.'
                      : 'Arrows move the symbol.'}
                  </span>
                </div>

                <div className={styles.svgCalibrationRow}>
                  <label>
                    Calibration context
                    <select
                      value={calibrationMode}
                      onChange={event =>
                        setCalibrationMode(event.target.value)
                      }
                    >
                      {CALIBRATION_MODES.map(([mode, label]) => (
                        <option key={mode} value={mode}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Symbol
                    <select
                      value={calibrationToken}
                      onChange={event =>
                        setCalibrationToken(event.target.value)
                      }
                    >
                      {allCalibrationDisplayTokens.map(token => (
                        <option key={token} value={token}>
                          {token}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className={styles.svgCalibrationRow}>
                  {[
                    ['x', 'Horizontal', -12, 12],
                    ['y', 'Vertical', -12, 12],
                     ...(calibrationMode.endsWith('Power')
                       ? [
                           ['powerX', 'Power horizontal', -12, 12],
                           ['powerY', 'Power vertical', -12, 12]
                         ]
                       : [])
                  ].map(([axis, title, minimum, maximum]) => (
                    <label key={axis}>
                      {title}
                      <input
                        type="range"
                        min={minimum}
                        max={maximum}
                        step="0.1"
                        value={
                          calibration[calibrationMode]?.[
                            calibrationToken
                          ]?.[axis] ?? 0
                        }
                        onChange={event =>
                          adjustSymbol(
                            axis, Number(event.target.value)
                          )
                        }
                      />
                      <output>
                        {(
                          calibration[calibrationMode]?.[
                            calibrationToken
                          ]?.[axis] ?? 0
                        ).toFixed(1)}
                      </output>
                    </label>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setCalibration(previous => ({
                        ...previous,
                        [calibrationMode]: {
                          ...previous[calibrationMode],
                          [calibrationToken]: {
                            x: 0,
                            y: 0,
                            powerX: 0,
                            powerY: 0
                          }
                        }
                      }))
                    }
                  >
                    Reset selected symbol
                  </button>
                </div>

                <p>
                  Each context has independent horizontal and
                  vertical offsets. Positive Y moves downward.
                  Power offsets can be calibrated independently. Power gaps remain fixed at zero.
                  The complete expression is measured and centered
                  by the fraction layout.
                </p>

                <div className={styles.svgCalibrationRow}>
                  <button
                    type="button"
                    onClick={copyAllCalibration}
                  >
                    Save all settings to clipboard
                  </button>

                  <details>
                    <summary>View or restore calibration JSON</summary>
                    <pre>
                      {JSON.stringify(getCompleteCalibrationExport(), null, 2)}
                    </pre>

                    <textarea
                      rows={5}
                      value={calibrationImport}
                      onChange={event =>
                        setCalibrationImport(event.target.value)
                      }
                      placeholder="Paste calibration JSON to restore"
                      style={{
                        display: 'block',
                        width: '100%',
                        minWidth: '260px',
                        marginTop: '10px',
                        background: '#0d1420',
                        color: '#eff4fb',
                        border: '1px solid #465a70'
                      }}
                    />

                    <button
                      type="button"
                      onClick={restoreCalibration}
                      disabled={!calibrationImport.trim()}
                    >
                      Restore from JSON
                    </button>
                  </details>
                </div>

                {calibrationMessage && (
                  <p role="status">{calibrationMessage}</p>
                )}
                        </div>
                      )}

                    </div>
                  ))}

                  <p
                    style={{
                      margin: 0,
                      fontSize: '13px',
                      color: '#aab9ca'
                    }}
                  >
                    Symbols in this calibration group. Previously calibrated symbols retain their saved settings throughout the equations.
                    Both fractions use the actual equation
                    renderer. Each calibration context has
                    independent horizontal and vertical offsets.
                  </p>
                </div>


              </div>


              </section>
            </div>
          )}

          </SvgCalibrationProvider>
        </div>,
        document.body
      )}

      <section className={styles.panel}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Baseline structural complexity</h2>
            <p className={styles.muted}>
              Exact repeated factor structures only.
              Provisional scoring model, not yet the
              Closed-Form Engine preference score.
            </p>
          </div>
          <button onClick={() =>
            setShowPatterns(v => !v)
          }>
            {showPatterns ? 'Hide patterns' : 'Show patterns'}
          </button>
        </div>

        <div className={styles.metrics}>
          <div className={styles.metric}>
            <span>Unshared score</span>
            <strong>{format(audit.rawCost)}</strong>
          </div>
          <div className={styles.metric}>
            <span>Shared score</span>
            <strong>{format(audit.sharedCost)}</strong>
          </div>
          <div className={styles.metric}>
            <span>Structural savings</span>
            <strong>{format(audit.savings)}</strong>
          </div>
          <div className={styles.metric}>
            <span>Distinct layer signatures</span>
            <strong>{format(audit.unique)}</strong>
          </div>
        </div>

        <p className={styles.muted}>
          Unshared score counts every layer separately.
          Shared score counts each distinct layer once,
          plus one point per additional reference.
          Scores are diagnostic and do not yet imply
          a validated global optimum.
        </p>

        {showPatterns && (
          <div className={styles.patternList}>
            {audit.groups.slice(0, 40).map(group => (
              <div className={styles.pattern} key={group.id}>
                <div>
                  <strong>{group.label}</strong>
                  <span className={styles.muted}>
                    {' '}· {group.count} occurrences ·
                    {' '}cost {group.cost}
                  </span>
                </div>
                <code>{group.signature}</code>
                <small>
                  Recipes: {group.recipes.join(', ')}
                </small>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
