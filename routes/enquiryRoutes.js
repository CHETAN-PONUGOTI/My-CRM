const express = require('express');
const {
  submitPublicEnquiry,
  getPublicEnquiries,
  getPrivateEnquiries,
  claimLead,
} = require('../controllers/enquiryController');
const protect = require('../middlewares/auth');

const router = express.Router();

router.post('/public', submitPublicEnquiry);

router.get('/public', protect, getPublicEnquiries);

router.get('/private', protect, getPrivateEnquiries);

router.patch('/:id/claim', protect, claimLead);

module.exports = router;