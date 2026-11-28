
require('dotenv').config();
const mongoose = require('mongoose');
const { Product } = require('./models');

const t = (a, b, c) => [
  { months: 3, monthlyRent: a },
  { months: 6, monthlyRent: b },
  { months: 12, monthlyRent: c },
];


const products = [
  { name: 'Queen Size Bed with Mattress', emoji: '🛏️', category: 'Furniture', type: 'bed', description: 'Solid-wood frame with a 6-inch orthopedic mattress.', securityDeposit: 3000, tenures: t(899, 799, 699), stock: 12, available: 12 },
  { name: 'Single Bed with Mattress', emoji: '🛏️', category: 'Furniture', type: 'bed', description: 'Compact bed ideal for hostels and shared flats.', securityDeposit: 2000, tenures: t(549, 499, 449), stock: 15, available: 15 },
  { name: '3-Seater Fabric Sofa', emoji: '🛋️', category: 'Furniture', type: 'sofa', description: 'Comfortable grey fabric sofa with washable covers.', securityDeposit: 3500, tenures: t(999, 899, 799), stock: 8, available: 8 },
  { name: 'Study Table', emoji: '🪑', category: 'Furniture', type: 'table', description: 'Sturdy table with a drawer and cable cut-out.', securityDeposit: 1000, tenures: t(349, 299, 249), stock: 20, available: 20 },
  { name: 'Dining Table (4 Seater)', emoji: '🍽️', category: 'Furniture', type: 'table', description: 'Four-seater dining set with cushioned chairs.', securityDeposit: 2500, tenures: t(799, 699, 599), stock: 6, available: 6 },
  { name: 'Wardrobe (2 Door)', emoji: '🚪', category: 'Furniture', type: 'wardrobe', description: 'Two-door wardrobe with hanging rail and shelves.', securityDeposit: 2000, tenures: t(599, 549, 499), stock: 10, available: 10 },
  { name: 'Double Door Refrigerator 250L', emoji: '🧊', category: 'Appliance', type: 'fridge', description: 'Frost-free double door fridge, 3-star rated.', securityDeposit: 4000, tenures: t(1199, 1049, 949), stock: 9, available: 9 },
  { name: 'Mini Fridge 90L', emoji: '❄️', category: 'Appliance', type: 'fridge', description: 'Single door fridge, perfect for one person.', securityDeposit: 2000, tenures: t(649, 579, 499), stock: 14, available: 14 },
  { name: 'Washing Machine (Front Load 7kg)', emoji: '🧺', category: 'Appliance', type: 'washing machine', description: 'Fully automatic front load washer.', securityDeposit: 4500, tenures: t(1099, 999, 899), stock: 7, available: 7 },
  { name: 'Washing Machine (Semi-Auto 7kg)', emoji: '🧼', category: 'Appliance', type: 'washing machine', description: 'Budget-friendly twin tub washer.', securityDeposit: 2000, tenures: t(499, 449, 399), stock: 11, available: 11 },
  { name: '32" Smart LED TV', emoji: '📺', category: 'Appliance', type: 'tv', description: 'HD smart TV with built-in streaming apps.', securityDeposit: 3000, tenures: t(799, 699, 599), stock: 10, available: 10 },
  { name: 'Microwave Oven 20L', emoji: '🍲', category: 'Appliance', type: 'microwave', description: 'Solo microwave with 5 power levels.', securityDeposit: 1200, tenures: t(349, 299, 259), stock: 12, available: 12 },
];


async function seedProducts() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from backend/.env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    const operations = products.map((product) => ({
      updateOne: {
        filter: { name: product.name },
        update: { $set: { emoji: product.emoji } },
        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(operations);

    console.log(`Seed complete. ${result.upsertedCount} new products inserted.`);
    console.log('Existing products were left unchanged.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
