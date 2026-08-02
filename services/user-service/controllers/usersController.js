const userRepository = require("../repositories/userRepository");

exports.getUsers = async (req, res) => {
    try {
        const users = await userRepository.getAllUsers();

        res.json({
            success: true,
            users,
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to fetch users",
        });
    }
};

exports.createUser = async (req, res) => {
    return res.status(400).json({
        success: false,
        message:
            "User creation has moved to POST /auth/register",
    });
};