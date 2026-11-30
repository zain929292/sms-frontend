
import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";

const GlobalAlert = () => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const processAlerts = () => {
      const queue = window.__acadexAlertQueue || [];

      if (queue.length === 0) return;

      const newMessages = [...queue];
      queue.length = 0;

      setMessages((previous) => [...previous, ...newMessages]);
    };

    window.addEventListener("acadex:alert", processAlerts);

    // Process alerts that happened before this component mounted
    processAlerts();

    return () => {
      window.removeEventListener("acadex:alert", processAlerts);
    };
  }, []);

  const closeAlert = () => {
    setMessages((previous) => previous.slice(1));
  };

  if (!messages.length) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-[2px]">
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50">
              <Bell size={18} className="text-teal-700" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-800">
                Notification
              </h2>
              <p className="text-[11px] text-slate-400">Acadex</p>
            </div>
          </div>

          <button
            onClick={closeAlert}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={17} />
          </button>
        </div>

        <div className="px-4 py-5">
          <p className="whitespace-pre-wrap break-words text-[13px] leading-6 text-slate-600">
            {messages[0]}
          </p>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-4 py-3">
          <button
            onClick={closeAlert}
            className="rounded-lg bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlobalAlert;
