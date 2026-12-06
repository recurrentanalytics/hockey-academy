import { PageHeader, Empty } from '../ui/index.tsx';

export default function Page() {
  return (
    <div className="page">
      <PageHeader code="03 · Research Library" title="Research Library" />
      <Empty title="In preparation">This room is being built and is not yet open.</Empty>
    </div>
  );
}
