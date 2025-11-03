const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Employee } = require('../models');

exports.registerEmployee = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please enter all required fields.' });
  }

  try {
    const employeeExists = await Employee.findOne({ where: { email } });
    if (employeeExists) {
      return res.status(409).json({ message: 'Employee with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newEmployee = await Employee.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      id: newEmployee.id,
      name: newEmployee.name,
      email: newEmployee.email,
      message: 'Registration successful. Please log in.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

exports.loginEmployee = async (req, res) => {
  const { email, password } = req.body;

  try {
    const employee = await Employee.findOne({ where: { email } });

    if (!employee) {
      return res.status(401).json({ message: 'Invalid credentials: Email not found.' });
    }

    const isMatch = await bcrypt.compare(password, employee.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials: Password incorrect.' });
    }

    const token = jwt.sign(
      { id: employee.id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' } 
    );

    res.status(200).json({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      token: token,
      message: 'Login successful',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};