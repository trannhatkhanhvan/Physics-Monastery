import React from 'react';
import styles from './symmetry.module.css';
import SVG_BASELINES from './svg-baselines.json';

// Presentation only: do not evaluate or alter recipe values.


/* BEGIN ORIGINAL SVG DIMENSION DATA */
const SVG_NATIVE_DIMENSIONS = {
  "planck_length.svg": [
    11.910663,
    16.496094
  ],
  "planck_mass.svg": [
    21.160818,
    12.933594
  ],
  "planck_time.svg": [
    13.09063,
    14.730469
  ],
  "planck_charge.svg": [
    15.410621,
    12.933594
  ],
  "zeta_2.svg": [
    28.351562,
    15.234375
  ],
  "zeta_3.svg": [
    28.351562,
    15.234375
  ],
  "zhe_theta.svg": [
    19.455572,
    10.902344
  ],
  "zhe_1.svg": [
    18.143644,
    10.808594
  ],
  "electron_mass_symbol.svg": [
    20.383701,
    10.902344
  ],
  "proton_mass_symbol.svg": [
    22.136141,
    10.902344
  ],
  "second.svg": [
    5.34375,
    7.734375
  ],
  "second_symbol.svg": [
    5.34375,
    7.734375
  ],
  "c_symbol.svg": [7.040791, 7.734375],

  "coulomb_symbol.svg": [7.203125, 10.921875],
  "meter.svg": [12.093751, 7.593750],
  "kelvin.svg": [9.125000, 10.671875],
  "kilogram.svg": [15.539062, 14.687500],
  "derangement_5_symbol.svg": [12.640713, 11.3125],
  "zhe_2.svg": [18.502851, 10.808594],
  "zhe_3.svg": [18.502851, 10.902344],
  "zhe_4.svg": [18.502851, 10.808594],
  "zhe_r.svg": [18.305672, 10.808594],

  "deuteron_mass_symbol.svg": [25.864697, 10.59375],
  "neutron_mass_symbol.svg": [21.442242, 10.902344],
  "triton_mass_symbol.svg": [27.345131, 10.902344],
  "helion_mass_symbol.svg": [27.192444, 10.902344],
  "v_fe.svg": [17.679688, 13.964844],
  "d_do.svg": [24.003906, 13.964844],
  "omega_1_constant.svg": [17.721781, 10.808594],
  "omega_2_constant.svg": [18.08099, 10.808594],
  "catalan_s_constant.svg": [11.204722, 10.6725],
  "domino_tiling_constant.svg": [15.814962, 14.089844],
  "c_cfp.svg": [27.917969, 14.121094],
  "d_d.svg": [17.955721, 13.964844],
  "universal_parabolic_constant.svg": [21.637802, 15.996094],
  "plastic_constant.svg": [9.8611679, 10.6725],
  "g_ga.svg": [23.973732, 14.121094],
  "g_gi.svg": [19.371092, 14.121094],
  "l_1_constant.svg": [14.91715, 13.871094],
  "l_2.svg": [15.276355, 13.871094],
  "c_u.svg": [16.696371, 14.121094],
  "w_we.svg": [29.433594, 13.964844],
  "c_r1.svg": [20.996096, 13.996094],
  "liouville_s_constant.svg": [19.628906, 14.089844],
  "madelung_constant.svg": [13.571809, 10.6725],
  "1st_foias_constant.svg": [17.578125, 9.9179688],
  "euler-mascheroni_constant.svg": [8.712451, 10.734375],
  "alpha_f.svg": [16.910387, 10.792969],
  "del_f.svg": [15.496548, 14.417969],

  "v_5_2.svg": [19.26171900, 16.11328100],
  "v_6_1.svg": [19.46484400, 16.11328100],
  "v_7_2.svg": [19.26171900, 16.11328100],
  "v_8_1.svg": [19.46484400, 16.11328100],
  "v_9_2.svg": [18.94921900, 16.11328100],
  "v_10_1.svg": [25.66015600, 16.11328100],
  "v_11a247.svg": [43.12890600, 18.38281200],
  "v_12a803.svg": [42.84765600, 18.47656200],
  "v_13a3143.svg": [48.39453100, 18.44531200],
  "c_cf.svg": [21.433594, 14.121094],
  "c_q.svg": [15.65625, 16.074219],
  "frequency_1.svg": [13.284207, 14.71875],
  "l_constant.svg": [8.3812056, 10.6725],
  "lambda_peak.svg": [35.102646, 16.730469],
  "nu_peak.svg": [34.66515, 13.136719],
  "p_0.svg": [15.44917, 10.96875],
  "p_1.svg": [15.089643, 10.96875],
  "power_tower_of_i.svg": [20.174868, 18.925781],
  "t_0.svg": [14.479368, 13.980469],

  'alpha_particle_mass_symbol.svg': [21.776295, 10.902344],
  'golden_ratio.svg': [9.3125, 11],
  'i.svg': [4.4859948, 10.65625],
  'muon_mass_symbol.svg': [20.914925, 12.996094],
  'tau_mass_symbol.svg': [19.878273, 10.902344],

  "gamma_5.svg": [28.957031, 14.828125],
};

function nativeSvgStyle(filename) {
  const size = SVG_NATIVE_DIMENSIONS[filename];

  if (!size) return undefined;

  // All SVGs were exported using a common font scale.
  // Never normalize them to the same bounding-box height.
  const scale = 1 / 16;

  return {
    width: `${size[0] * scale}em`,
    height: `${size[1] * scale}em`,
  };
}
/* END ORIGINAL SVG DIMENSION DATA */

const ROOTS = new Set([
  'zhe_1', 'zhe_2', 'zhe_3', 'zhe_4',
  'zhe_r', 'zhe_theta'
]);

const GREEK = {
  pi: 'π',
  zeta: 'ζ',
  gamma: 'γ',
  Gamma: 'Γ',
  alpha: 'α',
  beta: 'β',
  delta: 'δ',
  Delta: 'Δ',
  omega: 'ω',
  Omega: 'Ω',
  mu: 'μ',
  sigma: 'σ',
  theta: 'θ',
  phi: 'φ',
  rho: 'ρ',
  lambda: 'λ'
};

function isWrapped(text) {
  if (!text.startsWith('(') || !text.endsWith(')')) {
    return false;
  }

  let depth = 0;

  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')') depth--;

    if (depth === 0 && i < text.length - 1) {
      return false;
    }
  }

  return depth === 0;
}

// Split at an operator outside parentheses.
// Do not interpret a sign belonging to a scientific
// exponent or the leading sign as subtraction.
function splitTop(text, operators, reverse = true) {
  const positions = [];
  let depth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      depth--;
      continue;
    }

    if (depth !== 0 || !operators.includes(ch)) {
      continue;
    }

    if (i === 0) continue;

    // Plus in a subscript belongs to the symbol.
    if (ch === '+' && text[i - 1] === '_') continue;

    const previous = text[i - 1];

    if (
      previous === '^' ||
      previous === '*' ||
      previous === '/' ||
      (previous === '+' &&
       !(ch === '^' && text[i - 2] === '_')) ||
      previous === '-'
    ) continue;

    if (
      (ch === '+' || ch === '-') &&
      /[eE]/.test(previous) &&
      /\d/.test(text[i + 1] || '')
    ) continue;

    positions.push(i);
  }

  if (!positions.length) return null;

  const index = reverse
    ? positions[positions.length - 1]
    : positions[0];

  return [
    text.slice(0, index),
    text[index],
    text.slice(index + 1)
  ];
}

function RootImage({ token, skipCalibration = false }) {
  const profiles = React.useContext(SvgCalibrationContext);
  const scope = React.useContext(SvgLayoutScopeContext);

  const offset = !skipCalibration
    ? profiles?.[scope]?.[token] || {}
    : {};

  const x = Number(offset.x) || 0;
  const y = Number(offset.y) || 0;

  return (
    <img
      className={styles.recipeRootImage}
      src={`/equations/${token}.svg`}
      style={{
        ...nativeSvgStyle(`${token}.svg`),
        ...(!skipCalibration
          ? {
              transform:
                `translate(${x / 16}em, ${y / 16}em)`
            }
          : {})
      }}
      alt={token.replace('zhe_', 'root ')}
      draggable={false}
    />
  );
}


