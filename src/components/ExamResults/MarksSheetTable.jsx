
import { useEffect, useState } from "react";
import {
  Save,
  Search,
  ChevronLeft,
  ChevronRight,
  UserRound,
} from "lucide-react";

export default function MarksSheetTable({
  students = [],
  subjects = [],
  savedMarks = [],
  examId,
  classId,
  loading = false,
  savingStudentId = null,
  onSave,
}) {
  const [marks, setMarks] = useState({});
  const [search, setSearch] = useState("");
  const [activeStudentIndex, setActiveStudentIndex] = useState(0);

  // --------------------------------------------------
  // Load Existing Marks
  // --------------------------------------------------

  useEffect(() => {
    const initialMarks = {};

    savedMarks.forEach((item) => {
      const key = `${item.student_id}-${item.subject_id}`;
      initialMarks[key] = item.obtained_marks ?? "";
    });

    setMarks(initialMarks);
  }, [savedMarks, examId, classId]);

  // --------------------------------------------------
  // Helpers
  // --------------------------------------------------

  const getMarkKey = (studentId, subjectId) =>
    `${studentId}-${subjectId}`;

  const getStudentName = (student) =>
    student.student_name ||
    student.student?.name ||
    student.name ||
    "-";

  // --------------------------------------------------
  // Search Students
  // --------------------------------------------------

  const filteredStudents = students.filter((student) => {
    const name = getStudentName(student).toLowerCase();
    const rollNumber = String(student.roll_number || "").toLowerCase();
    const searchValue = search.toLowerCase().trim();

    return (
      name.includes(searchValue) ||
      rollNumber.includes(searchValue)
    );
  });

  const safeStudentIndex = Math.min(
    activeStudentIndex,
    Math.max(filteredStudents.length - 1, 0)
  );

  const activeStudent = filteredStudents[safeStudentIndex];

  // --------------------------------------------------
  // Handle Marks Change
  // --------------------------------------------------

  const handleMarksChange = (
    studentId,
    subjectId,
    value,
    totalMarks
  ) => {
    if (value !== "") {
      const numericValue = Number(value);

      if (
        !Number.isFinite(numericValue) ||
        numericValue < 0 ||
        numericValue > Number(totalMarks)
      ) {
        return;
      }
    }

    setMarks((prev) => ({
      ...prev,
      [getMarkKey(studentId, subjectId)]: value,
    }));
  };

  // --------------------------------------------------
  // Student Total
  // --------------------------------------------------

  const getStudentTotal = (studentId) => {
    let obtained = 0;
    let total = 0;
    let enteredCount = 0;

    subjects.forEach((subject) => {
      const value =
        marks[getMarkKey(studentId, subject.subject_id)];

      if (value !== undefined && value !== "") {
        obtained += Number(value);
        total += Number(subject.total_marks || 0);
        enteredCount += 1;
      }
    });

    return {
      obtained,
      total,
      enteredCount,
    };
  };

  // --------------------------------------------------
  // Save Student Marks
  // --------------------------------------------------

  const handleSave = async (student) => {
    const studentSubjects = subjects
      .filter((subject) => {
        const value = marks[
          getMarkKey(student.id, subject.subject_id)
        ];

        return value !== undefined && value !== "";
      })
      .map((subject) => ({
        subject_id: Number(subject.subject_id),
        obtained_marks: Number(
          marks[getMarkKey(student.id, subject.subject_id)]
        ),
      }));

    if (!studentSubjects.length || !onSave) {
      return;
    }

    await onSave({
      exam_id: Number(examId),
      class_id: Number(classId),
      students: [
        {
          student_id: Number(student.id),
          subjects: studentSubjects,
        },
      ],
    });
  };

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading marks sheet...
      </div>
    );
  }

  // --------------------------------------------------
  // Empty States
  // --------------------------------------------------

  if (!examId || !classId) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
        <p className="text-sm font-semibold text-slate-700">
          Select an exam and class
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Choose an exam and class to load the marks sheet.
        </p>
      </div>
    );
  }

  if (!subjects.length || !students.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
        <p className="text-sm font-semibold text-slate-700">
          No marks sheet data available
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {subjects.length === 0
            ? "No subjects are scheduled for this exam and class."
            : "No active students found in this class."}
        </p>
      </div>
    );
  }

  // --------------------------------------------------
  // Main UI
  // --------------------------------------------------

  return (
    <div className="space-y-3">

      {/* ==========================================
          MOBILE VIEW
      ========================================== */}

      <div className="space-y-3 md:hidden">

        {/* Search */}
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveStudentIndex(0);
            }}
            placeholder="Search student or roll number..."
            className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        {filteredStudents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
            <UserRound
              size={28}
              className="mx-auto text-slate-300"
            />

            <p className="mt-2 text-sm font-semibold text-slate-600">
              No student found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Try another name or roll number.
            </p>
          </div>
        ) : (
          <>
            {/* Student Navigation */}
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5">

              <button
                type="button"
                disabled={safeStudentIndex === 0}
                onClick={() =>
                  setActiveStudentIndex((prev) =>
                    Math.max(prev - 1, 0)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={19} />
              </button>

              <div className="text-center">
                <p className="text-xs font-bold text-slate-800">
                  Student {safeStudentIndex + 1} of{" "}
                  {filteredStudents.length}
                </p>

                <p className="mt-0.5 text-[10px] text-slate-500">
                  Enter marks for this student
                </p>
              </div>

              <button
                type="button"
                disabled={
                  safeStudentIndex === filteredStudents.length - 1
                }
                onClick={() =>
                  setActiveStudentIndex((prev) =>
                    Math.min(
                      prev + 1,
                      filteredStudents.length - 1
                    )
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={19} />
              </button>
            </div>

            {/* Active Student Card */}
            {activeStudent && (
              <>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                  {/* Student Information */}
                  <div className="border-b border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                        <UserRound size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {getStudentName(activeStudent)}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                          Roll No:{" "}
                          {activeStudent.roll_number || "-"}
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* Subjects */}
                  <div className="divide-y divide-slate-100">

                    {subjects.map((subject, index) => {
                      const value =
                        marks[
                          getMarkKey(
                            activeStudent.id,
                            subject.subject_id
                          )
                        ] ?? "";

                      return (
                        <div
                          key={subject.subject_id}
                          className="flex items-center gap-3 px-3 py-3"
                        >
                          {/* Subject Name */}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-700">
                              {index + 1}.{" "}
                              {subject.subject_name ||
                                subject.name ||
                                "Subject"}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-400">
                              Total Marks:{" "}
                              {Number(subject.total_marks || 0)}
                            </p>
                          </div>

                          {/* Marks Input */}
                          <div className="w-[105px] shrink-0">
                            <input
                              type="number"
                              inputMode="decimal"
                              min="0"
                              max={subject.total_marks}
                              step="any"
                              value={value}
                              placeholder="Marks"
                              onChange={(e) =>
                                handleMarksChange(
                                  activeStudent.id,
                                  subject.subject_id,
                                  e.target.value,
                                  subject.total_marks
                                )
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-3 text-center text-sm font-bold text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                            />
                          </div>
                        </div>
                      );
                    })}

                  </div>

                  {/* Student Total */}
                  {(() => {
                    const studentTotal = getStudentTotal(
                      activeStudent.id
                    );

                    return (
                      <div className="border-t border-slate-100 bg-slate-50 px-3 py-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-semibold text-slate-600">
                              Obtained Marks
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                              {studentTotal.enteredCount}/
                              {subjects.length} subjects entered
                            </p>
                          </div>

                          <p className="text-base font-bold text-teal-700">
                            {studentTotal.obtained.toFixed(2)}
                            <span className="mx-1 text-slate-400">
                              /
                            </span>
                            {studentTotal.total.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    );
                  })()}

                </div>

                {/* Sticky Save Button */}
                <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-sm">

                  {(() => {
                    const studentTotal = getStudentTotal(
                      activeStudent.id
                    );

                    const isSaving =
                      Number(savingStudentId) ===
                      Number(activeStudent.id);

                    return (
                      <button
                        type="button"
                        disabled={
                          studentTotal.enteredCount === 0 ||
                          isSaving ||
                          !onSave
                        }
                        onClick={() => handleSave(activeStudent)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSaving ? (
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          <Save size={17} />
                        )}

                        {isSaving ? "Saving..." : "Save Student Marks"}
                      </button>
                    );
                  })()}

                </div>
              </>
            )}
          </>
        )}

      </div>

      {/* ==========================================
          DESKTOP TABLE
      ========================================== */}

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left">

            <thead className="bg-slate-50">
              <tr>
                <th className="sticky left-0 z-20 min-w-[110px] border-b border-r border-slate-200 bg-slate-50 px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  Student
                </th>

                <th className="min-w-[50px] border-b border-r border-slate-200 px-3 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  Roll No.
                </th>

                {subjects.map((subject) => (
                  <th
                    key={subject.subject_id}
                    className="min-w-[125px] border-b border-r border-slate-200 px-3 py-3 text-center"
                  >
                    <p className="text-xs font-bold text-slate-700">
                      {subject.subject_name ||
                        subject.name ||
                        "Subject"}
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-slate-500">
                      Out of {Number(subject.total_marks || 0)}
                    </p>
                  </th>
                ))}

                <th className="min-w-[125px] border-b border-r border-slate-200 px-3 py-3 text-center text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  Total
                </th>

                <th className="sticky right-0 z-20 min-w-[100px] border-b border-slate-200 bg-slate-50 px-3 py-3 text-center text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {students.map((student) => {
                const studentTotal = getStudentTotal(student.id);

                const isSaving =
                  Number(savingStudentId) === Number(student.id);

                return (
                  <tr
                    key={student.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-4 py-3">
                      <p className="text-xs font-bold text-slate-800">
                        {getStudentName(student)}
                      </p>
                    </td>

                    <td className="border-r border-slate-100 px-3 py-3">
                      <span className="text-xs font-medium text-slate-600">
                        {student.roll_number || "-"}
                      </span>
                    </td>

                    {subjects.map((subject) => {
                      const value =
                        marks[
                          getMarkKey(
                            student.id,
                            subject.subject_id
                          )
                        ] ?? "";

                      return (
                        <td
                          key={subject.subject_id}
                          className="border-r border-slate-100 px-3 py-2"
                        >
                          <input
                            type="number"
                            min="0"
                            max={subject.total_marks}
                            step="any"
                            value={value}
                            placeholder="—"
                            onChange={(e) =>
                              handleMarksChange(
                                student.id,
                                subject.subject_id,
                                e.target.value,
                                subject.total_marks
                              )
                            }
                            className="w-full rounded-md border border-slate-200 bg-white px-2 py-2 text-center text-xs font-semibold text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                          />
                        </td>
                      );
                    })}

                    <td className="border-r border-slate-100 px-3 py-3 text-center">
                      <p className="text-xs font-bold text-slate-800">
                        {studentTotal.enteredCount > 0
                          ? `${studentTotal.obtained.toFixed(2)} / ${studentTotal.total.toFixed(2)}`
                          : "—"}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        {studentTotal.enteredCount}/{subjects.length} subjects
                      </p>
                    </td>

                    <td className="sticky right-0 z-10 bg-white px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={
                          studentTotal.enteredCount === 0 ||
                          isSaving ||
                          !onSave
                        }
                        onClick={() => handleSave(student)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3 py-2 text-[11px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSaving ? (
                          <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          <Save size={13} />
                        )}

                        Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      </div>

    </div>
  );
}
