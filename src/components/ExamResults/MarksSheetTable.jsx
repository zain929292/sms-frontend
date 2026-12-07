
import { useEffect, useState } from "react";
import { Save } from "lucide-react";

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

  useEffect(() => {
    const initialMarks = {};

    savedMarks.forEach((item) => {
      const key = `${item.student_id}-${item.subject_id}`;
      initialMarks[key] = item.obtained_marks ?? "";
    });

    setMarks(initialMarks);
  }, [savedMarks, examId, classId]);

  const getMarkKey = (studentId, subjectId) =>
    `${studentId}-${subjectId}`;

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

  const getStudentTotal = (studentId) => {
    let obtained = 0;
    let total = 0;
    let enteredCount = 0;

    subjects.forEach((subject) => {
      const value = marks[getMarkKey(studentId, subject.subject_id)];

      if (value !== undefined && value !== "") {
        obtained += Number(value);
        total += Number(subject.total_marks || 0);
        enteredCount += 1;
      }
    });

    return { obtained, total, enteredCount };
  };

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

    if (!studentSubjects.length || !onSave) return;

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

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading marks sheet...
      </div>
    );
  }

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

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="sticky left-0 z-20 min-w-[65px] border-b border-r border-slate-200 bg-slate-50 px-2 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-600 sm:min-w-[160px] sm:px-4 sm:py-3 sm:text-[11px]">
                Student
              </th>

              <th className="min-w-[45px] border-b border-r border-slate-200 px-2 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-600 sm:min-w-[80px] sm:px-3 sm:py-3 sm:text-[11px]">
                Roll No.
              </th>

              {subjects.map((subject) => (
                <th
                  key={subject.subject_id}
                  className="min-w-[85px] border-b border-r border-slate-200 px-2 py-2 text-center sm:min-w-[125px] sm:px-3 sm:py-3"
                >
                  <p className="max-w-[110px] text-[10px] font-bold leading-tight text-slate-700 sm:max-w-none sm:text-xs">
                    {subject.subject_name || subject.name || "Subject"}
                  </p>

                  <p className="mt-1 text-[9px] font-medium text-slate-500 sm:text-[10px]">
                    Out of {Number(subject.total_marks || 0)}
                  </p>
                </th>
              ))}

              <th className="min-w-[100px] border-b border-r border-slate-200 px-2 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-600 sm:min-w-[125px] sm:px-3 sm:py-3 sm:text-[11px]">
                Total
              </th>

              <th className="sticky right-0 z-20 min-w-[65px] border-b border-slate-200 bg-slate-50 px-1.5 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-600 sm:min-w-[100px] sm:px-3 sm:py-3 sm:text-[11px]">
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
                  <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-2 py-2 sm:px-4 sm:py-3">
                    <p className="max-w-[105px] break-words text-[10px] font-bold leading-tight text-slate-800 sm:max-w-[150px] sm:text-xs">
                      {student.student_name ||
                        student.student?.name ||
                        student.name ||
                        "-"}
                    </p>
                  </td>

                  <td className="border-r border-slate-100 px-2 py-2 sm:px-3 sm:py-3">
                    <span className="text-[10px] font-medium text-slate-600 sm:text-xs">
                      {student.roll_number || "-"}
                    </span>
                  </td>

                  {subjects.map((subject) => {
                    const value =
                      marks[
                        getMarkKey(student.id, subject.subject_id)
                      ] ?? "";

                    return (
                      <td
                        key={subject.subject_id}
                        className="border-r border-slate-100 px-1.5 py-2 sm:px-3"
                      >
                        <input
                          type="number"
                          min="0"
                          max={subject.total_marks}
                          step="0"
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
                          className="w-full min-w-[58px] rounded border border-slate-200 bg-white px-1 py-1.5 text-center text-[11px] font-semibold text-slate-700 outline-none transition focus:border-teal-500 focus:ring-1 focus:ring-teal-100 sm:min-w-[80px] sm:rounded-md sm:px-2 sm:py-2 sm:text-xs"
                        />
                      </td>
                    );
                  })}

                  <td className="border-r border-slate-100 px-1.5 py-2 text-center sm:px-3 sm:py-3">
                    <p className="whitespace-nowrap text-[10px] font-bold tabular-nums text-slate-800 sm:text-xs">
                      {studentTotal.enteredCount > 0
                        ? `${studentTotal.obtained.toFixed(2)} / ${studentTotal.total.toFixed(2)}`
                        : "—"}
                    </p>

                    <p className="mt-0.5 whitespace-nowrap text-[9px] text-slate-500 sm:mt-1 sm:text-[10px]">
                      {studentTotal.enteredCount}/{subjects.length} subjects
                    </p>
                  </td>

                  <td className="sticky right-0 z-10 bg-white px-1 py-2 text-center sm:px-3 sm:py-3">
                    <button
                      type="button"
                      disabled={
                        studentTotal.enteredCount === 0 ||
                        isSaving ||
                        !onSave
                      }
                      onClick={() => handleSave(student)}
                      className="inline-flex items-center justify-center gap-1 rounded bg-[var(--primary)] px-1.5 py-1.5 text-[9px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-1.5 sm:rounded-md sm:px-3 sm:py-2 sm:text-[11px]"
                    >
                      {isSaving ? (
                        <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-white border-t-transparent sm:h-3 sm:w-3" />
                      ) : (
                        <Save size={11} />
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
  );
}
