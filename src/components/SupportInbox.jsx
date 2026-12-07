import { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Edit3,
  AlertTriangle,
  ShieldAlert,
  Flame,
  Clock,
  Inbox,
  RotateCcw,
  CheckCheck,
  Hourglass,
} from 'lucide-react';
import { resetTickets, reviewTicket } from '../services/n8nClient';

const STATUS_LABELS = {
  needs_review: {
    label: 'بانتظار المراجعة',
    cls: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300',
  },
  auto_replied: {
    label: 'رد تلقائي',
    cls: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300',
  },
  human_approved: {
    label: 'معتمد بشرياً',
    cls: 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300',
  },
  rejected: {
    label: 'مرفوض',
    cls: 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300',
  },
};

const URGENCY_LABELS = {
  critical: {
    label: 'حرج',
    cls: 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300',
  },
  high: {
    label: 'عالي',
    cls: 'bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300',
  },
  medium: {
    label: 'متوسط',
    cls: 'bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300',
  },
  low: {
    label: 'منخفض',
    cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  },
};

const CATEGORY_LABELS = {
  how_to: 'طريقة الاستخدام',
  product_info: 'معلومات المنتج',
  account_access: 'الوصول للحساب',
  billing: 'فواتير ومدفوعات',
  technical: 'مشكلة تقنية',
  other: 'طلب عام / أخرى',
};

const DEFAULT_REJECTION_TEXT =
  'تم رفض الطلب بناءً على مراجعة فريق الدعم الفني لعدم استيفائه الشروط والسياسات المعتمدة للخدمة. في حال وجود تفاصيل إضافية يرجى فتح تذكرة جديدة.';

