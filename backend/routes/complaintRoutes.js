const express  = require('express');
const router   = express.Router();
const upload   = require('../middleware/upload');
const { protect, requireAdmin } = require('../middleware/protect');
const {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  deleteComplaint,
} = require('../controllers/complaintController');

router.get('/',             getComplaints);                                      // public
router.get('/:id',          getComplaintById);                                   // public
router.post('/',            protect, upload.single('image'), createComplaint);   // logged-in users
router.patch('/:id/status', protect, requireAdmin, updateComplaintStatus);       // admin only
router.delete('/:id',       protect, requireAdmin, deleteComplaint);             // admin only

module.exports = router;
