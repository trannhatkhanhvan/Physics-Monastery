import LayoutWrapper from "@/components/LayoutWrapper";
import { loadSymmetrySnapshot } from "../load-recipes";
import { loadNumericalResults } from "../load-numerical-results";
import StatisticsExplorer from "../statistics/StatisticsExplorer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Symmetry Engine | Physics Monastery"
};

export default function Page() {
  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  return (
    <LayoutWrapper>
      <StatisticsExplorer
        mode="engine"
        recipes={snapshot.recipes}
        numerical={numerical.records}
        numericalError={numerical.error}
        sourceHash={snapshot.sha256}
      />
    </LayoutWrapper>
  );
}