const FIRST_ISLAND_FACTOR_SVGS = {

  l_p: 'planck_length.svg',
  m_p: 'planck_mass.svg',
  t_p: 'planck_time.svg',
  q_p: 'planck_charge.svg',
  'm_e': 'electron_mass_symbol.svg',
  'm_+': 'proton_mass_symbol.svg',

  second: 'second_symbol.svg',
  meter: 'meter.svg',
  coulomb: 'coulomb_symbol.svg',
  kelvin: 'kelvin.svg',
  kilogram: 'kilogram.svg',
  '!5': 'derangement_5_symbol.svg',

  'm_de': 'deuteron_mass_symbol.svg',
  'm_n': 'neutron_mass_symbol.svg',
  'm_tri': 'triton_mass_symbol.svg',
  'm_he': 'helion_mass_symbol.svg',
  'V_fe': 'v_fe.svg',
  'D_Do': 'd_do.svg',
  'omega_1': 'omega_1_constant.svg',
  'omega_2': 'omega_2_constant.svg',
  'K': 'catalan_s_constant.svg',
  'C_d': 'domino_tiling_constant.svg',
  'C_CFP': 'c_cfp.svg',
  'D_d': 'd_d.svg',
  'P_up': 'universal_parabolic_constant.svg',
  'P': 'plastic_constant.svg',
  'G_Ga': 'g_ga.svg',
  'G_Gi': 'g_gi.svg',
  'L_1': 'l_1_constant.svg',
  'L_2': 'l_2.svg',
  'C_U': 'c_u.svg',
  'W_We': 'w_we.svg',
  'C_R1': 'c_r1.svg',
  'L_Li': 'liouville_s_constant.svg',
  'M': 'madelung_constant.svg',
  'x_infinity': '1st_foias_constant.svg',
  'y': 'euler-mascheroni_constant.svg',
  'alpha_F': 'alpha_f.svg',
  'del_F': 'del_f.svg',

  'V_5_2': 'v_5_2.svg',
  'V_6_1': 'v_6_1.svg',
  'V_7_2': 'v_7_2.svg',
  'V_8_1': 'v_8_1.svg',
  'V_9_2': 'v_9_2.svg',
  'V_10_1': 'v_10_1.svg',
  'V_11a247': 'v_11a247.svg',
  'V_12a803': 'v_12a803.svg',
  'V_13a3143': 'v_13a3143.svg',
  'V_6_2': 'v_6_2.svg',
  'V_6_3': 'v_6_3.svg',
  'V_7_3': 'v_7_3.svg',
  'V_7_4': 'v_7_4.svg',
  'V_7_5': 'v_7_5.svg',
  'V_7_6': 'v_7_6.svg',
  'V_7_7': 'v_7_7.svg',
  'V_8_3': 'v_8_3.svg',
  'V_8_18': 'v_8_18.svg',
  'V_10_123': 'v_10_123.svg',
  'V_K4_3': 'v_k4_3.svg',
  'V_K5_1': 'v_k5_1.svg',
  // BATCH_3_VERIFIED_SYMBOL_SVGS_V2
  'C_CF': 'c_cf.svg',
  'C_Q': 'c_q.svg',
  'L': 'l_constant.svg',
  'T_0': 't_0.svg',
  'f_1': 'frequency_1.svg',
  'F_1': 'frequency_1.svg',
  'ipt': 'power_tower_of_i.svg',
  'lambda_peak': 'lambda_peak.svg',
  'nu_peak': 'nu_peak.svg',
  'p_0': 'p_0.svg',
  'p_1': 'p_1.svg',

  // FINAL_BATCH_SVG_MAPPING_V2
  'm_μ': 'muon_mass_symbol.svg',
  'm_τ': 'tau_mass_symbol.svg',
  'm_α': 'alpha_particle_mass_symbol.svg',
  'φ': 'golden_ratio.svg',
  'γ': 'euler-mascheroni_constant.svg',
  'α_F': 'alpha_f.svg',
  'δ_F': 'del_f.svg',
  'i': 'i.svg',
  'zeta(2)': 'zeta_2.svg',
  'zeta(3)': 'zeta_3.svg',

  'Γ(5)': 'gamma_5.svg',
};

const AUTHORED_COLOR_SVGS = new Set([
  'derangement_5_symbol.svg',
  'gamma_5.svg'
]);

const SvgCalibrationContext = React.createContext({});


const SvgLayoutScopeContext = React.createContext('ordinary');

function SvgFactorScope({ mode, children }) {
  return (
    <SvgLayoutScopeContext.Provider value={mode}>
      {children}
    </SvgLayoutScopeContext.Provider>
  );
}


// GLOBAL_DENOMINATOR_SHIFTS_V1
// Global denominator adjustments supplement, rather
// than replace, the individual symbol calibrations.
export function SvgCalibrationProvider({
  offsets,
  denominatorShift = { ordinary: 0, power: 0 },
  children
}) {
  const combined = {
    ...offsets,
    __denominatorShift: denominatorShift
  };

  // USE_WORKING_CALIBRATION_FRACTIONS_V1
  //
  // The user's existing practice fractions are authoritative.
  // Measure the position of each product baseline against
  // THEIR actual dividing line, then apply that relationship
  // to actual equation fractions.
  //
  // No new vertical spacing constants.
  // No changes to individual symbol calibration.

  return (
    <SvgCalibrationContext.Provider value={combined}>
      {children}
    </SvgCalibrationContext.Provider>
  );
}



/*
 * Each source SVG retains its own original artwork.
 * The wrapper's bottom edge represents the original
 * mathematical baseline, not the image's cropped bottom.
 */

function CalibratedCoulomb({ label, skipCalibration = false }) {
  const profiles = React.useContext(SvgCalibrationContext);
  const scope = React.useContext(SvgLayoutScopeContext);
  const offset = skipCalibration
    ? {}
    : profiles?.[scope]?.coulomb || {};

  const x = Number(offset.x) || 0;
  const y = Number(offset.y) || 0;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        lineHeight: 1,
        transform: `translate(${x / 16}em, ${y / 16}em)`
      }}
    >
      <img
        className={styles.islandMathSvg}
        src="/equations/coulomb_symbol.svg"
        alt={label}
        style={nativeSvgStyle('coulomb_symbol.svg')}
        draggable={false}
      />
    </span>
  );
}

function IslandSvg({ filename, label, skipCalibration = false }) {
  const preserveAuthoredColors =
    AUTHORED_COLOR_SVGS.has(filename);
  if (filename === 'coulomb_symbol.svg') {
    return (
      <CalibratedCoulomb
        label={label}
        skipCalibration={skipCalibration}
      />
    );
  }

  if (SVG_BASELINES[filename]) {
    return (
      <SvgGlyphGroup
        factors={[{
          token: Object.keys(FIRST_ISLAND_FACTOR_SVGS).find(
            key => FIRST_ISLAND_FACTOR_SVGS[key] === filename
          ),
          filename,
          power: null
        }]}
        label={label}
      />
    );
  }

  // Non-baseline SVGs also use their saved calibration.
  // Preserve the original SVG artwork and native dimensions.
  return (
    <CalibratedTextAtom
      token={label}
      skipCalibration={skipCalibration}
    >
      <img
        className={[
          styles.islandMathSvg,
          preserveAuthoredColors
            ? styles.preserveSvgColors
            : ''
        ].filter(Boolean).join(' ')}
        src={`/equations/${filename}`}
        alt={label}
        style={nativeSvgStyle(filename)}
        draggable={false}
      />
    </CalibratedTextAtom>
  );
}

