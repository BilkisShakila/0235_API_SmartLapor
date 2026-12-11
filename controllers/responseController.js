const { Op } = require('sequelize');
const { Response, Report, User } = require('../models');

const VALID_STATUSES = ['pending', 'in_progress', 'resolved', 'rejected'];

// CREATE: Admin memberi tanggapan & memperbarui status laporan
const createResponse = async (req, res) => {
  try {
    const { report_id, message, status_update, image_url } = req.body;

    if (!report_id || !message || !status_update) {
      return res.status(400).json({
        success: false,
        message: 'ID laporan, pesan tanggapan, dan status baru wajib diisi.'
      });
    }

    if (!VALID_STATUSES.includes(status_update)) {
      return res.status(400).json({
        success: false,
        message: 'Status tidak valid. Pilih: pending, in_progress, resolved, atau rejected.'
      });
    }

    const report = await Report.findByPk(report_id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Laporan tidak ditemukan.'
      });
    }

    const newResponse = await Response.create({
      report_id,
      admin_id: req.user.id,
      message,
      status_update,
      image_url: image_url || null
    });

    // Sinkronkan status pada tabel reports
    await report.update({ status: status_update });

    res.status(201).json({
      success: true,
      message: 'Tanggapan berhasil dikirim dan status laporan diperbarui.',
      data: newResponse
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ & SEARCH: Ambil semua tanggapan (mendukung ?search= dan ?status_update=)
const getAllResponses = async (req, res) => {
  try {
    const { search, status_update } = req.query;
    const whereClause = {};

    if (search) {
      whereClause.message = { [Op.iLike]: `%${search}%` };
    }

    if (status_update) {
      whereClause.status_update = status_update;
    }

    const responses = await Response.findAll({
      where: whereClause,
      include: [
        { model: Report, as: 'report', attributes: ['id', 'title', 'category', 'status'] },
        { model: User, as: 'admin', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: responses
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ BY REPORT: Ambil daftar tanggapan untuk 1 laporan tertentu (Masyarakat & Admin)
const getResponsesByReport = async (req, res) => {
  try {
    const responses = await Response.findAll({
      where: { report_id: req.params.reportId },
      include: [
        { model: User, as: 'admin', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'ASC']]
    });

    res.json({
      success: true,
      data: responses
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE: Admin mengubah isi tanggapan atau status tindak lanjut
const updateResponse = async (req, res) => {
  try {
    const response = await Response.findByPk(req.params.id);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: 'Tanggapan tidak ditemukan.'
      });
    }

    const { message, status_update, image_url } = req.body;

    if (status_update && !VALID_STATUSES.includes(status_update)) {
      return res.status(400).json({
        success: false,
        message: 'Status tidak valid. Pilih: pending, in_progress, resolved, atau rejected.'
      });
    }

    await response.update({
      message: message || response.message,
      status_update: status_update || response.status_update,
      image_url: image_url !== undefined ? image_url : response.image_url
    });

    // Jika status_update diubah, perbarui juga status di tabel reports
    if (status_update) {
      const report = await Report.findByPk(response.report_id);
      if (report) {
        await report.update({ status: status_update });
      }
    }

    res.json({
      success: true,
      message: 'Tanggapan berhasil diperbarui.',
      data: response
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE: Admin menghapus tanggapan
const deleteResponse = async (req, res) => {
  try {
    const response = await Response.findByPk(req.params.id);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: 'Tanggapan tidak ditemukan.'
      });
    }

    await response.destroy();

    res.json({
      success: true,
      message: 'Tanggapan berhasil dihapus.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createResponse,
  getAllResponses,
  getResponsesByReport,
  updateResponse,
  deleteResponse
};