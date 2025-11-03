// controllers/enquiryController.js
const { Enquiry } = require('../models');

// POST /api/enquiries/public (Public, Unauthenticated)
exports.submitPublicEnquiry = async (req, res) => {
  const { name, email, courseInterest } = req.body;

  if (!name || !email || !courseInterest) {
    return res.status(400).json({ message: 'All fields are required to submit an enquiry.' });
  }

  try {
    // Save lead as public (claimed: false, counselorId: null)
    const newEnquiry = await Enquiry.create({
      name,
      email,
      courseInterest,
      claimed: false,
      counselorId: null,
    });

    res.status(201).json({
      message: 'Enquiry submitted successfully. A counselor will contact you soon.',
      id: newEnquiry.id,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error submitting enquiry', error: error.message });
  }
};

// GET /api/enquiries/public (Protected) - Fetch Unclaimed Leads
exports.getPublicEnquiries = async (req, res) => {
  try {
    // Find all enquiries where 'claimed' is explicitly false or 'counselorId' is null
    const publicEnquiries = await Enquiry.findAll({
      where: { claimed: false }, // Simplest check for unclaimed
    });

    res.status(200).json(publicEnquiries);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching public leads', error: error.message });
  }
};

// GET /api/enquiries/private (Protected) - Fetch Leads Claimed by the current Counselor
exports.getPrivateEnquiries = async (req, res) => {
  // req.user is set by the JWT middleware (auth.js)
  const counselorId = req.user;

  try {
    // Find all enquiries where 'counselorId' matches the logged-in counselor's ID
    const privateEnquiries = await Enquiry.findAll({
      where: { counselorId: counselorId },
    });

    res.status(200).json(privateEnquiries);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching private leads', error: error.message });
  }
};

// PATCH /api/enquiries/:id/claim (Protected) - Claim a specific Lead
exports.claimLead = async (req, res) => {
  const enquiryId = req.params.id;
  // req.user is the ID of the logged-in counselor
  const counselorId = req.user;

  try {
    const enquiry = await Enquiry.findByPk(enquiryId);

    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }

    // --- CRITICAL BUSINESS LOGIC: Check if already claimed ---
    if (enquiry.claimed === true) {
      return res.status(409).json({ message: 'This lead has already been claimed by another counselor.' });
    }
    // --------------------------------------------------------

    // Update and save the claim
    enquiry.claimed = true;
    enquiry.counselorId = counselorId;
    await enquiry.save();

    res.status(200).json({
      message: 'Lead claimed successfully',
      enquiry: enquiry,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error claiming lead', error: error.message });
  }
};