const mongoose = require('mongoose');

const workOrderSchema = new mongoose.Schema({
  woNumber: { type: String, unique: true },
  bom: { type: mongoose.Schema.Types.ObjectId, ref: 'BOM' },
  finishedGood: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  plannedQty: Number,
  producedQty: { type: Number, default: 0 },
  rejectedQty: { type: Number, default: 0 },
  wastageQty: { type: Number, default: 0 },
  batchNumber: String,
  status: {
    type: String,
    enum: ['planned', 'in_progress', 'completed', 'cancelled'],
    default: 'planned'
  },
  startDate: Date,
  endDate: Date,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
  isOEM: { type: Boolean, default: false },
  brand: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('WorkOrder', workOrderSchema);
