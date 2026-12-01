import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      subcategory = '',
      brand = '',
      minPrice,
      maxPrice,
      sort = 'popularity',
      bestSeller,
      newArrival,
      trending,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { brand: regex },
        { categoryName: regex },
        { subcategory: regex },
      ];
    }

    if (category.trim()) {
      filter.categoryName = new RegExp(`^${category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (subcategory.trim()) {
      filter.subcategory = new RegExp(`^${subcategory.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (brand.trim()) {
      filter.brand = new RegExp(brand.trim(), 'i');
    }

    if (bestSeller === 'true') filter.isBestSeller = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (trending === 'true') filter.isTrending = true;

    const minP = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : null;
    const maxP = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null;

    // Fetch matching records and apply effective-price filtering & sorting accurately
    const allMatching = await Product.find(filter).lean();

    const effectivePrice = (p) =>
      p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;

    let filtered = allMatching;
    if (minP !== null && !Number.isNaN(minP)) {
      filtered = filtered.filter((p) => effectivePrice(p) >= minP);
    }
    if (maxP !== null && !Number.isNaN(maxP)) {
      filtered = filtered.filter((p) => effectivePrice(p) <= maxP);
    }

    switch (sort) {
      case 'price_asc':
        filtered.sort((a, b) => effectivePrice(a) - effectivePrice(b));
        break;
      case 'price_desc':
        filtered.sort((a, b) => effectivePrice(b) - effectivePrice(a));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popularity':
      default:
        filtered.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
        break;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / limitNum));
    const startIdx = (pageNum - 1) * limitNum;
    const paginated = filtered.slice(startIdx, startIdx + limitNum);

    res.json({
      products: paginated,
      total,
      page: pageNum,
      pages,
    });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const [reviews, related] = await Promise.all([
      Review.find({ product: product._id }).sort({ createdAt: -1 }),
      Product.find({
        categoryName: product.categoryName,
        _id: { $ne: product._id },
      })
        .sort({ popularityScore: -1 })
        .limit(4),
    ]);

    res.json({ product, reviews, related });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const existing = await Review.findOne({ product: product._id, user: req.user._id });
    if (existing) {
      existing.rating = Number(rating);
      existing.comment = comment.trim();
      existing.name = req.user.name;
      await existing.save();
    } else {
      await Review.create({
        product: product._id,
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment: comment.trim(),
      });
    }

    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });
    const numReviews = reviews.length;
    const avgRating =
      numReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / numReviews).toFixed(1))
        : 4.5;

    product.numReviews = numReviews;
    product.rating = avgRating;
    await product.save();

    res.status(201).json({
      message: 'Review submitted successfully.',
      reviews,
      rating: avgRating,
      numReviews,
    });
  } catch (err) {
    next(err);
  }
};
