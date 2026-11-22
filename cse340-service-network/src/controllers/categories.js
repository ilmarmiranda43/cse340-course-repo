
import {
    getAllCategories,
    getCategoryDetails,
    getProjectsByCategory
} from '../models/categories.js';

import { validationResult } from 'express-validator';

import {
    createCategory,
    updateCategory
} from '../models/categories.js';

export const showCategoriesPage = async (req, res, next) => {
    try {
        const categories = await getAllCategories();

        res.render('categories', {
            title: 'Service Project Categories',
            categories
        });
    } catch (error) {
        next(error);
    }
};

export const showCategoryDetailsPage = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const category = await getCategoryDetails(id);

        if (!category) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const projects = await getProjectsByCategory(id);

        res.render('category', {
            title: category.name,
            category,
            projects
        });

    } catch (error) {
        next(error);
    }
};
export const showNewCategoryForm = (req, res) => {
    res.render('category-form', {
        title: 'Create New Category',
        category: { name: '' },
        action: '/new-category',
        errors: []
    });
};

export const showEditCategoryForm = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const category = await getCategoryDetails(id);

        if (!category) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        res.render('category-form', {
            title: 'Edit Category',
            category,
            action: `/edit-category/${id}`,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

export const saveCategory = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('category-form', {
                title: 'Create New Category',
                category: { name: req.body.name || '' },
                action: '/new-category',
                errors: errors.array()
            });
        }

        await createCategory(req.body.name);

        req.flash('success', 'Category created successfully.');
        res.redirect('/categories');

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).render('category-form', {
                title: 'Create New Category',
                category: { name: req.body.name || '' },
                action: '/new-category',
                errors: [{ msg: 'This category already exists.' }]
            });
        }
        next(error);
    }
};

export const saveCategoryChanges = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const existing = await getCategoryDetails(id);

        if (!existing) {
            return res.status(404).render('404', {
                title: 'Page Not Found'
            });
        }

        const errors = validationResult(req);
        const category = {
            category_id: id,
            name: req.body.name || ''
        };

        if (!errors.isEmpty()) {
            return res.status(400).render('category-form', {
                title: 'Edit Category',
                category,
                action: `/edit-category/${id}`,
                errors: errors.array()
            });
        }

        await updateCategory(id, req.body.name);

        req.flash('success', 'Category updated successfully.');
        res.redirect(`/category/${id}`);

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).render('category-form', {
                title: 'Edit Category',
                category: {
                    category_id: req.params.id,
                    name: req.body.name || ''
                },
                action: `/edit-category/${req.params.id}`,
                errors: [{ msg: 'This category already exists.' }]
            });
        }
        next(error);
    }
};