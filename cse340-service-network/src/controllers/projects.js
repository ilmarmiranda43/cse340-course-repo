
import {
  getUpcomingProjects,
  getProjectDetails
} from '../models/projects.js';

import {
  getCategoriesByProject
} from '../models/categories.js';

import {
  isUserVolunteering
} from '../models/volunteering.js';

const NUMBER_OF_UPCOMING_PROJECTS = 5;

export const showProjectsPage = async (req, res, next) => {
  try {
    const projects = await getUpcomingProjects(
      NUMBER_OF_UPCOMING_PROJECTS
    );

    res.render('projects', {
      title: 'Upcoming Service Projects',
      projects
    });

  } catch (error) {
    next(error);
  }
};

export const showProjectDetailsPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(404).render('404', {
        title: 'Page Not Found'
      });
    }

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render('404', {
        title: 'Page Not Found'
      });
    }

    const categories = await getCategoriesByProject(id);

    let isVolunteering = false;

    if (req.session.user) {
      isVolunteering = await isUserVolunteering(
        req.session.user.user_id,
        project.project_id
      );
    }

    res.render('project', {
      title: project.title,
      project,
      categories,
      isVolunteering
    });

  } catch (error) {
    next(error);
  }
};


import { validationResult } from 'express-validator';
import { createProject, updateProject } from '../models/projects.js';
import { getAllOrganizations, getOrganizationDetails } from '../models/organizations.js';
import { getAllCategories, setProjectCategories } from '../models/categories.js';

const blankProject = { title: '', description: '', location: '', date: '', organization_id: '' };
const dateForInput = value => value ? (typeof value === 'string' ? value.slice(0, 10) : value.toISOString().slice(0, 10)) : '';
const renderProjectForm = async (res, { title, project, action, errors = [], status = 200 }) => {
  res.status(status).render('project-form', {
    title, project, action, errors,
    organizations: await getAllOrganizations(), dateForInput
  });
};

export const showNewProjectForm = async (req, res, next) => {
  try { await renderProjectForm(res, { title: 'Create New Project', project: blankProject, action: '/new-project' }); }
  catch (error) { next(error); }
};

export const showEditProjectForm = async (req, res, next) => {
  try {
    if (!/^[1-9]\d*$/.test(req.params.id)) return res.status(404).render('404', { title: 'Page Not Found' });
    const project = await getProjectDetails(req.params.id);
    if (!project) return res.status(404).render('404', { title: 'Page Not Found' });
    await renderProjectForm(res, { title: 'Edit Project', project, action: `/edit-project/${req.params.id}` });
  } catch (error) { next(error); }
};

const projectErrors = async req => {
  const errors = validationResult(req).array();
  if (Number.isInteger(req.body.organization_id) && req.body.organization_id > 0) {
    if (!await getOrganizationDetails(req.body.organization_id)) errors.push({ msg: 'Choose an existing organization.' });
  }
  return errors;
};

export const saveProject = async (req, res, next) => {
  try {
    const errors = await projectErrors(req);
    if (errors.length) return await renderProjectForm(res, {
      title: 'Create New Project', project: req.body,
      action: '/new-project', errors, status: 400
    });
    const result = await createProject(req.body);
    req.flash('success', 'Project created successfully.');
    res.redirect(`/project/${result.project_id}`);
  } catch (error) { next(error); }
};

export const saveProjectChanges = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id)) return res.status(404).render('404', { title: 'Page Not Found' });
    const existing = await getProjectDetails(id);
    if (!existing) return res.status(404).render('404', { title: 'Page Not Found' });
    const errors = await projectErrors(req);
    if (errors.length) return await renderProjectForm(res, {
      title: 'Edit Project', project: req.body,
      action: `/edit-project/${id}`, errors, status: 400
    });
    await updateProject(id, req.body);
    req.flash('success', 'Project updated successfully.');
    res.redirect(`/project/${id}`);
  } catch (error) { next(error); }
};

export const showProjectCategoriesForm = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id)) return res.status(404).render('404', { title: 'Page Not Found' });
    const project = await getProjectDetails(id);
    if (!project) return res.status(404).render('404', { title: 'Page Not Found' });
    const [categories, selected] = await Promise.all([getAllCategories(), getCategoriesByProject(id)]);
    res.render('project-categories', {
      title: 'Manage Project Categories', project, categories,
      selectedIds: selected.map(c => String(c.category_id)), errors: []
    });
  } catch (error) { next(error); }
};

export const saveProjectCategories = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!/^[1-9]\d*$/.test(id)) return res.status(404).render('404', { title: 'Page Not Found' });
    const project = await getProjectDetails(id);
    if (!project) return res.status(404).render('404', { title: 'Page Not Found' });
    const categories = await getAllCategories();
    const received = req.body.category_ids === undefined ? [] :
      (Array.isArray(req.body.category_ids) ? req.body.category_ids : [req.body.category_ids]);
    const allowed = new Set(categories.map(c => String(c.category_id)));
    const errors = received.some(v => typeof v !== 'string' || !allowed.has(v)) ?
      [{ msg: 'Select only existing categories.' }] : [];
    if (errors.length) return res.status(400).render('project-categories', {
      title: 'Manage Project Categories', project, categories, selectedIds: received, errors
    });
    await setProjectCategories(id, [...new Set(received)].map(Number));
    req.flash('success', 'Project categories updated successfully.');
    res.redirect(`/project/${id}`);
  } catch (error) { next(error); }
};
