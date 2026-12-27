import LayoutWrapper from '@/components/LayoutWrapper';
import { loadSymmetrySnapshot } from '../load-recipes';
import { loadNumericalResults } from '../load-numerical-results';
import DigitsGraph from './DigitsGraph';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Digits | Physics Monastery',
  description: 'Decimal-position geometry of the 288 constants'
};

export default function Page() {
  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  const rows = snapshot.recipes.map(recipe => {
    const result =
      numerical.records[String(recipe.constant_id)] || {};

    return {
      number: Number(recipe.recipe_number),
      column: Number(recipe.column),
      name: recipe.display_name || recipe.constant_id,
      id: recipe.constant_id,
      dimension: recipe.dimension || '',
      value: result.computed_precise ?? null
    };
  });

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

        {numerical.valid ? (
          <DigitsGraph rows={rows} />
        ) : (
          <p role="status" style={{ color: '#dfb77c' }}>
            {numerical.error}
          </p>
        )}
      </main>
    </LayoutWrapper>
  );
}
