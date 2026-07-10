const express = require('express');
const { protect, admin } = require('../middleware/auth');
const ctrl = require('../controllers/reviewController');

const router = express.Router();

router.get('/admin/all', protect, admin, ctrl.adminListAll);
router.delete('/admin/:reviewId', protect, admin, ctrl.adminRemove);

module.exports = router;
