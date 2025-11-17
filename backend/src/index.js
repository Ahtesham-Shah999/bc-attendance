const express = require('express');
const cors=require('cors')
const deptRoutes = require('./routes/deptRoutes');
const classRoutes = require('./routes/classRoutes');
const studentRoutes = require('./routes/studentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const validationRoutes = require('./routes/validationRoutes');
const { ensureDataDir } = require('./utils/fileUtil');

ensureDataDir();

const app = express();
app.use(express.json());
app.use(cors())
// base path /api
app.use('/api/departments', deptRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/validate', validationRoutes);

app.get('/', (req, res) => res.send('Blockchain Attendance Management System backend'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