export default function SupportInbox({ tickets, onDataChanged, notify }) {
  const [selectedId, setSelectedId] = useState(tickets[0]?.id || null);
  const [editedText, setEditedText] = useState('');
  const [editing, setEditing] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rejectionText, setRejectionText] = useState(DEFAULT_REJECTION_TEXT);
  const [busy, setBusy] = useState(false);

  const pendingTickets = tickets.filter((t) => t.status === 'needs_review');
  const resolvedTickets = tickets.filter((t) => t.status !== 'needs_review');

  const activeTicket =
    tickets.find((t) => t.id === selectedId) || pendingTickets[0] || resolvedTickets[0] || null;

  function selectTicket(ticket) {
    setSelectedId(ticket.id);
    setEditedText(ticket.draftReply || '');
    setEditing(false);
    setRejecting(false);
  }

  async function handleDecision(decision) {
    if (!activeTicket || busy) return;
    setBusy(true);
    try {
      const replyToSend =
        decision === 'reject'
          ? rejectionText
          : decision === 'edit'
            ? editedText
            : activeTicket.draftReply;
      await reviewTicket({
        ticketId: activeTicket.id,
        decision,
        editedReply: replyToSend,
      });
      await onDataChanged();
      setEditing(false);
      setRejecting(false);
      notify(
        decision === 'reject'
          ? `تم رفض التذكرة ${activeTicket.id} وإرسال إشعار للعميل`
          : `تم اعتماد وإرسال الرد للتذكرة ${activeTicket.id}`
      );
    } catch (err) {
      notify(`فشل تنفيذ الإجراء: ${err.message}`, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetAll() {
    if (busy) return;
    if (!window.confirm('هل أنت متأكد من تصفير التذاكر؟ (سيبقى سجل العمليات والتدقيق محفوظاً)'))
      return;
    setBusy(true);
    try {
      await resetTickets();
      setSelectedId(null);
      await onDataChanged();
      notify('تم تصفير التذاكر بنجاح مع الاحتفاظ بسجل التدقيق');
    } catch (err) {
      notify(`تعذر تصفير التذاكر: ${err.message}`, 'error');
    } finally {
      setBusy(false);
    }
  }

  function renderTicketCard(t) {
    const st = STATUS_LABELS[t.status] || STATUS_LABELS.needs_review;
    const urg = URGENCY_LABELS[t.urgency] || URGENCY_LABELS.medium;
    const isActive = activeTicket?.id === t.id;
    return (
      <button
        key={t.id}
        onClick={() => selectTicket(t)}
        className={`w-full text-right p-3.5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
          isActive
            ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 shadow-sm'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">{t.id}</span>
          <div className="flex items-center gap-1.5">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${urg.cls}`}>
              {urg.label}
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${st.cls}`}>
              {st.label}
            </span>
          </div>
        </div>
        <p className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
          {t.subject}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
          {t.messageMasked}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{CATEGORY_LABELS[t.category] || t.category}</span>
          <span>•</span>
          <span>الثقة: {Math.round((t.confidence || 0) * 100)}%</span>
          {t.sentiment === 'angry' && (
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
              <Flame className="w-3 h-3" /> عميل غاضب
            </span>
          )}
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              إدارة التذاكر والمراجعة
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {pendingTickets.length} بانتظار المراجعة • {resolvedTickets.length} تذاكر منتهية
            </p>
          </div>
        </div>

        <button
          onClick={handleResetAll}
          disabled={busy || tickets.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 disabled:opacity-40 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          تصفير التذاكر
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-5 max-h-[680px] overflow-y-auto pr-1">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-400">
                <Hourglass className="w-3.5 h-3.5" />
                بانتظار المراجعة ({pendingTickets.length})
              </span>
            </div>
            {pendingTickets.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                لا توجد تذاكر معلقة حالياً.
              </div>
            ) : (
              pendingTickets.map(renderTicketCard)
            )}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                <CheckCheck className="w-3.5 h-3.5" />
                التذاكر المنتهية ({resolvedTickets.length})
              </span>
            </div>
            {resolvedTickets.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                لا توجد تذاكر منتهية بعد.
              </div>
            ) : (
              resolvedTickets.map(renderTicketCard)
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          {activeTicket ? (
            <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5 animate-fade-up">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                      {activeTicket.id}
                    </span>
                    <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md">
                      القناة: {activeTicket.channel}
                    </span>
                    <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md">
                      اللغة: {activeTicket.language === 'ar' ? 'العربية' : 'English'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {activeTicket.subject}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    المرسل: {activeTicket.senderName} ({activeTicket.senderContact || 'غير محدد'})
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>SLA المتبقي: {activeTicket.slaMinutesLeft} دقيقة</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  تفاصيل التذكرة:
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeTicket.messageMasked}
                </div>
              </div>

              {(activeTicket.guardrails?.piiMasked?.length > 0 ||
                activeTicket.guardrails?.promptInjection ||
                activeTicket.guardrails?.financialPromiseBlocked ||
                activeTicket.guardrails?.seniorEscalation) && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
                    <ShieldAlert className="w-4 h-4" />
                    <span>تنبيهات الحماية والسياسات</span>
                  </div>
                  <ul className="text-xs text-amber-800 dark:text-amber-200 space-y-1 list-disc list-inside">
                    {activeTicket.guardrails.piiMasked?.length > 0 && (
                      <li>
                        تم حماية بيانات شخصية: {activeTicket.guardrails.piiMasked.join(', ')}
                      </li>
                    )}
                    {activeTicket.guardrails.promptInjection && (
                      <li>تم رصد محاولة تلاعب بالأوامر وعزلها.</li>
                    )}
                    {activeTicket.guardrails.financialPromiseBlocked && (
                      <li>طلب مالي يتطلب مراجعة واعتماد بشري.</li>
                    )}
                    {activeTicket.guardrails.seniorEscalation && (
                      <li>رصد استياء عميل: يُنصح بالأولوية في المعالجة.</li>
                    )}
                  </ul>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {activeTicket.status === 'rejected' ? 'سبب الرفض المرسل:' : 'الرد المقترح / النهائي:'}
                  </h4>
                  {activeTicket.sources?.length > 0 && (
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                      المرجع: {activeTicket.sources.join('، ')}
                    </span>
                  )}
                </div>

                {editing ? (
                  <textarea
                    rows={4}
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    className="w-full rounded-xl border border-indigo-300 dark:border-indigo-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                ) : rejecting ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-rose-600 dark:text-rose-400">
                      رسالة الرفض التلقائية (يمكنك تعديل السبب قبل الإرسال):
                    </label>
                    <textarea
                      rows={3}
                      value={rejectionText}
                      onChange={(e) => setRejectionText(e.target.value)}
                      className="w-full rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/30 text-slate-900 dark:text-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {activeTicket.finalReply || activeTicket.draftReply}
                  </div>
                )}
              </div>

              {activeTicket.status === 'needs_review' ? (
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {!editing && !rejecting && (
                    <>
                      <button
                        onClick={() => handleDecision('approve')}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" />
                        موافقة وإرسال
                      </button>
                      <button
                        onClick={() => {
                          setEditedText(activeTicket.draftReply || '');
                          setEditing(true);
                        }}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                        تعديل الرد
                      </button>
                      <button
                        onClick={() => {
                          setRejectionText(DEFAULT_REJECTION_TEXT);
                          setRejecting(true);
                        }}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        رفض الطلب
                      </button>
                    </>
                  )}
                  {editing && (
                    <>
                      <button
                        onClick={() => handleDecision('edit')}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" />
                        حفظ التعديل وإرسال
                      </button>
                      <button
                        onClick={() => setEditing(false)}
                        disabled={busy}
                        className="rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </>
                  )}
                  {rejecting && (
                    <>
                      <button
                        onClick={() => handleDecision('reject')}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        تأكيد الرفض وإرسال الرد
                      </button>
                      <button
                        onClick={() => setRejecting(false)}
                        disabled={busy}
                        className="rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        تراجع
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <AlertTriangle className="w-4 h-4 text-slate-400" />
                  <span>تم إغلاق هذه التذكرة ومعالجتها.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
              اختر تذكرة من القائمة لعرض تفاصيلها.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