// Every registered symbol uses the same coordinate system.
// The wrapper's bottom edge is the mathematical baseline.

// A factor and its exponent share one mathematical coordinate system.
// Moving the factor moves its power; the power has relative offsets.
function SvgGlyphGroup({ factors, label, skipCalibration = false }) {
  const storedOffsets = React.useContext(SvgCalibrationContext);
  const layoutScope = React.useContext(SvgLayoutScopeContext);

  const offsets = skipCalibration ? {} : (storedOffsets[layoutScope] || {});
  const preserveAuthoredColors = factors.some(
    factor => AUTHORED_COLOR_SVGS.has(factor.filename)
  );

  const gap = 2.56;
  const exponentSize = 9.92;
  const numeralWidth = exponentSize * 0.5;
  let cursor = 0;

  const glyphs = factors.map((factor, index) => {
    const metric = SVG_BASELINES[factor.filename];
    const delta = offsets[factor.token] || {};

    const x = cursor + (Number(delta.x) || 0);
    const baseline = Number(delta.y) || 0;
    const y = baseline - metric.ascent;

    const power = factor.power || null;
    const powerX = Number(delta.powerX) || 0;
    const powerY = Number(delta.powerY) || 0;
    const powerGap = Number(delta.powerGap) || 0;

    const exponentWidth = power ? [...power].reduce(
      (sum, ch) => sum +
        (ch === '.' ? exponentSize * 0.25 : numeralWidth),
      0
    ) : 0;

    const exponentX = x + metric.width - 1 + powerX;
    const exponentY = baseline - 8 + powerY;

    const advance = power
      ? Math.max(
          metric.width,
          metric.width - 1 + exponentWidth + powerX
        )
      : metric.width;

    cursor += advance + (
      index < factors.length - 1
        ? gap + (power ? powerGap : 0)
        : 0
    );

    return {
      ...metric,
      x,
      y,
      power,
      exponentX,
      exponentY,
      exponentWidth,
      filename: factor.filename
    };
  });

  // Fixed layout frame, derived from original symbol metrics.
  // Calibration never changes the frame's width or height.
  // Consequently, the fraction bar cannot follow a glyph.
  const top = Math.min(
    0,
    ...glyphs.flatMap(g => [
      -g.ascent,
      ...(g.power ? [-8 - exponentSize * 0.82] : [])
    ])
  );

  const bottom = Math.max(
    0,
    ...glyphs.flatMap(g => [
      g.descent,
      ...(g.power ? [-8 + exponentSize * 0.2] : [])
    ])
  );

  // The occupied width includes powered-factor offsets.
  // This also lets the enclosing fraction resize naturally.
  const width = cursor;

  const height = bottom - top;

  const scale = 1 / 16;

  return (
    <span
      className={styles.recipeAlignedSvg}
      style={{
        width: `${width * scale}em`,
        height: `${-top * scale}em`
      }}
    >
      <svg
        className={[
          styles.recipeBaselineArtwork,
          preserveAuthoredColors
            ? styles.recipeBaselineArtworkPreserveColors
            : ''
        ].filter(Boolean).join(' ')}
        viewBox={`0 0 ${width} ${height}`}
        width={`${width * scale}em`}
        height={`${height * scale}em`}
        style={{ overflow: 'visible' }}
        role="img"
        aria-label={label}
      >
        {glyphs.map((glyph, index) => (
          <React.Fragment key={index}>
            <image
              href={`/equations/${glyph.filename}`}
              x={glyph.x}
              y={glyph.y - top}
              width={glyph.width}
              height={glyph.height}
            />

            {glyph.power && (
              <text
                x={glyph.exponentX}
                y={glyph.exponentY - top}
                fontFamily="Times New Roman, Times, serif"
                fontSize={exponentSize}
                fontStyle="normal"
                fontWeight="400"
              >
                {glyph.power}
              </text>
            )}
          </React.Fragment>
        ))}
      </svg>
    </span>
  );
}

// Products accept ordinary symbols and powered symbols.
function CalibratedRootPower({
  token,
  exponent,
  depth,
  hasFollowing = false
}) {
  const profiles = React.useContext(SvgCalibrationContext);
  const scope = React.useContext(SvgLayoutScopeContext);
  const offset = profiles?.[scope]?.[token] || {};

  const x = Number(offset.x) || 0;
  const y = Number(offset.y) || 0;
  const powerX = Number(offset.powerX) || 0;
  const powerY = Number(offset.powerY) || 0;
  const powerGap = Number(offset.powerGap) || 0;

  return (
    <span
      className={[
        styles.recipeRootPower,
        token === 'zhe_theta' ? styles.thetaPowerGroup : ''
      ].filter(Boolean).join(' ')}
      style={{
        transform:
          `translate(${x / 16}em, ${y / 16}em)`,
        
        marginRight: hasFollowing
          ? `${powerGap / 16}em`
          : undefined
      }}
    >
      <RootImage token={token} skipCalibration />
      <sup
        style={{
          left: `${powerX / 16}em`,
          marginRight: `${powerX / 16}em`,
          top: `${powerY / 16}em`
        }}
      >
        <Expression source={exponent} depth={depth + 1} />
      </sup>
    </span>
  );
}

// Calibrate ordinary mathematical factors in the same
// four layout contexts used by SVG symbols.
function CalibratedTextAtom({ token, children, skipCalibration = false }) {
  const profiles = React.useContext(SvgCalibrationContext);
  const scope = React.useContext(SvgLayoutScopeContext);
  const offset = skipCalibration
    ? {}
    : profiles?.[scope]?.[token] || {};

  const x = Number(offset.x) || 0;
  const y = Number(offset.y) || 0;

  return (
    <span
      style={{
        display: 'inline-block',
        transform: `translate(${x / 16}em, ${y / 16}em)`
      }}
    >
      {children}
    </span>
  );
}


// All ordinary numerals share a calibration profile.
// The representative numeral in the gear panel is 4.
function CalibratedNumeral({
  value,
  skipCalibration = false
}) {
  const profiles = React.useContext(SvgCalibrationContext);
  const scope = React.useContext(SvgLayoutScopeContext);

  const shared = scope.endsWith('Ordinary')
    ? { y: Number(profiles?.[scope]?.s?.y) || 0 }
    : {};

  const offset = skipCalibration
    ? {}
    : {
        ...shared,
        ...(profiles?.[scope]?.['4'] || {})
      };

  const x = Number(offset.x) || 0;
  const y = Number(offset.y) || 0;

  return (
    <span
      className={styles.recipeNumber}
      data-calibrated-numeral=""
      style={{
        '--numeral-x': `${x / 16}em`,
        '--numeral-y': `${y / 16}em`
      }}
    >
      {value}
    </span>
  );
}

