import fs from 'node:fs';
import path from 'node:path';

// The numerical snapshot must correspond to the
// same canonical YAML revision as the recipes.
//
// Never fall back to recipe-number indexing.
// Never expose stale or partially built results.

export function loadNumericalResults(snapshot) {

  const reject = reason => ({
    valid: false,
    error: reason,
    records: {}
  });

  const filename = path.join(
    process.cwd(),
    'src/app/288-symmetry-explorer/numerical-results.json'
  );

  let numerical;

  try {
    numerical = JSON.parse(
      fs.readFileSync(filename, 'utf8')
    );
  } catch {
    return reject(
      'Numerical results unavailable. Rebuild the constant engine.'
    );
  }

  if (numerical?.schema !== 2) {
    return reject(
      'Numerical snapshot uses an obsolete schema. Rebuild the constant engine.'
    );
  }

  if (numerical.source !== snapshot.source) {
    return reject(
      'Numerical and structural sources differ.'
    );
  }

  if (numerical.sha256 !== snapshot.sha256) {
    return reject(
      'Numerical results are stale. Rebuild the constant engine.'
    );
  }

  if (
    numerical.count !== 288 ||
    !numerical.records ||
    typeof numerical.records !== 'object' ||
    Array.isArray(numerical.records) ||
    Object.keys(numerical.records).length !== 288
  ) {
    return reject(
      'Numerical snapshot is incomplete.'
    );
  }

  const ids = snapshot.recipes.map(
    recipe => String(recipe.constant_id)
  );

  if (new Set(ids).size !== 288) {
    return reject(
      'Recipe identities are not unique.'
    );
  }

  for (const recipe of snapshot.recipes) {

    const id = String(recipe.constant_id);

    if (!Object.hasOwn(numerical.records, id)) {
      return reject(
        `Missing numerical result for ${id}.`
      );
    }

    const result = numerical.records[id];

    if (!result || result.constant_id !== id) {
      return reject(
        `Numerical identity mismatch for ${id}.`
      );
    }

    if (
      Number(result.recipe_number) !==
      Number(recipe.recipe_number)
    ) {
      return reject(
        `Recipe position mismatch for ${id}.`
      );
    }

    if (
      String(result.dimension ?? '-') !==
      String(recipe.dimension ?? '-')
    ) {
      return reject(
        `Numerical dimension mismatch for ${id}.`
      );
    }

    for (const field of [
      'computed',
      'computed_precise',
      'codata2022',
      'codata2018',
      'inversion_calculated',
      'inversion_display',
      'root_real',
      'root_imag',
      'root_modulus',
      'root_axis',
      'internal_real',
      'internal_imag'
    ]) {

      if (
        result[field] == null ||
        String(result[field]).trim() === ''
      ) {
        return reject(
          `Missing numerical field ${field} for ${id}.`
        );
      }
    }
  }

  return {
    valid: true,
    error: null,
    records: numerical.records
  };
}
