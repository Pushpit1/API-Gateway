const bcrypt = require("bcrypt");

const jwt = require("../utils/jwt");

const userRepository = require("../repositories/userRepository");

exports.register = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        const hashedPassword =
            await bcrypt.hash(password, 10);

        const user =
            await userRepository.createUser(
                name,
                email,
                hashedPassword
            );

        res.status(201).json({
            success: true,
            user,
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Registration failed",
        });

    }

};

exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user =
            await userRepository.findByEmail(email);

        if (!user) {

            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });

        }

        const valid =
            await bcrypt.compare(
                password,
                user.password_hash
            );

        if (!valid) {

            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });

        }

        const token =
            jwt.generateToken(user);

        res.json({
            success: true,
            token,
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Login failed",
        });

    }

};