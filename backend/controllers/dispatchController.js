const Dispatch = require('../models/Dispatch');

const generateDispatchNumber = () => `DC-${Date.now()}`;

exports.getAll = async (req, res) => {
  try {
    const dispatches = await Dispatch.find()
      .populate('customer', 'name')
      .populate('salesOrder', 'soNumber')
      .sort('-createdAt');
    res.json(dispatches);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const dispatch = await Dispatch.create({
      ...req.body,
      dispatchNumber: generateDispatchNumber()
    });
    res.status(201).json(dispatch);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.updatePOD = async (req, res) => {
  try {
    const { podImage, podSignature } = req.body;
    const dispatch = await Dispatch.findByIdAndUpdate(
      req.params.id,
      { podImage, podSignature, status: 'delivered', deliveredDate: new Date() },
      { new: true }
    );
    res.json(dispatch);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
