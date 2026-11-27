
import pool from "./db.js";

export const getAllOrganizations = async () => {
  try {
    const query = `
      SELECT
        organization_id,
        name,
        description,
        contact_email,
        logo_filename
      FROM organization
      ORDER BY name;
    `;

    const result = await pool.query(query);
    return result.rows;

  } catch (error) {
    console.error(
      "Error fetching organizations:",
      error.message
    );
    throw error;
  }
};
export const getOrganizationDetails = async (id) => {
  try {
    const query = `
      SELECT
        organization_id,
        name,
        description,
        contact_email,
        logo_filename
      FROM organization
      WHERE organization_id = $1;
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;

  } catch (error) {
    console.error(
      "Error fetching organization details:",
      error.message
    );
    throw error;
  }
};

export const getProjectsByOrganization = async (organizationId) => {
  try {
    const query = `
      SELECT
        project_id,
        title,
        description,
        date,
        location
      FROM project
      WHERE organization_id = $1
      ORDER BY date, project_id;
    `;

    const result = await pool.query(query, [organizationId]);
    return result.rows;

  } catch (error) {
    console.error(
      "Error fetching organization projects:",
      error.message
    );
    throw error;
  }
};


export const createOrganization = async ({
  name, description, contact_email
}) => {
  const result = await pool.query(
    `INSERT INTO organization
     (name, description, contact_email, logo_filename)
     VALUES ($1, $2, $3, $4)
     RETURNING organization_id`,
    [
      name,
      description,
      contact_email,
      'organization-placeholder.png'
    ]
  );

  return result.rows[0];
};

export const updateOrganization = async (
  id,
  { name, description, contact_email, logo_filename }
) => {

  const result = await pool.query(
    `UPDATE organization
     SET name = $1,
         description = $2,
         contact_email = $3,
         logo_filename = $4
     WHERE organization_id = $5
     RETURNING organization_id`,
    [
      name,
      description,
      contact_email,
      logo_filename || 'organization-placeholder.png',
      id
    ]
  );

  return result.rows[0] || null;
};
