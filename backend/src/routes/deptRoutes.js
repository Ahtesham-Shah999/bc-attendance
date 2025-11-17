const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/deptController');

router.post('/', ctrl.createDepartment);
router.get('/', ctrl.listDepartments);
router.put('/:id', ctrl.updateDepartment);
router.delete('/:id', ctrl.deleteDepartment);
router.get('/:id/chain', ctrl.getDeptChain);

module.exports = router;
