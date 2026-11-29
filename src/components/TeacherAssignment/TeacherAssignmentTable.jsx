
import { useCallback } from "react";
import {
  GraduationCap,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";

import Table from "../../utils/table/Table.util";
import AssignedClassBadges from "./AssignedClassBadges";

const TeacherAssignmentTable = ({
  assignments = [],
  total = 0,
  currentPage = 1,
  itemsPerPage = 10,
  totalPages = 1,
  loading = false,
  searchTerm = "",
  onRefresh,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
  limitOptions = [10, 25, 50, 100],
}) => {
  const columns = [
    {
      key: "id",
      label: "ID",
      width: "60px",
      render: (row) => (
        <span className="text-xs font-medium text-slate-500">
          #{row.id}
        </span>
      ),
    },
    {
      key: "teacher",
      label: "TEACHER",
      render: (row) => {
        const teacherName =
          row.teacher_name ||
          row.teacher?.name ||
          row.user?.name ||
          "Unknown teacher";

        return (
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <GraduationCap size={15} />
            </span>

            <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
              {teacherName}
            </p>
          </div>
        );
      },
    },
    {
      key: "classes",
      label: "ASSIGNED CLASSES",
      render: (row) => {
        const classes =
          row.classes ||
          row.school_classes ||
          row.assigned_classes ||
          row.class_assignments ||
          [];

        const classList = Array.isArray(classes)
          ? classes
          : classes?.data || [];

        const formattedClasses = classList.map(
          (schoolClass, index) => ({
            class_id:
              schoolClass.class_id ??
              schoolClass.id ??
              index,
            class_name:
              schoolClass.class_name ||
              schoolClass.name ||
              "Class",
          })
        );

        return (
          <div className="max-w-xs">
            <AssignedClassBadges
              classes={formattedClasses}
              visibleCount={2}
            />
          </div>
        );
      },
    },
    {
      key: "academic_session",
      label: "ACADEMIC SESSION",
      render: (row) => {
        const sessionName =
          row.academic_session_name ||
          row.academic_session?.name ||
          row.academicSession?.name ||
          row.session_name ||
          row.session?.name;

        return (
          <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600">
            {sessionName || "—"}
          </span>
        );
      },
    },
  ];

  const getRowActions = useCallback(
    (row) => [
      {
        label: "Edit Assignment",
        icon: <Pencil size={14} />,
        onClick: (selectedRow) =>
          onEdit?.(selectedRow || row),
      },
      {
        label: "Delete Assignment",
        icon: <Trash2 size={14} />,
        variant: "danger",
        onClick: (selectedRow) =>
          onDelete?.(selectedRow || row),
      },
    ],
    [onEdit, onDelete]
  );

  return (
    <div className="min-w-0 overflow-hidden rounded-xl">
      <Table
        title="Teacher Assignment Directory"
        description="View and manage teacher assignments across academic classes."
        // actionButton={
        //   <button
        //     type="button"
        //     disabled={loading}
        //     onClick={onRefresh}
        //     className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
        //   >
        //     <RefreshCw
        //       size={14}
        //       className={loading ? "animate-spin" : ""}
        //     />
        //     Refresh
        //   </button>
        // }
        columns={columns}
        data={assignments}
        keyField="id"
        loading={loading}
        emptyMessage={
          searchTerm
            ? "No matching teacher assignments found. Try another search."
            : "No teacher assignments available. Assign your first teacher to get started."
        }
        getRowActions={getRowActions}
        pagination={{
          page: currentPage,
          limit: itemsPerPage,
          total,
          last_page: totalPages,
        }}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        limitOptions={limitOptions}
      />
    </div>
  );
};

export default TeacherAssignmentTable;
