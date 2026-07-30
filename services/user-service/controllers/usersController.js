const users = require("../data/users");

exports.getUsers = (req, res) => {

    const safeUsers = users.map(
        ({ password, secret, internalId, ...user }) => user
    );

    res.json(safeUsers);

};

exports.createUser = (req, res) => {

    const user = {
        id: users.length + 1,
        ...req.body
    };

    users.push(user);

    res.status(201).json(user);

};