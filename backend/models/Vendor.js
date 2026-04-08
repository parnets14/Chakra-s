const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: String,
  gstNumber: String,
  contactPerson: String,
  phone: String,
  email: String,
  address: String,
  pincode: String,
  bankDetails: {
    accountNumber: String,
    ifsc: String,
    bankName: String,
  },
  creditLimit: { type: Number, default: 0 },
  paymentTerms: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);
