import LayoutWrapper from "@/components/LayoutWrapper";
import { loadSymmetrySnapshot } from "../load-recipes";
import { loadNumericalResults } from "../load-numerical-results";
import StatisticsExplorer from "./StatisticsExplorer";
import { loadPopulation } from "../root-decomposition/load-population";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Symmetry Statistics | Physics Monastery",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;

  const allowed = [
    "families", "external", "internal",
    "boundaries", "groups", "root"
  ];

  const initialTab = allowed.includes(params?.view)
    ? params.view
    : "families";

  const rootPopulation = loadPopulation();
  const snapshot = loadSymmetrySnapshot();
  const numerical = loadNumericalResults(snapshot);

  return (
    <LayoutWrapper>
      <StatisticsExplorer
        initialTab={initialTab}
        rootPopulation={rootPopulation}
        recipes={snapshot.recipes}
        numerical={numerical.records}
        numericalError={numerical.error}
          sourceHash={snapshot.sha256}
      />
    </LayoutWrapper>
  );
}
