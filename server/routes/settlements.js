const router  = require('express').Router();
const auth    = require('../middleware/auth');
const { settlements, rooms, students } = require('../models');

router.get('/', auth, async (req, res) => {
  const list = await settlements.find({}).sort({ checkIn: -1 });
  res.json(list);
});

router.post('/', auth, async (req, res) => {
  if (!['admin','manager'].includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  const { roomId, studentId, checkIn, plannedCheckOut, notes } = req.body;

  const room = await rooms.findOne({ _id: roomId });
  if (!room) return res.status(404).json({ error: 'Комната не найдена' });

  const active = await settlements.find({ roomId, status: 'активно' });
  if (active.length >= room.capacity) return res.status(400).json({ error: 'Комната заполнена' });

  const alreadyIn = await settlements.findOne({ studentId, status: 'активно' });
  if (alreadyIn) return res.status(400).json({ error: 'Студент уже заселён' });

  const student = await students.findOne({ _id: studentId });
  if (!student) return res.status(404).json({ error: 'Студент не найден' });

  const doc = await settlements.insert({
    roomId, studentId,
    roomNumber: room.number,
    studentName: `${student.lastName} ${student.firstName} ${student.middleName || ''}`.trim(),
    checkIn, plannedCheckOut, notes,
    status: 'активно',
    createdAt: new Date().toISOString()
  });
  res.json(doc);
});

router.put('/:id/checkout', auth, async (req, res) => {
  if (!['admin','manager'].includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  const { checkOut, reason } = req.body;
  await settlements.update({ _id: req.params.id }, { $set: { status: 'завершено', checkOut, reason } });
  res.json({ ok: true });
});

router.delete('/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  await settlements.remove({ _id: req.params.id });
  res.json({ ok: true });
});

module.exports = router;
