import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { completionSchema } from '../utils/validators.js';
import * as completionService from '../services/completionService.js';

const router = Router();

// GET /api/completions
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const completions = await completionService.getCompletions(req.user.id, req.query);
    res.json({ completions });
  } catch (error) {
    next(error);
  }
});

// POST /api/completions (toggle)
router.post('/', authMiddleware, validate(completionSchema), async (req, res, next) => {
  try {
    const result = await completionService.toggleCompletion(req.user.id, req.validatedBody);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/completions
router.delete('/', authMiddleware, async (req, res, next) => {
  try {
    const result = await completionService.removeCompletion(req.user.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
