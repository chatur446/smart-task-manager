// Defines the only forward transition allowed from each status,
// mirroring the backend's ALLOWED_TRANSITIONS so the UI only ever
// offers valid next steps to the user.
const NEXT_STATUS = {
  Todo: "In Progress",
  "In Progress": "Done",
  Done: null,
};

export default function TaskCard({ task, onAdvanceStatus, onDelete }) {
  const nextStatus = NEXT_STATUS[task.status];

  return (
    <div className={`task-card ${task.isOverdue ? "overdue" : ""}`}>
      <div className="task-card-header">
        <h3>{task.title}</h3>
        <button className="delete-btn" onClick={() => onDelete(task._id)} title="Delete task">
          ✕
        </button>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span className={`badge status-${task.status.replace(" ", "-")}`}>{task.status}</span>
        <span className={`badge priority-${task.priority}`}>{task.priority}</span>
        <span className="due-date">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
        {task.isOverdue && <span className="overdue-tag">OVERDUE</span>}
      </div>

      {nextStatus && (
        <button className="advance-btn" onClick={() => onAdvanceStatus(task._id, nextStatus)}>
          Move to "{nextStatus}"
        </button>
      )}
    </div>
  );
}
