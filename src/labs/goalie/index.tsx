import { PageHeader, Empty } from '../../ui/index.tsx';

export default function Page() {
  return (
    <div className="page">
      <PageHeader code="L3 · Laboratory" title="Goaltending Geometry" />
      <Empty title="In preparation">This room is being built and is not yet open.</Empty>
    </div>
  );
}
