import {
    addVolunteer,
    removeVolunteer
} from '../models/volunteering.js';

import {
    getProjectDetails
} from '../models/projects.js';

// Register a volunteer for a project.
export const volunteerForProject = async (req, res, next) => {
    try {
        const projectId = Number(req.params.id);
        const userId = req.session.user.user_id;

        if (!Number.isInteger(projectId) ||
            projectId <= 0 ||
            projectId > 2147483647) {

            req.flash('error', 'Invalid project ID.');
            return res.redirect(303, '/projects');
        }

        const project = await getProjectDetails(projectId);

        if (!project) {
            req.flash('error', 'Project not found.');
            return res.redirect(303, '/projects');
        }

        const result = await addVolunteer(
            userId,
            projectId
        );

        if (result) {
            req.flash(
                'success',
                'You are now volunteering for this project!'
            );
        } else {
            req.flash(
                'error',
                'You are already volunteering for this project.'
            );
        }

        return res.redirect(303, `/project/${projectId}`);

    } catch (error) {
        next(error);
    }
};

// Remove a volunteer from a project.
export const cancelVolunteering = async (req, res, next) => {
    try {
        const projectId = Number(req.params.id);
        const userId = req.session.user.user_id;

        if (!Number.isInteger(projectId) ||
            projectId <= 0 ||
            projectId > 2147483647) {

            req.flash('error', 'Invalid project ID.');
            return res.redirect(303, '/dashboard');
        }

        const result = await removeVolunteer(
            userId,
            projectId
        );

        if (result) {
            req.flash(
                'success',
                'Your volunteer registration has been removed.'
            );
        } else {
            req.flash(
                'error',
                'Volunteer registration not found.'
            );
        }

        if (req.body.returnTo === 'dashboard') {
            return res.redirect(
                303,
                '/dashboard#volunteering'
            );
        }

        return res.redirect(303, `/project/${projectId}`);

    } catch (error) {
        next(error);
    }
};