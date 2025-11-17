const express = require('express');
const router = express.Router();
const ctrl = require('./backend/src/controllers/studentController');

router.post('/:classId', ctrl.createStudent); // create student under class
router.get('/', ctrl.listStudents);
router.put('/:id', ctrl.updateStudent);
router.delete('/:id', ctrl.deleteStudent);
router.get('/:id/chain', ctrl.getStudentChain);

module.exports = router;
