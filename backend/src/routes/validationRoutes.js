const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/validationController');

router.get('/department/:id', ctrl.validateDepartmentCascade);

module.exports = router;
