import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  } else {
    // Filter out any deleted products cleanly
    const validItems = cart.items.filter((i) => i.product !== null);
    if (validItems.length !== cart.items.length) {
      cart.items = validItems;
      await cart.save();
    }
  }
  return cart;
};

export const getCart = async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, size = '', color = '' } = req.body;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIdx = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        (item.size || '') === (size || '') &&
        (item.color || '') === (color || '')
    );

    const nextQty = existingIdx > -1 ? cart.items[existingIdx].quantity + qty : qty;
    if (nextQty > product.stock) {
      return res.status(400).json({
        message: `Insufficient stock. Only ${product.stock} unit(s) available for ${product.name}.`,
      });
    }

    if (existingIdx > -1) {
      cart.items[existingIdx].quantity = nextQty;
    } else {
      cart.items.push({
        product: product._id,
        quantity: qty,
        size: size || product.sizes?.[0] || '',
        color: color || product.colors?.[0] || '',
      });
    }

    await cart.save();
    await cart.populate('items.product');
    res.status(200).json({ message: 'Cart updated.', cart });
  } catch (err) {
    next(err);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const qty = parseInt(req.body.quantity, 10);

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }

    if (qty <= 0 || Number.isNaN(qty)) {
      item.deleteOne();
    } else {
      const product = await Product.findById(item.product);
      if (!product) {
        item.deleteOne();
      } else if (qty > product.stock) {
        return res.status(400).json({
          message: `Only ${product.stock} unit(s) available in stock.`,
        });
      } else {
        item.quantity = qty;
      }
    }

    await cart.save();
    await cart.populate('items.product');
    res.json({ message: 'Cart item updated.', cart });
  } catch (err) {
    next(err);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
    await cart.save();
    await cart.populate('items.product');
    res.json({ message: 'Item removed from cart.', cart });
  } catch (err) {
    next(err);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: 'Cart cleared.', cart: { items: [] } });
  } catch (err) {
    next(err);
  }
};