function Atom({ token, skipCalibration = false }) {
  const text = String(token).trim();

  // Authoritative, unmodified SVG for !5.
  if (FIRST_ISLAND_FACTOR_SVGS[text]) {
    return (
      <IslandSvg
        filename={FIRST_ISLAND_FACTOR_SVGS[text]}
        label={text}
        skipCalibration={skipCalibration}
      />
    );
  }



  // Physical units are upright, not italic.
  const UPRIGHT_UNITS = new Set([
    'joule',
    'watt',
    'volt',
    'ampere',
    'coulomb',
    'ohm',
    'farad',
    'henry',
    'tesla',
    'newton',
    'meter',
    'second',
    'kilogram',
    'kelvin',
    'mole',
    'mol',
    'hertz',
    'Hz',
    'kHz',
    'MHz',
    'GHz',
    'eV',
    'keV',
    'MeV',
    'GeV',
    'TeV',
    'J',
    'W',
    'V',
    'A',
    'C',
    'F',
    'H',
    'T',
    'N',
    'Pa',
    'K',
    'kg',
    'm',
    'cm',
    'mm',
    'nm',
    'fm',
  ]);

  if (UPRIGHT_UNITS.has(text)) {
    return (
      <CalibratedTextAtom token={text} skipCalibration={skipCalibration}>
        <span className={styles.recipeUprightUnit}>
          {text}
        </span>
      </CalibratedTextAtom>
    );
  }



  if (ROOTS.has(text)) {
    return <RootImage token={text} />;
  }

  // Other exclamation-prefixed integers remain upright.
  if (/^!\d+$/.test(text)) {
    return (
      <span
        style={{
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontStyle: 'normal',
          fontWeight: 400
        }}
      >
        {text}
      </span>
    );
  }

  if (/^[+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(text)) {
    return <CalibratedNumeral value={text} skipCalibration={skipCalibration} />;
  }

  // Preserve named symbols while typesetting subscripts.
  const match = text.match(/^(.+?)_([A-Za-z0-9+′'-]+)$/);

  if (match) {
    const base = GREEK[match[1]] || match[1];
    const sub = GREEK[match[2]] || match[2];

    return (
      <CalibratedTextAtom token={text} skipCalibration={skipCalibration}>
        <span
          className={[
            styles.recipeSymbol,
            text === 'A_mass' ? styles.uprightMassSymbol : ''
          ].filter(Boolean).join(' ')}
        >
          {base}<sub>{sub}</sub>
        </span>
      </CalibratedTextAtom>
    );
  }

  return (
    <CalibratedTextAtom token={text} skipCalibration={skipCalibration}>
      <span className={styles.recipeSymbol}>
        {GREEK[text] || text}
      </span>
    </CalibratedTextAtom>
  );
}

function CalibratedGenericPower({
  token,
  exponent,
  depth
}) {
  const profiles = React.useContext(SvgCalibrationContext);
  const scope = React.useContext(SvgLayoutScopeContext);
  const offset = profiles?.[scope]?.[token] || {};

  const powerX = Number(offset.powerX) || 0;
  const powerY = Number(offset.powerY) || 0;

  return (
    <CalibratedTextAtom token={token}>
      <span
        className={styles.recipePower}
        style={{
          minWidth: 'max-content'
        }}
      >
        <span className={styles.recipePowerBase}>
          <Atom token={token} skipCalibration />
        </span>
        <sup
          style={{
            position: 'relative',
            left: `${powerX / 16}em`,
            marginRight: `${powerX / 16}em`,
            top: `${powerY / 16}em`
          }}
        >
          <Expression
            source={exponent}
            depth={depth + 1}
          />
        </sup>
      </span>
    </CalibratedTextAtom>
  );
}

// Shared radical artwork from the original first island.
function MathematicalSquareRoot({ children }) {
  return (
    <span className={styles.islandSquareRoot}>
      <svg
        className={styles.islandRadicalSvg}
        viewBox="0 0 18 29"
        aria-hidden="true"
      >
        <path
          d="M1 16 L5 14 L9 25 L17 3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      <span className={styles.islandRadicand}>
        {children}
      </span>
    </span>
  );
}


const COMPACT_ADJACENT_FACTOR_RULES = [
  { coefficients: new Set(['2', '4']), token: 'pi' },
  { coefficients: new Set(['2', '4', '6', '8']), token: 'K' },
  { coefficients: new Set(['2']), token: 'D_Do' }
];

function normalizeCompactImplicitProducts(source) {
  return String(source ?? '')
    .replace(/\b([24])\s+pi\b/g, '$1*pi')
    .replace(/\b([2468])\s+K\b/g, '$1*K')
    .replace(/\b(2)\s+D_Do\b/g, '$1*D_Do');
}

function shouldCompactAdjacentFactors(previous, current) {
  const prev = String(previous ?? '').trim();
  const curr = String(current ?? '').trim();

  return COMPACT_ADJACENT_FACTOR_RULES.some(rule =>
    rule.token === curr && rule.coefficients.has(prev)
  );
}

function Expression({
  source,
  depth = 0,
  hasFollowing = false
}) {
  const text = normalizeCompactImplicitProducts(
    String(source ?? '').trim()
  );

  if (!text) return <span>—</span>;
  if (depth > 32) return <span>{text}</span>;

  // Poster-matched zeta notation, restricted to
  // the two zeta factors used by island 1.
  const islandZetaRoot = text.match(
    /^zeta\(([23])\)\^(?:0\.5|\(1\/2\))$/
  );

  if (islandZetaRoot) {
    return (
      <MathematicalSquareRoot>
        <IslandSvg
          filename={`zeta_${islandZetaRoot[1]}.svg`}
          label={`zeta(${islandZetaRoot[1]})`}
        />
      </MathematicalSquareRoot>
    );
  }

  const islandZeta = text.match(/^zeta\(([23])\)$/);

  if (islandZeta) {
    return (
      <IslandSvg
        filename={`zeta_${islandZeta[1]}.svg`}
        label={`zeta(${islandZeta[1]})`}
      />
    );
  }




  // ZETA FRACTIONAL POWER AND ROOT PRODUCT SPACING V1
  // Parse the entire fractional exponent before splitting
  // division operators elsewhere in the expression.
  const zetaRationalPower = text.match(
    /^zeta\(([23])\)\^\(1\/([2-9]\d*)\)$/
  );

  if (zetaRationalPower) {
    const [, argument, denominator] = zetaRationalPower;

    return (
      <span className={styles.recipePower}>
        <span className={styles.recipePowerBase}>
          <Expression
            source={`zeta(${argument})`}
            depth={depth + 1}
          />
        </span>
        <sup style={{ whiteSpace: 'nowrap' }}>
          {`1/${denominator}`}
        </sup>
      </span>
    );
  }


  // Integer powers of registered zeta artwork.
  const integerZetaPower = text.match(
    /^zeta\(([23])\)\^([1-9]\d*)$/
  );

  if (integerZetaPower) {
    return (
      <CalibratedGenericPower
        token={`zeta(${integerZetaPower[1]})`}
        exponent={integerZetaPower[2]}
        depth={depth}
      />
    );
  }

  // Use exact Gamma(5) artwork only when available.
  if (
    text === 'Γ(5)' &&
    FIRST_ISLAND_FACTOR_SVGS['Γ(5)']
  ) {
    return <Atom token="Γ(5)" />;
  }

  const gammaFivePower = text.match(
    /^Γ\(5\)\^([1-9]\d*)$/
  );

  if (
    gammaFivePower &&
    FIRST_ISLAND_FACTOR_SVGS['Γ(5)']
  ) {
    return (
      <CalibratedGenericPower
        token="Γ(5)"
        exponent={gammaFivePower[1]}
        depth={depth}
      />
    );
  }

  // Named root tokens must be handled as complete atoms.
  if (ROOTS.has(text)) {
    return <RootImage token={text} />;
  }


  // GAMMA_FIVE_EXISTING_SVG_V1
  // Original SVG artwork, with all four calibration profiles.
  if (text === 'Γ(5)' || text === 'Gamma(5)') {
    return <Atom token="Γ(5)" />;
  }

  const exactGammaFivePower = text.match(
    /^(?:Γ|Gamma)\(5\)\^([1-9]\d*)$/
  );

  if (exactGammaFivePower) {
    return (
      <CalibratedGenericPower
        token="Γ(5)"
        exponent={exactGammaFivePower[1]}
        depth={depth}
      />
    );
  }

  // PRESERVE AUTHORED GAMMA(5) ARTWORK
  if (text === 'Γ(5)' || text === 'Gamma(5)') {
    return (
      <IslandSvg
        filename="gamma_5.svg"
        label="Γ(5)"
      />
    );
  }

  // Named functions.
  const functionMatch = text.match(
    /^(Re|Im|sqrt|log|ln|exp|sin|cos|tan|zeta|Gamma|Γ)\((.*)\)$/
  );

  if (functionMatch) {
    const [, name, argument] = functionMatch;

    if (name === 'sqrt') {
      const trimmedArgument = String(argument).trim();
      const sqrtArgument = isWrapped(trimmedArgument)
        ? trimmedArgument.slice(1, -1)
        : trimmedArgument;

      return (
        <MathematicalSquareRoot>
          <Expression
            source={sqrtArgument}
            depth={depth + 1}
          />
        </MathematicalSquareRoot>
      );
    }

    return (
      <span className={styles.recipeFunction}>
        <span className={styles.recipeFunctionName}>
          {GREEK[name] || name}
        </span>
        <span>(</span>
        <Expression source={argument} depth={depth + 1} />
        <span>)</span>
      </span>
    );
  }

  // Remove enclosing parentheses without losing their
  // mathematical grouping.
  if (isWrapped(text)) {
    return (
      <span className={styles.recipeGrouping}>
        <span>(</span>
        <Expression
          source={text.slice(1, -1)}
          depth={depth + 1}
        />
        <span>)</span>
      </span>
    );
  }

  // Addition and subtraction have the lowest precedence.
  const addition = splitTop(text, ['+', '-']);

  if (addition) {
    return (
      <span className={styles.recipeMathGroup}>
        <Expression source={addition[0]} depth={depth + 1} />
        <span className={styles.recipeOperator}>
          {addition[1] === '-' ? '−' : '+'}
        </span>
        <Expression source={addition[2]} depth={depth + 1} />
      </span>
    );
  }

  // Multiplication and division.
  const multiplication = splitTop(text, ['*', '/']);

  if (multiplication) {
    const [left, operator, right] = multiplication;

    if (operator === '/') {
      return (
        <span className={styles.recipeFraction}>
          <span className={styles.recipeNumerator}>
            <Expression source={left} depth={depth + 1} />
          </span>
          <span className={styles.recipeDenominator}>
            <Expression source={right} depth={depth + 1} />
          </span>
        </span>
      );
    }

    // COMPACT_NESTED_MULTIPLICATION_V1
    // This is the multiplication path INSIDE an expression,
    // such as (2*D_Do+2*pi).
    //
    // Reuse the existing approved coefficient-symbol rule.
    // Other products retain their normal spacing.
    const compactPair = shouldCompactAdjacentFactors(
      left.trim(),
      right.trim()
    );

    return (
      <span
        className={styles.recipeProduct}
        style={compactPair ? { gap: 0 } : undefined}
      >
        <Expression source={left} depth={depth + 1} />
        <Expression source={right} depth={depth + 1} />
      </span>
    );
  }

  // Right-associative powers.
  const power = splitTop(text, ['^'], false);

  if (power) {
    // All half-powers share the original SVG radical.
    // The mathematical expression remains unchanged.
    const rootExponent = power[2].trim();

    if (
      rootExponent === '0.5' ||
      rootExponent === '(1/2)'
    ) {
      return (
        <MathematicalSquareRoot>
          <Expression
            source={power[0]}
            depth={depth + 1}
          />
        </MathematicalSquareRoot>
      );
    }

    // A registered SVG and its integer power form one factor.
    const powerBase = power[0].trim();
    const powerExponent = power[2].trim();

    if (
      FIRST_ISLAND_FACTOR_SVGS[powerBase] &&
      SVG_BASELINES[FIRST_ISLAND_FACTOR_SVGS[powerBase]] &&
      /^[1-9]\d*$/.test(powerExponent)
    ) {
      return (
        <SvgGlyphGroup
          factors={[{
            token: powerBase,
            filename: FIRST_ISLAND_FACTOR_SVGS[powerBase],
            power: powerExponent
          }]}
          label={`${powerBase}^${powerExponent}`}
        />
      );
    }

    // Every root uses the same powered renderer.
    // This preserves each root's independent calibration.
    if (ROOTS.has(powerBase)) {
      return (
        <CalibratedRootPower
          token={powerBase}
          exponent={powerExponent}
          depth={depth}
          hasFollowing={hasFollowing}
        />
      );
    }

    // Ordinary named symbols use the same relative
    // superscript calibration as the SVG factors.
    if (
      FIRST_ISLAND_FACTOR_SVGS[powerBase] ||
      /^[\p{L}_][\p{L}\p{N}_+]*$/u.test(powerBase)
    ) {
      return (
        <CalibratedGenericPower
          token={powerBase}
          exponent={powerExponent}
          depth={depth}
        />
      );
    }

    return (
      <span className={styles.recipePower}>
        <span className={styles.recipePowerBase}>
          <Expression source={power[0]} depth={depth + 1} />
        </span>
        <sup>
          <Expression source={power[2]} depth={depth + 1} />
        </sup>
      </span>
    );
  }

  // Unary negative.
  if (text.startsWith('-') && text.length > 1) {
    return (
      <span className={styles.recipeMathGroup}>
        <span>−</span>
        <Expression source={text.slice(1)} depth={depth + 1} />
      </span>
    );
  }

  return <Atom token={text} />;
}

// EXPLICIT_FACTOR_CALIBRATION_CONTEXTS_V1
// The actual fraction side determines calibration.
// An individual factor determines ordinary vs powered.
function Product({ values, side: explicitSide }) {
  const parentScope = React.useContext(SvgLayoutScopeContext);
  const allCalibration = React.useContext(SvgCalibrationContext);

  const denominatorShift =
    allCalibration.__denominatorShift || {
      ordinary: 0,
      power: 0
    };

  if (!values?.length) {
    return <span className={styles.recipeNumber}>1</span>;
  }

  const leadingNegative =
    values.length > 1 && String(values[0]).trim() === '-1';

  const factors = leadingNegative ? values.slice(1) : values;

  return (
    <span className={styles.recipeProduct}>
      <span
        data-calibration-baseline=""
        data-calibration-powered={
          factors.some(value =>
            String(value).includes('^')
          ) ? 'true' : 'false'
        }
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: 0,
          height: 0,
          flex: '0 0 0',
          margin: 0,
          padding: 0,
          border: 0
        }}
      />
      {leadingNegative && (
        <span className={styles.recipeUnaryMinus}>−</span>
      )}
      {factors.map((value, index) => {
        const text = String(value).trim();

        // Each factor independently selects ordinary or
        // powered calibration within its fraction side.
        const side = explicitSide || (
          parentScope.startsWith('numerator')
            ? 'numerator'
            : parentScope.startsWith('denominator')
              ? 'denominator'
              : null
        );

        const powered = text.includes('^');

        const mode = side
          ? side + (powered ? 'Power' : 'Ordinary')
          : parentScope;

        // The global shift moves the complete factor:
        // SVG/text base and exponent together.
        // Positive Y moves downward.
        const globalY = side === 'denominator'
          ? Number(
              powered
                ? denominatorShift.power
                : denominatorShift.ordinary
            ) || 0
          : 0;

        return (
          <SvgFactorScope mode={mode} key={index}>
            <span
              data-calibration-token={
                text.replace(/\^2$/, '')
              }
              data-calibration-mode={mode}
              style={{
                display: 'inline-flex',
                alignItems: 'baseline',
                whiteSpace: 'nowrap',
                // COMPACT_NUMERIC_PI_PAIR_V1
                // Cancel only the standard product gap
                // between adjacent 2*pi and 4*pi factors.
                marginLeft: (
                  index > 0 &&
                  (
                    (
                      ['2', '4'].includes(
                        String(factors[index - 1]).trim()
                      ) &&
                      text === 'pi'
                    ) ||
                    (
                      ['2', '4', '6', '8'].includes(
                        String(factors[index - 1]).trim()
                      ) &&
                      text === 'K'
                    )
                  )
                ) ? '-0.16em' : undefined,
                transform: globalY
                  ? `translateY(${globalY / 16}em)`
                  : undefined
              }}
            >
              <Expression
                source={value}
                hasFollowing={index < factors.length - 1}
              />
            </span>
          </SvgFactorScope>
        );
      })}
    </span>
  );
}


// Normalize the overall sign of a geometric factor list.
// Only standalone numeric factors are processed.
// Signs inside functions and expressions remain untouched.
function normalizeGeometricFactors(numerator, denominator) {
  let sign = 1;

  const normalize = factors => {
    const output = [];

    for (const factor of factors || []) {
      const token = String(factor).trim();

      // Handle negative numeric coefficients.
      const match = token.match(
        /^-([0-9]+(?:\\.[0-9]+)?)$/
      );

      if (match) {
        sign *= -1;

        // A unit factor does not need to be displayed
        // beside other factors.
        if (Number(match[1]) !== 1) {
          output.push(match[1]);
        }
      } else {
        output.push(factor);
      }
    }

    return output.length ? output : ['1'];
  };

  const top = normalize(numerator);
  const bottom = normalize(denominator);

  return {
    negative: sign < 0,
    numerator: top,
    denominator: bottom
  };
}


// COMMON INVERSION POWER FACTORING V1
//
// Display-only algebraic factoring.
//
// Example:
//   numerator:   ["18", "2^2", "pi^2"]
//   denominator: ["4^2", "s^2"]
//
// Displays:
//   18 ( (2 pi) / (4 s) )^2
//
// Original recipe arrays are never modified.
//
// Only simple, atomic positive-integer powers are grouped.
// If the denominator has unpowered factors, or the
// exponents are not all equal, retain the original display.
//
function CommonInversionPower({ numerator, denominator }) {
  if (!denominator.length) return null;

  const numeratorInside = [];
  const denominatorInside = [];
  const numeratorOutside = [];

  const exponents = [];

  const readFactor = value => {
    const text = String(value).trim();

    const match = /^([A-Za-z_][A-Za-z_0-9+]*|[0-9]+)\^([1-9][0-9]*)$/.exec(text);

    if (!match) return null;

    const exponent = Number(match[2]);

    if (!Number.isSafeInteger(exponent)) return null;

    return {
      base: match[1],
      exponent
    };
  };

  for (const factor of numerator) {
    const power = readFactor(factor);

    if (power) {
      numeratorInside.push(power.base);
      exponents.push(power.exponent);
    } else {
      numeratorOutside.push(factor);
    }
  }

  for (const factor of denominator) {
    const power = readFactor(factor);

    // Do not move denominator factors outside the power
    // until a separate, explicitly supported rule exists.
    if (!power) return null;

    denominatorInside.push(power.base);
    exponents.push(power.exponent);
  }

  // Require at least two powered factors, on both sides.
  if (
    numeratorInside.length === 0 ||
    denominatorInside.length === 0 ||
    exponents.length < 2
  ) return null;

  const commonExponent = exponents[0];

  if (
    commonExponent < 2 ||
    !exponents.every(value => value === commonExponent)
  ) return null;

  const hasOutside = numeratorOutside.some(
    value => String(value).trim() !== '1'
  );

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        gap: '0.15em'
      }}
    >
      {hasOutside && (
        <SvgFactorScope mode="numeratorOrdinary">
          <Product values={numeratorOutside} side="numerator" />
        </SvgFactorScope>
      )}

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'flex-start',
          whiteSpace: 'nowrap'
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            whiteSpace: 'nowrap'
          }}
        >
          <span
            style={{
              fontFamily: "'STIX Two Math', 'Cambria Math', 'Times New Roman', serif",
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '1.5em',
              lineHeight: 1
            }}
          >
            (
          </span>

          <span className={styles.recipeFraction}>
            <span className={styles.recipeNumerator}>
              <SvgFactorScope mode="numeratorOrdinary">
                <Product values={numeratorInside} side="numerator" />
              </SvgFactorScope>
            </span>

            <span className={styles.recipeDenominator}>
              <SvgFactorScope mode="denominatorOrdinary">
                <Product values={denominatorInside} side="denominator" />
              </SvgFactorScope>
            </span>
          </span>

          <span
            style={{
              fontFamily: "'STIX Two Math', 'Cambria Math', 'Times New Roman', serif",
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '1.5em',
              lineHeight: 1
            }}
          >
            )
          </span>
        </span>

        <sup
          style={{
            position: 'relative',
            alignSelf: 'flex-start',
            transform: 'none',
            top: '-0.10em',
            fontSize: '0.62em',
            lineHeight: 1,
            marginLeft: '0.025em'
          }}
        >
          {commonExponent}
        </sup>
      </span>
    </span>
  );
}


