const mongoose = require('mongoose');

const bomComponentSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  quantity: Number,
  unit: String,
  wastagePercent: { type: Number, default: 0 },
});

const bomSchema = new mongoose.Schema({
  finishedGood: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  version: { type: String, default: '1.0' },
  components: [bomComponentSchema],
  productionCost: Number,
  isActive: { type: Boolean, default: true },
  brand: String,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model('BOM', bomSchema);
