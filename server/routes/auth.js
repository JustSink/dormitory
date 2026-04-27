const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { users } = require('../models');

// Seed admin on first run
(async () => {
  const exists = await users.findOne({ login: 'admin' });
  if (!exists) {
    await users.insert({ login: 'admin', password: bcrypt.hashSync('admin123', 10), role: 'admin', name: 'Администратор' });
    await users.insert({ login: 'manager', password: bcrypt.hashSync('manager123', 10), role: 'manager', name: 'Комендант' });
  }
})();

router.post('/login', async (req, res) => {
  const { login, password } = req.body;
  const user = await users.findOne({ login });
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Неверные данные' });
  const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, role: user.role, name: user.name });
});

router.get('/users', require('../middleware/auth'), async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  const list = await users.find({});
  res.json(list.map(u => ({ _id: u._id, login: u.login, role: u.role, name: u.name })));
});

router.post('/users', require('../middleware/auth'), async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  const { login, password, role, name } = req.body;
  const exists = await users.findOne({ login });
  if (exists) return res.status(400).json({ error: 'Логин занят' });
  const doc = await users.insert({ login, password: bcrypt.hashSync(password, 10), role, name });
  res.json({ _id: doc._id, login: doc.login, role: doc.role, name: doc.name });
});

router.delete('/users/:id', require('../middleware/auth'), async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  await users.remove({ _id: req.params.id });
  res.json({ ok: true });
});

module.exports = router;
