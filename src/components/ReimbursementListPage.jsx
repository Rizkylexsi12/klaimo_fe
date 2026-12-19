import { useOutletContext } from "react-router";
import { ReimbursementList } from "./ReimbursementList";

function ReimbursementListPage({ title, status }) {
  const { reimbursements, onSelect } = useOutletContext();
  const items = status
    ? reimbursements.filter((r) => r.status === status)
    : reimbursements;

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400 uppercase">
          Reimbursement
        </p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          {title}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Menampilkan {items.length} pengajuan
        </p>
      </div>
      <ReimbursementList reimbursements={items} onSelect={onSelect} />
    </div>
  );
}

export default ReimbursementListPage;
