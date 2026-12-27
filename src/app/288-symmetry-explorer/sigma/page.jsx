import LayoutWrapper from '@/components/LayoutWrapper';
import { loadSymmetrySnapshot } from '../load-recipes';
import { loadNumericalResults } from '../load-numerical-results';
import { commonSigmaReferences } from './sigma-arithmetic';
import SigmaGraph from './SigmaGraph';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Sigma | Physics Monastery',
  description:
    'Historical CODATA comparisons on a fixed 2022 sigma scale'
};

export default function Page() {

  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  let graphError = numerical.error;
  let rows = [];

  if (!graphError) {

    try {

      rows = snapshot.recipes.map(recipe => {

        const id = String(recipe.constant_id);
        const result = numerical.records[id];

        const comparison = commonSigmaReferences(
          result.computed_precise,
          result.codata2018,
          result.codata2022,
          recipe.expected_kind,
          recipe.expected_digits
        );

        const ref2018 = comparison.historical;
        const ref2022 = comparison.current;

        return {
          number: Number(recipe.recipe_number),
          column: Number(recipe.column),
          name: recipe.display_name || id,
          id,
          dimension: recipe.dimension || '-',

          predicted: result.computed_precise,

          sigma2022: ref2022.commonSigmaResidual,
          sigma2018: ref2018.commonSigmaResidual,

          radius2022: ref2022.radius,
          radius2018: ref2018.radius,

          ownSigma2022: ref2022.ownSigmaResidual,
          ownSigma2018: ref2018.ownSigmaResidual,

          uncertaintyRatio2018:
            ref2018.uncertaintyRatio,

          fixedScale:
            comparison.fixedScale,

          has2022Bar: true,
          has2018Bar: true,

          method2022: ref2022.method,
          method2018: ref2018.method,

          reference2022: ref2022.raw,
          reference2018: ref2018.raw,

          uncertainty2022: ref2022.uncertainty,
          uncertainty2018: ref2018.uncertainty,

          lastDigitUnit2022: ref2022.lastDigitUnit,
          lastDigitUnit2018: ref2018.lastDigitUnit
        };
      });

      if (rows.length !== 288) {
        throw new Error(
          'Expected exactly 288 sigma records.'
        );
      }

      const measured = rows.filter(
        row => row.method2022 === 'measured'
      ).length;

      const effective = rows.filter(
        row => row.method2022 === 'effective-last-digit'
      ).length;

      if (measured !== 218 || effective !== 70) {
        throw new Error(
          `Unexpected uncertainty classification: ${
            measured
          } measured, ${effective} effective.`
        );
      }

    } catch (failure) {

      graphError = failure.message;
      rows = [];
    }
  }

  return (
    <LayoutWrapper>
      <main data-symmetry-page="outer" data-monastery-background="true" style={{
        background: 'transparent',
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
          <SigmaGraph rows={rows} />
        )}

      </main>
    </LayoutWrapper>
  );
}
