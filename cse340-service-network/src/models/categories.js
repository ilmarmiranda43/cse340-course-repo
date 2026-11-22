
import pool from "./db.js";

export const getAllCategories = async () => {
    try {
        const query = `
      SELECT
        category_id,
        name
      FROM category
      ORDER BY name;
    `;

        const result = await pool.query(query);
        return result.rows;

    } catch (error) {
        console.error(
            "Error fetching categories:",
            error.message
        );
        throw error;
    }
};

export const getCategoryDetails = async (id) => {
    try {
        const query = `
      SELECT category_id, name
      FROM category
      WHERE category_id = $1;
    `;

        const result = await pool.query(query, [id]);
        return result.rows[0] || null;

    } catch (error) {
        console.error("Error fetching category:", error.message);
        throw error;
    }
};

export const getCategoriesByProject = async (projectId) => {
    try {
        const query = `
      SELECT c.category_id, c.name
      FROM category c
      INNER JOIN project_category pc
        ON c.category_id = pc.category_id
      WHERE pc.project_id = $1
      ORDER BY c.name;
    `;

        const result = await pool.query(query, [projectId]);
        return result.rows;

    } catch (error) {
        console.error(
            "Error fetching project categories:",
            error.message
        );
        throw error;
    }
};

export const getProjectsByCategory = async (categoryId) => {
    try {
        const query = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.date,
        p.location,
        p.organization_id,
        o.name AS organization_name
      FROM project p
      INNER JOIN project_category pc
        ON p.project_id = pc.project_id
      INNER JOIN organization o
        ON p.organization_id = o.organization_id
      WHERE pc.category_id = $1
      ORDER BY p.date, p.project_id;
    `;

        const result = await pool.query(query, [categoryId]);
        return result.rows;

    } catch (error) {
        console.error(
            "Error fetching projects by category:",
            error.message
        );
        throw error;
    }
};
export const createCategory = async (name) => {
    const result = await pool.query(
        `INSERT INTO category (name)
     VALUES ($1)
     RETURNING category_id, name`,
        [name]
    );
    return result.rows[0];
};

export const updateCategory = async (id, name) => {
    const result = await pool.query(
        `UPDATE category
     SET name = $1
     WHERE category_id = $2
     RETURNING category_id, name`,
        [name, id]
    );
    return result.rows[0] || null;
};



export const setProjectCategories = async (projectId, categoryIds) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM project_category WHERE project_id=$1', [projectId]);
    for (const categoryId of categoryIds) {
      await client.query(
        'INSERT INTO project_category (project_id, category_id) VALUES ($1,$2)',
        [projectId, categoryId]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
