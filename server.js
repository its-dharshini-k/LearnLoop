
const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");

const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

const app = express();

app.set("trust proxy", 1);

// =====================================
// REQUEST TRACKER
// =====================================

app.use((req, res, next) => {
    console.log("INCOMING REQUEST:", req.method, req.url);
    next();
});

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================
// SESSION CONFIGURATION
// =====================================

app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI,
            collectionName: "sessions"
        }),

        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
}
    })
);

// =====================================
// PROTECT PAGES FROM UNAUTHENTICATED USERS
// =====================================

const protectedPages = [
    "/dashboard.html",
    "/planner.html",
    "/resources.html",
    "/profile.html"
];

app.get(protectedPages, (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/index.html");
    }

    const fileName = req.path.substring(1);

    res.sendFile(
        path.join(__dirname, "public", fileName)
    );

});

// =====================================
// FRONTEND FILES
// =====================================

app.use(express.static(path.join(__dirname, "public")));

// =====================================
// AUTHENTICATION ROUTES
// =====================================

const authRoutes = require("./routes/authroutes");

app.use("/api/auth", authRoutes);

// =====================================
// TASK ROUTES
// =====================================

const taskRoutes = require("./routes/taskroutes");

app.use("/api/tasks", taskRoutes);

// =====================================
// RESOURCE ROUTES
// =====================================

const resourceRoutes = require("./routes/resourceroutes");

app.use("/api/resources", resourceRoutes);

// =====================================
// PROFILE ROUTES
// =====================================

const profileRoutes = require("./routes/profileroutes");

app.use("/api/profile", profileRoutes);

// =====================================
// TEST API
// =====================================

app.get("/api/test", (req, res) => {

    res.json({
        message: "LearnLoop Backend is running successfully!"
    });

});

// =====================================
// START SERVER AFTER DATABASE CONNECTION
// =====================================

const startServer = async () => {

    try {

        if (!process.env.SESSION_SECRET) {
            throw new Error("SESSION_SECRET is missing from .env");
        }

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(
                `LearnLoop server running at http://localhost:${PORT}`
            );
        });

    } catch (error) {

        console.error("Server startup failed:", error.message);

        process.exit(1);

    }

};

startServer();
