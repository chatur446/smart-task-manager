const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

// POST /tasks
const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, dueDate, status } = req.body;

  if (!title || !dueDate) {
    throw new ApiError(400, "Title and dueDate are required");
  }

  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    status,
    createdBy: req.user.id,
  });

  res.status(201).json({ success: true, task });
});

// GET /tasks?status=Todo&priority=High&search=report&sortBy=priority
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, sortBy } = req.query;

  const filter = { createdBy: req.user.id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: search, $options: "i" }; // partial, case-insensitive match

  let tasks = await Task.find(filter).lean({ virtuals: true });

  // Custom application-level priority sort (High > Medium > Low) rather
  // than relying on MongoDB's default alphabetical/lexical ordering.
  if (sortBy === "priority") {
    const weight = Task.PRIORITY_WEIGHT;
    tasks = tasks.sort((a, b) => weight[b.priority] - weight[a.priority]);
  } else {
    // Default: most recently created first
    tasks = tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.status(200).json({ success: true, count: tasks.length, tasks });
});

// PATCH /tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, priority, dueDate, status } = req.body;

  // Fetch once and reuse the same document for both the ownership
  // check and the update — avoids a redundant second query.
  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }
  if (task.createdBy.toString() !== req.user.id) {
    throw new ApiError(403, "Not authorized to modify this task");
  }

  // Enforce the strict linear status flow: Todo -> In Progress -> Done.
  // Skipping a stage, or any other unlisted transition, is rejected.
  if (status && status !== task.status) {
    const allowedNextStates = Task.ALLOWED_TRANSITIONS[task.status] || [];
    if (!allowedNextStates.includes(status)) {
      throw new ApiError(
        400,
        `Invalid status transition: cannot move from "${task.status}" to "${status}". ` +
          `Allowed flow is Todo -> In Progress -> Done.`
      );
    }
    task.status = status;
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  res.status(200).json({ success: true, task });
});

// DELETE /tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }
  if (task.createdBy.toString() !== req.user.id) {
    throw new ApiError(403, "Not authorized to delete this task");
  }

  await task.deleteOne();

  res.status(200).json({ success: true, message: "Task deleted" });
});

module.exports = { createTask, getTasks, updateTask, deleteTask };
