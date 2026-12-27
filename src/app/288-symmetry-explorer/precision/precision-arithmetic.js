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

export function precisionReference(
  predictedText,
  referenceText,
  year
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

  const difference = subtract(center, predicted);

  const relativeError = ratio(
    difference,
    absolute(predicted)
  );

  const decimalPlaces =
    match[1].split('.')[1]?.length ?? 0;

  const sigma = match[2] == null
    ? null
    : {
        integer: BigInt(match[2]),
        exponent:
          Number(match[3]) - decimalPlaces
      };

  const relativeSigma = sigma == null
    ? null
    : ratio(sigma, absolute(predicted));

  const sigmaResidual =
    sigma != null && sigma.integer !== 0n
      ? ratio(difference, sigma)
      : null;

  return {
    year,
    raw: referenceText,
    center: numeric(center),
    relativeError,
    relativeSigma,
    sigmaResidual,
    uncertainty: sigma == null
      ? null : numeric(sigma)
  };
}
