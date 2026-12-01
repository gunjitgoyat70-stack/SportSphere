import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import { toSlug } from '../utils/slugify.js';

export const getDashboardStats = async (_req, res, next) => {
  try {
    const [totalProducts, totalCustomers, allOrders, recentOrders] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.find().lean(),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    const nonCancelledOrders = allOrders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalOrders = allOrders.length;

    // Sales analytics by category
    const categoryTotals = {};
    for (const order of nonCancelledOrders) {
      for (const item of order.items || []) {
        const key = item.categoryName || 'Sports Gear';
        if (!categoryTotals[key]) {
          categoryTotals[key] = { _id: key, revenue: 0, units: 0 };
        }
        categoryTotals[key].revenue += (item.price || 0) * (item.quantity || 1);
        categoryTotals[key].units += item.quantity || 1;
      }
    }

    const salesByCategory = Object.values(categoryTotals).sort((a, b) => b.revenue - a.revenue);

    res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      recentOrders,
      salesByCategory,
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminProducts = async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice = 0,
      categoryName,
      subcategory = '',
      brand,
      image,
      stock = 0,
      sizes = ['Standard'],
      colors = ['Black'],
      isTrending = false,
      isBestSeller = false,
      isNewArrival = true,
    } = req.body;

    let categoryDoc = await Category.findOne({
      name: new RegExp(`^${categoryName.trim()}$`, 'i'),
    });
    if (!categoryDoc) {
      categoryDoc = await Category.create({
        name: categoryName.trim(),
        slug: toSlug(categoryName),
        subcategories: subcategory ? [subcategory] : [],
      });
    }

    const product = await Product.create({
      name: name.trim(),
      slug: `${toSlug(name)}-${Date.now().toString().slice(-5)}`,
      description: description.trim(),
      price: Number(price),
      discountPrice: Number(discountPrice) || 0,
      category: categoryDoc._id,
      categoryName: categoryDoc.name,
      subcategory: subcategory.trim(),
      brand: brand.trim(),
      image: image.trim(),
      stock: Math.max(0, Number(stock) || 0),
      sizes: Array.isArray(sizes) && sizes.length > 0 ? sizes : ['Standard'],
      colors: Array.isArray(colors) && colors.length > 0 ? colors : ['Black'],
      isTrending: Boolean(isTrending),
      isBestSeller: Boolean(isBestSeller),
      isNewArrival: Boolean(isNewArrival),
    });

    res.status(201).json({ message: 'Product created.', product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const updatable = [
      'name',
      'description',
      'price',
      'discountPrice',
      'subcategory',
      'brand',
      'image',
      'stock',
      'sizes',
      'colors',
      'isTrending',
      'isBestSeller',
      'isNewArrival',
    ];

    updatable.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.categoryName) {
      const catDoc = await Category.findOne({
        name: new RegExp(`^${req.body.categoryName.trim()}$`, 'i'),
      });
      if (catDoc) {
        product.category = catDoc._id;
        product.categoryName = catDoc.name;
      }
    }

    await product.save();
    res.json({ message: 'Product updated.', product });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await Review.deleteMany({ product: product._id });
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};

export const getAdminCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description = '', subcategories = [] } = req.body;
    const category = await Category.create({
      name: name.trim(),
      slug: toSlug(name),
      description: description.trim(),
      subcategories,
    });
    res.status(201).json({ message: 'Category created.', category });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
};

export const getAdminOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Restore stock if transitioning into Cancelled from active state
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
      order.paymentStatus = 'Cancelled';
    }

    order.status = status;
    await order.save();
    res.json({ message: 'Order status updated.', order });
  } catch (err) {
    next(err);
  }
};

export const getAdminCustomers = async (_req, res, next) => {
  try {
    const customers = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ customers });
  } catch (err) {
    next(err);
  }
};

export const getAdminReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('product', 'name')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

export const deleteAdminReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    const remaining = await Review.find({ product: review.product });
    const numReviews = remaining.length;
    const avg =
      numReviews > 0
        ? Number((remaining.reduce((s, r) => s + r.rating, 0) / numReviews).toFixed(1))
        : 4.5;

    await Product.findByIdAndUpdate(review.product, { rating: avg, numReviews });
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};
