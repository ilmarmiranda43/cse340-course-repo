import db from './db.js';
import bcrypt from 'bcrypt';

// Create a new user with the default role
const createUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO users (name, email, password_hash, role_id)
        VALUES (
            $1, $2, $3,
            (SELECT role_id FROM roles WHERE role_name = 'user')
        )
        RETURNING user_id
    `;

    const result = await db.query(query, [
        name,
        email,
        passwordHash
    ]);

    return result.rows[0].user_id;
};

// Find a user by email
const findUserByEmail = async (email) => {
    const query = `
        SELECT u.user_id,
               u.name,
               u.email,
               u.password_hash,
               r.role_name
        FROM users u
        INNER JOIN roles r ON u.role_id = r.role_id
        WHERE u.email = $1
    `;

    const result = await db.query(query, [email]);

    return result.rows[0] || null;
};

// Verify the user's password
const verifyPassword = async (password, passwordHash) => {
    return await bcrypt.compare(password, passwordHash);
};

// Authenticate a user
const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        return null;
    }

    const isValid = await verifyPassword(
        password,
        user.password_hash
    );

    if (!isValid) {
        return null;
    }

    // Never include the password hash in session data
    delete user.password_hash;

    return user;
};

// Retrieve all registered users
const getUsers = async () => {
    const query = `
        SELECT u.user_id,
               u.name,
               u.email,
               r.role_name
        FROM users u
        INNER JOIN roles r ON u.role_id = r.role_id
        ORDER BY u.name, u.email
    `;

    const result = await db.query(query);

    return result.rows;
};

export {
    createUser,
    authenticateUser,
    getUsers
};