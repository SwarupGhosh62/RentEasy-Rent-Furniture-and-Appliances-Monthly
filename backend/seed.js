require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Product, ServiceArea, Order, Ticket } = require('./models');

const t = (a, b, c) => [{ months: 3, monthlyRent: a }, { months: 6, monthlyRent: b }, { months: 12, monthlyRent: c }];
const P = (name, category, type, emoji, description, deposit, tenures, stock) =>
  ({ name, category, type, emoji, description, securityDeposit: deposit, tenures, stock, available: stock });

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rentease');
  await Promise.all([User, Product, ServiceArea, Order, Ticket].map((m) => m.deleteMany({})));
  await User.create([
    { name: 'Admin', email: 'admin@rentease.com', password: await bcrypt.hash('Admin@123', 10), role: 'admin' },
    { name: 'Demo User', email: 'user@rentease.com', password: await bcrypt.hash('User@123', 10) },
  ]);
  await ServiceArea.insertMany(['Bengaluru', 'Pune', 'Hyderabad', 'Kolkata', 'Mumbai'].map((city) => ({ city })));
  await Product.insertMany([
    P('Queen Size Bed with Mattress', 'Furniture', 'bed', '🛏️', 'Solid-wood frame with a 6-inch orthopedic mattress.', 3000, t(899, 799, 699), 12),
    P('Single Bed with Mattress', 'Furniture', 'bed', '🛌', 'Compact bed ideal for hostels and shared flats.', 2000, t(549, 499, 449), 15),
    P('3-Seater Fabric Sofa', 'Furniture', 'sofa', '🛋️', 'Comfortable grey fabric sofa with washable covers.', 3500, t(999, 899, 799), 8),
    P('Study Table', 'Furniture', 'table', '🪑', 'Sturdy table with a drawer and cable cut-out.', 1000, t(349, 299, 249), 20),
    P('Dining Table (4 Seater)', 'Furniture', 'table', '🍽️', 'Four-seater dining set with cushioned chairs.', 2500, t(799, 699, 599), 6),
    P('Wardrobe (2 Door)', 'Furniture', 'wardrobe', '🚪', 'Two-door wardrobe with hanging rail and shelves.', 2000, t(599, 549, 499), 10),
    P('Double Door Refrigerator 250L', 'Appliance', 'fridge', '🧊', 'Frost-free double door fridge, 3-star rated.', 4000, t(1199, 1049, 949), 9),
    P('Mini Fridge 90L', 'Appliance', 'fridge', '❄️', 'Single door fridge, perfect for one person.', 2000, t(649, 579, 499), 14),
    P('Washing Machine (Front Load 7kg)', 'Appliance', 'washing machine', '🧺', 'Fully automatic front load washer.', 4500, t(1099, 999, 899), 7),
    P('Washing Machine (Semi-Auto 7kg)', 'Appliance', 'washing machine', '🫧', 'Budget-friendly twin tub washer.', 2000, t(499, 449, 399), 11),
    P('32" Smart LED TV', 'Appliance', 'tv', '📺', 'HD smart TV with built-in streaming apps.', 3000, t(799, 699, 599), 10),
    P('Microwave Oven 20L', 'Appliance', 'microwave', '🍲', 'Solo microwave with 5 power levels.', 1200, t(349, 299, 259), 12),
  ]);
  console.log('Seed complete.\n  Admin: admin@rentease.com / Admin@123\n  User : user@rentease.com / User@123');
  process.exit(0);
})();
