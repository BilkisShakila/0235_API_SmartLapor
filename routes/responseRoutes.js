const express = require('express');
const router = express.Router();
const {
  createResponse,
  getAllResponses,
  getResponsesByReport,
  updateResponse,
  deleteResponse
} = require('../controllers/responseController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, getAllResponses);
router.get('/report/:reportId', verifyToken, getResponsesByReport);
router.post('/', verifyToken, isAdmin, createResponse);
router.put('/:id', verifyToken, isAdmin, updateResponse);
router.delete('/:id', verifyToken, isAdmin, deleteResponse);

module.exports = router;