const mongoose = require('mongoose');

const grnItemSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  orderedQty: Number,
  receivedQty: Number,
  rejectedQty: { type: Number, default: 0 },
  batchNumber: String,
  qualityStatus: { type: String, enum: ['pending', 'passed', 'failed'], default: 'pending' },
});

const grnSchema = new mongoose.Schema({
  grnNumber: { type: String, unique: true },
  purchaseOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder' },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  items: [grnItemSchema],
  status: { type: String, enum: ['draft', 'quality_check', 'completed'], default: 'draft' },
  receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  receivedDate: { type: Date, default: Date.now },
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('GRN', grnSchema);
