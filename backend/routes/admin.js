const router = require('express').Router();
const { User, Product, Order, Ticket, ServiceArea } = require('../models');
const { ah, protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// KPIs from the requirements document
router.get('/stats', ah(async (req, res) => {
  const running = await Order.find({ status: { $in: ['active', 'scheduled', 'return_requested'] } });
  const activeRentals = running.length;
  const mrr = running.reduce((s, o) => s + o.monthlyTotal, 0);
  const products = await Product.find({ active: true });
  const stock = products.reduce((s, p) => s + p.stock, 0);
  const free = products.reduce((s, p) => s + p.available, 0);
  const utilization = stock ? Math.round(((stock - free) / stock) * 100) : 0;
  const perUser = await Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: '$user', n: { $sum: 1 } } }]);
  const retention = perUser.length ? Math.round((perUser.filter((u) => u.n > 1).length / perUser.length) * 100) : 0;
  const resolved = await Ticket.find({ status: 'resolved', resolvedAt: { $exists: true } });
  const avgResolutionHrs = resolved.length
    ? +(resolved.reduce((s, t) => s + (t.resolvedAt - t.createdAt), 0) / resolved.length / 36e5).toFixed(1) : 0;
  res.json({
    activeRentals, mrr, utilization, retention, avgResolutionHrs,
    users: await User.countDocuments({ role: 'user' }),
    openTickets: await Ticket.countDocuments({ status: { $ne: 'resolved' } }),
    totalOrders: await Order.countDocuments(),
  });
}));

router.get('/users', ah(async (req, res) => res.json(await User.find().select('-password').sort('-createdAt'))));
router.get('/orders', ah(async (req, res) => res.json(await Order.find().populate('user', 'name email').sort('-createdAt'))));

// Delivery, return and damage handling

router.patch('/orders/:id', ah(async (req, res) => {
  const o = await Order.findById(req.params.id);

  if (!o) {
    return res.status(404).json({ message: 'Order not found' });
  }

  const { status, damageNote, damageCharge } = req.body;

  const terminalStatuses = ['returned', 'cancelled'];
  const wasTerminal = terminalStatuses.includes(o.status);

  // Do not allow completed orders to become active again
  if (wasTerminal && status && status !== o.status) {
    return res.status(400).json({
      message: 'Returned or cancelled orders cannot be reactivated'
    });
  }

  const nextStatus = status || o.status;

  const shouldRestoreInventory =
    !wasTerminal && terminalStatuses.includes(nextStatus);

  const updates = {};

  if (status) updates.status = status;
  if (damageNote !== undefined) updates.damageNote = damageNote;

  if (damageCharge !== undefined) {
    const charge = Number(damageCharge);

    if (!Number.isFinite(charge) || charge < 0) {
      return res.status(400).json({
        message: 'Damage charge must be a valid non-negative amount'
      });
    }

    updates.damageCharge = charge;
  }

  // Only one simultaneous request can update this order
  const updatedOrder = await Order.findOneAndUpdate(
    { _id: o._id, status: o.status },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedOrder) {
    return res.status(409).json({
      message: 'Order was updated by another request. Please refresh.'
    });
  }

  // Restore inventory only on the first transition to returned/cancelled
  if (shouldRestoreInventory) {
    for (const item of updatedOrder.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { available: item.qty } }
      );
    }
  }

  res.json(updatedOrder);
}));


router.get('/tickets', ah(async (req, res) => res.json(await Ticket.find().populate('user', 'name email').populate('order', 'city').sort('-createdAt'))));
router.patch('/tickets/:id', ah(async (req, res) => {
  const t = await Ticket.findById(req.params.id);
  if (!t) return res.status(404).json({ message: 'Ticket not found' });
  if (req.body.status) { t.status = req.body.status; t.resolvedAt = req.body.status === 'resolved' ? new Date() : undefined; }
  if (req.body.adminNote !== undefined) t.adminNote = req.body.adminNote;
  res.json(await t.save());
}));

// Service areas
router.get('/areas', ah(async (req, res) => res.json(await ServiceArea.find().sort('city'))));
router.post('/areas', ah(async (req, res) => res.status(201).json(await ServiceArea.create({ city: req.body.city }))));
router.patch('/areas/:id', ah(async (req, res) => res.json(await ServiceArea.findByIdAndUpdate(req.params.id, { active: req.body.active }, { new: true }))));
router.delete('/areas/:id', ah(async (req, res) => { await ServiceArea.findByIdAndDelete(req.params.id); res.json({ message: 'Removed' }); }));

module.exports = router;
