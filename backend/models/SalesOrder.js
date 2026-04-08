const mongoose = require('mongoose');

const soItemSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  quantity: Number,
  unit: String,
  basePrice: Number,
  gstPercent: Number,
  gstAmount: Number,
  discount: { type: Number, default: 0 },
  totalPrice: Number,
});

const salesOrderSchema = new mongoose.Schema({
  soNumber: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  items: [soItemSchema],
  status: {
    type: String,
    enum: ['draft', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled'],
    default: 'draft'
  },
  deliveryDate: Date,
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  totalAmount: Number,
  isBulkOrder: { type: Boolean, default: false },
  customPackaging: String,
  tallyVoucherId: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
