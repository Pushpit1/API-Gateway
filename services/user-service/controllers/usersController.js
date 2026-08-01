const userRepository = require("../repositories/userRepository");

exports.getUsers = async (req, res) => {
    try {
        const users = await userRepository.getAllUsers();
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await userRepository.createUser(name, email);

        res.status(201).json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Failed to create user"
        });
    }
};