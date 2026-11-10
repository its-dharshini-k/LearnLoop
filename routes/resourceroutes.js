
const express = require("express");
const mongoose = require("mongoose");

const Resource = require("../models/resource");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// Protect all resource routes
router.use(authMiddleware);


// =====================================
// 1. GET ALL RESOURCES
// =====================================

router.get("/", async (req, res) => {
    try {
        const resources = await Resource.find({
            user: req.session.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json(resources);

    } catch (error) {
        console.error("Fetch resources error:", error);

        return res.status(500).json({
            message: "Unable to fetch resources."
        });
    }
});


// =====================================
// 2. ADD NEW RESOURCE
// =====================================

router.post("/", async (req, res) => {
    try {
        const { title, subject, link } = req.body;

        if (!title || !subject || !link) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        let validURL;

        try {
            validURL = new URL(link);

            if (
                validURL.protocol !== "http:" &&
                validURL.protocol !== "https:"
            ) {
                throw new Error("Invalid URL");
            }

        } catch (error) {
            return res.status(400).json({
                message: "Please enter a valid website link."
            });
        }

        const newResource = new Resource({
            user: req.session.userId,
            title: title.trim(),
            subject: subject.trim(),
            link: validURL.href
        });

        await newResource.save();

        return res.status(201).json({
            message: "Resource added successfully!",
            resource: newResource
        });

    } catch (error) {
        console.error("Add resource error:", error);

        return res.status(500).json({
            message: "Unable to add resource."
        });
    }
});


// =====================================
// 3. UPDATE RESOURCE
// =====================================

router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, subject, link } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid resource ID."
            });
        }

        if (!title || !subject || !link) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        let validURL;

        try {
            validURL = new URL(link);

            if (
                validURL.protocol !== "http:" &&
                validURL.protocol !== "https:"
            ) {
                throw new Error("Invalid URL");
            }

        } catch (error) {
            return res.status(400).json({
                message: "Please enter a valid website link."
            });
        }

        const updatedResource = await Resource.findOneAndUpdate(
            {
                _id: id,
                user: req.session.userId
            },
            {
                title: title.trim(),
                subject: subject.trim(),
                link: validURL.href
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedResource) {
            return res.status(404).json({
                message: "Resource not found."
            });
        }

        return res.status(200).json({
            message: "Resource updated successfully!",
            resource: updatedResource
        });

    } catch (error) {
        console.error("Update resource error:", error);

        return res.status(500).json({
            message: "Unable to update resource."
        });
    }
});


// =====================================
// 4. DELETE RESOURCE
// =====================================

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid resource ID."
            });
        }

        const deletedResource = await Resource.findOneAndDelete({
            _id: id,
            user: req.session.userId
        });

        if (!deletedResource) {
            return res.status(404).json({
                message: "Resource not found."
            });
        }

        return res.status(200).json({
            message: "Resource deleted successfully!"
        });

    } catch (error) {
        console.error("Delete resource error:", error);

        return res.status(500).json({
            message: "Unable to delete resource."
        });
    }
});


module.exports = router;