// UNIFIED_EXTERNAL_GEOMETRY_SQRT_V1
//
// Display-only rule:
//
// If every numerator and denominator factor in an external
// geometry quotient is a square root, combine them into one
// shared outer radical. Example:
//
//   sqrt(32) * sqrt((zhe_1^6))
//   -------------------------   ->   sqrt( (32 zhe_1^6) / (18 P_up) )
//      sqrt(18) * sqrt(P_up)
//
// The underlying recipe arrays are unchanged.
function stripRedundantOuterGrouping(text) {
  const trimmed = String(text ?? '').trim();

  return isWrapped(trimmed)
    ? trimmed.slice(1, -1).trim()
    : trimmed;
}

function readSquareRootFactor(value) {
  const text = String(value ?? '').trim();

  const sqrtMatch = text.match(/^sqrt\((.*)\)$/);
  if (sqrtMatch) {
    return stripRedundantOuterGrouping(sqrtMatch[1]);
  }

  const halfPowerMatch = text.match(/^(.*)\^(0\.5|\(1\/2\))$/);
  if (halfPowerMatch) {
    return stripRedundantOuterGrouping(halfPowerMatch[1]);
  }

  return null;
}

function UnifiedExternalGeometrySquareRoot({
  numerator,
  denominator
}) {
  if (!numerator?.length || !denominator?.length) {
    return null;
  }

  const numeratorRadicands = [];
  const denominatorRadicands = [];

  for (const factor of numerator) {
    const radicand = readSquareRootFactor(factor);
    if (!radicand) return null;
    numeratorRadicands.push(radicand);
  }

  for (const factor of denominator) {
    const radicand = readSquareRootFactor(factor);
    if (!radicand) return null;
    denominatorRadicands.push(radicand);
  }

  return (
    <MathematicalSquareRoot>
      <Quotient
        numerator={numeratorRadicands}
        denominator={denominatorRadicands}
        kind="grouped_external_geometry_square_root"
      />
    </MathematicalSquareRoot>
  );
}


