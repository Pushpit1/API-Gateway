const pool = require("../db/connection");

async function getAllUsers() {
    const result = await pool.query(
        "SELECT * FROM users ORDER BY id"
    );
    return result.rows;
}

async function getUserById(id) {
    const result = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [id]
    );
    return result.rows[0];
}

async function createUser(name, email) {
    const result = await pool.query(
        `INSERT INTO users(name,email)
         VALUES($1,$2)
         RETURNING *`,
        [name, email]
    );

    return result.rows[0];
}

async function deleteUser(id) {
    await pool.query(
        "DELETE FROM users WHERE id = $1",
        [id]
    );
}

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    deleteUser
};