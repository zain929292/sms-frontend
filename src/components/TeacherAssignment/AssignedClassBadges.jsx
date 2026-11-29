
import { useState } from "react";

const AssignedClassBadges = ({
  classes = [],
  visibleCount = 3,
}) => {
  const [showAll, setShowAll] = useState(false);

  if (!classes?.length) {
    return (
      <span className="text-xs text-slate-400">
        No classes assigned
      </span>
    );
  }

  const visibleClasses = showAll
    ? classes
    : classes.slice(0, visibleCount);

  const remaining = classes.length - visibleCount;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visibleClasses.map((item) => (
        <span
          key={item.class_id}
          className="inline-flex items-center rounded-md border border-teal-100 bg-teal-50 px-1.5 py-0.5 text-xs font-medium text-teal-700"
        >
          {item.class_name}
        </span>
      ))}

      {!showAll && remaining > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          +{remaining} more
        </button>
      )}

      {showAll && classes.length > visibleCount && (
        <button
          type="button"
          onClick={() => setShowAll(false)}
          className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Show less
        </button>
      )}
    </div>
  );
};

export default AssignedClassBadges;