// FIXED_PI_RATIO_PARENTHESES_V1
// Display-only grouping of 2pi/n, 4pi/n and their reciprocals.
// The recipe arrays and calibrated positions remain unchanged.
function FixedPiRatioParentheses({ numerator, denominator }) {
  const allowed = new Set(['44', '35', '18', '32', '8']);

  const locatePiPair = values => {
    const piIndex = values.findIndex(
      v => String(v).trim() === 'pi'
    );

    if (piIndex !== -1) {
      const coefficientIndex = values.findIndex((v, i) =>
        i !== piIndex &&
        ['2', '4'].includes(String(v).trim())
      );

      if (coefficientIndex !== -1) {
        return {
          indices: [coefficientIndex, piIndex],
          factors: [
            String(values[coefficientIndex]).trim(),
            'pi'
          ]
        };
      }
    }

    // Also accept a single recipe factor "2*pi" or "4*pi".
    const compactIndex = values.findIndex(v =>
      /^(?:2|4)\s*\*\s*pi$/.test(String(v).trim())
    );

    if (compactIndex !== -1) {
      const value = String(values[compactIndex]).trim();

      return {
        indices: [compactIndex],
        factors: [value.match(/^[24]/)[0], 'pi']
      };
    }

    return null;
  };


  // ADD_PARENTHESIZED_PI_OVER_K_V1
  // New display-only cases:
  //   a*pi/(b*K) and (b*K)/(a*pi).
  // The existing n/pi cases are preserved below.

  const findAdjacentPair = (values, numbers, symbol) => {
    for (let index = 0; index < values.length - 1; index++) {
      const coefficient = String(values[index]).trim();

      if (
        numbers.includes(coefficient) &&
        String(values[index + 1]).trim() === symbol
      ) {
        return {
          indices: [index, index + 1],
          factors: [coefficient, symbol]
        };
      }
    }

    // Also support a product stored as one token,
    // for example "4*pi" or "6*K".
    const compact = symbol === 'pi'
      ? /^([246])\s*\*\s*pi$/
      : /^([23468])\s*\*\s*K$/;

    for (let index = 0; index < values.length; index++) {
      const found = compact.exec(
        String(values[index]).trim()
      );

      if (found && numbers.includes(found[1])) {
        return {
          indices: [index],
          factors: [found[1], symbol]
        };
      }
    }

    return null;
  };

  const removeIndices = (values, indices) =>
    values.filter((_, index) => !indices.includes(index));

  let match = null;

  const numeratorPi = findAdjacentPair(
    numerator, ['2', '4', '6'], 'pi'
  );

  const denominatorPi = findAdjacentPair(
    denominator, ['2', '4', '6'], 'pi'
  );

  const numeratorK = findAdjacentPair(
    numerator, ['2', '3', '4', '6', '8'], 'K'
  );

  const denominatorK = findAdjacentPair(
    denominator, ['2', '3', '4', '6', '8'], 'K'
  );

  if (numeratorPi && denominatorK) {
    match = {
      topIndices: numeratorPi.indices,
      bottomIndices: denominatorK.indices,
      ratioTop: numeratorPi.factors,
      ratioBottom: denominatorK.factors
    };
  } else if (numeratorK && denominatorPi) {
    match = {
      topIndices: numeratorK.indices,
      bottomIndices: denominatorPi.indices,
      ratioTop: numeratorK.factors,
      ratioBottom: denominatorPi.factors
    };
  }

  // Preserve the original 2pi/n and 4pi/n rule,
  // including its reciprocal cases.
  if (!match) {
    const locateN = values => values.findIndex(v =>
      allowed.has(String(v).trim())
    );

    let pair = locatePiPair(numerator);
    let nIndex = locateN(denominator);
    let reciprocal = false;

    if (!pair || nIndex === -1) {
      pair = locatePiPair(denominator);
      nIndex = locateN(numerator);
      reciprocal = true;
    }

    if (!pair || nIndex === -1) return null;

    match = reciprocal ? {
      topIndices: [nIndex],
      bottomIndices: pair.indices,
      ratioTop: [numerator[nIndex]],
      ratioBottom: pair.factors
    } : {
      topIndices: pair.indices,
      bottomIndices: [nIndex],
      ratioTop: pair.factors,
      ratioBottom: [denominator[nIndex]]
    };
  }

  const leftoverTop = removeIndices(
    numerator, match.topIndices
  );

  const leftoverBottom = removeIndices(
    denominator, match.bottomIndices
  );

  const ratioTop = match.ratioTop;
  const ratioBottom = match.ratioBottom;

  const hasLeftover =
    leftoverTop.length > 0 || leftoverBottom.length > 0;

  return (
    <span
      className={styles.recipeMathGroup}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        gap: '0.12em'
      }}
    >
      {hasLeftover && (
        leftoverBottom.length ? (
          <Quotient
            numerator={leftoverTop.length ? leftoverTop : ['1']}
            denominator={leftoverBottom}
            kind="fixed_pi_ratio_remainder"
          />
        ) : (
          <SvgFactorScope mode="numeratorOrdinary">
            <Product values={leftoverTop} side="numerator" />
          </SvgFactorScope>
        )
      )}

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          whiteSpace: 'nowrap'
        }}
      >
        
        {/* THIN_MATHEMATICAL_PI_PARENS_V1 */}
        <svg
          viewBox="0 0 14 56"
          width="0.33em"
          height="2.05em"
          style={{
            display: 'block',
            flex: '0 0 auto',
            alignSelf: 'center',
            overflow: 'visible'
          }}
          aria-hidden="true"
        >
          <path
            d="M12 1 C5 10 2 19 2 28 C2 37 5 46 12 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>

        <span
          style={{
            display: 'inline-flex',
            margin: '0 0.10em'
          }}
        >
          <Quotient
            numerator={ratioTop}
            denominator={ratioBottom}
            kind="fixed_pi_ratio_inner"
          />
        </span>

        
        <svg
          viewBox="0 0 14 56"
          width="0.33em"
          height="2.05em"
          style={{
            display: 'block',
            flex: '0 0 auto',
            alignSelf: 'center',
            overflow: 'visible'
          }}
          aria-hidden="true"
        >
          <path
            d="M2 1 C9 10 12 19 12 28 C12 37 9 46 2 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
}

