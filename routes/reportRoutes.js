const express = require('express');
const router = express.Router();
const {
  createReport,
  getAllReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport
} = require('../controllers/reportController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, getAllReports);
router.get('/my', verifyToken, getMyReports);
router.get('/:id', verifyToken, getReportById);
router.post('/', verifyToken, createReport);
router.put('/:id', verifyToken, updateReport);
router.delete('/:id', verifyToken, deleteReport);

module.exports = router;