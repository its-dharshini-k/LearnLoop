
const authMiddleware = (req, res, next) => {

    // Check whether a user is logged in
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            message: "Please log in to access this resource."
        });
    }

    // Allow logged-in users to continue
    next();
};

module.exports = authMiddleware;
