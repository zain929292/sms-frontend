
import { useState } from "react";

import TeacherAssignmentsHeader from "../../components/TeacherAssignment/TeacherAssignmentsHeader";
import TeacherAssignmentTable from "../../components/TeacherAssignment/TeacherAssignmentTable";
import TeacherAssignmentModal from "../../components/TeacherAssignment/TeacherAssignmentModal";

import useTeacherAssignments from "../../hook/TeacherAssignments/useTeacherAssignments";

const TeacherAssignments = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  const {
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
  } = useTeacherAssignments();

  // OPEN CREATE MODAL
  const handleCreateNew = () => {
    setSelectedAssignment(null);
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const handleEditAssignment = (assignment) => {
    setSelectedAssignment(assignment);
    setModalOpen(true);
  };

  // CLOSE MODAL
  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedAssignment(null);
  };

  // CREATE OR UPDATE ASSIGNMENT
  const handleSaveAssignment = async (payload, assignmentId) => {
    const success = assignmentId
      ? await updateAssignment(assignmentId, payload)
      : await createAssignment(payload);

    if (success) {
      handleCloseModal();
    }

    return success;
  };

  // DELETE ASSIGNMENT
  const handleDeleteAssignment = async (assignment) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the assignment of ${assignment.teacher_name}?`
    );

    if (!confirmed) return;

    await deleteAssignment(assignment.id);
  };

  const totalPages = pagination?.last_page || 1;
  const totalRecords = pagination?.total || 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <TeacherAssignmentsHeader
        onAssignTeacher={handleCreateNew}
        assignmentsCount={totalRecords}
      />

      {/* Table */}
      <TeacherAssignmentTable
        assignments={assignments}
        total={totalRecords}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        totalPages={totalPages}
        loading={loading}
        onRefresh={() => fetchAssignments(currentPage, itemsPerPage)}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
        onEdit={handleEditAssignment}
        onDelete={handleDeleteAssignment}
      />

      {/* Create / Edit Modal */}
      <TeacherAssignmentModal
        open={modalOpen}
        saving={saving}
        assignment={selectedAssignment}
        onClose={handleCloseModal}
        onSubmit={handleSaveAssignment}
      />
    </div>
  );
};

export default TeacherAssignments;
