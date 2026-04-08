const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: { type: String, unique: true },
  barcode: String,
  category: String,
  unit: String,
  hsnCode: String,
  gstPercent: Number,
  basePrice: Number,
  sellingPrice: Number,
  minStockLevel: { type: Number, default: 0 },
  reorderQty: Number,
  isActive: { type: Boolean, default: true },
  tallyItemName: String,
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);
