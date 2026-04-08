const Inventory = require('../models/Inventory');
const Item = require('../models/Item');
const Warehouse = require('../models/Warehouse');

exports.getStock = async (req, res) => {
  try {
    const { warehouse, item, pincode, status, defective } = req.query;
    const filter = {};
    if (warehouse) filter.warehouse = warehouse;
    if (item) filter.item = item;
    if (status) filter.status = status;
    if (defective !== undefined) filter.isDefective = defective === 'true';

    // pincode-wise filtering via warehouse lookup
    if (pincode) {
      const warehouses = await Warehouse.find({ pincode }).select('_id');
      filter.warehouse = { $in: warehouses.map(w => w._id) };
    }

    const stock = await Inventory.find(filter)
      .populate('item', 'name sku minStockLevel unit')
      .populate('warehouse', 'name code pincode godownId godownName')
      .sort('-lastUpdated');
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
    const { item, warehouse, quantity, type, batchNumber, barcode, location } = req.body;
    let inv = await Inventory.findOne({ item, warehouse, batchNumber });
    if (!inv) inv = new Inventory({ item, warehouse, batchNumber, barcode, location, quantity: 0, availableQty: 0 });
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

exports.getAgeing = async (req, res) => {
  try {
    const stock = await Inventory.find({ isDefective: false })
      .populate('item', 'name sku')
      .populate('warehouse', 'name code');
    const now = new Date();
    const result = stock.map(s => {
      const days = Math.floor((now - new Date(s.receivedDate)) / (1000 * 60 * 60 * 24));
      return { ...s.toObject(), ageDays: days, ageCategory: days > 180 ? 'critical' : days > 90 ? 'warning' : 'fresh' };
    });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.markDefective = async (req, res) => {
  try {
    const { id } = req.params;
    const { defectReason } = req.body;
    const inv = await Inventory.findByIdAndUpdate(id,
      { isDefective: true, status: 'defective', defectReason, lastUpdated: new Date() },
      { new: true }
    ).populate('item', 'name sku').populate('warehouse', 'name');
    res.json(inv);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.getWarehouses = async (req, res) => {
  try {
    const { pincode } = req.query;
    const filter = { isActive: true };
    if (pincode) filter.pincode = pincode;
    const warehouses = await Warehouse.find(filter);
    res.json(warehouses);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.createWarehouse = async (req, res) => {
  try {
    const wh = await Warehouse.create(req.body);
    res.status(201).json(wh);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.syncVinculum = async (req, res) => {
  // VI Connect sync stub — replace with real Vinculum API credentials
  try {
    const stock = await Inventory.find()
      .populate('item', 'name sku')
      .populate('warehouse', 'name code');
    // Simulate external sync response
    const syncPayload = stock.map(s => ({
      sku: s.item?.sku,
      warehouse_code: s.warehouse?.code,
      batch: s.batchNumber,
      qty: s.availableQty,
      status: s.status,
    }));
    res.json({ synced: syncPayload.length, data: syncPayload, syncedAt: new Date() });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.warehouseUpdate = async (req, res) => {
  try {
    const { updates } = req.body; // [{ sku, warehouse_code, qty, batch }]
    const results = [];
    for (const u of updates || []) {
      const item = await Item.findOne({ sku: u.sku });
      const warehouse = await Warehouse.findOne({ code: u.warehouse_code });
      if (!item || !warehouse) continue;
      let inv = await Inventory.findOne({ item: item._id, warehouse: warehouse._id, batchNumber: u.batch });
      if (!inv) inv = new Inventory({ item: item._id, warehouse: warehouse._id, batchNumber: u.batch, quantity: 0, availableQty: 0 });
      inv.availableQty = u.qty;
      inv.quantity = u.qty;
      inv.lastUpdated = new Date();
      await inv.save();
      results.push(inv);
    }
    res.json({ updated: results.length, results });
  } catch (err) { res.status(400).json({ message: err.message }); }
};
