const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Response = sequelize.define('Response', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  message: { type: DataTypes.TEXT, allowNull: false },
  status_update: {
    type: DataTypes.ENUM('pending', 'in_progress', 'resolved', 'rejected'),
    allowNull: false
  },
  image_url: { type: DataTypes.STRING, allowNull: true }
}, {
  tableName: 'responses',
  timestamps: true
});

module.exports = Response;