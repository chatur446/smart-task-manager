export default function TaskCard({ task, onDragStart, onEdit, onDelete }) {
  return (
    <div
      className={`task-card priority-edge-${task.priority} ${task.isOverdue ? "overdue" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
    >
      <div className="task-card-header">
        <h3>{task.title}</h3>
        <div className="task-card-actions">
          <button className="icon-btn" onClick={() => onEdit(task)} title="Edit task" aria-label="Edit task">
            ✎
          </button>
          <button
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(task)}
            title="Delete task"
            aria-label="Delete task"
          >
            ✕
          </button>
        </div>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span className={`priority-tag priority-${task.priority}`}>{task.priority}</span>
        <span className="due-date">
          {new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </span>
        {task.isOverdue && <span className="overdue-tag">Overdue</span>}
      </div>
    </div>
  );
}