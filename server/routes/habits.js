import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createHabitSchema, updateHabitSchema } from '../utils/validators.js';
import * as habitService from '../services/habitService.js';

const router = Router();

// GET /api/habits
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const habits = await habitService.getHabits(req.user.id, req.query);
    res.json({ habits });
  } catch (error) {
    next(error);
  }
});

// GET /api/habits/:id
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const habit = await habitService.getHabitById(req.params.id, req.user.id);
    res.json({ habit });
  } catch (error) {
    next(error);
  }
});

// POST /api/habits
router.post('/', authMiddleware, validate(createHabitSchema), async (req, res, next) => {
  try {
    const habit = await habitService.createHabit(req.user.id, req.validatedBody);
    res.status(201).json({ habit });
  } catch (error) {
    next(error);
  }
});

// PUT /api/habits/:id
router.put('/:id', authMiddleware, validate(updateHabitSchema), async (req, res, next) => {
  try {
    const habit = await habitService.updateHabit(req.params.id, req.user.id, req.validatedBody);
    res.json({ habit });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/habits/:id
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const result = await habitService.deleteHabit(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/habits/:id/archive
router.patch('/:id/archive', authMiddleware, async (req, res, next) => {
  try {
    const habit = await habitService.archiveHabit(req.params.id, req.user.id);
    res.json({ habit });
  } catch (error) {
    next(error);
  }
});

export default router;
