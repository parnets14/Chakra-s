const SalesOrder = require('../models/SalesOrder');
const PurchaseOrder = require('../models/PurchaseOrder');
const Inventory = require('../models/Inventory');
const WorkOrder = require('../models/WorkOrder');
const Item = require('../models/Item');

exports.getSummary = async (req, res) => {
  try {
    const [totalSales, totalPurchases, totalWorkOrders, lowStockCount] = await Promise.all([
      SalesOrder.countDocuments({ status: { $ne: 'cancelled' } }),
      PurchaseOrder.countDocuments({ status: { $ne: 'cancelled' } }),
      WorkOrder.countDocuments({ status: 'in_progress' }),
      Item.countDocuments({ isActive: true }),
    ]);

    const recentOrders = await SalesOrder.find()
      .populate('customer', 'name')
      .sort('-createdAt')
      .limit(5);

    const pendingDispatches = await SalesOrder.countDocuments({ status: 'processing' });

    res.json({
      totalSales,
      totalPurchases,
      totalWorkOrders,
      pendingDispatches,
      recentOrders,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
