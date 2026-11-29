
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  getTeacherAssignments,
  createTeacherAssignments,
  updateTeacherAssignments,
  deleteTeacherAssignments,
} from "../../redux/api_data/teacherAssignApi/TeacherAssignApi";

const EMPTY_PAGINATION = {
  current_page: 1,
  per_page: 20,
  last_page: 1,
  total: 0,
};

// GROUP ASSIGNMENTS BY TEACHER + ACADEMIC SESSION
const groupTeacherAssignments = (records = []) => {
  const grouped = new Map();

  records.forEach((row) => {
    const teacherId = row.teacher_id ?? row.teacher?.id;

    const teacherName =
      row.teacher_name || row.teacher?.name || "Unknown teacher";

    const sessionId =
      row.academic_session_id ??
      row.academic_session?.id ??
      row.session?.id;

    const sessionName =
      row.academic_session_name ||
      row.academic_session?.name ||
      row.session_name ||
      row.session?.name ||
      "—";

    const groupKey = `${teacherId ?? teacherName}_${sessionId ?? sessionName}`;

    if (!grouped.has(groupKey)) {
      grouped.set(groupKey, {
        id: row.id,
        teacher_id: teacherId,
        teacher_name: teacherName,
        academic_session_id: sessionId,
        academic_session_name: sessionName,
        classes: [],
      });
    }

    const group = grouped.get(groupKey);

    // Support flat class fields
    if (row.class_name || row.class_id) {
      group.classes.push({
        id: row.class_id ?? row.id,
        name: row.class_name || "Class",
      });
    }

    // Support nested class arrays
    const nestedClasses = row.classes || row.school_classes || [];

    if (Array.isArray(nestedClasses)) {
      nestedClasses.forEach((schoolClass) => {
        group.classes.push({
          id: schoolClass.id,
          name: schoolClass.name || schoolClass.class_name || "Class",
        });
      });
    }

    // Remove duplicate classes
    group.classes = group.classes.filter(
      (schoolClass, index, self) =>
        self.findIndex(
          (item) =>
            String(item.id ?? item.name) ===
            String(schoolClass.id ?? schoolClass.name)
        ) === index
    );
  });

  return Array.from(grouped.values());
};

const errorMessage = (error) => {
  const data = error?.response?.data;

  const firstValidationError = Object.values(
    data?.errors || {}
  ).flat()[0];

  return (
    firstValidationError ||
    data?.message ||
    data?.error ||
    "Something went wrong."
  );
};

const useTeacherAssignments = (initialLimit = 20) => {
  const [assignments, setAssignments] = useState([]);

  const [pagination, setPagination] = useState({
    ...EMPTY_PAGINATION,
    per_page: initialLimit,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(initialLimit);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // FETCH ASSIGNMENTS
  const fetchAssignments = useCallback(
    async (page = currentPage, limit = itemsPerPage) => {
      setLoading(true);

      try {
        const response = await getTeacherAssignments({
          page,
          limit,
        });

        const result = response?.data;

        const records = Array.isArray(result?.data)
          ? result.data
          : [];

        setAssignments(groupTeacherAssignments(records));

        const paginationData =
          result?.pagination || result?.meta || result;

        setPagination({
          current_page: paginationData?.current_page || page,
          per_page: paginationData?.per_page || limit,
          last_page: paginationData?.last_page || 1,
          total: paginationData?.total ?? records.length,
        });
      } catch (error) {
        console.error("Failed to fetch teacher assignments:", error);

        toast.error(errorMessage(error));
        setAssignments([]);
      } finally {
        setLoading(false);
      }
    },
    [currentPage, itemsPerPage]
  );

  // INITIAL FETCH + PAGINATION
  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  // CREATE ASSIGNMENT
  const createAssignment = async (payload) => {
    setSaving(true);

    try {
      await createTeacherAssignments(payload);

      toast.success("Teacher assigned successfully.");

      await fetchAssignments(currentPage, itemsPerPage);

      return true;
    } catch (error) {
      console.error("Failed to assign teacher:", error);

      toast.error(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  // UPDATE ASSIGNMENT
  const updateAssignment = async (id, payload) => {
    setSaving(true);

    try {
      await updateTeacherAssignments(id, payload);

      toast.success("Teacher assignment updated successfully.");

      await fetchAssignments(currentPage, itemsPerPage);

      return true;
    } catch (error) {
      console.error("Failed to update teacher assignment:", error);

      toast.error(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  // DELETE ASSIGNMENT
  const deleteAssignment = async (id) => {
    setSaving(true);

    try {
      await deleteTeacherAssignments(id);

      toast.success("Teacher assignment deleted successfully.");

      await fetchAssignments(currentPage, itemsPerPage);

      return true;
    } catch (error) {
      console.error("Failed to delete teacher assignment:", error);

      toast.error(errorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  // PAGINATION
  const handlePageChange = useCallback((page) => {
    setCurrentPage(Number(page));
  }, []);

  const handleLimitChange = useCallback((limit) => {
    setItemsPerPage(Number(limit));
    setCurrentPage(1);
  }, []);

  return {
    assignments,
    pagination,
    loading,
    saving,
    currentPage,
    itemsPerPage,
    handlePageChange,
    handleLimitChange,
    fetchAssignments,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
};

export default useTeacherAssignments;
