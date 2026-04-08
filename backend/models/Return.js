const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema({
  returnNumber: { type: String, unique: true },
  docketId: { type: String, unique: true },
  type: { type: String, enum: ['sales_return', 'purchase_return'], required: true },
  reference: { type: mongoose.Schema.Types.ObjectId, refPath: 'referenceModel' },
  referenceModel: { type: String, enum: ['SalesOrder', 'PurchaseOrder'] },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  items: [{
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    quantity: Number,
    reason: String,
  }],
  status: {
    type: String,
    enum: ['initiated', 'in_transit', 'received', 'quality_check', 'closed'],
    default: 'initiated'
  },
  creditNoteNumber: String,
  debitNoteNumber: String,
  financialStatus: { type: String, enum: ['pending', 'reconciled'], default: 'pending' },
  transportDetails: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('Return', returnSchema);
