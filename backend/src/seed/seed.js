import dotenv from 'dotenv';
import { connectDatabase } from '../config/database.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import { SEED_CATEGORIES, SEED_PRODUCTS } from './seedData.js';
import { toSlug } from '../utils/slugify.js';

dotenv.config();

export const runSeed = async () => {
  await Category.deleteMany({});
  await Product.deleteMany({});
  await Review.deleteMany({});

  const createdCategories = await Category.insertMany(SEED_CATEGORIES);
  const catMap = {};
  createdCategories.forEach((cat) => {
    catMap[cat.name] = cat._id;
  });

  const productDocs = SEED_PRODUCTS.map((p, idx) => ({
    ...p,
    slug: `${toSlug(p.name)}-${idx + 1}`,
    category: catMap[p.categoryName],
    numReviews: 1,
  }));

  const createdProducts = await Product.insertMany(productDocs);

  // Create default demo users if not already present
  let customer = await User.findOne({ email: 'customer@sportssphere.in' });
  if (!customer) {
    customer = await User.create({
      name: 'Rohan Deshmukh',
      email: 'customer@sportssphere.in',
      password: 'Customer@123',
      phone: '+91 98765 11223',
      role: 'customer',
      address: {
        street: '42 MG Road, Camp',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411001',
      },
      preferences: {
        favoriteSports: ['Cricket Equipment', 'Running'],
      },
    });
  }

  let admin = await User.findOne({ email: 'admin@sportssphere.in' });
  if (!admin) {
    admin = await User.create({
      name: 'SportSphere Admin',
      email: 'admin@sportssphere.in',
      password: 'Admin@12345',
      phone: '+91 80 4123 9800',
      role: 'admin',
    });
  }

  // Seed one verified review per top 6 products
  const sampleReviews = createdProducts.slice(0, 6).map((prod) => ({
    product: prod._id,
    user: customer._id,
    name: customer.name,
    rating: 5,
    comment: `Fantastic build quality on the ${prod.name}. Authentic gear and great value for money.`,
  }));
  await Review.insertMany(sampleReviews);

  return {
    categoriesCount: createdCategories.length,
    productsCount: createdProducts.length,
    customerEmail: customer.email,
    adminEmail: admin.email,
  };
};

// Execute directly when run as CLI script (`node src/seed/seed.js`)
const isCli = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isCli) {
  connectDatabase()
    .then(async () => {
      const summary = await runSeed();
      console.log('SportSphere database seeded successfully:', summary);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
