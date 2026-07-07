const mongoose = require("mongoose");

const STATUS_VALUES = ["Todo", "In Progress", "Done"];
const PRIORITY_VALUES = ["Low", "Medium", "High"];

// Defines the only legal forward transitions. Used by the controller
// to reject any update that tries to skip a stage (e.g. Todo -> Done).
const ALLOWED_TRANSITIONS = {
  Todo: ["Todo", "In Progress"],
  "In Progress": ["In Progress", "Done"],
  Done: ["Done"], // moving backward from Done is rejected by design
};

// Numeric weight used for custom priority sorting (High > Medium > Low)
// instead of relying on MongoDB's default lexical sort order.
const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: "Todo",
      index: true, // supports efficient filtering by status
    },
    priority: {
      type: String,
      enum: PRIORITY_VALUES,
      default: "Medium",
      index: true, // supports efficient filtering by priority
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }, // include virtuals when sending JSON to client
    toObject: { virtuals: true },
  }
);

// Computed field: a task is overdue if its due date has passed and it
// isn't Done yet. Never stored as a literal status value in the DB.
taskSchema.virtual("isOverdue").get(function () {
  return this.status !== "Done" && this.dueDate < new Date();
});

// Compound index: most list queries filter by createdBy + status/priority together.
taskSchema.index({ createdBy: 1, status: 1 });
taskSchema.index({ createdBy: 1, priority: 1 });

taskSchema.statics.STATUS_VALUES = STATUS_VALUES;
taskSchema.statics.PRIORITY_VALUES = PRIORITY_VALUES;
taskSchema.statics.ALLOWED_TRANSITIONS = ALLOWED_TRANSITIONS;
taskSchema.statics.PRIORITY_WEIGHT = PRIORITY_WEIGHT;

module.exports = mongoose.model("Task", taskSchema);
