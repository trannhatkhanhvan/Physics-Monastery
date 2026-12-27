// Closed-form discovery library.
//
// This is the editable source of truth for which named
// constants the independent search engine may use.
//
// Numerical values for existing tokens come from
// constant_engine/symbols/symbols.csv.
//
// Set enabled: false to exclude an entry.
// Add new tokens here as the library develops.

export const CLOSED_FORM_LIBRARY = [
  { token: 'G_Gi', enabled: true },
  { token: 's', enabled: true },
  { token: 'V_fe', enabled: true },
  { token: 'L', enabled: true },
  { token: 'K', enabled: true },
  { token: 'L_1', enabled: true },
  { token: 'C_d', enabled: true },
  { token: 'L_2', enabled: true },
  { token: 'D_d', enabled: true },
  { token: 'C_U', enabled: true },
  { token: 'pi', enabled: true },
  { token: 'G_Ga', enabled: true },
  { token: 'P_up', enabled: true },
  { token: 'S', enabled: true },
  { token: 'omega_2', enabled: true },
  { token: 'D_Do', enabled: true },
  { token: 'e', enabled: true },
  { token: 'e_pi', enabled: true },
  { token: 'e_gamma', enabled: true },
  { token: 'C_CFP', enabled: true },
  { token: 'x_infinity', enabled: true },
  { token: 'W_We', enabled: true },
  { token: 'L_LL', enabled: true },
  { token: 'M', enabled: true },
  { token: 'C_Q', enabled: true },
  { token: 'C_QA', enabled: true },
  { token: 'P', enabled: true },
  { token: 'j_01', enabled: true },
  { token: 'L_Li', enabled: true },
  { token: 'zeta_2', enabled: true },
  { token: 'zeta_3', enabled: true },
  { token: 'C_CF', enabled: true },
  { token: 'C_R1', enabled: true },
  { token: 'F*', enabled: true },
  { token: 'rho_prime', enabled: true },
  { token: 'V_5_2', enabled: true },
  { token: 'V_6_1', enabled: true },
  { token: 'V_K4_3', enabled: true },
  { token: 'V_7_2', enabled: true },
  { token: 'V_K5_1', enabled: true },
  { token: 'V_8_1', enabled: true },
  { token: 'V_9_2', enabled: true },
  { token: 'V_10_1', enabled: true },
  { token: 'V_11a247', enabled: true },
  { token: 'V_12a803', enabled: true },
  { token: 'V_13a3143', enabled: true },
  { token: 'V_6_2', enabled: true },
  { token: 'V_7_3', enabled: true },
  { token: 'V_7_4', enabled: true },
  { token: 'V_8_3', enabled: true },
  { token: 'V_6_3', enabled: true },
  { token: 'V_7_5', enabled: true },
  { token: 'V_7_6', enabled: true },
  { token: 'V_7_7', enabled: true },
  { token: 'V_8_18', enabled: true },
  { token: 'V_10_123', enabled: true },
];

