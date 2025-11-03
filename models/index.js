const sequelize = require('../config/database');
const Employee = require('./employee');
const Enquiry = require('./enquiry');

Employee.hasMany(Enquiry, {
  foreignKey: 'counselorId',
  onDelete: 'SET NULL',
});

Enquiry.belongsTo(Employee, {
  foreignKey: 'counselorId',
});

const db = {};
db.sequelize = sequelize;
db.Employee = Employee;
db.Enquiry = Enquiry;

module.exports = db;