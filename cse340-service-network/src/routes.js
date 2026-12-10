import express from 'express';
import { showHomePage } from './controllers/index.js';
import { testErrorPage } from './controllers/errors.js';
import {
  showOrganizationsPage, showOrganizationDetailsPage,
  showNewOrganizationForm, showEditOrganizationForm,
  saveOrganization, saveOrganizationChanges
} from './controllers/organizations.js';
import {
  showProjectsPage, showProjectDetailsPage, showNewProjectForm,
  showEditProjectForm, saveProject, saveProjectChanges,
  showProjectCategoriesForm, saveProjectCategories
} from './controllers/projects.js';
import {
  showCategoriesPage, showCategoryDetailsPage,
  showNewCategoryForm, showEditCategoryForm,
  saveCategory, saveCategoryChanges
} from './controllers/categories.js';
import { organizationValidation } from './validators/organizations.js';
import { projectValidation } from './validators/projects.js';
import { categoryValidation } from './validators/categories.js';

import {
  showUserRegistrationForm,
  processUserRegistrationForm,
  showLoginForm,
  processLoginForm,
  processLogout,
  requireLogin,
  requireRole,
  showDashboard,
  showUsers
} from './controllers/users.js';

const router = express.Router();
router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/new-organization', showNewOrganizationForm);
router.post('/new-organization', organizationValidation, saveOrganization);
router.get('/edit-organization/:id', showEditOrganizationForm);
router.post('/edit-organization/:id', organizationValidation, saveOrganizationChanges);
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/projects', showProjectsPage);
router.get('/new-project', showNewProjectForm);

router.post(
  '/new-project',
  requireLogin,
  requireRole('admin'),
  projectValidation,
  saveProject
);

import {
  volunteerForProject,
  cancelVolunteering
} from './controllers/volunteering.js';

router.get('/edit-project/:id', showEditProjectForm);
router.post('/edit-project/:id', projectValidation, saveProjectChanges);
router.get('/project/:id/categories', showProjectCategoriesForm);
router.post('/project/:id/categories', saveProjectCategories);
router.get('/project/:id', showProjectDetailsPage);
router.get('/categories', showCategoriesPage);
router.get('/new-category', showNewCategoryForm);
router.post('/new-category', categoryValidation, saveCategory);
router.get('/edit-category/:id', showEditCategoryForm);
router.post('/edit-category/:id', categoryValidation, saveCategoryChanges);
router.get('/category/:id', showCategoryDetailsPage);
router.get('/test-error', testErrorPage);

// Registration routes
router.get('/register', showUserRegistrationForm);
router.post('/register', processUserRegistrationForm);

// Login and logout routes
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);

// Protected dashboard
router.get('/dashboard', requireLogin, showDashboard);

// Admin-only users page
router.get(
  '/users',
  requireLogin,
  requireRole('admin'),
  showUsers
);

// Week 06 - Volunteering routes

router.post(
  '/project/:id/volunteer',
  requireLogin,
  volunteerForProject
);

router.post(
  '/project/:id/volunteer/remove',
  requireLogin,
  cancelVolunteering
);

export default router;
