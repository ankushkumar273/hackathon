const Complaint        = require('../models/Complaint');
const User             = require('../models/User');
const assignDepartment = require('../utils/assignDepartment');
const { sendStatusEmail } = require('../utils/mailer');

// GET /api/complaints
// Supports ?status=pending&category=Roads&page=1&limit=10
const getComplaints = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status)   filter.status   = status;
    if (category) filter.category = category;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Complaint.countDocuments(filter);
    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      total,
      page:  Number(page),
      pages: Math.ceil(total / Number(limit)),
      complaints,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/complaints/:id
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/complaints  (multipart/form-data with optional image field)
const createComplaint = async (req, res) => {
  try {
    const { title, description, location, category, priority, submittedBy } = req.body;

    // Auto-assign department from title + description unless caller provides one
    const { department, matchedKeyword } = assignDepartment(title, description);

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const complaint = await Complaint.create({
      title,
      description,
      location: { address: location },
      category,
      priority,
      submittedBy: submittedBy || null,
      image:       imagePath,
      department,
    });

    res.status(201).json({
      id: complaint._id,
      department,
      matchedKeyword,   // useful for debugging / frontend display
      complaint,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/complaints/:id/status
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;

    const allowed = ['Pending', 'In Progress', 'Resolved'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${allowed.join(', ')}` });
    }

    const update = { status };
    if (adminNote !== undefined) update.adminNote = adminNote;

    // Populate submittedBy so we can email the user
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    ).populate('submittedBy', 'name email');

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Fire email — non-blocking, never throws
    if (complaint.submittedBy?.email) {
      sendStatusEmail({
        toEmail:        complaint.submittedBy.email,
        userName:       complaint.submittedBy.name,
        complaintTitle: complaint.title,
        complaintId:    complaint._id.toString().slice(-8).toUpperCase(),
        status,
        adminNote:      adminNote || '',
        department:     complaint.department,
      });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/complaints/:id
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  deleteComplaint,
};
