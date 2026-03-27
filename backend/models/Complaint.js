const mongoose = require('mongoose');

// Embedded sub-schema for location (supports both plain text and coordinates)
const locationSchema = new mongoose.Schema(
  {
    address: {
      type:  String,
      trim:  true,
      default: '',
    },
    // GeoJSON point — optional, enables geo queries
    coordinates: {
      type:    [Number], // [longitude, latitude]
      default: undefined,
    },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type:      String,
      required:  [true, 'Title is required'],
      trim:      true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type:     String,
      required: [true, 'Description is required'],
      trim:     true,
    },
    // Stored as a URL/path returned after file upload
    image: {
      type:    String,
      trim:    true,
      default: null,
    },
    location: {
      type:     locationSchema,
      required: [true, 'Location is required'],
    },
    status: {
      type:    String,
      enum:    {
        values:  ['Pending', 'In Progress', 'Resolved'],
        message: 'Status must be Pending, In Progress, or Resolved',
      },
      default: 'Pending',
    },
    department: {
      type:    String,
      enum:    [
        'Roads & Infrastructure',
        'Water & Sewage',
        'Electricity & Utilities',
        'Sanitation & Waste',
        'Parks & Environment',
        'Public Safety',
        'Noise Control',
        'General',
      ],
      default: 'General',
    },
    // Reference to the User who submitted
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
      default: null,
    },
    adminNote: {
      type:    String,
      trim:    true,
      default: '',
    },
  },
  { timestamps: true }
);

// Index for common query patterns
complaintSchema.index({ status: 1 });
complaintSchema.index({ department: 1 });
complaintSchema.index({ submittedBy: 1 });
complaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
