const Inventory = require('../models/Inventory');
const Item = require('../models/Item');

exports.getStock = async (req, res) => {
  try {
    const { warehouse, item } = req.query;
    const filter = {};
    if (warehouse) filter.warehouse = warehouse;
    if (item) filter.item = item;
    const stock = await Inventory.find(filter)
      .populate('item', 'name sku minStockLevel')
      .populate('warehouse', 'name code');
    res.json(stock);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getLowStock = async (req, res) => {
  try {
    const items = await Item.find({ isActive: true });
    const lowStock = [];
    for (const item of items) {
      const inv = await Inventory.aggregate([
        { $match: { item: item._id, isDefective: false } },
        { $group: { _id: '$item', total: { $sum: '$availableQty' } } }
      ]);
      const total = inv[0]?.total || 0;
      if (total <= item.minStockLevel) lowStock.push({ item, currentStock: total });
    }
    res.json(lowStock);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.adjustStock = async (req, res) => {
  try {
    const { item, warehouse, quantity, type, batchNumber } = req.body;
    let inv = await Inventory.findOne({ item, warehouse, batchNumber });
    if (!inv) inv = new Inventory({ item, warehouse, batchNumber, quantity: 0, availableQty: 0 });
    if (type === 'in') {
      inv.quantity += quantity;
      inv.availableQty += quantity;
    } else {
      inv.quantity -= quantity;
      inv.availableQty -= quantity;
    }
    inv.lastUpdated = new Date();
    await inv.save();
    res.json(inv);
  } catch (err) { res.status(400).json({ message: err.message }); }
};
