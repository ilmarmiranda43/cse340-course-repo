import pool from './db.js';

// Add a user as a volunteer for a project.
export const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO volunteering (
            user_id,
            project_id
        )
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id)
        DO NOTHING
        RETURNING *;
    `;

    const result = await pool.query(query, [
        userId,
        projectId
    ]);

    return result.rows[0] || null;
};

// Remove a user from a project.
export const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM volunteering
        WHERE user_id = $1
        AND project_id = $2
        RETURNING *;
    `;

    const result = await pool.query(query, [
        userId,
        projectId
    ]);

    return result.rows[0] || null;
};

// Retrieve all projects a user has volunteered for.
export const getVolunteerProjects = async (userId) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.location,
            p.date,
            p.organization_id,
            o.name AS organization_name,
            v.created_at AS volunteered_at
        FROM volunteering v
        INNER JOIN project p
            ON v.project_id = p.project_id
        INNER JOIN organization o
            ON p.organization_id = o.organization_id
        WHERE v.user_id = $1
        ORDER BY p.date, p.project_id;
    `;

    const result = await pool.query(query, [
        userId
    ]);

    return result.rows;
};

// Check whether a user is volunteering for a project.
export const isUserVolunteering = async (userId, projectId) => {
    const query = `
        SELECT EXISTS (
            SELECT 1
            FROM volunteering
            WHERE user_id = $1
            AND project_id = $2
        ) AS is_volunteering;
    `;

    const result = await pool.query(query, [
        userId,
        projectId
    ]);

    return result.rows[0].is_volunteering;
};