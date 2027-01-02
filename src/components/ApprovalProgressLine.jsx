export function ApprovalProgressLine({ approvals = [], compact = false }) {
  if (!approvals || approvals.length === 0) return null;

  return (
    <div className="w-full">
      {/* Horizontal Stepper Progress Line */}
      <div className="relative flex items-start justify-between w-full">
        {approvals.map((step, index) => {
          const isLast = index === approvals.length - 1;
          const isCompleted = step.status === "completed";
          const isCurrent = step.status === "current";
          const isRejected = step.status === "rejected";

          // Line color between current node and next node
          const lineColor = isCompleted
            ? "bg-emerald-500"
            : isRejected
            ? "bg-red-300"
            : "bg-slate-200";

          // Circle styles based on status
          let circleStyles =
            "bg-white border-2 border-slate-300 text-slate-400";
          if (isCompleted) {
            circleStyles =
              "bg-emerald-500 border-2 border-emerald-500 text-white shadow-xs";
          } else if (isCurrent) {
            circleStyles =
              "bg-blue-50 border-2 border-[#2573d9] text-[#2573d9] ring-4 ring-blue-500/15";
          } else if (isRejected) {
            circleStyles =
              "bg-red-500 border-2 border-red-500 text-white shadow-xs";
          }

          // Label styles
          let labelStyles = "text-slate-400 font-medium";
          if (isCompleted) {
            labelStyles = "text-emerald-700 font-semibold";
          } else if (isCurrent) {
            labelStyles = "text-[#2573d9] font-bold";
          } else if (isRejected) {
            labelStyles = "text-red-600 font-bold";
          }

          return (
            <div
              key={step.role || index}
              className="relative flex-1 flex flex-col items-center text-center"
            >
              {/* Connector Line to next step */}
              {!isLast && (
                <div
                  className={`absolute ${
                    compact ? "top-3" : "top-4"
                  } left-1/2 w-full h-0.5 ${lineColor} transition-colors duration-300`}
                />
              )}

              {/* Step Node Circle */}
              <div
                className={`relative z-10 flex items-center justify-center rounded-full font-bold transition-all duration-300 ${
                  compact ? "w-6 h-6 text-[10px]" : "w-8 h-8 text-xs"
                } ${circleStyles}`}
              >
                {isCompleted ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={compact ? "w-3.5 h-3.5" : "w-4 h-4"}
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : isRejected ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={compact ? "w-3.5 h-3.5" : "w-4 h-4"}
                  >
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>

              {/* Role Label */}
              <span
                className={`mt-1.5 leading-tight px-1 ${
                  compact ? "text-[11px]" : "text-xs"
                } ${labelStyles}`}
              >
                {step.label}
              </span>

              {/* Status / Approver info (non-compact mode) */}
              {!compact && (
                <div className="mt-0.5 px-1">
                  {step.approver ? (
                    <p className="text-[11px] text-slate-500">
                      {step.approver}
                    </p>
                  ) : (
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      {isCurrent ? "Menunggu" : step.status}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Detailed Notes List (when in modal / non-compact mode and any step has notes/approver/attachment/paymentDate) */}
      {!compact &&
        approvals.some(
          (s) => s.notes || s.approvedAt || s.attachment || s.paymentDate
        ) && (
        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
          {approvals
            .filter(
              (s) => s.notes || s.approver || s.attachment || s.paymentDate
            )
            .map((step) => (
              <div
                key={step.role}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200/70"
              >
                <div>
                  <span className="font-semibold text-slate-800">
                    {step.label}
                  </span>
                  {step.approver && (
                    <span className="text-slate-500"> • {step.approver}</span>
                  )}
                  {step.paymentDate && (
                    <p className="text-slate-600 mt-0.5">
                      Payment Date:{" "}
                      <span className="font-medium text-slate-800">
                        {step.paymentDate}
                      </span>
                    </p>
                  )}
                  {step.notes && (
                    <p className="text-slate-600 italic mt-0.5">
                      &ldquo;{step.notes}&rdquo;
                    </p>
                  )}
                  {step.attachment && (
                    <p className="mt-1">
                      <a
                        href={step.attachment.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-indigo-600 hover:text-indigo-500 break-all"
                      >
                        {step.attachment.name}
                      </a>
                    </p>
                  )}
                </div>
                {step.approvedAt && (
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {new Date(step.approvedAt).toLocaleString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default ApprovalProgressLine;
