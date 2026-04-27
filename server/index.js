const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'client')));

app.use('/api/auth',        require('./routes/auth'));
app.use('/api/rooms',       require('./routes/rooms'));
app.use('/api/students',    require('./routes/students'));
app.use('/api/settlements', require('./routes/settlements'));
app.use('/api/reports',     require('./routes/reports'));

const PORT = process.env.PORT || 3600;
app.listen(PORT, () => console.log('АИС Общежитие: http://localhost:' + PORT));
