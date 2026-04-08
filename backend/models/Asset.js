const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  assetCode: { type: String, unique: true },
  category: String,
  purchaseDate: Date,
  purchaseValue: Number,
  currentValue: Number,
  location: String,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active', 'under_maintenance', 'disposed'], default: 'active' },
  nextMaintenanceDate: Date,
  warrantyExpiry: Date,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Asset', assetSchema);
