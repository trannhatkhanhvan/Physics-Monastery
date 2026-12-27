import LayoutWrapper from '@/components/LayoutWrapper';
import SymmetryExplorer from './SymmetryExplorer';
import {
  graphsHeaderButton
} from './explorer-button-styles';
import { loadSymmetrySnapshot } from './load-recipes';
import { loadNumericalResults } from './load-numerical-results';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Symmetry Explorer | Physics Monastery',
  description: 'Structural analysis of the 288-equation system'
};

export default function Page() {
  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  return (
    <LayoutWrapper>
      <main data-symmetry-page="outer"
        style={{
          color: '#eff4fb',
          fontFamily: "'Times New Roman', Times, serif",
          backgroundColor: '#0c111b',
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.73), rgba(0,0,0,0.73)), url('/physics_monastery_background.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          minHeight: '100dvh',
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          padding: '12px clamp(12px, 2vw, 28px)'
        }}
      >
        <SymmetryExplorer
          
          snapshot={snapshot}
          numericalResults={numerical.records}
          numericalError={numerical.error}
        />
      </main>
    </LayoutWrapper>
  );
}
