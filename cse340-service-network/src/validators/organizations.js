import { body } from 'express-validator';

export const organizationValidation = [

  body('name')
    .trim()
    .notEmpty()
    .withMessage('Organization name is required.')
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage('Name must have 3 to 150 characters.'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.'),

  body('contact_email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid contact email.')
    .bail()
    .normalizeEmail(),

  body('logo_filename')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Logo filename is too long.')
    .matches(/^[a-zA-Z0-9._-]*$/)
    .withMessage('Use a filename only, without paths.')

];