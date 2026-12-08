import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ShieldAlert,
  Clock,
  Cpu,
  PieChart,
  BarChart2,
  Search,
  User,
  Mail,
  Phone,
  Building2,
  X,
  Eye,
} from 'lucide-react';

const ACTION_LABELS = {
  auto_replied: { label: 'رد تلقائي', cls: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300' },
  escalated_human: { label: 'تصعيد للمراجعة', cls: 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300' },
  approved_by_human: { label: 'اعتماد بشري', cls: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' },
  rejected_by_human: { label: 'رفض الطلب', cls: 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300' },
  injection_blocked: { label: 'حظر تلاعب', cls: 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300' },
  rag_indexed: { label: 'فهرسة معرفة', cls: 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300' },
  rag_deleted: { label: 'حذف ملف معرفة', cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
  sla_escalation: { label: 'تنبيه SLA', cls: 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300' },
  workflow_error: { label: 'خطأ تشغيل', cls: 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300' },
};

const CATEGORY_NAMES = {
  billing: 'فواتير ومدفوعات',
  account_access: 'الوصول للحساب',
  how_to: 'طريقة الاستخدام',
  technical: 'مشكلة تقنية',
  product_info: 'معلومات المنتج',
  other: 'أخرى',
};

export default function MonitoringView({ tickets, auditLogs }) {
  const [hoveredStatus, setHoveredStatus] = useState(null);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [logSearch, setLogSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  const total = tickets.length;
  const autoReplied = tickets.filter((t) => t.status === 'auto_replied').length;
  const humanApproved = tickets.filter((t) => t.status === 'human_approved').length;
  const needsReview = tickets.filter((t) => t.status === 'needs_review').length;
  const rejected = tickets.filter((t) => t.status === 'rejected').length;

  const guardrailsCount = tickets.filter(
    (t) =>
      t.guardrails?.promptInjection ||
      t.guardrails?.financialPromiseBlocked ||
      t.guardrails?.piiMasked?.length > 0
  ).length;
  const totalTokens = tickets.reduce((acc, t) => acc + (t.tokensUsed || 0), 0);
  const resolvedRate = total > 0 ? Math.round(((autoReplied + humanApproved) / total) * 100) : 0;

  const statusSegments = [
    { id: 'auto', label: 'رد تلقائي', value: autoReplied, color: '#10b981' },
    { id: 'approved', label: 'معتمد بشرياً', value: humanApproved, color: '#6366f1' },
    { id: 'pending', label: 'بانتظار المراجعة', value: needsReview, color: '#f59e0b' },
    { id: 'rejected', label: 'مرفوض', value: rejected, color: '#f43f5e' },
  ];

  const circumference = 2 * Math.PI * 52;
  let cumulative = 0;

  const categoryCounts = Object.keys(CATEGORY_NAMES).map((key) => ({
    key,
    label: CATEGORY_NAMES[key],
    count: tickets.filter((t) => t.category === key).length,
  }));
  const maxCat = Math.max(1, ...categoryCounts.map((c) => c.count));

  const filteredLogs = auditLogs.filter((l) => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.ticketId?.toLowerCase().includes(q) ||
      l.details?.toLowerCase().includes(q) ||
      l.action?.toLowerCase().includes(q)
    );
  });

  const cards = [
    {
      label: 'إجمالي التذاكر',
      value: total,
      sub: `${needsReview} بانتظار المراجعة`,
      icon: Activity,
      cls: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'معدل الإنجاز والحل',
      value: `${resolvedRate}%`,
      sub: `${autoReplied + humanApproved} تذكرة منتهية بنجاح`,
      icon: CheckCircle2,
      cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'تدخلات الحماية والأمان',
      value: guardrailsCount,
      sub: 'إخفاء بيانات / حظر تلاعب / رقابة مالية',
      icon: ShieldAlert,
      cls: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'تقدير استهلاك التوكنز',
      value: `${totalTokens.toLocaleString()} توكن`,
      sub: `متوسط ${total > 0 ? Math.round(totalTokens / total) : 0} توكن لكل تذكرة (حساب ديناميكي)`,
      icon: Cpu,
      cls: 'bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {c.label}
                </span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.cls}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{c.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{c.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <PieChart className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              توزيع حالات التذاكر (تفاعلي)
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="18"
                  className="text-slate-100 dark:text-slate-800"
                />
                {total > 0 &&
                  statusSegments.map((seg) => {
                    const pct = seg.value / total;
                    const dash = pct * circumference;
                    const offset = -cumulative * circumference;
                    cumulative += pct;
                    const isHover = hoveredStatus === seg.id;
                    return (
                      <circle
                        key={seg.id}
                        cx="70"
                        cy="70"
                        r="52"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isHover ? 22 : 18}
                        strokeDasharray={`${dash} ${circumference}`}
                        strokeDashoffset={offset}
                        onMouseEnter={() => setHoveredStatus(seg.id)}
                        onMouseLeave={() => setHoveredStatus(null)}
                        className="transition-all duration-200 cursor-pointer"
                      />
                    );
                  })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {hoveredStatus
                    ? statusSegments.find((s) => s.id === hoveredStatus)?.value
                    : total}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {hoveredStatus
                    ? statusSegments.find((s) => s.id === hoveredStatus)?.label
                    : 'إجمالي'}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {statusSegments.map((seg) => {
                const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
                return (
                  <div
                    key={seg.id}
                    onMouseEnter={() => setHoveredStatus(seg.id)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    className={`flex items-center justify-between p-2 rounded-xl transition cursor-pointer ${
                      hoveredStatus === seg.id
                        ? 'bg-slate-100 dark:bg-slate-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {seg.label}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {seg.value} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              تصنيفات الطلبات الواردة (تفاعلي)
            </h3>
          </div>

          <div className="space-y-3">
            {categoryCounts.map((cat) => {
              const widthPct = Math.round((cat.count / maxCat) * 100);
              const isHover = hoveredCat === cat.key;
              return (
                <div
                  key={cat.key}
                  onMouseEnter={() => setHoveredCat(cat.key)}
                  onMouseLeave={() => setHoveredCat(null)}
                  className="space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {cat.label}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {cat.count} تذكرة
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHover
                          ? 'bg-gradient-to-l from-violet-500 to-indigo-500'
                          : 'bg-gradient-to-l from-indigo-600 to-violet-600'
                      }`}
                      style={{ width: `${cat.count > 0 ? Math.max(8, widthPct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              سجل العمليات والتدقيق ({filteredLogs.length})
            </h3>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="بحث برقم التذكرة أو التفاصيل..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white pr-8 pl-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-3 px-4">التذكرة</th>
                <th className="py-3 px-4">الإجراء</th>
                <th className="py-3 px-4">الجهة المنفذة</th>
                <th className="py-3 px-4">التفاصيل</th>
                <th className="py-3 px-4">التوكنز</th>
                <th className="py-3 px-4 text-center">بيانات العميل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLogs.map((log) => {
                const badge = ACTION_LABELS[log.action] || {
                  label: log.action,
                  cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
                };
                return (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition cursor-pointer"
                  >
                    <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {log.ticketId}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{log.actor}</td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-200">{log.details}</td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">
                      {log.tokens}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg">
                        <Eye className="w-3 h-3" /> عرض
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد سجلات مطابقة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-up">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  تفاصيل السجل وبيانات التواصل
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {selectedLog.ticketId} • {selectedLog.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                <User className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="font-semibold">الاسم:</span>
                <span>{selectedLog.contactInfo?.name || 'غير مسجل'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-semibold">البريد:</span>
                {selectedLog.contactInfo?.email ? (
                  <a
                    href={`mailto:${selectedLog.contactInfo.email}`}
                    className="text-indigo-600 dark:text-indigo-400 underline font-mono"
                  >
                    {selectedLog.contactInfo.email}
                  </a>
                ) : (
                  <span className="text-slate-400">غير مسجل</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                <Phone className="w-4 h-4 text-violet-500 shrink-0" />
                <span className="font-semibold">الهاتف:</span>
                {selectedLog.contactInfo?.phone ? (
                  <a
                    href={`tel:${selectedLog.contactInfo.phone}`}
                    dir="ltr"
                    className="text-indigo-600 dark:text-indigo-400 underline font-mono"
                  >
                    {selectedLog.contactInfo.phone}
                  </a>
                ) : (
                  <span className="text-slate-400">غير مسجل</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                <Building2 className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-semibold">بيانات إضافية:</span>
                <span>{selectedLog.contactInfo?.extra || 'لا يوجد'}</span>
              </div>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 rounded-xl p-3.5 space-y-1">
              <p className="font-bold text-slate-800 dark:text-white">ملخص الإجراء:</p>
              <p>{selectedLog.details}</p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedLog(null)}
              className="w-full rounded-xl bg-slate-900 dark:bg-indigo-600 text-white py-2 text-xs font-bold cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
