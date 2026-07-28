const express = require("express");

const app = express();

app.use(express.json());

let users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
];

app.get("/users", (req, res) => {
    res.json(users);
});

app.post("/users", (req, res) => {
    const { name, email, age } = req.body;

    const newUser = {
        id: users.length + 1,
        name,
        email,
        age,
    };

    users.push(newUser);

    res.status(201).json({
        success: true,
        user: newUser,
    });
});

const PORT = process.env.PORT || 4001;

app.listen(PORT, () => {
    console.log(`User Service running on port ${PORT}`);
});