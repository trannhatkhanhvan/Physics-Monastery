const SUPERSCRIPTS = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3',
  '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7',
  '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+',
  '−': '-'
};

function decimal(raw) {

  const match = String(raw).trim().match(
    /^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i
  );

  if (!match) {
    throw new Error(`Invalid decimal: ${raw}`);
  }

  const fraction = match[3] || '';

  return {
    integer: BigInt(
      (match[1] === '-' ? '-' : '') +
      match[2] + fraction
    ),
    exponent:
      Number(match[4] || 0) - fraction.length
  };
}

function align(a, b) {

  const exponent = Math.min(
    a.exponent, b.exponent
  );

  return {
    a: a.integer *
      10n ** BigInt(a.exponent - exponent),

    b: b.integer *
      10n ** BigInt(b.exponent - exponent),

    exponent
  };
}

function subtract(a, b) {

  const aligned = align(a, b);

  return {
    integer: aligned.a - aligned.b,
    exponent: aligned.exponent
  };
}

function absolute(a) {

  return {
    ...a,
    integer: a.integer < 0n
      ? -a.integer : a.integer
  };
}

function ratio(a, b) {

  if (b.integer === 0n) {
    throw new Error('Division by zero.');
  }

  if (a.integer === 0n) return 0;

  const negative =
    (a.integer < 0n) !== (b.integer < 0n);

  const numerator = absolute(a).integer.toString();
  const denominator = absolute(b).integer.toString();

  const leading = text =>
    Number(
      text[0] + '.' + (text.slice(1, 17) || '0')
    );

  const exponent =
    a.exponent - b.exponent +
    numerator.length - denominator.length;

  return (negative ? -1 : 1) *
    leading(numerator) /
    leading(denominator) *
    Math.pow(10, exponent);
}

function numeric(a) {

  return Number(
    `${a.integer.toString()}e${a.exponent}`
  );
}


export function sigmaReference(
  predictedText,
  referenceText,
  year,
  expectedKind,
  expectedDigits
) {

  const normalized = String(referenceText).replace(
    /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺−]/g,
    ch => SUPERSCRIPTS[ch]
  );

  const match = normalized.match(
    /^\s*([+-]?\d+(?:\.\d+)?)(?:\((\d+)\))?\s*×\s*10\^([+-]?\d+)(?:\s|$)/
  );

  if (!match) {
    throw new Error(
      `Cannot parse CODATA ${year}: ${referenceText}`
    );
  }

  const predicted = decimal(predictedText);

  const center = decimal(
    `${match[1]}e${match[3]}`
  );

  // Preserve the existing Sigma graph convention:
  // prediction minus CODATA.

  const difference = subtract(predicted, center);

  const exponent = Number(match[3]);

  const decimalPlaces =
    match[1].split('.')[1]?.length ?? 0;

  let uncertainty;
  let method;
  let lastDigitExponent = null;

  if (match[2] != null) {

    // Measured constants use actual experimental
    // standard uncertainties.

    uncertainty = {
      integer: BigInt(match[2]),
      exponent: exponent - decimalPlaces
    };

    method = 'measured';

  } else {

    if (year === 2022 && expectedKind !== 'exact') {
      throw new Error(
        `Missing measured uncertainty: ${referenceText}`
      );
    }

    if (year === 2022) {

      // Use designated recipe precision rather than
      // formatting zeros in the numerical export.

      const digits = String(expectedDigits ?? '')
        .replace(/\D/g, '');

      if (!digits.length) {
        throw new Error(
          `Missing designated exact digits: ${referenceText}`
        );
      }

      const significantExponent =
        absolute(center).integer.toString().length
        + center.exponent - 1;

      lastDigitExponent =
        significantExponent - digits.length + 1;

    } else {

      // Historical reference precision.

      lastDigitExponent =
        exponent - decimalPlaces;
    }

    // One effective sigma = two last-digit units.
    // Five effective sigma = ten last-digit units.

    uncertainty = {
      integer: 2n,
      exponent: lastDigitExponent
    };

    method = 'effective-last-digit';
  }

  if (uncertainty.integer <= 0n) {
    throw new Error(
      `Invalid uncertainty: ${referenceText}`
    );
  }

  const sigmaResidual = ratio(
    difference,
    uncertainty
  );

  if (!Number.isFinite(sigmaResidual)) {
    throw new Error(
      `Invalid sigma residual: ${referenceText}`
    );
  }

  return {
    year,
    raw: referenceText,
    method,
    sigmaResidual,

    uncertainty:
      numeric(uncertainty),

    lastDigitUnit: lastDigitExponent == null
      ? null
      : 10 ** lastDigitExponent
  };
}


export function commonSigmaReferences(
  predictedText,
  reference2018,
  reference2022,
  expectedKind,
  expectedDigits
) {

  const historical = sigmaReference(
    predictedText,
    reference2018,
    2018,
    expectedKind,
    expectedDigits
  );

  const current = sigmaReference(
    predictedText,
    reference2022,
    2022,
    expectedKind,
    expectedDigits
  );

  const fixedScale = current.uncertainty;

  if (
    !Number.isFinite(fixedScale) ||
    fixedScale <= 0
  ) {
    throw new Error(
      'Invalid 2022 uncertainty scale.'
    );
  }

  const historicalRatio =
    historical.uncertainty / fixedScale;

  if (
    !Number.isFinite(historicalRatio) ||
    historicalRatio <= 0
  ) {
    throw new Error(
      'Invalid historical uncertainty ratio.'
    );
  }

  // sigmaReference currently calculates
  // prediction minus CODATA.
  //
  // Reverse that sign here so the plotted points
  // represent CODATA relative to the prediction.

  const center2018 =
    -historical.sigmaResidual * historicalRatio;

  const center2022 =
    -current.sigmaResidual;

  const radius2018 =
    5 * historicalRatio;

  const radius2022 = 5;

  return {

    historical: {
      ...historical,

      ownSigmaResidual:
        -historical.sigmaResidual,

      commonSigmaResidual:
        center2018,

      uncertaintyRatio:
        historicalRatio,

      radius:
        radius2018
    },

    current: {
      ...current,

      ownSigmaResidual:
        -current.sigmaResidual,

      commonSigmaResidual:
        center2022,

      uncertaintyRatio: 1,

      radius:
        radius2022
    },

    fixedScale
  };
}