function Quotient({ numerator, denominator, kind }) {
  const isGeometry =
    kind === 'external_geometry' ||
    kind === 'inversion_geometry';

  const normalized = isGeometry
    ? normalizeGeometricFactors(numerator, denominator)
    : {
        negative: false,
        numerator: numerator || [],
        denominator: denominator || []
      };

  const top = normalized.numerator;
  const bottom = normalized.denominator;

  const unifiedExternalSquareRoot =
    kind === 'external_geometry'
      ? UnifiedExternalGeometrySquareRoot({
          numerator: top,
          denominator: bottom
        })
      : null;

  if (unifiedExternalSquareRoot) {
    if (!normalized.negative) {
      return unifiedExternalSquareRoot;
    }

    return (
      <span
        className={styles.recipeMathGroup}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.12em',
          whiteSpace: 'nowrap'
        }}
      >
        <span aria-label="negative">−</span>
        {unifiedExternalSquareRoot}
      </span>
    );
  }

  // A fractional zeta power is a complete factor.
  // Keep the other factors together in their own quotient.
  const leadingZeta =
    kind === 'inversion_geometry' &&
    top.length >= 2 &&
    bottom.length > 0
      ? /^zeta\(([23])\)\^\(1\/([2-9]\d*)\)$/.exec(
          String(top[0]).trim()
        )
      : null;

  if (leadingZeta) {
    const grouped = (
      <span
        className={styles.recipeMathGroup}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          gap: '0.16em'
        }}
      >
        <SvgFactorScope mode="numeratorPower">
          <Expression source={top[0]} />
        </SvgFactorScope>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            whiteSpace: 'nowrap'
          }}
        >
          <span
            style={{
              fontFamily:
                "'STIX Two Math', 'Cambria Math', 'Times New Roman', serif",
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '1.3em',
              lineHeight: 1
            }}
          >
            (
          </span>

          <Quotient
            numerator={top.slice(1)}
            denominator={bottom}
            kind="grouped_inversion_zeta"
          />

          <span
            style={{
              fontFamily:
                "'STIX Two Math', 'Cambria Math', 'Times New Roman', serif",
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '1.3em',
              lineHeight: 1
            }}
          >
            )
          </span>
        </span>
      </span>
    );

    return normalized.negative ? (
      <span
        className={styles.recipeMathGroup}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.12em',
          whiteSpace: 'nowrap'
        }}
      >
        <span>−</span>
        {grouped}
      </span>
    ) : grouped;
  }


  // Parenthesize the specified pi-ratios before ordinary
  // fraction rendering. Nested quotients cannot retrigger this.
  const piRatio = (
    kind === 'inversion_geometry' ||
    kind === 'external_geometry' ||
    kind === 'external_boundary'
  ) ? FixedPiRatioParentheses({
    numerator: top,
    denominator: bottom
  }) : null;

  if (piRatio) {
    return normalized.negative ? (
      <span className={styles.recipeMathGroup}>
        <span>−</span>{piRatio}
      </span>
    ) : piRatio;
  }

  // Resolve the optional compact rendering before choosing
  // the fallback. A JSX element is truthy even when its
  // component ultimately returns null.
  const compactPower =
    kind === 'inversion_geometry'
      ? CommonInversionPower({
          numerator: top,
          denominator: bottom
        })
      : null;

  const hasPower = values =>
    values.some(value => /\^[1-9]\d*/.test(String(value)));

  const numeratorMode = hasPower(top)
    ? 'numeratorPower'
    : 'numeratorOrdinary';

  const denominatorMode = hasPower(bottom)
    ? 'denominatorPower'
    : 'denominatorOrdinary';

  // GROUPED_PI_RATIO_ROW_CENTERING_V1
  // Keep the special parenthesized pi-ratio fraction's
  // numerator and denominator visually centered on the
  // existing divisor line, without changing calibrations.
  const isGroupedPiRatioInner =
    kind === 'fixed_pi_ratio_inner' ||
    kind === 'grouped_pi_ratio_inner';

  const fractionClassName = isGroupedPiRatioInner
    ? `${styles.recipeFraction} ${styles.groupedPiRatioFraction}`
    : styles.recipeFraction;

  const numeratorClassName = isGroupedPiRatioInner
    ? `${styles.recipeNumerator} ${styles.groupedPiRatioRow}`
    : styles.recipeNumerator;

  const denominatorClassName = isGroupedPiRatioInner
    ? `${styles.recipeDenominator} ${styles.groupedPiRatioRow}`
    : styles.recipeDenominator;

  const content = !denominator?.length ? (
    <SvgFactorScope mode={numeratorMode}>
      <Product values={top} side="numerator" />
    </SvgFactorScope>
  ) : (
    <span className={fractionClassName}>
      <span className={numeratorClassName}>
        <SvgFactorScope mode={numeratorMode}>
          <Product values={top} side="numerator" />
        </SvgFactorScope>
      </span>
      <span className={denominatorClassName}>
        <SvgFactorScope mode={denominatorMode}>
          <Product values={bottom} side="denominator" />
        </SvgFactorScope>
      </span>
    </span>
  );

  
  // LEADING INVERSION COEFFICIENT GROUPING V2
  //
  // Keep compact-power expressions intact.
  // For other inversion fractions, visually separate an
  // initial numerical coefficient from the remaining
  // quotient without changing its algebraic value.
  const leadingCoefficient =
    kind === 'inversion_geometry' &&
    !compactPower &&
    top.length > 1 &&
    bottom.length > 0 &&
    !(
      bottom.length === 1 &&
      String(bottom[0]).trim() === '1'
    ) &&
    /^[0-9]+(?:\.[0-9]+)?$/.test(String(top[0]).trim())
      ? String(top[0]).trim()
      : null;

  const displayed = leadingCoefficient ? (
    <span
      className={styles.recipeMathGroup}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        gap: '0.12em'
      }}
    >
      <span className={styles.recipeNumber}>
        {leadingCoefficient}
      </span>

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          whiteSpace: 'nowrap'
        }}
      >
        <span
          style={{
            fontFamily:
              "'STIX Two Math', 'Cambria Math', 'Times New Roman', serif",
            fontWeight: 400,
            fontStyle: 'normal',
            fontSize: '1.3em',
            lineHeight: 1
          }}
        >
          (
        </span>

        <Quotient
          numerator={top.slice(1)}
          denominator={bottom}
          kind="grouped_inversion_coefficient"
        />

        <span
          style={{
            fontFamily:
              "'STIX Two Math', 'Cambria Math', 'Times New Roman', serif",
            fontWeight: 400,
            fontStyle: 'normal',
            fontSize: '1.3em',
            lineHeight: 1
          }}
        >
          )
        </span>
      </span>
    </span>
  ) : (compactPower || content);


  if (!normalized.negative) {
    return displayed;
  }

  // The minus belongs to the entire expression,
  // outside the fraction and its numerical factors.
  return (
    <span
      className={styles.recipeMathGroup}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.12em',
        whiteSpace: 'nowrap'
      }}
    >
      <span aria-label="negative">−</span>
      {displayed}
    </span>
  );
}


