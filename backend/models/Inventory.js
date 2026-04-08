const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  location: String,
  batchNumber: String,
  quantity: { type: Number, default: 0 },
  reservedQty: { type: Number, default: 0 },
  availableQty: { type: Number, default: 0 },
  expiryDate: Date,
  isDefective: { type: Boolean, default: false },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);
