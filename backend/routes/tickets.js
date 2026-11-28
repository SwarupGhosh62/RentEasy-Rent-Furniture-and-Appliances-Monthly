const router = require('express').Router();
const { Ticket, Order } = require('../models');
const { ah, protect } = require('../middleware/auth');

router.post('/', protect, ah(async (req, res) => {
  const { orderId, subject, message } = req.body;
  if (!subject || !message) return res.status(400).json({ message: 'Subject and message are required' });
  if (orderId && !(await Order.findOne({ _id: orderId, user: req.user._id }))) return res.status(404).json({ message: 'Rental not found' });
  res.status(201).json(await Ticket.create({ user: req.user._id, order: orderId || undefined, subject, message }));
}));
router.get('/mine', protect, ah(async (req, res) => res.json(await Ticket.find({ user: req.user._id }).sort('-createdAt'))));
module.exports = router;