// Render the expression without a surrounding readout box.
export function RecipeInline({ value, kind }) {
  if (
    value &&
    Array.isArray(value.numerator) &&
    Array.isArray(value.denominator)
  ) {
    return (
      <Quotient
        numerator={value.numerator}
        denominator={value.denominator}
        kind={kind}
      />
    );
  }

  if (kind === 'root_transform' &&
      typeof value?.id === 'string') {
    return <ClosedFormRootExpression source={value.id} />;
  }

  if (typeof value === 'string') {
    return <Expression source={value} />;
  }

  return <span>{JSON.stringify(value ?? '—')}</span>;
}

// Symbol for the constant being constructed.
export function ConstantSymbol({ token }) {
  const name = String(token ?? '');

  // Natural momentum and natural-unit family.
  if (name === 'N_mom') {
    return (
      <span className={styles.recipeConstantSymbol}>
        𝒩<sub>mom</sub>
      </span>
    );
  }

  if (name === 'N_mom′' || name === "N_mom'") {
    return (
      <span className={styles.recipeConstantSymbol}>
        𝒩<sub>mom</sub>′
      </span>
    );
  }

  return (
    <span className={styles.recipeConstantSymbol}>
      <Atom token={name} />
    </span>
  );
}


// CLOSED-FORMS ROOT LABEL EXACT COPY V1
// Root-action typography follows the Closed-Forms dropdown.
// Other mathematical symbols retain their SVG calibration.
function ClosedFormRootExpression({ source }) {
  const parts = String(source ?? '').split(
    /(zhe_(?:theta|r|[1-4])(?:\^\d+)?)/g
  );

  return (
    <span className={styles.closedFormRootMathLabel}>
      {parts.map((part, index) => {
        const root = /^zhe_(theta|r|[1-4])(?:\^(\d+))?$/.exec(part);

        if (!root) {
          // Preserve the mathematical expression, including
          // arithmetic signs and multiplication.
          const pieces = part
            .replace(/\s*[·⋅×*]\s*/g, '\u00a0')
            .split(/([+−-])/);

          return (
            <React.Fragment key={index}>
              {pieces.map((piece, i) => {
                if (/^[+−-]$/.test(piece)) {
                  return (
                    <span
                      key={i}
                      style={{
                        fontFamily:
                          "'Cambria Math', 'STIX Two Math', 'Times New Roman', serif",
                        display: 'inline-block',
                        marginInline: '0.16em',
                        fontStyle: 'normal'
                      }}
                    >
                      {piece === '-' ? '−' : piece}
                    </span>
                  );
                }

                return (
                  <span key={i}>
                    {piece.trim()}
                  </span>
                );
              })}
            </React.Fragment>
          );
        }

        const subscript = root[1] === 'theta'
          ? 'θ'
          : root[1];

        // The root, subscript and exponent form one atom.
        // A product gap belongs AFTER that complete atom.
        const separator = parts[index + 1] || '';
        const followsProduct =
          /^[\s\u00a0]*[\u00a0*·⋅×][\s\u00a0]*$/.test(separator);

        return (
          <span
            key={index}
            style={{
              display: 'inline-block',
              whiteSpace: 'nowrap',
              marginRight: followsProduct ? '0.22em' : undefined
            }}
          >
            <span>ж</span>
            <sub>{subscript}</sub>
            {root[2] && <sup>{root[2]}</sup>}
          </span>
        );
      })}
    </span>
  );
}

export default function RecipeMath({ value, kind }) {
  let content;

  if (
    value &&
    Array.isArray(value.numerator) &&
    Array.isArray(value.denominator)
  ) {
    content = (
      <Quotient
        numerator={value.numerator}
        denominator={value.denominator}
        kind={kind}
      />
    );
  } else if (
    kind === 'root_transform' &&
    typeof value?.id === 'string'
  ) {
    content = <ClosedFormRootExpression source={value.id} />;
  } else if (typeof value === 'string') {
    content = <Expression source={value} />;
  } else {
    content = (
      <span className={styles.recipeRawFallback}>
        {JSON.stringify(value ?? '—')}
      </span>
    );
  }

  return (
    <div
      className={[
        styles.mathReadout,
        kind === 'root_transform'
          ? styles.rootActionMatchedSpacing
          : ''
      ].filter(Boolean).join(' ')}
    >
      <div className={styles.recipeMathExpression}>
        {content}
      </div>
    </div>
  );
}
