import { body } from 'express-validator';

export const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required.')
        .bail()
        .isLength({ min: 3, max: 100 })
        .withMessage(
            'Category name must contain 3 to 100 characters.'
        )
];