// Additional real constants used by the Closed-Form Explorer.
// Keep their numerical definitions in one shared location.
export const CLOSED_FORM_ADDITIONS = Object.freeze([
  {
    token: 'rho_prime',
    name: 'prime constant',
    value: '0.414682509851111660248109622',
    dimension: '-'
  },
  {
    token: 'V_5_2',
    name: 'volume of the 5_2 knot complement',
    value: '2.8281220883307831627638988092766349427709813173006494770435203272588025483224716309369470179299991074',
    dimension: '-'
  },
  {
    token: 'V_6_1',
    name: 'volume of the 6_1 knot complement',
    value: '3.1639632288831439839910147159731544848127876715181152665829224419755659849630848398717252885615033467',
    dimension: '-'
  },
  {
    token: 'V_K4_3',
    name: 'volume of the K4_3 knot complement',
    value: '3.4742477613127422960290085536119319187978177080562172942217022303841060424409535818156517674435851570',
    dimension: '-'
  },
  {
    token: 'V_7_2',
    name: 'volume of the 7_2 knot complement',
    value: '3.3317442316411148239145691080297127955469579091860049212216044555987413728423665155788622603487862838',
    dimension: '-'
  },
  {
    token: 'V_K5_1',
    name: 'volume of the K5_1 knot complement',
    value: '3.4179148372375219972869820943562565646087855394166524390076420878685052819421596986100736203002598500',
    dimension: '-'
  },
  {
    token: 'V_8_1',
    name: 'volume of the 8_1 knot complement',
    value: '3.4272052462740162198635395900533060307058393707238053472622670270069375703531481117035581689583422190',
    dimension: '-'
  },
  {
    token: 'V_9_2',
    name: 'volume of the 9_2 knot complement',
    value: '3.4866601462950435898006128915367003198421186664239660615017870182130079238900210248050845919500911203',
    dimension: '-'
  },
  {
    token: 'V_10_1',
    name: 'volume of the 10_1 knot complement',
    value: '3.5261959907353757174499755657142716330635327679338191278063213641573173488861600312944113398139065160',
    dimension: '-'
  },
  {
    token: 'V_11a247',
    name: 'volume of the 11a_247 knot complement',
    value: '3.5538199185120429749208220995732950549156739474134096702619450802281945700158132866523428106560197127',
    dimension: '-'
  },
  {
    token: 'V_12a803',
    name: 'volume of the 12a_803 knot complement',
    value: '3.5738825405591410148064423668527379116213828252526035416896723348612670095906202273503670518843210103',
    dimension: '-'
  },
  {
    token: 'V_13a3143',
    name: 'volume of the 13a_3143 knot complement',
    value: '3.5889139177918995891985106559984915798272624070554396199231128686480448577616088127261832281665406180',
    dimension: '-'
  },
  {
    token: 'V_6_2',
    name: 'volume of the 6_2 knot complement',
    value: '4.4008325161230461014412038656409280339834854185164654585217525133166001309724053166771224302401813167',
    dimension: '-'
  },
  {
    token: 'V_7_3',
    name: 'volume of the 7_3 knot complement',
    value: '4.5921256970270625501966139946554737323543603265432708944260657650413630918647970258358684220677452093',
    dimension: '-'
  },
  {
    token: 'V_7_4',
    name: 'volume of the 7_4 knot complement',
    value: '5.1379412018734177698413483394748450356496750927357123685977480606785803076235188862584433098691049695',
    dimension: '-'
  },
  {
    token: 'V_8_3',
    name: 'volume of the 8_3 knot complement',
    value: '5.2386841007984401554864731063661609234225336039122565670185838108722064264460368595551822337575804936',
    dimension: '-'
  },
  {
    token: 'V_6_3',
    name: 'volume of the 6_3 knot complement',
    value: '5.6930210912813007651124832774812229269443017330068800378508706999954760725909067076549195424070400361',
    dimension: '-'
  },
  {
    token: 'V_7_5',
    name: 'volume of the 7_5 knot complement',
    value: '6.4435373808505730861433217166220580738732173682263229369631879809753221475587604386071102177145755945',
    dimension: '-'
  },
  {
    token: 'V_7_6',
    name: 'volume of the 7_6 knot complement',
    value: '7.0849259535108303647286514658429465358032692646187144103923572884527302111307147374718184012111890528',
    dimension: '-'
  },
  {
    token: 'V_7_7',
    name: 'volume of the 7_7 knot complement',
    value: '7.6433751723599554782218444485807710336426049910086081239212503593448722049003801762287754925821387141',
    dimension: '-'
  },
  {
    token: 'V_8_18',
    name: 'volume of the 8_18 knot complement',
    value: '12.3509062091582001747363044384261520141992567041199962806124788095475542448218992834928260842866258658',
    dimension: '-'
  },
  {
    token: 'V_10_123',
    name: 'volume of the 10_123 knot complement',
    value: '17.0857094829828612769009748404836548250383596094306290144361762902918627388638612290454394520218170824',
    dimension: '-'
  }
]);

export const CLOSED_FORM_RULES = {
  allowedOperations: ['multiply', 'divide'],
  allowUnaryNegative: true,
  allowAdditiveExpressions: false,

  complexityMin: 1,
  complexityMax: 10,
  complexityDefault: 3,

  maxIntegerComponent: 288,
};

// Count a nonzero rational coefficient in reduced form.
// 7/12 -> 2 parts
// 1/12 -> 1 part
// 7/1  -> 1 part
// 1/1  -> 1 part
export function rationalComponentCount(numerator, denominator) {
  let n = BigInt(numerator);
  let d = BigInt(denominator);

  if (n === 0n || d === 0n) {
    throw new Error('Rational components must be nonzero.');
  }

  n = n < 0n ? -n : n;
  d = d < 0n ? -d : d;

  const gcd = (a, b) => {
    while (b !== 0n) {
      [a, b] = [b, a % b];
    }
    return a;
  };

  const divisor = gcd(n, d);
  n /= divisor;
  d /= divisor;

  const count = Number(n !== 1n) + Number(d !== 1n);
  return Math.max(1, count);
}

export function enabledClosedFormConstants() {
  return CLOSED_FORM_LIBRARY
    .filter(entry => entry.enabled)
    .map(entry => entry.token);
}
