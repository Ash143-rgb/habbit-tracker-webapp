import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import * as analyticsService from '../services/analyticsService.js';

const router = Router();

// GET /api/analytics/overview
router.get('/overview', authMiddleware, async (req, res, next) => {
  try {
    const overview = await analyticsService.getOverview(req.user.id, req.query.month);
    res.json(overview);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/habits/:id
router.get('/habits/:id', authMiddleware, async (req, res, next) => {
  try {
    const analytics = await analyticsService.getHabitAnalytics(
      req.user.id, req.params.id, req.query.range
    );
    res.json(analytics);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/heatmap
router.get('/heatmap', authMiddleware, async (req, res, next) => {
  try {
    const heatmap = await analyticsService.getHeatmapData(req.user.id, req.query.year);
    res.json(heatmap);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/insights
router.get('/insights', authMiddleware, async (req, res, next) => {
  try {
    const insights = await analyticsService.getInsights(req.user.id, req.query.month);
    res.json(insights);
  } catch (error) {
    next(error);
  }
});

export default router;
