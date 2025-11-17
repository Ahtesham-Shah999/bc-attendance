const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendanceController');

router.post('/:id', ctrl.markAttendance); // /api/attendance/:studentId
router.get('/', ctrl.getAttendanceAggregation); // aggregated query
router.get('/:id', ctrl.getAttendanceForStudent); // GET /api/attendance/:studentId -> list attendance blocks

module.exports = router;
