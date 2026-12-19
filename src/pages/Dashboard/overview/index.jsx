import { useOutletContext } from "react-router";
import { DashboardOverview } from "../../../components/DashboardOverview";

function Overview() {
  const { user, reimbursements, onSelect } = useOutletContext();

  return (
    <DashboardOverview
      reimbursements={reimbursements}
      user={user}
      onSelectReimbursement={onSelect}
    />
  );
}

export default Overview;
