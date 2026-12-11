const sequelize = require('../config/database');
const User = require('./User');
const Report = require('./Report');
const Response = require('./Response');
const Announcement = require('./Announcement');

// Relasi User & Report
User.hasMany(Report, { foreignKey: 'user_id', as: 'reports', onDelete: 'CASCADE' });
Report.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Relasi Report & Response
Report.hasMany(Response, { foreignKey: 'report_id', as: 'responses', onDelete: 'CASCADE' });
Response.belongsTo(Report, { foreignKey: 'report_id', as: 'report' });

// Relasi User (Admin) & Response
User.hasMany(Response, { foreignKey: 'admin_id', as: 'admin_responses', onDelete: 'CASCADE' });
Response.belongsTo(User, { foreignKey: 'admin_id', as: 'admin' });

module.exports = {
  sequelize,
  User,
  Report,
  Response,
  Announcement
};