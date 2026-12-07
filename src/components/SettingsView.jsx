import { useState } from 'react';
import { Save, Link2, Server, Webhook, CheckCircle2 } from 'lucide-react';
import { getConfig, saveConfig } from '../services/n8nClient';

const ENDPOINT_META = [
  { key: 'submitTicket', label: 'استقبال التذاكر', method: 'POST' },
  { key: 'chat', label: 'المساعد الذكي (الشات)', method: 'POST' },
  { key: 'listTickets', label: 'جلب التذاكر', method: 'GET' },
  { key: 'reviewTicket', label: 'اعتماد / رفض التذكرة', method: 'POST' },
  { key: 'resetTickets', label: 'تصفير التذاكر', method: 'POST' },
  { key: 'uploadRag', label: 'رفع وفهرسة المعرفة', method: 'POST' },
  { key: 'listRag', label: 'قائمة ملفات المعرفة', method: 'GET' },
  { key: 'deleteRag', label: 'حذف ملف معرفة', method: 'POST' },
  { key: 'auditLogs', label: 'سجل التدقيق', method: 'GET' },
];

export default function SettingsView({ onConfigChanged, notify }) {
  const [config, setConfig] = useState(() => getConfig());

  function handleSave(e) {
    e.preventDefault();
    saveConfig(config);
    onConfigChanged(config);
    notify('تم حفظ إعدادات الربط بنجاح');
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 dark:from-indigo-500/20 dark:to-violet-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                إعدادات الربط مع خادم n8n
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تخصيص رابط الخادم ونقاط الاتصال لكل خدمة في النظام
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            وضع الإنتاج المباشر
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-l from-indigo-50/70 to-violet-50/50 dark:from-indigo-950/30 dark:to-violet-950/20 border border-indigo-200/70 dark:border-indigo-800/60 mb-6">
          <label className="flex items-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-300 mb-2">
            <Server className="w-4 h-4" />
            الرابط الأساسي للخادم (Base URL)
          </label>
          <input
            type="url"
            dir="ltr"
            required
            value={config.baseUrl}
            onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
            className="w-full rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-4 py-2.5 text-sm font-mono text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ENDPOINT_META.map((item) => (
            <div
              key={item.key}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Webhook className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {item.label}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                    item.method === 'GET'
                      ? 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300'
                      : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {item.method}
                </span>
              </div>

              <input
                type="text"
                dir="ltr"
                value={config.endpoints[item.key] || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    endpoints: { ...config.endpoints, [item.key]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs font-mono text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-6">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 hover:opacity-95 text-white px-6 py-2.5 text-xs font-bold shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            حفظ إعدادات الربط
          </button>
        </div>
      </div>
    </form>
  );
}
