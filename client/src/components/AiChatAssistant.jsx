import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, Send, Bot, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const SUGGESTED_QUESTIONS = [
  'Which is the safest girls PG in Bengaluru?',
  'Compare top 2 tiffins in Kothrud',
  'Best budget boys PG in Delhi?',
];

export default function AiChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am StayBite AI. Ask me about verified PGs, hostels, tiffins, prices, safety scores, or comparisons across our real listings.',
      recommendedListings: [],
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = { role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: trimmed,
        history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer,
          recommendedListings: data.recommendedListings || [],
          notice: data.notice || '',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err.response?.data?.message ||
            'Sorry, I ran into an issue reaching StayBite AI. Please try again in a moment.',
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Ask StayBite AI"
        className="fixed bottom-6 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105 hover:from-indigo-700 hover:to-violet-700"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        <span>{open ? 'Close AI' : 'Ask StayBite AI'}</span>
      </button>

      {/* Floating Chat Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[520px] w-[92vw] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">StayBite AI Assistant</p>
                <p className="text-[11px] text-indigo-100">
                  Grounded in live verified PGs & Tiffins
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : msg.isError
                      ? 'border border-rose-200 bg-rose-50 text-rose-800'
                      : 'border border-slate-200 bg-white text-slate-800 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.notice && (
                  <p className="mt-1 max-w-[88%] rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] text-amber-800">
                    {msg.notice}
                  </p>
                )}

                {msg.recommendedListings?.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-1.5">
                    {msg.recommendedListings.map((item) => (
                      <Link
                        key={item._id}
                        to={`/listings/${item._id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-white p-2.5 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.area}, {item.city} • ₹{item.price?.toLocaleString('en-IN')}/mo
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {item.averageRating?.toFixed(1) || 'New'}
                          </span>
                          {item.verifiedReviewsCount > 0 && (
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-500 shadow-sm">
                  Searching verified listings...
                </div>
              </div>
            )}

            {/* Quick Suggested Prompts */}
            {messages.length === 1 && (
              <div className="pt-2">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Try asking:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-xl border border-indigo-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about PGs, tiffins, safety, prices..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
