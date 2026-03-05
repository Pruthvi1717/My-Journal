const router = require('express').Router();
const Goal   = require('../models/Goal');

const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// GET all goals
router.get('/', asyncHandler(async (req, res) => {
  const { type } = req.query;
  const filter = type ? { type } : {};
  
  const goals = await Goal.find(filter).sort({ createdAt: 1 }).lean();
  
  // Auto-reset daily goals if it's a new day
  const today = new Date().toDateString();
  const resetGoals = goals.map(g => {
    if (g.type === 'daily' && g.lastCompletedDate) {
      const lastDate = new Date(g.lastCompletedDate).toDateString();
      if (lastDate !== today) return { ...g, done: false };
    }
    return g;
  });

  res.json(resetGoals);
}));

// POST create goal
router.post('/', asyncHandler(async (req, res) => {
  const goal = await Goal.create(req.body);
  res.status(201).json(goal);
}));

// PATCH toggle done
router.patch('/:id/toggle', asyncHandler(async (req, res) => {
  const goal = await Goal.findById(req.params.id);
  if (!goal) return res.status(404).json({ error: 'Goal not found' });

  goal.done = !goal.done;
  if (goal.done) {
    goal.lastCompletedDate = new Date();
    goal.streak += 1;
  }
  await goal.save();
  res.json(goal);
}));

// PATCH update progress (life goals)
router.patch('/:id/progress', asyncHandler(async (req, res) => {
  const { progress } = req.body;
  const goal = await Goal.findByIdAndUpdate(req.params.id, { progress }, { new: true });
  if (!goal) return res.status(404).json({ error: 'Goal not found' });
  res.json(goal);
}));

// PUT update goal
router.put('/:id', asyncHandler(async (req, res) => {
  const goal = await Goal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!goal) return res.status(404).json({ error: 'Goal not found' });
  res.json(goal);
}));

// DELETE goal
router.delete('/:id', asyncHandler(async (req, res) => {
  await Goal.findByIdAndDelete(req.params.id);
  res.json({ message: 'Goal deleted' });
}));

module.exports = router;
