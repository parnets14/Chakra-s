const mongoose = require('mongoose');

const dispatchSchema = new mongoose.Schema({
  dispatchNumber: { type: String, unique: true },
  salesOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  items: [{
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    quantity: Number,
    batchNumber: String,
  }],
  vehicle: String,
  driver: String,
  driverPhone: String,
  courier: { type: String, enum: ['delhivery', 'india_post', 'own', 'other'] },
  trackingNumber: String,
  status: {
    type: String,
    enum: ['planned', 'dispatched', 'in_transit', 'delivered', 'returned'],
    default: 'planned'
  },
  dispatchDate: Date,
  deliveredDate: Date,
  podImage: String,
  podSignature: String,
  invoiceNumber: String,
  dcNumber: String,
}, { timestamps: true });

module.exports = mongoose.model('Dispatch', dispatchSchema);
