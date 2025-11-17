const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/classController');

router.post('/:departmentId', ctrl.createClass); // /api/classes/:departmentId  (create under department)
router.get('/', ctrl.listClasses);
router.put('/:id', ctrl.updateClass);
router.delete('/:id', ctrl.deleteClass);
router.get('/:id/chain', ctrl.getClassChain);

module.exports = router;
