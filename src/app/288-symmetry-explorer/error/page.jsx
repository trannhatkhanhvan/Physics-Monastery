import LayoutWrapper from '@/components/LayoutWrapper';
import { loadSymmetrySnapshot } from '../load-recipes';
import { loadNumericalResults } from '../load-numerical-results';
import ErrorGraph from './ErrorGraph';
import { posterGroups } from '../statistics/poster-moves.mjs';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Inversions | Physics Monastery',
  description: 'Five-sigma inversion-number intervals for the 288 equations'
};

export default function Page() {
  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  const canonicalGroups = posterGroups(snapshot.recipes);

  const groupMembership = new Map();

  canonicalGroups.forEach((group, index) => {
    for (const number of group.numbers) {
      groupMembership.set(number, {
        key: group.key,
        index: index + 1,
        label: `C${group.column} G${group.island}`
      });
    }
  });

  const rows = snapshot.recipes.map(recipe => {
    const result =
      numerical.records[String(recipe.constant_id)] || {};

    return {
      number: Number(recipe.recipe_number),
      column: Number(recipe.column),
      island: String(recipe.island),
      posterGroup: groupMembership.get(
        Number(recipe.recipe_number)
      ),
      name: recipe.display_name || recipe.constant_id,
      id: recipe.constant_id,

      // Keep 2022 as the default active dataset.
      center:
        result.inversion_calculated_2022 ??
        result.inversion_calculated ??
        null,
      sigma:
        result.inversion_uncertainty_2022 ??
        result.inversion_uncertainty ??
        null,
      method:
        result.inversion_uncertainty_method_2022 ??
        result.inversion_uncertainty_method ??
        null,

      // Explicit year-specific inversion data.
      center2022:
        result.inversion_calculated_2022 ??
        result.inversion_calculated ??
        null,
      sigma2022:
        result.inversion_uncertainty_2022 ??
        result.inversion_uncertainty ??
        null,
      method2022:
        result.inversion_uncertainty_method_2022 ??
        result.inversion_uncertainty_method ??
        null,

      center2018:
        result.inversion_calculated_2018 ?? null,
      sigma2018:
        result.inversion_uncertainty_2018 ?? null,
      method2018:
        result.inversion_uncertainty_method_2018 ?? null,

      root: recipe.root_transform?.id ?? '',
      combine: recipe.combine ?? '*',

      rootReal: result.root_real ?? null,
      rootImag: result.root_imag ?? null,
      rootModulus: result.root_modulus ?? null,
      rootAxis: result.root_axis ?? null,

      // Legacy/default internal geometry
      internalReal:
        result.internal_real_2022 ??
        result.internal_real ??
        null,
      internalImag:
        result.internal_imag_2022 ??
        result.internal_imag ??
        null,
      internalSigma:
        result.internal_uncertainty_2022 ??
        result.internal_uncertainty ??
        null,

      // Explicit year-specific internal geometry
      internalReal2022:
        result.internal_real_2022 ??
        result.internal_real ??
        null,
      internalImag2022:
        result.internal_imag_2022 ??
        result.internal_imag ??
        null,
      internalSigma2022:
        result.internal_uncertainty_2022 ??
        result.internal_uncertainty ??
        null,

      internalReal2018:
        result.internal_real_2018 ?? null,
      internalImag2018:
        result.internal_imag_2018 ?? null,
      internalSigma2018:
        result.internal_uncertainty_2018 ?? null
    };
  });

  const finite = value =>
    value != null &&
    String(value).trim() !== '' &&
    Number.isFinite(Number(value));

  const missing2018 = rows.filter(
    row => !finite(row.center2018)
  );

  const missing2022 = rows.filter(
    row => !finite(row.center)
  );

  const graphError = numerical.error || (
    missing2018.length || missing2022.length
      ? `Incomplete inversion data: ${
          missing2018.length
        } missing 2018 centers, ${
          missing2022.length
        } missing 2022 centers. Rebuild the constant engine.`
      : null
  );

  return (
    <LayoutWrapper>
      <main data-monastery-background="true" data-symmetry-page="outer" style={{
        background: '#0c111b',
        color: '#eff4fb',
        minHeight: '100dvh',
        padding: '10px clamp(12px, 3vw, 40px) 24px',
        fontFamily: 'Arial, sans-serif'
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
          <ErrorGraph rows={rows} />
        )}
      </main>
    </LayoutWrapper>
  );
}
