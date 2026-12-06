import { PageHeader, Empty } from '../ui/index.tsx';

export default function Page() {
  return (
    <div className="page">
      <PageHeader code="10 · Lecture Hall" title="Lecture Hall" />
      <Empty title="In preparation">This room is being built and is not yet open.</Empty>
    </div>
  );
}
