const express = require('express');
const router = express.Router();
const {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
} = require('../controllers/announcementController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, getAllAnnouncements);
router.get('/:id', verifyToken, getAnnouncementById);
router.post('/', verifyToken, isAdmin, createAnnouncement);
router.put('/:id', verifyToken, isAdmin, updateAnnouncement);
router.delete('/:id', verifyToken, isAdmin, deleteAnnouncement);

module.exports = router;