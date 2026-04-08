const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['retail', 'dealer', 'distributor', 'corporate'], default: 'retail' },
  gstNumber: String,
  contactPerson: String,
  phone: String,
  email: String,
  address: String,
  pincode: String,
  creditLimit: { type: Number, default: 0 },
  paymentTerms: String,
  isActive: { type: Boolean, default: true },
  tallyLedgerName: String,
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
