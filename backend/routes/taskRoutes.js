const express = require("express");
const protect = require("../middleware/auth");
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const router = express.Router();

// Every route below requires a valid JWT
router.use(protect);

router.route("/").post(createTask).get(getTasks);
router.route("/:id").patch(updateTask).delete(deleteTask);

module.exports = router;
