const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: String,
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true }));

const Product = model('Product', new Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['Furniture', 'Appliance'], required: true },
  type: String,                       // bed, sofa, fridge ...
  emoji: { type: String, default: '📦' },
  description: String,
  securityDeposit: { type: Number, required: true },
  tenures: [{ months: Number, monthlyRent: Number, _id: false }], // tenure options + price
  stock: { type: Number, default: 0 },      // total units owned
  available: { type: Number, default: 0 },  // units currently free
  active: { type: Boolean, default: true },
}, { timestamps: true }));

const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    name: String, emoji: String, qty: Number, months: Number,
    monthlyRent: Number, securityDeposit: Number, _id: false,
  }],
  address: String, city: String,
  deliveryDate: Date, startDate: Date, endDate: Date, pickupDate: Date,
  monthlyTotal: Number, depositTotal: Number,
  status: { type: String, enum: ['scheduled', 'active', 'return_requested', 'returned', 'cancelled'], default: 'scheduled' },
  damageNote: String, damageCharge: { type: Number, default: 0 },
}, { timestamps: true }));

const Ticket = model('Ticket', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: Schema.Types.ObjectId, ref: 'Order' },
  subject: String, message: String,
  status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
  resolvedAt: Date, adminNote: String,
}, { timestamps: true }));

const ServiceArea = model('ServiceArea', new Schema({
  city: { type: String, required: true, unique: true },
  active: { type: Boolean, default: true },
}));

module.exports = { User, Product, Order, Ticket, ServiceArea };
