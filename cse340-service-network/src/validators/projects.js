import { body } from 'express-validator';

export const projectValidation = [
  body('title').trim().notEmpty().withMessage('Project title is required.')
    .bail().isLength({ min: 3, max: 200 }).withMessage('Title must have 3 to 200 characters.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  body('location').trim().notEmpty().withMessage('Location is required.')
    .bail().isLength({ max: 200 }).withMessage('Location must have at most 200 characters.'),
  body('date').isISO8601({ strict: true, strictSeparator: true }).withMessage('Enter a valid project date (YYYY-MM-DD).'),
  body('organization_id').isInt({ min: 1 }).withMessage('Select a valid organization.').toInt()
];
