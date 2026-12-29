import { useOutletContext } from "react-router";
import { DashboardOverview } from "../../../components/DashboardOverview";

function Overview() {
  const {
    user,
    reimbursements,
    onSelect,
    notifications,
    onSelectNotification,
    onMarkAllNotificationsRead,
  } = useOutletContext();

  return (
    <DashboardOverview
      reimbursements={reimbursements}
      user={user}
      onSelectReimbursement={onSelect}
      notifications={notifications}
      onSelectNotification={onSelectNotification}
      onMarkAllNotificationsRead={onMarkAllNotificationsRead}
    />
  );
}

export default Overview;
