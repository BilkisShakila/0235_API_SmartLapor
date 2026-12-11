const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { User } = require('../models');

// CREATE: Admin menambahkan akun pengguna atau petugas baru
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, photo_url } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi.'
      });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah digunakan.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole = role === 'admin' ? 'admin' : 'user';

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: assignedRole,
      photo_url: photo_url || null
    });

    res.status(201).json({
      success: true,
      message: 'Pengguna berhasil ditambahkan.',
      data: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        photo_url: newUser.photo_url
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ & SEARCH: Admin melihat semua daftar pengguna (?search= dan ?role=)
const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (role) {
      whereClause.role = role;
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password', 'refresh_token'] },
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// READ DETAIL: Ambil detail 1 pengguna
const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'refresh_token'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE: Perbarui data pengguna (Admin atau pemilik akun sendiri)
const updateUser = async (req, res) => {
  try {
    const targetId = parseInt(req.params.id, 10);

    if (req.user.role !== 'admin' && req.user.id !== targetId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin mengubah data pengguna ini.'
      });
    }

    const user = await User.findByPk(targetId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    const { name, email, password, role, photo_url } = req.body;

    if (email && email !== user.email) {
      const emailTaken = await User.findOne({ where: { email } });
      if (emailTaken) {
        return res.status(400).json({
          success: false,
          message: 'Email sudah digunakan oleh akun lain.'
        });
      }
    }

    let updatedPassword = user.password;
    if (password) {
      updatedPassword = await bcrypt.hash(password, 10);
    }

    // Hanya admin yang boleh mengubah role pengguna
    const updatedRole = (req.user.role === 'admin' && (role === 'admin' || role === 'user'))
      ? role
      : user.role;

    await user.update({
      name: name || user.name,
      email: email || user.email,
      password: updatedPassword,
      role: updatedRole,
      photo_url: photo_url !== undefined ? photo_url : user.photo_url
    });

    res.json({
      success: true,
      message: 'Data pengguna berhasil diperbarui.',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        photo_url: user.photo_url
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE: Admin menghapus akun pengguna
const deleteUser = async (req, res) => {
  try {
    const targetId = parseInt(req.params.id, 10);

    if (req.user.id === targetId) {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat menghapus akun Anda sendiri.'
      });
    }

    const user = await User.findByPk(targetId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.'
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: 'Pengguna berhasil dihapus.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};