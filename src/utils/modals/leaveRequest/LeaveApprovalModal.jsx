
import { useEffect, useState } from "react";
import {
  CalendarDays,
  UserRound,
  CheckCircle,
  XCircle,
  ClipboardCheck,
  Clock3,
  FileText,
} from "lucide-react";

import ModalShell from "../../../shared/ModalShell.shared";
import { useModalAnimation } from "../../../shared/useModalAnimation.hook";

const LeaveApprovalModal = ({
  isOpen,
  onClose,
  leaveRequest,
  onSubmit,
  approving = false,
}) => {
  const { shouldRender, isAnimating } =
    useModalAnimation(isOpen, 300);

  const [status, setStatus] = useState("");
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    setStatus("");
    setApprovalRemarks("");
    setErrors({});
  }, [isOpen, leaveRequest]);

  const handleClose = () => {
    if (approving) return;
    onClose();
  };

  const handleStatusChange = (value) => {
    setStatus(value);

    setErrors((prev) => ({
      ...prev,
      status: "",
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!status) {
      newErrors.status = "Please select an approval decision.";
    }

    if (!approvalRemarks.trim()) {
      newErrors.approval_remarks =
        "Please enter approval remarks.";
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    onSubmit({
      status,
      approval_remarks: approvalRemarks.trim(),
    });
  };

  if (!shouldRender) return null;

  const isApproved = status === "approved";

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const statusColors = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={handleClose}
      title="Leave Request Approval"
      subtitle="Review and process leave request."
      icon={<ClipboardCheck size={20} />}
      maxWidth="max-w-xl"
      disabled={approving}
    >
      <div
        className={`transform transition-all duration-300 ${
          isAnimating
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        }`}
      >
        <form onSubmit={handleSubmit} className="p-4 sm:p-5">

          {/* Request Information */}
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <FileText size={16} />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Request #{leaveRequest?.id || "-"}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Leave application details
                  </p>
                </div>
              </div>

              <span
                className={`rounded-md border px-2.5 py-1 text-[10px] font-semibold capitalize ${
                  statusColors[leaveRequest?.status] ||
                  statusColors.pending
                }`}
              >
                {leaveRequest?.status || "Pending"}
              </span>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-4 p-4">

              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  <UserRound size={12} />
                  Requested By
                </p>
                <p className="text-xs font-semibold text-slate-800">
                  {leaveRequest?.user_name || "-"}
                </p>
              </div>

              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Leave Type
                </p>
                <p className="text-xs font-semibold capitalize text-slate-800">
                  {leaveRequest?.leave_type || "-"}
                </p>
              </div>

              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  <CalendarDays size={12} />
                  Start Date
                </p>
                <p className="text-xs font-semibold text-slate-800">
                  {formatDate(leaveRequest?.start_date)}
                </p>
              </div>

              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  <CalendarDays size={12} />
                  End Date
                </p>
                <p className="text-xs font-semibold text-slate-800">
                  {formatDate(leaveRequest?.end_date)}
                </p>
              </div>

            </div>

            {/* Duration */}
            <div className="mx-4 mb-3 flex items-center justify-between rounded-md bg-teal-50/70 px-3 py-2.5">
              <div className="flex items-center gap-2 text-teal-800">
                <Clock3 size={14} />
                <span className="text-[11px] font-medium">
                  Total Duration
                </span>
              </div>

              <span className="text-xs font-bold text-teal-800">
                {leaveRequest?.total_days ?? 0} Days
              </span>
            </div>

            {/* Reason */}
            <div className="border-t border-slate-100 px-4 py-3">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Leave Reason
              </p>

              <p className="text-xs leading-5 text-slate-600">
                {leaveRequest?.reason || "No reason provided."}
              </p>
            </div>
          </div>

          {/* Decision */}
          <div className="mt-5">
            <label className="mb-2 block text-xs font-bold text-slate-700">
              Approval Decision
              <span className="ml-1 text-red-500">*</span>
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                disabled={approving}
                onClick={() => handleStatusChange("approved")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all ${
                  isApproved
                    ? "border-green-500 bg-green-50 text-green-700 ring-1 ring-green-100"
                    : "border-slate-200 bg-white text-slate-600 hover:border-green-400 hover:text-green-700"
                } disabled:opacity-50`}
              >
                <CheckCircle size={15} />
                Approve
              </button>

              <button
                type="button"
                disabled={approving}
                onClick={() => handleStatusChange("rejected")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all ${
                  status === "rejected"
                    ? "border-red-500 bg-red-50 text-red-700 ring-1 ring-red-100"
                    : "border-slate-200 bg-white text-slate-600 hover:border-red-400 hover:text-red-700"
                } disabled:opacity-50`}
              >
                <XCircle size={15} />
                Reject
              </button>

            </div>

            {errors.status && (
              <p className="mt-1.5 text-[11px] text-red-500">
                {errors.status}
              </p>
            )}
          </div>

          {/* Remarks */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Approval Remarks
              <span className="ml-1 text-red-500">*</span>
            </label>

            <textarea
              rows={3}
              maxLength={255}
              value={approvalRemarks}
              disabled={approving}
              onChange={(e) => {
                setApprovalRemarks(e.target.value);

                setErrors((prev) => ({
                  ...prev,
                  approval_remarks: "",
                }));
              }}
              placeholder="Write your remarks..."
              className={`w-full resize-none rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:opacity-50 ${
                errors.approval_remarks
                  ? "border-red-300 focus:border-red-400 focus:ring-red-50"
                  : "border-slate-200 focus:border-teal-500 focus:ring-teal-50"
              }`}
            />

            <div className="mt-1 flex items-center justify-between">
              {errors.approval_remarks ? (
                <p className="text-[10px] text-red-500">
                  {errors.approval_remarks}
                </p>
              ) : (
                <span className="text-[10px] text-slate-400">
                  Maximum 255 characters
                </span>
              )}

              <span className="text-[10px] text-slate-400">
                {approvalRemarks.length}/255
              </span>
            </div>
          </div>

          {/* Decision Preview */}
          {status && (
            <div
              className={`mt-3 flex items-center gap-2 rounded-md px-3 py-2 ${
                isApproved
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {isApproved ? (
                <CheckCircle size={14} />
              ) : (
                <XCircle size={14} />
              )}

              <p className="text-[11px] font-medium">
                {isApproved
                  ? "This request will be approved."
                  : "This request will be rejected."}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={approving}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={approving || !status}
              className={`flex min-w-[145px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isApproved
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {approving ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Processing...
                </>
              ) : isApproved ? (
                <>
                  <CheckCircle size={14} />
                  Confirm Approval
                </>
              ) : (
                <>
                  <XCircle size={14} />
                  Confirm Rejection
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </ModalShell>
  );
};

export default LeaveApprovalModal;
