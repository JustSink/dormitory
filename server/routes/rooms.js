const router  = require('express').Router();
const auth    = require('../middleware/auth');
const { rooms, settlements } = require('../models');

// Seed rooms
(async () => {
  const count = await rooms.count({});
  if (count === 0) {
    const seed = [];
    for (let floor = 1; floor <= 5; floor++) {
      for (let n = 1; n <= 10; n++) {
        const num = floor * 100 + n;
        const capacity = n % 3 === 0 ? 1 : n % 2 === 0 ? 3 : 2;
        seed.push({ number: num, floor, capacity, type: capacity === 1 ? 'одноместная' : capacity === 2 ? 'двухместная' : 'трёхместная', status: 'свободна', description: '' });
      }
    }
    await rooms.insert(seed);
  }
})();

router.get('/', auth, async (req, res) => {
  const allRooms = await rooms.find({}).sort({ number: 1 });
  // attach occupancy
  const active = await settlements.find({ status: 'активно' });
  const occ = {};
  active.forEach(s => { occ[s.roomId] = (occ[s.roomId] || 0) + 1; });
  const result = allRooms.map(r => ({ ...r, occupied: occ[r._id] || 0, free: r.capacity - (occ[r._id] || 0) }));
  res.json(result);
});

router.post('/', auth, async (req, res) => {
  if (!['admin','manager'].includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  const doc = await rooms.insert(req.body);
  res.json(doc);
});

router.put('/:id', auth, async (req, res) => {
  if (!['admin','manager'].includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  await rooms.update({ _id: req.params.id }, { $set: req.body });
  res.json({ ok: true });
});

router.delete('/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  const active = await settlements.findOne({ roomId: req.params.id, status: 'активно' });
  if (active) return res.status(400).json({ error: 'В комнате есть жильцы' });
  await rooms.remove({ _id: req.params.id });
  res.json({ ok: true });
});

module.exports = router;
