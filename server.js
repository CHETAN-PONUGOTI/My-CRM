// server.js
const express = require('express');
const dotenv = require('dotenv');
const db = require('./models'); // Imports sequelize and all models/associations

// Load environment variables from .env file
dotenv.config();

const employeeRoutes = require('./routes/employeeRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('✅ CRM API is running.');
});

app.use('/api/employees', employeeRoutes);
app.use('/api/enquiries', enquiryRoutes);


db.sequelize.sync({ alter: true }) 
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err.message);
  });