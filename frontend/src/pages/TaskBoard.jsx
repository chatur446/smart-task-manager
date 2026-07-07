import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import KanbanColumn from "../components/KanbanColumn";
import TaskFormModal from "../components/TaskFormModal";
import ConfirmDialog from "../components/ConfirmDialog";

const STATUSES = ["Todo", "In Progress", "Done"];

const ALLOWED_TRANSITIONS = {
  Todo: ["Todo", "In Progress"],
  "In Progress": ["In Progress", "Done"],
  Done: ["Done"],
};

export default function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("priority");
  const [loading, setLoading] = useState(true);

  const [formTask, setFormTask] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sortBy };
      if (priority) params.priority = priority;
      if (search) params.search = search;
      const { data } = await api.get("/tasks", { params });
      setTasks(data.tasks);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load tasks", "error");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priority, search, sortBy]);

  useEffect(() => {
    const timeout = setTimeout(fetchTasks, 250);
    return () => clearTimeout(timeout);
  }, [fetchTasks]);

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData("text/task-id", task._id);
    e.dataTransfer.setData("text/from-status", task.status);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropTask = async (taskId, fromStatus, toStatus) => {
    const allowed = ALLOWED_TRANSITIONS[fromStatus] || [];
    if (!allowed.includes(toStatus)) {
      showToast(`Can't move a task from "${fromStatus}" straight to "${toStatus}"`, "error");
      return;
    }
    try {
      await api.patch(`/tasks/${taskId}`, { status: toStatus });
      showToast(`Task moved to "${toStatus}"`, "success");
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not update task", "error");
    }
  };

  const handleCreateOrUpdate = async (payload) => {
    if (formTask && formTask._id) {
      await api.patch(`/tasks/${formTask._id}`, payload);
      showToast("Task updated", "success");
    } else {
      await api.post("/tasks", payload);
      showToast("Task created", "success");
    }
    setFormTask(undefined);
    fetchTasks();
  };

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      showToast("Task deleted", "success");
      setDeleteTarget(null);
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not delete task", "error");
      setDeleteTarget(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Smart Task Manager</h1>
          <p className="header-subtitle">Drag a card to move it forward</p>
        </div>
        <div className="header-actions">
          <span className="welcome-text">Hi, {user?.name}</span>
          <button className="logout-btn" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </header>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="priority">Sort: Priority</option>
          <option value="newest">Sort: Newest</option>
        </select>
        <button className="add-task-btn" onClick={() => setFormTask(null)}>
          + New Task
        </button>
      </div>

      {loading ? (
        <p className="empty-text">Loading board...</p>
      ) : (
        <div className="kanban-board">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasksByStatus(status)}
              onDragStart={handleDragStart}
              onDropTask={handleDropTask}
              onEdit={(task) => setFormTask(task)}
              onDelete={(task) => setDeleteTarget(task)}
            />
          ))}
        </div>
      )}

      {formTask !== undefined && (
        <TaskFormModal
          initialTask={formTask}
          onClose={() => setFormTask(undefined)}
          onSubmit={handleCreateOrUpdate}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete task"
          message={`Delete "${deleteTarget.title}"? This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}