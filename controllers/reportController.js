const { Op } = require('sequelize');
const { Report, User, Response } = require('../models');

// CREATE: Masyarakat membuat laporan baru
const createReport = async (req, res) => {
  try {
    const { title, category, description, location, image_url } = req.body;

    if (!title || !category || !description || !location) {
      return res.status(400).json({
        success: false,
        message: 'Judul, kategori, deskripsi, dan lokasi wajib diisi.'
      });
    }

    const newReport = await Report.create({
      user_id: req.user.id,
      title,
      category,
      description,
      location,
      image_url: image_url || null,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Laporan berhasil dikirim.',
      data: newReport
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ & SEARCH: Ambil semua laporan (mendukung ?search=, ?category=, ?status=)
const getAllReports = async (req, res) => {
  try {
    const { search, category, status } = req.query;
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (category) {
      whereClause.category = category;
    }

    if (status) {
      whereClause.status = status;
    }

    const reports = await Report.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: reports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ: Ambil riwayat laporan milik user yang sedang login
const getMyReports = async (req, res) => {
  try {
    const { search, status } = req.query;
    const whereClause = { user_id: req.user.id };

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (status) {
      whereClause.status = status;
    }

    const reports = await Report.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: reports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ DETAIL: Ambil detail 1 laporan beserta daftar tanggapan petugas
const getReportById = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        {
          model: Response,
          as: 'responses',
          include: [{ model: User, as: 'admin', attributes: ['id', 'name'] }]
        }
      ],
      order: [[{ model: Response, as: 'responses' }, 'createdAt', 'ASC']]
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan.'
      });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE: Masyarakat memperbarui laporannya sendiri (selama status masih pending)
const updateReport = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan.'
      });
    }

    if (report.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin mengubah laporan ini.'
      });
    }

    if (req.user.role === 'user' && report.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Laporan yang sudah diproses tidak dapat diubah.'
      });
    }

    const { title, category, description, location, image_url } = req.body;

    await report.update({
      title: title || report.title,
      category: category || report.category,
      description: description || report.description,
      location: location || report.location,
      image_url: image_url !== undefined ? image_url : report.image_url
    });

    res.json({
      success: true,
      message: 'Laporan berhasil diperbarui.',
      data: report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE: Menghapus laporan
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan.'
      });
    }

    if (report.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin menghapus laporan ini.'
      });
    }

    await report.destroy();

    res.json({
      success: true,
      message: 'Laporan berhasil dihapus.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createReport,
  getAllReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport
};