const express = require('express');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');

const router = express.Router();
const EXAMS = ['NEET', 'JEE', 'CET', 'FMGE'];
const ACTIVITY_WINDOW_DAYS = 7;

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

router.post(
  '/views',
  requireAuth,
  requireRole('student'),
  asyncRoute(async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const exam = typeof body.exam === 'string' ? body.exam.toUpperCase() : '';
    if (!EXAMS.includes(exam)) {
      return res.status(400).json({ message: 'Choose a supported examination.' });
    }

    await prisma.examView.create({
      data: { userId: req.user.sub, exam },
    });
    return res.status(201).json({ ok: true });
  }),
);

router.get(
  '/exam-view-counts',
  requireAuth,
  requireRole('student'),
  asyncRoute(async (req, res) => {
    const viewedAfter = new Date(Date.now() - ACTIVITY_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const viewers = await prisma.examView.findMany({
      where: {
        viewedAt: { gte: viewedAfter },
        user: { is: { role: 'student' } },
      },
      select: { exam: true, userId: true },
      distinct: ['exam', 'userId'],
    });

    const counts = Object.fromEntries(EXAMS.map((exam) => [exam, 0]));
    for (const viewer of viewers) {
      if (Object.prototype.hasOwnProperty.call(counts, viewer.exam)) {
        counts[viewer.exam] += 1;
      }
    }

    return res.json({ periodDays: ACTIVITY_WINDOW_DAYS, counts });
  }),
);

module.exports = router;
