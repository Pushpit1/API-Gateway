const userRepository = require("../repositories/userRepository");
const { publishUserCreated } = require("../messaging/publisher");

exports.getUsers = async (req, res) => {
    try {
        const users = await userRepository.getUsers();

        res.json(users);
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to fetch users",
        });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await userRepository.createUser(
            name,
            email
        );

        await publishUserCreated(user);

        res.status(201).json(user);
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to create user",
        });
    }
};