const router  = require('express').Router();
const auth    = require('../middleware/auth');
const { rooms, students, settlements } = require('../models');

router.get('/summary', auth, async (req, res) => {
  const allRooms    = await rooms.find({});
  const allStudents = await students.find({});
  const active      = await settlements.find({ status: 'активно' });
  const totalCapacity = allRooms.reduce((s, r) => s + r.capacity, 0);
  res.json({
    totalRooms:    allRooms.length,
    totalCapacity,
    occupied:      active.length,
    free:          totalCapacity - active.length,
    totalStudents: allStudents.length
  });
});

router.get('/debtors', auth, async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const overdue = await settlements.find({ status: 'активно', plannedCheckOut: { $lt: today } });
  res.json(overdue);
});

router.get('/floor/:floor', auth, async (req, res) => {
  const floor = parseInt(req.params.floor);
  const floorRooms = await rooms.find({ floor });
  const active = await settlements.find({ status: 'активно' });
  const occ = {};
  active.forEach(s => { occ[s.roomId] = (occ[s.roomId] || 0) + 1; });
  res.json(floorRooms.map(r => ({ ...r, occupied: occ[r._id] || 0, free: r.capacity - (occ[r._id] || 0) })));
});

module.exports = router;
