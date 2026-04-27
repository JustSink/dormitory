const Datastore = require('nedb-promises');
const path = require('path');

const dbDir = path.join(__dirname, '..', '..', 'data');

const users      = Datastore.create({ filename: path.join(dbDir, 'users.db'),       autoload: true });
const rooms      = Datastore.create({ filename: path.join(dbDir, 'rooms.db'),       autoload: true });
const students   = Datastore.create({ filename: path.join(dbDir, 'students.db'),    autoload: true });
const settlements= Datastore.create({ filename: path.join(dbDir, 'settlements.db'), autoload: true });

module.exports = { users, rooms, students, settlements };
