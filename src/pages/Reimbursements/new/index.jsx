import { useOutletContext } from "react-router";
import { ReimbursementForm } from "../../../components/ReimbursementForm";

function NewReimbursement() {
  const { onSubmit } = useOutletContext();

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400">Reimbursement</p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          Create new order
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Isi formulir di bawah untuk mengajukan penggantian biaya baru
        </p>
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
        <ReimbursementForm onSubmit={onSubmit} />
      </div>
    </div>
  );
}

export default NewReimbursement;
