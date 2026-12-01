import Product from '../models/Product.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const CATEGORY_KEYWORDS = [
  { category: 'Cricket Equipment', terms: ['cricket', 'bat', 'bats', 'willow', 'wicket', 'batting', 'pad', 'pads', 'helmet', 'stump'] },
  { category: 'Football Equipment', terms: ['football', 'soccer', 'cleat', 'studs', 'goalkeeper', 'keeper', 'shin'] },
  { category: 'Badminton', terms: ['badminton', 'racket', 'racquet', 'shuttle', 'shuttlecock', 'yonex', 'smash'] },
  { category: 'Basketball', terms: ['basketball', 'hoop', 'jersey', 'jerseys', 'spalding', 'dribble'] },
  { category: 'Gym & Fitness', terms: ['gym', 'fitness', 'dumbbell', 'dumbbells', 'yoga', 'mat', 'resistance', 'band', 'kettlebell', 'workout', 'home gym'] },
  { category: 'Running', terms: ['running', 'runner', 'marathon', 'jogger', 'track pant', 'track pants', 't-shirt', 'sneaker'] },
  { category: 'Volleyball', terms: ['volleyball', 'volley', 'net', 'knee pad'] },
  { category: 'Sports Accessories', terms: ['bottle', 'water bottle', 'duffle', 'bag', 'bags', 'sock', 'socks', 'cap', 'caps', 'wrist'] },
];

const SUBCATEGORY_KEYWORDS = [
  { sub: 'Cricket Bats', terms: ['bat', 'bats', 'willow'] },
  { sub: 'Cricket Balls', terms: ['cricket ball', 'leather ball'] },
  { sub: 'Batting Gloves', terms: ['batting glove', 'batting gloves'] },
  { sub: 'Cricket Pads', terms: ['pad', 'pads', 'leg guard'] },
  { sub: 'Helmets', terms: ['helmet', 'helmets'] },
  { sub: 'Cricket Kits', terms: ['cricket kit', 'kit bag'] },
  { sub: 'Footballs', terms: ['football', 'footballs', 'fifa'] },
  { sub: 'Football Shoes', terms: ['football shoe', 'football shoes', 'cleat', 'studs'] },
  { sub: 'Goalkeeper Gloves', terms: ['goalkeeper', 'keeper glove'] },
  { sub: 'Badminton Rackets', terms: ['racket', 'racquet', 'rackets'] },
  { sub: 'Shuttlecocks', terms: ['shuttle', 'shuttlecock'] },
  { sub: 'Running Shoes', terms: ['running shoe', 'running shoes', 'marathon shoe'] },
  { sub: 'Dumbbells', terms: ['dumbbell', 'dumbbells'] },
  { sub: 'Yoga Mats', terms: ['yoga', 'mat'] },
  { sub: 'Resistance Bands', terms: ['resistance', 'band'] },
  { sub: 'Water Bottles', terms: ['bottle', 'flask'] },
];

const parseIntent = (message = '') => {
  const lower = message.toLowerCase();

  let maxBudget = null;
  let minBudget = null;

  const betweenMatch = lower.match(/between\s*[₹rs.\s]*(\d{3,6})\s*(?:and|to|-)\s*[₹rs.\s]*(\d{3,6})/i);
  if (betweenMatch) {
    minBudget = Number(betweenMatch[1]);
    maxBudget = Number(betweenMatch[2]);
  } else {
    const underMatch = lower.match(/(?:under|below|less than|within|max|upto|up to|<)\s*[₹rs.\s]*(\d{3,6})/i);
    if (underMatch) {
      maxBudget = Number(underMatch[1]);
    }
    const aboveMatch = lower.match(/(?:above|over|more than|min|>)\s*[₹rs.\s]*(\d{3,6})/i);
    if (aboveMatch) {
      minBudget = Number(aboveMatch[1]);
    }
  }

  let detectedCategory = null;
  for (const entry of CATEGORY_KEYWORDS) {
    if (entry.terms.some((t) => lower.includes(t))) {
      detectedCategory = entry.category;
      break;
    }
  }

  let detectedSubcategory = null;
  for (const entry of SUBCATEGORY_KEYWORDS) {
    if (entry.terms.some((t) => lower.includes(t))) {
      detectedSubcategory = entry.sub;
      break;
    }
  }

  // Extract meaningful search tokens
  const stopWords = new Set([
    'suggest', 'recommend', 'show', 'find', 'me', 'some', 'good', 'best', 'for', 'with',
    'under', 'below', 'above', 'between', 'and', 'or', 'the', 'a', 'an', 'in', 'to', 'of', 'rs', 'inr',
  ]);
  const tokens = lower
    .replace(/[₹,?!.]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w) && !/^\d+$/.test(w));

  return { maxBudget, minBudget, detectedCategory, detectedSubcategory, tokens };
};

