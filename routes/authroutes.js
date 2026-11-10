
const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/user");

const router = express.Router();

console.log("AUTH ROUTES LOADED!");

// =============================
// USER REGISTRATION
// =============================

router.post("/register", async (req, res) => {

    console.log("REGISTER ROUTE HIT!");

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        return res.status(201).json({
            message: "Account created successfully!"
        });

    } catch (error) {

        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
});


// =============================
// USER LOGIN
// =============================

router.post("/login", async (req, res) => {

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.userId = user._id;

        return res.status(200).json({
            message: "Login successful!"
        });

    } catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
});


// =============================
// USER LOGOUT
// =============================

router.post("/logout", (req, res) => {

    if (!req.session) {
        res.clearCookie("connect.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            path: "/"
        });

        return res.status(200).json({
            message: "Logged out successfully!"
        });
    }

    req.session.destroy((error) => {

        if (error) {

            console.error("SESSION DESTROY ERROR:", error);

            return res.status(500).json({
                message: "Logout failed. Please try again."
            });
        }

        res.clearCookie("connect.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            path: "/"
        });

        return res.status(200).json({
            message: "Logged out successfully!"
        });

    });

});

module.exports = router;
