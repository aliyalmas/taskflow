import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  getTasks,
  getTaskStats,
  createTask,
  updateTask,
  deleteTask,
  moveTask,
} from '../controllers/task.controller.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/error.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const router = Router();

router.use(protect);

router.get('/stats', getTaskStats);

router.get(
  '/',
  [
    query('status')
      .optional()
      .isIn(TASK_STATUSES)
      .withMessage('Invalid status filter'),
    query('priority')
      .optional()
      .isIn(TASK_PRIORITIES)
      .withMessage('Invalid priority filter'),
    query('sort')
      .optional()
      .isIn(['dueDate', 'priority', 'createdAt'])
      .withMessage('Sort must be dueDate, priority, or createdAt'),
  ],
  validateRequest,
  getTasks
);

router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 100 })
      .withMessage('Title must be at most 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description must be at most 1000 characters'),
    body('status')
      .optional()
      .isIn(TASK_STATUSES)
      .withMessage('Status must be todo, in-progress, or done'),
    body('priority')
      .optional()
      .isIn(TASK_PRIORITIES)
      .withMessage('Priority must be low, medium, or high'),
    body('dueDate')
      .optional({ values: 'null' })
      .isISO8601()
      .withMessage('dueDate must be a valid ISO 8601 date'),
    body('tag')
      .optional()
      .trim()
      .isLength({ max: 30 })
      .withMessage('Tag must be at most 30 characters'),
    body('order')
      .optional()
      .isNumeric()
      .withMessage('Order must be a number'),
  ],
  validateRequest,
  createTask
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid task ID'),
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Title cannot be empty')
      .isLength({ max: 100 })
      .withMessage('Title must be at most 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description must be at most 1000 characters'),
    body('status')
      .optional()
      .isIn(TASK_STATUSES)
      .withMessage('Status must be todo, in-progress, or done'),
    body('priority')
      .optional()
      .isIn(TASK_PRIORITIES)
      .withMessage('Priority must be low, medium, or high'),
    body('dueDate')
      .optional({ values: 'null' })
      .isISO8601()
      .withMessage('dueDate must be a valid ISO 8601 date'),
    body('tag')
      .optional()
      .trim()
      .isLength({ max: 30 })
      .withMessage('Tag must be at most 30 characters'),
    body('order')
      .optional()
      .isNumeric()
      .withMessage('Order must be a number'),
  ],
  validateRequest,
  updateTask
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid task ID')],
  validateRequest,
  deleteTask
);

router.patch(
  '/:id/move',
  [
    param('id').isMongoId().withMessage('Invalid task ID'),
    body('status')
      .isIn(TASK_STATUSES)
      .withMessage('Status must be todo, in-progress, or done'),
    body('order')
      .isNumeric()
      .withMessage('Order must be a number'),
  ],
  validateRequest,
  moveTask
);

export default router;