const getEffectivePrice = (p) =>
  p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;

const queryMatchingProducts = async ({ detectedCategory, detectedSubcategory, maxBudget, minBudget, tokens }) => {
  const allProducts = await Product.find({ stock: { $gt: 0 } }).lean();

  let candidates = allProducts;

  if (detectedSubcategory) {
    const subMatches = candidates.filter(
      (p) => p.subcategory?.toLowerCase() === detectedSubcategory.toLowerCase()
    );
    if (subMatches.length > 0) candidates = subMatches;
  } else if (detectedCategory) {
    const catMatches = candidates.filter(
      (p) => p.categoryName?.toLowerCase() === detectedCategory.toLowerCase()
    );
    if (catMatches.length > 0) candidates = catMatches;
  } else if (tokens.length > 0) {
    const textMatches = candidates.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.categoryName} ${p.subcategory} ${p.description}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    if (textMatches.length > 0) candidates = textMatches;
  }

  if (maxBudget !== null) {
    candidates = candidates.filter((p) => getEffectivePrice(p) <= maxBudget);
  }
  if (minBudget !== null) {
    candidates = candidates.filter((p) => getEffectivePrice(p) >= minBudget);
  }

  candidates.sort((a, b) => (b.rating || 0) * 10 + (b.popularityScore || 0) - ((a.rating || 0) * 10 + (a.popularityScore || 0)));
  return candidates.slice(0, 4);
};

