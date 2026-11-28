const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { ah, protect } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post('/register', ah(async (req, res) => {
  const { name, email, countryCode, phone, password } = req.body;

  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({
      message: 'Name, email and a password of 6+ characters are required'
    });
  }

  if (!/^\+\d{1,4}$/.test(countryCode || '')) {
    return res.status(400).json({
      message: 'Please select a valid country code'
    });
  }

  if (!/^\d{10}$/.test(phone || '')) {
    return res.status(400).json({
      message: 'Phone number must contain exactly 10 digits'
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({
      message: 'An account with this email already exists'
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: `${countryCode}${phone}`,
    password: await bcrypt.hash(password, 10)
  });

  res.status(201).json({
    token: sign(user),
    user: out(user)
  });
}));

router.post('/login', ah(async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
    return res.status(401).json({ message: 'Incorrect email or password' });
  res.json({ token: sign(user), user: out(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: out(req.user) }));
module.exports = router;
