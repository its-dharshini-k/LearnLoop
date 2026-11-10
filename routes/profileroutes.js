
const express = require("express");
const User = require("../models/user");
const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// Protect all profile routes
router.use(authMiddleware);


// =====================================
// 1. GET LOGGED-IN USER PROFILE
// =====================================

router.get("/", async (req, res) => {

    try {

        const user = await User.findById(
            req.session.userId
        ).select("name email createdAt");

        if (!user) {

            return res.status(404).json({
                message: "User profile not found."
            });

        }

        return res.status(200).json(user);

    } catch (error) {

        console.error("Fetch profile error:", error);

        return res.status(500).json({
            message: "Unable to fetch profile."
        });

    }

});


// =====================================
// 2. UPDATE USER PROFILE
// =====================================

router.put("/", async (req, res) => {

    try {

        const { name, email } = req.body;

        if (!name || !email) {

            return res.status(400).json({
                message: "Name and email are required."
            });

        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedName || !normalizedEmail) {

            return res.status(400).json({
                message: "Please enter valid profile details."
            });

        }

        // Check whether another account uses this email

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.session.userId }
        });

        if (existingUser) {

            return res.status(409).json({
                message: "This email is already registered."
            });

        }

        // Update only the logged-in user's profile

        const updatedUser = await User.findByIdAndUpdate(
            req.session.userId,
            {
                name: normalizedName,
                email: normalizedEmail
            },
            {
                new: true,
                runValidators: true
            }
        ).select("name email createdAt");

        if (!updatedUser) {

            return res.status(404).json({
                message: "User profile not found."
            });

        }

        return res.status(200).json({
            message: "Profile updated successfully!",
            user: updatedUser
        });

    } catch (error) {

        console.error("Update profile error:", error);

        return res.status(500).json({
            message: "Unable to update profile."
        });

    }

});


module.exports = router;