const tryExternalLLM = async (userMessage, matchedProducts) => {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const preferred = (process.env.AI_PROVIDER || '').toLowerCase();

  if (!geminiKey && !openaiKey) return null;
  if (preferred === 'rule-based') return null;

  const catalogSummary = matchedProducts
    .map(
      (p, i) =>
        `${i + 1}. ${p.name} (${p.brand}) - ₹${getEffectivePrice(p)} | Rating: ${p.rating}/5 | Stock: ${p.stock}`
    )
    .join('\n');

  const systemPrompt =
    'You are the SportSphere AI Sports Equipment Advisor. Be concise, athletic, and helpful. Recommend ONLY from the provided live inventory items using Indian Rupee (₹) pricing. If no items matched, suggest adjusting budget or category.';
  const promptText = `Customer query: "${userMessage}"\n\nLive matching SportSphere products:\n${catalogSummary || 'No exact inventory matches found.'}`;

  try {
    if ((preferred === 'openai' && openaiKey) || (!geminiKey && openaiKey)) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: promptText },
          ],
          max_tokens: 220,
          temperature: 0.5,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    }

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${promptText}` }] }],
          }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return text;
      }
    }
  } catch {
    return null;
  }
  return null;
};

export const aiChat = async (req, res, next) => {
  try {
    const { message = '' } = req.body;
    if (!message.trim()) {
      return res.status(400).json({ message: 'Please enter a message for the AI assistant.' });
    }

    const intent = parseIntent(message);
    const products = await queryMatchingProducts(intent);

    const llmReply = await tryExternalLLM(message, products);
    if (llmReply) {
      return res.json({
        reply: llmReply,
        products,
        mode: 'llm',
        detectedIntent: {
          category: intent.detectedCategory,
          subcategory: intent.detectedSubcategory,
          maxBudget: intent.maxBudget,
        },
      });
    }

    // Rule-based intelligent shopping assistant fallback
    let reply = '';
    if (products.length > 0) {
      const label = intent.detectedSubcategory || intent.detectedCategory || 'sports gear';
      const budgetNote = intent.maxBudget ? ` under ₹${intent.maxBudget.toLocaleString('en-IN')}` : '';
      const highlights = products
        .map((p) => `• ${p.name} (${p.brand}) — ₹${getEffectivePrice(p).toLocaleString('en-IN')} (${p.rating}★)`)
        .join('\n');

      reply = `Here are top in-stock ${label} picks${budgetNote} from our SportSphere catalog:\n\n${highlights}\n\nYou can click any item below to inspect full specs or add it straight to your bag.`;
    } else {
      const budgetText = intent.maxBudget ? ` under ₹${intent.maxBudget.toLocaleString('en-IN')}` : '';
      reply = `I couldn't find exact in-stock matches${budgetText} for "${message}". Try raising your budget slightly or browsing our 8 sports categories (Cricket, Football, Badminton, Basketball, Gym & Fitness, Running, Volleyball, Accessories).`;
    }

    res.json({
      reply,
      products,
      mode: 'rule-based',
      detectedIntent: {
        category: intent.detectedCategory,
        subcategory: intent.detectedSubcategory,
        maxBudget: intent.maxBudget,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const productFinder = async (req, res, next) => {
  try {
    const { sport = '', budget = 5000, skillLevel = 'Intermediate' } = req.body;
    const maxBudget = Math.max(100, Number(budget) || 5000);

    const all = await Product.find({
      stock: { $gt: 0 },
      ...(sport.trim() ? { categoryName: new RegExp(escapeRegex(sport.trim()), 'i') } : {}),
    }).lean();

    const matched = all
      .filter((p) => getEffectivePrice(p) <= maxBudget)
      .sort((a, b) => {
        if (skillLevel.toLowerCase().includes('pro')) {
          return getEffectivePrice(b) - getEffectivePrice(a);
        }
        return (b.rating || 0) - (a.rating || 0);
      })
      .slice(0, 6);

    const summary =
      matched.length > 0
        ? `Found ${matched.length} ${skillLevel}-ready ${sport || 'sports'} item(s) within your ₹${maxBudget.toLocaleString('en-IN')} budget.`
        : `No ${sport} items found under ₹${maxBudget.toLocaleString('en-IN')}. Try increasing your budget slider.`;

    res.json({
      summary,
      products: matched,
      mode: process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY ? 'llm' : 'rule-based',
    });
  } catch (err) {
    next(err);
  }
};

export const getRecommendations = async (req, res, next) => {
  try {
    const { categories = '', exclude = '', limit = 4 } = req.query;
    const catList = categories
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const excludeIds = exclude
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const limitNum = Math.min(12, Math.max(1, parseInt(limit, 10) || 4));
    const filter = { stock: { $gt: 0 } };
    if (excludeIds.length > 0) {
      filter._id = { $nin: excludeIds };
    }
    if (catList.length > 0) {
      filter.categoryName = { $in: catList };
    }

    let products = await Product.find(filter)
      .sort({ rating: -1, popularityScore: -1 })
      .limit(limitNum)
      .lean();

    if (products.length < limitNum) {
      const existingIds = [...excludeIds, ...products.map((p) => p._id.toString())];
      const fallback = await Product.find({
        stock: { $gt: 0 },
        _id: { $nin: existingIds },
      })
        .sort({ popularityScore: -1, rating: -1 })
        .limit(limitNum - products.length)
        .lean();
      products = [...products, ...fallback];
    }

    res.json({ products });
  } catch (err) {
    next(err);
  }
};
