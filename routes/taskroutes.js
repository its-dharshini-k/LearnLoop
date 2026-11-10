
const express = require("express");
const mongoose = require("mongoose");

const Task = require("../models/task");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// Protect all task routes
router.use(authMiddleware);


// =====================================
// 1. GET ALL TASKS
// =====================================

router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.session.userId
        }).sort({ date: 1 });

        return res.status(200).json(tasks);

    } catch (error) {
        console.error("Fetch tasks error:", error);

        return res.status(500).json({
            message: "Unable to fetch tasks."
        });
    }
});


// =====================================
// 2. ADD NEW TASK
// =====================================

router.post("/", async (req, res) => {
    try {
        const { title, subject, date } = req.body;

        if (!title || !subject || !date) {
            return res.status(400).json({
                message: "Please fill in all required task details."
            });
        }

        const taskDate = new Date(date);

        if (isNaN(taskDate.getTime())) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const newTask = new Task({
            user: req.session.userId,
            title: title.trim(),
            subject: subject.trim(),
            date: taskDate,
            status: "pending"
        });

        await newTask.save();

        return res.status(201).json({
            message: "Task added successfully!",
            task: newTask
        });

    } catch (error) {
        console.error("Add task error:", error);

        return res.status(500).json({
            message: "Unable to add task."
        });
    }
});


// =====================================
// 3. UPDATE TASK
// =====================================

router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, subject, date } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        if (!title || !subject || !date) {
            return res.status(400).json({
                message: "Please fill in all required task details."
            });
        }

        const taskDate = new Date(date);

        if (isNaN(taskDate.getTime())) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: id,
                user: req.session.userId
            },
            {
                title: title.trim(),
                subject: subject.trim(),
                date: taskDate
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        return res.status(200).json({
            message: "Task updated successfully!",
            task: updatedTask
        });

    } catch (error) {
        console.error("Update task error:", error);

        return res.status(500).json({
            message: "Unable to update task."
        });
    }
});


// =====================================
// 4. UPDATE TASK STATUS
// =====================================

router.patch("/:id/status", async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        if (!["pending", "completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid task status."
            });
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: id,
                user: req.session.userId
            },
            {
                status: status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        return res.status(200).json({
            message: "Task status updated!",
            task: updatedTask
        });

    } catch (error) {
        console.error("Update task status error:", error);

        return res.status(500).json({
            message: "Unable to update task status."
        });
    }
});


// =====================================
// 5. DELETE TASK
// =====================================

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        const deletedTask = await Task.findOneAndDelete({
            _id: id,
            user: req.session.userId
        });

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        return res.status(200).json({
            message: "Task deleted successfully!"
        });

    } catch (error) {
        console.error("Delete task error:", error);

        return res.status(500).json({
            message: "Unable to delete task."
        });
    }
});

console.log("TASK ROUTES LOADED SUCCESSFULLY!");

module.exports = router;
