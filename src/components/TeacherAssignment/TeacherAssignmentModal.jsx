
import { useEffect, useMemo, useState } from "react";
import { GraduationCap, BookOpen, Check } from "lucide-react";

import ModalShell from "../../shared/ModalShell.shared";
import FormField from "../../shared/FormField.shared";

import useUsers from "../../hook/Users/useUsers";
import useAcademicSessions from "../../hook/useAcademicSessions";

import api from "../../redux/config/Api.redux";

const INITIAL_FORM = {
  teacher_id: "",
  academic_session_id: "",
  class_ids: [],
};

const TeacherAssignmentModal = ({
  open,
  saving = false,
  assignment = null,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [errors, setErrors] = useState({});
  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(false);

  const isEdit = Boolean(assignment);

  // Fetch teachers and academic sessions
  const { users } = useUsers({ limit: 100 });
  const { sessions } = useAcademicSessions();

  // Only teachers
  const teachers = useMemo(
    () =>
      (users || []).filter(
        (user) => user.role_name?.toLowerCase() === "teacher"
      ),
    [users]
  );

  const teacherOptions = useMemo(
    () => [
      { value: "", label: "Select teacher" },
      ...teachers.map((teacher) => ({
        value: String(teacher.id),
        label: teacher.name,
      })),
    ],
    [teachers]
  );

  const sessionOptions = useMemo(
    () => [
      { value: "", label: "Select academic session" },
      ...(sessions || []).map((session) => ({
        value: String(session.id),
        label: session.name,
      })),
    ],
    [sessions]
  );

  // Fetch classes when modal opens
  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();

    const fetchClasses = async () => {
      setClassesLoading(true);

      try {
        const response = await api.get("/class/details", {
          params: {
            page: 1,
            limit: 100,
          },
          signal: controller.signal,
        });

        const result = response?.data?.data;

        const list = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : [];

        setClasses(list);
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          setClasses([]);
          console.error("Failed to fetch classes:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setClassesLoading(false);
        }
      }
    };

    fetchClasses();

    return () => controller.abort();
  }, [open]);

  // Reset or populate form when modal opens
  useEffect(() => {
    if (!open) return;

    const assignedClasses =
      assignment?.classes ||
      assignment?.school_classes ||
      [];

    setForm({
      teacher_id: assignment?.teacher_id
        ? String(assignment.teacher_id)
        : "",
      academic_session_id: assignment?.academic_session_id
        ? String(assignment.academic_session_id)
        : "",
      class_ids: assignedClasses.map((item) =>
        Number(item.class_id ?? item.id)
      ),
    });

    setErrors({});
  }, [open, assignment]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleClassToggle = (classId) => {
    setForm((prev) => {
      const selected = prev.class_ids.includes(classId);

      return {
        ...prev,
        class_ids: selected
          ? prev.class_ids.filter((id) => id !== classId)
          : [...prev.class_ids, classId],
      };
    });

    setErrors((prev) => ({
      ...prev,
      class_ids: "",
    }));
  };

  const handleClose = () => {
    if (saving) return;

    setForm({ ...INITIAL_FORM });
    setErrors({});
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};

    if (!form.teacher_id) {
      nextErrors.teacher_id = "Please select a teacher.";
    }

    if (!form.academic_session_id) {
      nextErrors.academic_session_id =
        "Please select an academic session.";
    }

    if (!form.class_ids.length) {
      nextErrors.class_ids =
        "Please select at least one class.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    const payload = {
      teacher_id: Number(form.teacher_id),
      class_ids: form.class_ids,
      academic_session_id: Number(form.academic_session_id),
    };

    const success = await onSubmit(payload, assignment?.id);

    if (success) {
      handleClose();
    }
  };

  const selectedClasses = form.class_ids.length;

  return (
    <ModalShell
      isOpen={open}
      onClose={handleClose}
      title={isEdit ? "Edit Teacher Assignment" : "Assign Teacher"}
      subtitle={
        isEdit
          ? "Update teacher, academic session and assigned classes"
          : "Assign a teacher to multiple classes"
      }
      icon={<GraduationCap size={22} />}
      maxWidth="max-w-2xl"
      disabled={saving}
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6">
        <div className="space-y-4">

          {/* Teacher */}
          <FormField
            label="Teacher"
            name="teacher_id"
            value={form.teacher_id}
            onChange={handleChange}
            options={teacherOptions}
            error={errors.teacher_id}
            required
            disabled={saving}
          />

          {/* Academic Session */}
          <FormField
            label="Academic Session"
            name="academic_session_id"
            value={form.academic_session_id}
            onChange={handleChange}
            options={sessionOptions}
            error={errors.academic_session_id}
            required
            disabled={saving}
          />

          {/* Classes */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">
                Select Classes <span className="text-red-500">*</span>
              </label>

              <span className="text-xs font-medium text-teal-700">
                {selectedClasses} selected
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/50 p-3">
              {classesLoading ? (
                <p className="py-5 text-center text-sm text-slate-400">
                  Loading classes...
                </p>
              ) : classes.length > 0 ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {classes.map((schoolClass) => {
                    const classId = Number(schoolClass.id);
                    const checked = form.class_ids.includes(classId);

                    return (
                      <button
                        key={schoolClass.id}
                        type="button"
                        disabled={saving}
                        onClick={() => handleClassToggle(classId)}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                          checked
                            ? "border-teal-600 bg-teal-50 text-teal-800"
                            : "border-slate-200 bg-white text-slate-600 hover:border-teal-300"
                        } disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen size={15} />
                          {schoolClass.name}
                        </span>

                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border ${
                            checked
                              ? "border-teal-600 bg-teal-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {checked && <Check size={13} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="py-5 text-center text-sm text-slate-400">
                  No classes available.
                </p>
              )}
            </div>

            {errors.class_ids && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.class_ids}
              </p>
            )}
          </div>

          {/* Selected Classes */}
          {selectedClasses > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.class_ids.map((id) => {
                const selectedClass = classes.find(
                  (item) => Number(item.id) === id
                );

                return (
                  <span
                    key={id}
                    className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700"
                  >
                    {selectedClass?.name || `Class ${id}`}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || classesLoading || !classes.length}
            className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? isEdit
                ? "Updating..."
                : "Assigning..."
              : isEdit
                ? "Update Assignment"
                : "Assign Teacher"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default TeacherAssignmentModal;
