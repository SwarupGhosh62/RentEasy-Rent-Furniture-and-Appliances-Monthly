const router = require('express').Router();
const { Order, Product, ServiceArea } = require('../models');
const { ah, protect } = require('../middleware/auth');

const addMonths = (d, m) => { const x = new Date(d); x.setMonth(x.getMonth() + m); return x; };

// Checkout
router.post('/', protect, ah(async (req, res) => {
  const { items, address, city, deliveryDate } = req.body;
  if (!items?.length || !address || !city || !deliveryDate)
    return res.status(400).json({ message: 'Items, address, city and delivery date are required' });
  const date = new Date(deliveryDate);
  if (isNaN(date) || date < new Date(new Date().toDateString()))
    return res.status(400).json({ message: 'Choose a delivery date from today onwards' });
  if ((await ServiceArea.countDocuments()) && !(await ServiceArea.findOne({ city, active: true })))
    return res.status(400).json({ message: `We do not deliver to ${city} yet` });

  const lines = [];
  for (const it of items) {
    const p = await Product.findById(it.productId);
    const qty = Math.max(1, parseInt(it.qty) || 1);
    const tenure = p?.tenures.find((t) => t.months === Number(it.months));
    if (!p || !p.active || !tenure) return res.status(400).json({ message: 'An item in your cart is no longer available' });
    if (p.available < qty) return res.status(409).json({ message: `Only ${p.available} left of ${p.name}` });
    lines.push({ p, qty, tenure });
  }
  // Reserve inventory atomically
  for (const l of lines) {
    const ok = await Product.findOneAndUpdate({ _id: l.p._id, available: { $gte: l.qty } }, { $inc: { available: -l.qty } });
    if (!ok) return res.status(409).json({ message: `${l.p.name} just went out of stock` });
  }
  const orderItems = lines.map(({ p, qty, tenure }) => ({
    product: p._id, name: p.name, emoji: p.emoji, qty, months: tenure.months,
    monthlyRent: tenure.monthlyRent, securityDeposit: p.securityDeposit,
  }));
  const longest = Math.max(...orderItems.map((i) => i.months));
  const order = await Order.create({
    user: req.user._id, items: orderItems, address, city, deliveryDate: date, startDate: date,
    endDate: addMonths(date, longest),
    monthlyTotal: orderItems.reduce((s, i) => s + i.monthlyRent * i.qty, 0),
    depositTotal: orderItems.reduce((s, i) => s + i.securityDeposit * i.qty, 0),
  });
  res.status(201).json(order);
}));

router.get('/mine', protect, ah(async (req, res) => res.json(await Order.find({ user: req.user._id }).sort('-createdAt'))));

// Schedule return / pickup
router.patch('/:id/return', protect, ah(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!o) return res.status(404).json({ message: 'Rental not found' });
  if (!['scheduled', 'active'].includes(o.status)) return res.status(400).json({ message: 'This rental cannot be returned' });
  if (!req.body.pickupDate) return res.status(400).json({ message: 'Choose a pickup date' });
  o.pickupDate = req.body.pickupDate; o.status = 'return_requested';
  res.json(await o.save());
}));

// Extend tenure
router.patch('/:id/extend', protect, ah(async (req, res) => {
  const months = parseInt(req.body.months);
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!o) return res.status(404).json({ message: 'Rental not found' });
  if (o.status !== 'active' && o.status !== 'scheduled') return res.status(400).json({ message: 'Only running rentals can be extended' });
  if (!months || months < 1 || months > 12) return res.status(400).json({ message: 'Extend by 1 to 12 months' });
  o.endDate = addMonths(o.endDate, months);
  res.json(await o.save());
}));

module.exports = router;
