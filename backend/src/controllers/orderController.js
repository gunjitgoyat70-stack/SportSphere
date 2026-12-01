import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod = 'Cash on Delivery' } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must include at least one item.' });
    }

    const orderItems = [];
    let subtotal = 0;

    // Validate stock and compute authoritative prices from database
    for (const entry of items) {
      const product = await Product.findById(entry.product);
      if (!product) {
        return res.status(404).json({ message: `Product ${entry.product} not found.` });
      }

      const qty = Math.max(1, parseInt(entry.quantity, 10) || 1);
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
        });
      }

      const unitPrice =
        product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;

      subtotal += unitPrice * qty;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: unitPrice,
        quantity: qty,
        size: entry.size || '',
        color: entry.color || '',
        categoryName: product.categoryName,
      });
    }

    // Deduct stock after all items pass validation
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, popularityScore: item.quantity * 2 },
      });
    }

    const shippingFee = subtotal >= 1999 ? 0 : 149;
    const totalAmount = subtotal + shippingFee;
    const isSimPaid = paymentMethod === 'Simulated Online Payment';

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: isSimPaid ? 'Simulated Online Payment' : 'Cash on Delivery',
      paymentStatus: isSimPaid ? 'Simulated Paid' : 'Pending (COD)',
      subtotal,
      shippingFee,
      totalAmount,
      status: isSimPaid ? 'Confirmed' : 'Pending',
    });

    // Clear persisted user cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    res.status(201).json({ message: 'Order placed successfully.', order });
  } catch (err) {
    next(err);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied to this order.' });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this order.' });
    }

    if (!['Pending', 'Confirmed'].includes(order.status)) {
      return res.status(400).json({
        message: `Cannot cancel order once status is "${order.status}".`,
      });
    }

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = 'Cancelled';
    order.paymentStatus = 'Cancelled';
    await order.save();

    res.json({ message: 'Order cancelled and inventory restored.', order });
  } catch (err) {
    next(err);
  }
};
