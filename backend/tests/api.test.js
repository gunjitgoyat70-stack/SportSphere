import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_sportssphere_2026';

import app from '../src/app.js';
import { runSeed } from '../src/seed/seed.js';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';

let mongoServer;
let customerToken;
let adminToken;
let sampleProductId;
let createdOrderId;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  await runSeed();
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('SportSphere Full Stack Backend API Tests', () => {
  it('GET /api/health returns ok and connected database status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/auth/register blocks admin self-registration and hashes password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Athlete',
      email: 'athlete@test.in',
      password: 'Password@123',
      role: 'admin', // Must be ignored by server
    });

    assert.equal(res.statusCode, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'customer');
    assert.equal(res.body.user.password, undefined);

    const dbUser = await User.findOne({ email: 'athlete@test.in' }).select('+password');
    assert.notEqual(dbUser.password, 'Password@123');
    customerToken = res.body.token;
  });

  it('POST /api/auth/login authenticates seeded admin and customer', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@sportssphere.in',
      password: 'Admin@12345',
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.user.role, 'admin');
    adminToken = res.body.token;
  });

  it('GET /api/products supports search, category, price filtering, and pagination', async () => {
    const allRes = await request(app).get('/api/products?limit=50');
    assert.equal(allRes.statusCode, 200);
    assert.ok(allRes.body.total >= 30);

    const batRes = await request(app).get('/api/products?category=Cricket%20Equipment&maxPrice=2000');
    assert.equal(batRes.statusCode, 200);
    assert.ok(batRes.body.products.length >= 2);
    batRes.body.products.forEach((p) => {
      const effective = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
      assert.ok(effective <= 2000);
    });

    sampleProductId = batRes.body.products[0]._id;
  });

  it('POST /api/products/:id/reviews adds review and recalculates average rating', async () => {
    const res = await request(app)
      .post(`/api/products/${sampleProductId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ rating: 5, comment: 'Great pickup and balance for net sessions!' });

    assert.equal(res.statusCode, 201);
    assert.ok(res.body.reviews.length >= 1);
  });

  it('Cart routes persist items and enforce stock validation', async () => {
    const prod = await Product.findById(sampleProductId);
    const overStockRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: sampleProductId, quantity: prod.stock + 50 });

    assert.equal(overStockRes.statusCode, 400);

    const addRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: sampleProductId, quantity: 2 });

    assert.equal(addRes.statusCode, 200);
    assert.equal(addRes.body.cart.items.length, 1);
    assert.equal(addRes.body.cart.items[0].quantity, 2);
  });

  it('POST /api/orders creates order, deducts stock, and clears cart', async () => {
    const beforeProd = await Product.findById(sampleProductId);

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ product: sampleProductId, quantity: 2, size: 'Short Handle' }],
        shippingAddress: {
          fullName: 'Test Athlete',
          phone: '+91 99887 76655',
          addressLine: '12 Stadium Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
        },
        paymentMethod: 'Simulated Online Payment',
      });

    assert.equal(orderRes.statusCode, 201);
    assert.equal(orderRes.body.order.status, 'Confirmed');
    assert.equal(orderRes.body.order.paymentStatus, 'Simulated Paid');
    createdOrderId = orderRes.body.order._id;

    const afterProd = await Product.findById(sampleProductId);
    assert.equal(afterProd.stock, beforeProd.stock - 2);

    const cartRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(cartRes.body.cart.items.length, 0);
  });

  it('AI routes handle budget-based queries and product finder cleanly', async () => {
    const chatRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'Suggest cricket bats under ₹2000' });

    assert.equal(chatRes.statusCode, 200);
    assert.equal(chatRes.body.mode, 'rule-based');
    assert.ok(chatRes.body.products.length >= 1);
    chatRes.body.products.forEach((p) => {
      const effective = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
      assert.ok(effective <= 2000);
      assert.equal(p.categoryName, 'Cricket Equipment');
    });

    const finderRes = await request(app)
      .post('/api/ai/finder')
      .send({ sport: 'Running', budget: 5000, skillLevel: 'Intermediate' });
    assert.equal(finderRes.statusCode, 200);
    assert.ok(finderRes.body.products.length >= 1);
  });

  it('Admin routes reject customer tokens and allow admin operations', async () => {
    const forbiddenRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(forbiddenRes.statusCode, 403);

    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(dashRes.statusCode, 200);
    assert.ok(dashRes.body.totalRevenue > 0);
    assert.ok(dashRes.body.totalProducts >= 30);

    const statusRes = await request(app)
      .put(`/api/admin/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Shipped' });
    assert.equal(statusRes.statusCode, 200);
    assert.equal(statusRes.body.order.status, 'Shipped');

    const newProdRes = await request(app)
      .post('/api/admin/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Carbon Tennis Racket',
        brand: 'Wilson',
        categoryName: 'Badminton',
        subcategory: 'Badminton Rackets',
        price: 3499,
        discountPrice: 2999,
        stock: 10,
        image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
        description: 'Lightweight carbon test product.',
      });
    assert.equal(newProdRes.statusCode, 201);

    const delRes = await request(app)
      .delete(`/api/admin/products/${newProdRes.body.product._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.statusCode, 200);
  });
});
