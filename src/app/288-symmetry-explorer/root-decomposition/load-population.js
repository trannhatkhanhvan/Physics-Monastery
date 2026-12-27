import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export function loadPopulation() {
  try {
    const root = process.cwd();

    const data = JSON.parse(
      fs.readFileSync(
        path.join(
          root,
          'symmetry_engine/latest-root-decomposition.json'
        ),
        'utf8'
      )
    );

    function digest(filename) {
      return createHash('sha256')
        .update(
          fs.readFileSync(
            path.join(root, filename)
          )
        )
        .digest('hex');
    }

    if (
      data.schema !== 1 ||
      data.canonical.length !== 8 ||
      data.canonical.some(m => m.total !== 36)
    ) {
      throw new Error(
        'Invalid root decomposition snapshot.'
      );
    }

    if (
      digest('constant_engine/recipes/constants.yaml')
        !== data.baseline.recipe_sha256 ||
      digest(
        'src/app/288-symmetry-explorer/numerical-results.json'
      ) !== data.baseline.numerical_sha256
    ) {
      throw new Error(
        'Root decomposition is stale. Regenerate the snapshot.'
      );
    }

    return { data, error: null };

  } catch (error) {

    return {
      data: null,
      error: error.message
    };
  }
}
