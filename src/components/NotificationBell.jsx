import { useEffect, useRef, useState } from "react";
import { Bell } from "./Icons";

export function NotificationBell({
  notifications = [],
  onSelectNotification,
  onMarkAllRead,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const hasUnread = notifications.some((n) => !n.read);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleItemClick = (notification) => {
    if (onSelectNotification) {
      onSelectNotification(notification);
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative p-2 rounded-xl bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {hasUnread && (
          <span
            aria-label="Unread notifications"
            className="w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white absolute top-1.5 right-1.5"
          />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#14253e]">Notifications</h3>
            {hasUnread && onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-semibold text-[#2573d9] hover:text-[#1d63bf] cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-400">
                No notifications yet.
              </p>
            ) : (
              notifications.map((notif) => {
                const formattedTime = notif.createdAt
                  ? new Date(notif.createdAt).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "";

                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => handleItemClick(notif)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 ${
                      notif.read ? "bg-white" : "bg-blue-50/40"
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        notif.read ? "bg-transparent" : "bg-red-500"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#14253e]">
                        {notif.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {notif.message}
                      </p>
                      {formattedTime && (
                        <p className="text-[10px] text-slate-400 mt-1">
                          {formattedTime}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
