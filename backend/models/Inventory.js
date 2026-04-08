const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  location: {
    zone: String,
    aisle: String,
    rack: String,
    bin: String,
  },
  batchNumber: String,
  barcode: String,
  quantity: { type: Number, default: 0 },
  reservedQty: { type: Number, default: 0 },
  availableQty: { type: Number, default: 0 },
  expiryDate: Date,
  receivedDate: { type: Date, default: Date.now },
  isDefective: { type: Boolean, default: false },
  defectReason: String,
  status: { type: String, enum: ['available', 'defective', 'reserved', 'quarantine'], default: 'available' },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);
