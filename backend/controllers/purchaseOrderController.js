const PurchaseOrder = require('../models/PurchaseOrder');

const generatePONumber = () => `PO-${Date.now()}`;

exports.getAll = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find()
      .populate('vendor', 'name')
      .populate('items.item', 'name sku')
      .sort('-createdAt');
    res.json(pos);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id)
      .populate('vendor')
      .populate('items.item');
    if (!po) return res.status(404).json({ message: 'PO not found' });
    res.json(po);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const po = await PurchaseOrder.create({ ...req.body, poNumber: generatePONumber() });
    res.status(201).json(po);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.approve = async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id);
    if (!po) return res.status(404).json({ message: 'PO not found' });
    po.approvalLevel += 1;
    po.approvedBy.push({ user: req.user.id, date: new Date() });
    po.status = 'approved';
    await po.save();
    res.json(po);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const po = await PurchaseOrder.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(po);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
