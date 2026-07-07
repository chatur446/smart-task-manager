import { useState } from "react";
import TaskCard from "./TaskCard";

export default function KanbanColumn({ status, tasks, onDragStart, onDropTask, onEdit, onDelete }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData("text/task-id");
    const fromStatus = e.dataTransfer.getData("text/from-status");
    if (taskId && fromStatus !== status) {
      onDropTask(taskId, fromStatus, status);
    }
  };

  return (
    <div
      className={`kanban-column ${isDragOver ? "drag-over" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="kanban-column-header">
        <h2>{status}</h2>
        <span className="column-count">{tasks.length}</span>
      </div>

      <div className="kanban-column-body">
        {tasks.length === 0 ? (
          <p className="column-empty">Drop a task here</p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onDragStart={onDragStart}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}