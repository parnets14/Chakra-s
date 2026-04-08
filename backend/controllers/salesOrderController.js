const SalesOrder = require('../models/SalesOrder');

const generateSONumber = () => `SO-${Date.now()}`;

exports.getAll = async (req, res) => {
  try {
    const orders = await SalesOrder.find()
      .populate('customer', 'name type')
      .populate('items.item', 'name sku')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getById = async (req, res) => {
  try {
    const order = await SalesOrder.findById(req.params.id)
      .populate('customer')
      .populate('items.item');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const order = await SalesOrder.create({ ...req.body, soNumber: generateSONumber() });
    res.status(201).json(order);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.updateStatus = async (req, res) => {
  try {
    const order = await SalesOrder.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
