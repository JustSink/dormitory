const router   = require('express').Router();
const auth     = require('../middleware/auth');
const { students, settlements } = require('../models');

router.get('/', auth, async (req, res) => {
  const list = await students.find({}).sort({ lastName: 1 });
  res.json(list);
});

router.post('/', auth, async (req, res) => {
  if (!['admin','manager'].includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  const doc = await students.insert({ ...req.body, createdAt: new Date().toISOString() });
  res.json(doc);
});

router.put('/:id', auth, async (req, res) => {
  if (!['admin','manager'].includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  await students.update({ _id: req.params.id }, { $set: req.body });
  res.json({ ok: true });
});

router.delete('/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  const active = await settlements.findOne({ studentId: req.params.id, status: 'активно' });
  if (active) return res.status(400).json({ error: 'Студент заселён' });
  await students.remove({ _id: req.params.id });
  res.json({ ok: true });
});

module.exports = router;
