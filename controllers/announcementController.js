const { Op } = require('sequelize');
const { Announcement } = require('../models');

// CREATE: Admin membuat pengumuman baru
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, image_url, is_active } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Judul dan isi pengumuman wajib diisi.'
      });
    }

    const newAnnouncement = await Announcement.create({
      title,
      content,
      image_url: image_url || null,
      is_active: is_active !== undefined ? is_active : true
    });

    res.status(201).json({
      success: true,
      message: 'Pengumuman berhasil dibuat.',
      data: newAnnouncement
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ & SEARCH: Ambil semua pengumuman (mendukung ?search= dan ?is_active=)
const getAllAnnouncements = async (req, res) => {
  try {
    const { search, is_active } = req.query;
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { content: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (is_active !== undefined) {
      whereClause.is_active = is_active === 'true';
    }

    const announcements = await Announcement.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ DETAIL: Ambil 1 pengumuman berdasarkan ID
const getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Pengumuman tidak ditemukan.'
      });
    }

    res.json({ success: true, data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE: Admin memperbarui pengumuman
const updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Pengumuman tidak ditemukan.'
      });
    }

    const { title, content, image_url, is_active } = req.body;

    await announcement.update({
      title: title || announcement.title,
      content: content || announcement.content,
      image_url: image_url !== undefined ? image_url : announcement.image_url,
      is_active: is_active !== undefined ? is_active : announcement.is_active
    });

    res.json({
      success: true,
      message: 'Pengumuman berhasil diperbarui.',
      data: announcement
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE: Admin menghapus pengumuman
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Pengumuman tidak ditemukan.'
      });
    }

    await announcement.destroy();

    res.json({
      success: true,
      message: 'Pengumuman berhasil dihapus.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
};