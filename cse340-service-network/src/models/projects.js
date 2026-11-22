
import pool from "./db.js";

export const getAllProjects = async () => {
  try {
    const query = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.location,
        p.date,
        o.name AS organization_name
      FROM project p
      INNER JOIN organization o
        ON p.organization_id = o.organization_id
      ORDER BY p.date, p.project_id;
    `;

    const result = await pool.query(query);
    return result.rows;

  } catch (error) {
    console.error(
      "Error fetching projects:",
      error.message
    );
    throw error;
  }
};
export const getUpcomingProjects = async (numberOfProjects) => {
  try {
    const query = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.location,
        p.date,
        p.organization_id,
        o.name AS organization_name
      FROM project p
      INNER JOIN organization o
        ON p.organization_id = o.organization_id
      WHERE p.date >= CURRENT_DATE
      ORDER BY p.date ASC, p.project_id ASC
      LIMIT $1;
    `;

    const result = await pool.query(query, [numberOfProjects]);
    return result.rows;

  } catch (error) {
    console.error(
      "Error fetching upcoming projects:",
      error.message
    );
    throw error;
  }
};

export const getProjectDetails = async (id) => {
  try {
    const query = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.location,
        p.date,
        p.organization_id,
        o.name AS organization_name
      FROM project p
      INNER JOIN organization o
        ON p.organization_id = o.organization_id
      WHERE p.project_id = $1;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;

  } catch (error) {
    console.error(
      "Error fetching project details:",
      error.message
    );
    throw error;
  }
};


export const createProject = async ({ organization_id, title, description, location, date }) => {
  const result = await pool.query(
    `INSERT INTO project (organization_id, title, description, location, date)
     VALUES ($1,$2,$3,$4,$5) RETURNING project_id`,
    [organization_id, title, description, location, date]
  );
  return result.rows[0];
};

export const updateProject = async (id, { organization_id, title, description, location, date }) => {
  const result = await pool.query(
    `UPDATE project SET organization_id=$1, title=$2, description=$3, location=$4, date=$5
     WHERE project_id=$6 RETURNING project_id`,
    [organization_id, title, description, location, date, id]
  );
  return result.rows[0] || null;
};
