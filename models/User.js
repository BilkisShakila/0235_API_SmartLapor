const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' },
  photo_url: { type: DataTypes.STRING, allowNull: true },
  refresh_token: { type: DataTypes.TEXT, allowNull: true }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;