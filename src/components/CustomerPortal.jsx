import { useState } from 'react';
import {
  Send,
  MessageSquare,
  Ticket,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  User,
  Bot,
  BookOpen,
  XCircle,
} from 'lucide-react';
import { sendChatMessage, submitTicket } from '../services/n8nClient';

export default function CustomerPortal({ tickets, onDataChanged, notify }) {
  const [form, setForm] = useState({
    senderName: '',
    senderContact: '',
    senderPhone: '',
    extraContact: '',
    subject: '',
    messageRaw: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);

  const [sessionId] = useState(() => `sess-${Math.random().toString(36).slice(2, 9)}`);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'أهلاً بك في خدمة العملاء الذكية! كيف يمكنني مساعدتك اليوم؟',
      sources: [],
    },
  ]);

  const [searchInput, setSearchInput] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');

  const trackedTicket = searchedQuery
    ? tickets.find((t) => t.id.toLowerCase() === searchedQuery.toLowerCase())
    : null;

  async function handleSubmitTicket(e) {
    e.preventDefault();
    if (!form.subject.trim() || !form.messageRaw.trim()) return;
    setSubmitting(true);
    try {
      const created = await submitTicket({
        ...form,
        channel: 'web_form',
      });
      setLastCreated(created);
      setForm({
        senderName: '',
        senderContact: '',
        senderPhone: '',
        extraContact: '',
        subject: '',
        messageRaw: '',
      });
      await onDataChanged();
      notify(`شكراً لتواصلك معنا! تم تسجيل طلبك (${created.id}) وسيتم الرد عليك في أقرب وقت ممكن.`);
    } catch (err) {
      notify(`تعذر إرسال التذكرة: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendChat(e) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    setChatInput('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setChatLoading(true);
    try {
      const res = await sendChatMessage({
        sessionId,
        message: text,
        senderName: form.senderName || 'عميل الموقع',
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.reply,
          sources: res.sources || [],
          status: res.status,
          ticketId: res.ticketId,
        },
      ]);
      await onDataChanged();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `نعتذر، حدث خطأ تقني مؤقت أثناء معالجة رسالتك: ${err.message}`,
          sources: [],
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    setSearchedQuery(searchInput.trim());
  }

  const inputCls =
    'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 dark:from-indigo-500/20 dark:to-violet-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                تقديم طلب دعم فني
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                أرسل تفاصيل مشكلتك وسيتم توجيهها ومتابعتها عبر البريد الإلكتروني
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitTicket} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  placeholder="الاسم الثلاثي"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  البريد الإلكتروني *
                </label>
                <input
                  type="email"
                  required
                  value={form.senderContact}
                  onChange={(e) => setForm({ ...form, senderContact: e.target.value })}
                  placeholder="name@domain.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  رقم الهاتف (اختياري)
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={form.senderPhone}
                  onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                  placeholder="+20 10..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  وسيلة تواصل بديلة / الشركة (اختياري)
                </label>
                <input
                  type="text"
                  value={form.extraContact}
                  onChange={(e) => setForm({ ...form, extraContact: e.target.value })}
                  placeholder="واتساب، تيليجرام، أو اسم الشركة"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                عنوان الطلب *
              </label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="ملخص سريع للمشكلة أو الاستفسار"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                تفاصيل الطلب *
              </label>
              <textarea
                rows={4}
                required
                value={form.messageRaw}
                onChange={(e) => setForm({ ...form, messageRaw: e.target.value })}
                placeholder="اشرح مشكلتك بوضوح وسنقوم بالرد عليك في أسرع وقت..."
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 hover:opacity-95 disabled:opacity-50 text-white font-bold py-2.5 px-4 text-sm shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'جاري تسجيل الطلب...' : 'إرسال الطلب'}
            </button>
          </form>

          {lastCreated && (
            <div className="mt-4 p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2 animate-fade-up">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  كود المتابعة: <span className="font-mono text-indigo-600 dark:text-indigo-400">{lastCreated.id}</span>
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                    lastCreated.status === 'auto_replied'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {lastCreated.status === 'auto_replied'
                    ? 'تم الحل والرد'
                    : 'قيد المراجعة'}
                </span>
              </div>
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 leading-relaxed">
                شكراً لتواصلك معنا! تم استلام تذكرتك بنجاح وسيتم الرد عليك في أقرب وقت ممكن عبر بريدك الإلكتروني.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-[550px] overflow-hidden">
          <div className="p-4 bg-gradient-to-l from-emerald-600 to-teal-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold">المساعد الذكي الفوري</h2>
                <p className="text-[11px] text-emerald-100">متاح 24/7 للإجابة الفورية على استفساراتك</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/15 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              متصل الآن
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/70 dark:bg-slate-950/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 animate-fade-up ${
                  msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white'
                      : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-l from-indigo-600 to-violet-600 text-white rounded-tl-sm'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-tr-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      <span>المرجع: {msg.sources.join('، ')}</span>
                    </div>
                  )}
                  {msg.status === 'needs_review' && msg.ticketId && (
                    <div className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                      تم تحويل طلبك لفريق الدعم بكود متابعة: {msg.ticketId}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl w-fit animate-fade-up">
                <Bot className="w-4 h-4 text-emerald-500" />
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSendChat}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2"
          >
            <input
              id="live-chat-input"
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-emerald-600 to-teal-600 hover:opacity-95 disabled:opacity-50 text-white px-5 py-2.5 text-sm font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              إرسال
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 transition-colors duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              متابعة حالة التذكرة
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              أدخل كود التذكرة ثم اضغط على علامة البحث لعرض الحالة والرد
            </p>
          </div>
          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full sm:w-80">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (!e.target.value.trim()) setSearchedQuery('');
              }}
              placeholder="أدخل كود التذكرة..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              title="بحث عن التذكرة"
              className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-sm transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {searchedQuery && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 animate-fade-up">
            {trackedTicket ? (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {trackedTicket.id} — {trackedTicket.subject}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      trackedTicket.status === 'rejected'
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        : trackedTicket.status === 'needs_review'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {trackedTicket.status === 'rejected' ? (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> مرفوض
                      </>
                    ) : trackedTicket.status === 'needs_review' ? (
                      <>
                        <Clock className="w-3.5 h-3.5" /> قيد المراجعة
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> تم الحل والرد
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {trackedTicket.finalReply || 'التذكرة قيد المراجعة حالياً من قبل فريق الدعم الفني.'}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                لم يتم العثور على تذكرة بالكود &quot;{searchedQuery}&quot;.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
