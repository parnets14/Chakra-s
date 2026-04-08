const WorkOrder = require('../models/WorkOrder');

const generateWONumber = () => `WO-${Date.now()}`;

exports.getAll = async (req, res) => {
  try {
    const wos = await WorkOrder.find()
      .populate('finishedGood', 'name sku')
      .populate('bom')
      .sort('-createdAt');
    res.json(wos);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const wo = await WorkOrder.create({ ...req.body, woNumber: generateWONumber() });
    res.status(201).json(wo);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, producedQty, rejectedQty, wastageQty } = req.body;
    const wo = await WorkOrder.findByIdAndUpdate(
      req.params.id,
      { status, producedQty, rejectedQty, wastageQty },
      { new: true }
    );
    res.json(wo);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
