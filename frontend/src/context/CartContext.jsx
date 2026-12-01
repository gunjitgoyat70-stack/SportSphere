import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { getEffectivePrice } from '../utils/formatters';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'sportssphere_guest_cart';
const GUEST_WISHLIST_KEY = 'sportssphere_guest_wishlist';

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const readGuestCart = () => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const writeGuestCart = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    setCartItems(items);
  };

  const fetchServerCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems(readGuestCart());
      return;
    }
    setCartLoading(true);
    try {
      // Merge guest cart items if any exist upon login
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        for (const item of guestItems) {
          if (item.product?._id) {
            await api.post('/cart', {
              productId: item.product._id,
              quantity: item.quantity,
              size: item.size || '',
              color: item.color || '',
            }).catch(() => {});
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }
      const { data } = await api.get('/cart');
      setCartItems(data?.cart?.items || []);
    } catch {
      setCartItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      try {
        const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
        setWishlist(raw ? JSON.parse(raw) : []);
      } catch {
        setWishlist([]);
      }
      return;
    }
    try {
      const { data } = await api.get('/auth/wishlist');
      setWishlist(data?.wishlist || []);
    } catch {
      setWishlist([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchServerCart();
    fetchWishlist();
  }, [fetchServerCart, fetchWishlist]);

  const addToCart = async (product, quantity = 1, size = '', color = '') => {
    if (!product?._id) return false;
    if (product.stock < quantity) {
      showToast(`Only ${product.stock} unit(s) left in stock.`, 'error');
      return false;
    }

    if (!isAuthenticated) {
      const current = readGuestCart();
      const idx = current.findIndex(
        (i) => i.product._id === product._id && (i.size || '') === (size || '') && (i.color || '') === (color || '')
      );
      if (idx > -1) {
        const nextQty = current[idx].quantity + quantity;
        if (nextQty > product.stock) {
          showToast(`Only ${product.stock} unit(s) available in stock.`, 'error');
          return false;
        }
        current[idx].quantity = nextQty;
      } else {
        current.push({
          _id: `${product._id}-${size}-${color}`,
          product,
          quantity,
          size: size || product.sizes?.[0] || '',
          color: color || product.colors?.[0] || '',
        });
      }
      writeGuestCart([...current]);
      showToast(`${product.name} added to cart!`);
      return true;
    }

    try {
      const { data } = await api.post('/cart', {
        productId: product._id,
        quantity,
        size: size || product.sizes?.[0] || '',
        color: color || product.colors?.[0] || '',
      });
      setCartItems(data?.cart?.items || []);
      showToast(`${product.name} added to cart!`);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to add item to cart.', 'error');
      return false;
    }
  };

  const updateCartQuantity = async (itemId, quantity) => {
    if (quantity < 1) return removeFromCart(itemId);

    if (!isAuthenticated) {
      const current = readGuestCart();
      const updated = current.map((item) => {
        if (item._id === itemId) {
          const maxStock = item.product?.stock ?? 99;
          if (quantity > maxStock) {
            showToast(`Only ${maxStock} left in stock.`, 'error');
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      });
      writeGuestCart(updated);
      return;
    }

    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setCartItems(data?.cart?.items || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update quantity.', 'error');
    }
  };

  const removeFromCart = async (itemId) => {
    if (!isAuthenticated) {
      const updated = readGuestCart().filter((i) => i._id !== itemId);
      writeGuestCart(updated);
      showToast('Item removed from cart.', 'info');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setCartItems(data?.cart?.items || []);
      showToast('Item removed from cart.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove item.', 'error');
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCartItems([]);
      return;
    }
    try {
      await api.delete('/cart');
      setCartItems([]);
    } catch {
      setCartItems([]);
    }
  };

  const toggleWishlist = async (product) => {
    if (!product?._id) return;
    const exists = wishlist.some((w) => (w._id || w) === product._id);

    if (!isAuthenticated) {
      const next = exists
        ? wishlist.filter((w) => w._id !== product._id)
        : [product, ...wishlist];
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      setWishlist(next);
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist!', exists ? 'info' : 'success');
      return;
    }

    try {
      const { data } = await api.post(`/auth/wishlist/${product._id}`);
      setWishlist(data?.wishlist || []);
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist!', exists ? 'info' : 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Wishlist update failed.', 'error');
    }
  };

  const isInWishlist = (productId) => wishlist.some((w) => (w._id || w) === productId);

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + getEffectivePrice(item.product) * (item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        cartLoading,
        wishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        refreshCart: fetchServerCart,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
