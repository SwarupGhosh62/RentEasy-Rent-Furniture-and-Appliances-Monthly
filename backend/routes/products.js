const router = require('express').Router();
const { Product, ServiceArea } = require('../models');
const { ah, protect, adminOnly } = require('../middleware/auth');

router.get('/areas', ah(async (req, res) => res.json(await ServiceArea.find({ active: true }).sort('city'))));

router.get('/', ah(async (req, res) => {
  const { category, q } = req.query;
  const filter = { active: true };
  if (category) filter.category = category;
  if (q) filter.name = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  res.json(await Product.find(filter).sort('category name'));
}));

router.get('/:id', ah(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
}));

// Admin / vendor: manage inventory and pricing
router.post('/', protect, adminOnly, ah(async (req, res) => {
  const body = { ...req.body, available: req.body.available ?? req.body.stock };
  res.status(201).json(await Product.create(body));
}));
router.put('/:id', protect, adminOnly, ah(async (req, res) =>
  res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }))));
router.delete('/:id', protect, adminOnly, ah(async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, { active: false }); // soft delete keeps rental history intact
  res.json({ message: 'Product removed from catalog' });
}));

module.exports = router;
