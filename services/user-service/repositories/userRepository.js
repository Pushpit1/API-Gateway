const pool = require("../db/connection");

async function getAllUsers() {
    const result = await pool.query(
        "SELECT id,name,email,created_at FROM users ORDER BY id"
    );
    return result.rows;
}

async function getUserById(id) {
    const result = await pool.query(
        "SELECT id,name,email,created_at FROM users WHERE id = $1",
        [id]
    );
    return result.rows[0];
}

async function findByEmail(email) {
    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );
    return result.rows[0];
}

async function createUser(name, email, passwordHash) {
    const result = await pool.query(
        `INSERT INTO users(name,email,password_hash)
         VALUES($1,$2,$3)
         RETURNING id,name,email,created_at`,
        [name, email, passwordHash]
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
    findByEmail,
    createUser,
    deleteUser,
};