import { PageHeader, Empty } from '../../ui/index.tsx';

export default function Page() {
  return (
    <div className="page">
      <PageHeader code="L1 · Laboratory" title="Tactical Rink Laboratory" />
      <Empty title="In preparation">This room is being built and is not yet open.</Empty>
    </div>
  );
}
