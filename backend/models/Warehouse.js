const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  zone: String,
  aisle: String,
  rack: String,
  bin: String,
}, { _id: false });

const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true },
  address: String,
  pincode: { type: String, index: true },
  godownId: String,
  godownName: String,
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  locations: [locationSchema],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Warehouse', warehouseSchema);
