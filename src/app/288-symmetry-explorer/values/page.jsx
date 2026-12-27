import LayoutWrapper from '@/components/LayoutWrapper';
import { loadSymmetrySnapshot } from '../load-recipes';
import { loadNumericalResults } from '../load-numerical-results';
import ValuesGraph from './ValuesGraph';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Values | Physics Monastery',
  description:
    'Logarithmic magnitudes of the 288 predicted constants and CODATA reference intervals'
};

const SUPERSCRIPTS = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
  '⁺': '+',
  '−': '-'
};

function parseReference(raw, year) {

  const text = String(raw ?? '').replace(
    /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺−]/g,
    character => SUPERSCRIPTS[character]
  );

  const match = text.match(
    /^\s*([+-]?\d+(?:\.\d+)?)(?:\((\d+)\))?\s*×\s*10\^([+-]?\d+)\s/
  );

  if (!match) return null;

  const mantissa = match[1];
  const uncertainty = match[2];
  const exponent = Number(match[3]);

  const decimalPlaces =
    mantissa.split('.')[1]?.length ?? 0;

  const center =
    Number(mantissa) * Math.pow(10, exponent);

  // Parenthesized CODATA uncertainties refer to
  // the last displayed digits of the mantissa.

  const sigma = uncertainty == null
    ? null
    : Number(uncertainty) *
      Math.pow(10, exponent - decimalPlaces);

  if (
    !Number.isFinite(center) ||
    center === 0 ||
    (sigma !== null &&
      (!Number.isFinite(sigma) || sigma < 0))
  ) return null;

  return {
    year,
    center,
    sigma,
    raw
  };
}

export default function Page() {

  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  let graphError = numerical.error;

  const rows = graphError
    ? []
    : snapshot.recipes.map(recipe => {

        const id = String(recipe.constant_id);
        const result = numerical.records[id];

        return {
          id,
          number: Number(recipe.recipe_number),
          column: Number(recipe.column),
          name: recipe.display_name || id,
          dimension: recipe.dimension || '-',

          predicted: Number(result.computed_precise),
          predictedText: result.computed_precise,
          computed: result.computed,

          references: [
            parseReference(result.codata2018, 2018),
            parseReference(result.codata2022, 2022)
          ].filter(Boolean)
        };
      }).sort((a, b) => a.number - b.number);

  if (!graphError) {

    const invalid = rows.filter(row =>
      !Number.isFinite(row.predicted) ||
      row.predicted === 0 ||
      row.references.length !== 2
    );

    if (rows.length !== 288 || invalid.length) {
      graphError =
        `Incomplete values data: ${invalid.length} invalid records.`;
    }
  }

  return (
    <LayoutWrapper>
      <main data-monastery-background="true" data-symmetry-page="outer" style={{
        background: '#0c111b',
        color: '#eff4fb',
        minHeight: '100dvh',
        padding: '10px clamp(12px, 3vw, 40px) 24px',
        fontFamily: "'Times New Roman', Times, serif"
      }}>
        <style>{`
          main[data-monastery-background="true"] {
            background:
              linear-gradient(
                rgba(0,0,0,0.73),
                rgba(0,0,0,0.73)
              ),
              url('/physics_monastery_background.jpg')
              center / cover no-repeat fixed
              #0c111b !important;
          }
        `}</style>

        {graphError ? (
          <p role="status" style={{ color: '#dfb77c' }}>
            {graphError}
          </p>
        ) : (
          <ValuesGraph rows={rows} />
        )}
      </main>
    </LayoutWrapper>
  );
}
