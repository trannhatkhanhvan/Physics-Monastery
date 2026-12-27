import LayoutWrapper from '@/components/LayoutWrapper';
import RelationsExplorer from './RelationsExplorer';
import data from './relations-data.json';

export const metadata = {
  title: 'NIST Relations | Physics Monastery',
};

export default function Page() {
  return (
    <LayoutWrapper>
      <RelationsExplorer data={data} />
    </LayoutWrapper>
  );
}
