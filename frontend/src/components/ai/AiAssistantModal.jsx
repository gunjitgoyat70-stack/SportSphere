import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Compass, Send, ShoppingBag, Sparkles, X } from 'lucide-react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { SPORTS_CATEGORIES } from '../../data/categoriesData';
import { formatINR, getEffectivePrice } from '../../utils/formatters';
import ProductImage from '../common/ProductImage';

export default function AiAssistantModal({ isOpen, onClose, initialPrompt = '' }) {
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'finder'
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hey athlete! I am the SportSphere AI Gear Advisor. Tell me your sport, budget in ₹, or requirements (e.g., "Suggest cricket bats under ₹2000").',
      products: [],
      mode: 'ready',
    },
  ]);

  // Product Finder state
  const [finderSport, setFinderSport] = useState('Cricket Equipment');
  const [finderBudget, setFinderBudget] = useState('3000');
  const [finderLevel, setFinderLevel] = useState('Intermediate');
  const [finderResults, setFinderResults] = useState([]);
  const [finderSummary, setFinderSummary] = useState('');
  const [finderMode, setFinderMode] = useState('');

  const sendChatQuery = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', { message: query });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          products: data.products || [],
          mode: data.mode || 'rule-based',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.response?.data?.message || 'Unable to connect to the AI Gear Advisor right now. Please make sure the backend server is running.',
          products: [],
          mode: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialPrompt) {
      setActiveTab('chat');
      sendChatQuery(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  const handleFinderSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/finder', {
        sport: finderSport,
        budget: Number(finderBudget) || 5000,
        skillLevel: finderLevel,
      });
      setFinderResults(data.products || []);
      setFinderSummary(data.summary || '');
      setFinderMode(data.mode || 'rule-based');
    } catch {
      setFinderSummary('Could not run product finder. Please ensure the backend API is active.');
      setFinderResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#101827]/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full sm:max-w-2xl h-[90vh] sm:h-[640px] rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#101827] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#FF6B2C] flex items-center justify-center shadow-orangeGlow">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-1.5">
                    SportSphere AI Gear Advisor
                    <Sparkles className="h-3.5 w-3.5 text-[#FF6B2C]" />
                  </h3>
                  <p className="text-[11px] text-slate-400">Live catalog search • Budget &amp; sport matching</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
                aria-label="Close AI Assistant"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-[#F5F6F8] px-4 pt-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors ${
                  activeTab === 'chat' ? 'bg-white text-[#FF6B2C] border-t border-x border-slate-200' : 'text-slate-600'
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                AI Shopping Chat
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('finder')}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-t-xl transition-colors ${
                  activeTab === 'finder' ? 'bg-white text-[#FF6B2C] border-t border-x border-slate-200' : 'text-slate-600'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                Smart Product Finder
              </button>
            </div>

            {/* Content */}
            {activeTab === 'chat' ? (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F5F6F8]/60">
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-[#101827] text-white rounded-br-sm'
                            : 'bg-white text-[#101827] border border-slate-200 shadow-sm rounded-bl-sm'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.text}</p>
                        {msg.role === 'assistant' && msg.mode && msg.mode !== 'ready' && msg.mode !== 'error' && (
                          <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                            Engine: {msg.mode === 'llm' ? 'AI LLM + Live DB' : 'Rule-Based Smart Matcher (Fallback)'}
                          </span>
                        )}
                      </div>

                      {msg.products?.length > 0 && (
                        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-[94%]">
                          {msg.products.map((p) => (
                            <div
                              key={p._id}
                              className="rounded-xl bg-white border border-slate-200 p-2.5 flex gap-3 items-center shadow-sm"
                            >
                              <Link
                                to={`/product/${p._id}`}
                                onClick={onClose}
                                className="h-14 w-14 rounded-lg overflow-hidden bg-[#F5F6F8] shrink-0"
                              >
                                <ProductImage src={p.image} alt={p.name} className="h-full w-full object-cover" />
                              </Link>
                              <div className="flex-1 min-w-0">
                                <Link
                                  to={`/product/${p._id}`}
                                  onClick={onClose}
                                  className="text-xs font-bold text-[#101827] hover:text-[#FF6B2C] line-clamp-1"
                                >
                                  {p.name}
                                </Link>
                                <p className="text-xs font-extrabold text-[#FF6B2C] mt-0.5">
                                  {formatINR(getEffectivePrice(p))}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={p.stock <= 0}
                                onClick={() => addToCart(p, 1)}
                                className="p-2 rounded-lg bg-[#101827] text-white hover:bg-[#FF6B2C] transition-colors disabled:opacity-40"
                                title="Add to cart"
                              >
                                <ShoppingBag className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {loading && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <div className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-bounce" />
                      <div className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-bounce [animation-delay:0.15s]" />
                      <div className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-bounce [animation-delay:0.3s]" />
                      <span>Searching SportSphere inventory...</span>
                    </div>
                  )}
                </div>

                {/* Quick Chips & Input */}
                <div className="border-t border-slate-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {[
                      'Cricket bats under ₹2000',
                      'Football shoes under ₹3500',
                      'Yoga mats & dumbbells',
                      'Best running shoes',
                    ].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendChatQuery(chip)}
                        className="shrink-0 rounded-lg bg-[#F5F6F8] hover:bg-[#FFF0E9] hover:text-[#FF6B2C] px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendChatQuery();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask e.g. 'Suggest badminton rackets under ₹3000'..."
                      className="flex-1 rounded-xl border border-slate-200 bg-[#F5F6F8] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                    />
                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      className="rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-white hover:bg-[#E85A1B] transition-colors disabled:opacity-50"
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#F5F6F8]/60">
                <form onSubmit={handleFinderSubmit} className="rounded-2xl bg-white p-4 border border-slate-200 space-y-4">
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Sport</label>
                      <select
                        value={finderSport}
                        onChange={(e) => setFinderSport(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                      >
                        {SPORTS_CATEGORIES.map((c) => (
                          <option key={c.slug} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Max Budget (₹)</label>
                      <input
                        type="number"
                        min="300"
                        step="100"
                        value={finderBudget}
                        onChange={(e) => setFinderBudget(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Level</label>
                      <select
                        value={finderLevel}
                        onChange={(e) => setFinderLevel(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Pro / Tournament</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#FF6B2C] py-2.5 text-xs font-bold text-white hover:bg-[#E85A1B] transition-colors"
                  >
                    {loading ? 'Finding Best Matches...' : 'Find My Equipment'}
                  </button>
                </form>

                {finderSummary && (
                  <div className="rounded-2xl bg-white p-4 border border-slate-200 text-xs text-slate-700">
                    <p className="font-semibold">{finderSummary}</p>
                    {finderMode && (
                      <span className="inline-block mt-1.5 text-[10px] font-bold uppercase text-[#FF6B2C]">
                        Mode: {finderMode === 'llm' ? 'AI LLM Enhanced' : 'Rule-Based Product Finder'}
                      </span>
                    )}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {finderResults.map((p) => (
                    <div key={p._id} className="rounded-2xl bg-white border border-slate-200 p-3 flex gap-3 items-center">
                      <Link
                        to={`/product/${p._id}`}
                        onClick={onClose}
                        className="h-16 w-16 rounded-xl overflow-hidden bg-[#F5F6F8] shrink-0"
                      >
                        <ProductImage src={p.image} alt={p.name} className="h-full w-full object-cover" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${p._id}`}
                          onClick={onClose}
                          className="text-xs font-bold text-[#101827] hover:text-[#FF6B2C] line-clamp-1"
                        >
                          {p.name}
                        </Link>
                        <p className="text-[11px] text-slate-500">{p.brand}</p>
                        <p className="text-sm font-extrabold text-[#FF6B2C] mt-0.5">
                          {formatINR(getEffectivePrice(p))}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        className="p-2.5 rounded-xl bg-[#101827] text-white hover:bg-[#FF6B2C]"
                      >
                        <ShoppingBag className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
