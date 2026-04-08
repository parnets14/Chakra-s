const mongoose = require('mongoose');

const poItemSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  description: String,
  quantity: Number,
  unit: String,
  basePrice: Number,
  gstPercent: Number,
  gstAmount: Number,
  totalPrice: Number,
});

const purchaseOrderSchema = new mongoose.Schema({
  poNumber: { type: String, unique: true },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  items: [poItemSchema],
  status: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'partially_received', 'completed', 'cancelled'],
    default: 'draft'
  },
  approvalLevel: { type: Number, default: 0 },
  approvedBy: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, date: Date }],
  deliveryDate: Date,
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  totalAmount: Number,
  tallyVoucherId: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
