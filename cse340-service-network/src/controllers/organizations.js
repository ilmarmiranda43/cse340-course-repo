
import {
    getAllOrganizations,
    getOrganizationDetails,
    getProjectsByOrganization
} from '../models/organizations.js';

export const showOrganizationsPage = async (req, res, next) => {
    try {
        const organizations = await getAllOrganizations();

        res.render('organizations', {
            title: 'Our Partner Organizations',
            organizations
        });
    } catch (error) {
        next(error);
    }
};

export const showOrganizationDetailsPage = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const organization = await getOrganizationDetails(id);

        if (!organization) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const projects = await getProjectsByOrganization(id);

        res.render('organization', {
            title: organization.name,
            organization,
            projects
        });

    } catch (error) {
        next(error);
    }
};


import { validationResult } from 'express-validator';
import { createOrganization, updateOrganization } from '../models/organizations.js';

const blankOrganization = { name: '', description: '', contact_email: '', logo_filename: '' };
const editAction = id => `/edit-organization/${id}`;

export const showNewOrganizationForm = (req, res) => {
  res.render('organization-form', { title: 'Create New Organization', organization: blankOrganization,
    action: '/new-organization', errors: [] });
};

export const showEditOrganizationForm = async (req, res, next) => {
  try {
    if (!/^[1-9]\d*$/.test(req.params.id)) return res.status(404).render('404', {title: 'Page Not Found'});
    const organization = await getOrganizationDetails(req.params.id);
    if (!organization) return res.status(404).render('404', {title: 'Page Not Found'});
    res.render('organization-form', { title: 'Edit Organization', organization,
      action: editAction(req.params.id), errors: [] });
  } catch (error) { next(error); }
};

export const saveOrganization = async (req, res, next) => {
  try {
    const errors = validationResult(req).array();
    if (errors.length) return res.status(400).render('organization-form', {
      title: 'Create New Organization', organization: req.body, action: '/new-organization', errors
    });
    const result = await createOrganization(req.body);
    req.flash('success', 'Organization created successfully.');
    res.redirect(`/organization/${result.organization_id}`);
  } catch (error) { next(error); }
};

export const saveOrganizationChanges = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id)) return res.status(404).render('404', {title:'Page Not Found'});
    const existing = await getOrganizationDetails(id);
    if (!existing) return res.status(404).render('404', {title:'Page Not Found'});
    const errors = validationResult(req).array();
    if (errors.length) return res.status(400).render('organization-form', {
      title: 'Edit Organization', organization: { ...req.body, organization_id: id },
      action: editAction(id), errors
    });
    await updateOrganization(id, req.body);
    req.flash('success', 'Organization updated successfully.');
    res.redirect(`/organization/${id}`);
  } catch (error) { next(error); }
};
