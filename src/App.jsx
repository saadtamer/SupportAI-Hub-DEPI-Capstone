import { useCallback, useEffect, useState } from 'react';
import {
  Headphones,
  UserCheck,
  Inbox,
  Database,
  BarChart3,
  Settings,
  CheckCircle2,
  AlertCircle,
  Lock,
  LogOut,
  ShieldCheck,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import CustomerPortal from './components/CustomerPortal';
import SupportInbox from './components/SupportInbox';
import RagManager from './components/RagManager';
import MonitoringView from './components/MonitoringView';
import SettingsView from './components/SettingsView';
import FloatingAiRobot from './components/FloatingAiRobot';
import {
  listAuditLogs,
  listRagDocuments,
  listTickets,
} from './services/n8nClient';

const ADMIN_TABS = [
  { id: 'inbox', label: 'صندوق الدعم والمراجعة', icon: Inbox },
  { id: 'rag', label: 'قاعدة المعرفة (RAG)', icon: Database },
  { id: 'monitoring', label: 'المراقبة والتدقيق', icon: BarChart3 },
  { id: 'settings', label: 'إعدادات الربط', icon: Settings },
  { id: 'portal', label: 'بوابة العميل', icon: UserCheck },
];

const ADMIN_PASSCODE = '123';

export default function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('supportai_theme') === 'dark'
  );
  const [isAdmin, setIsAdmin] = useState(
    () => sessionStorage.getItem('supportai_admin_auth') === '1'
  );
  const [showLogin, setShowLogin] = useState(
    () => window.location.hash === '#admin' && sessionStorage.getItem('supportai_admin_auth') !== '1'
  );
  const [passInput, setPassInput] = useState('');
  const [activeTab, setActiveTab] = useState('inbox');
  const [tickets, setTickets] = useState([]);
  const [ragDocs, setRagDocs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('supportai_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const [t, r, a] = await Promise.all([
        listTickets(),
        listRagDocuments(),
        listAuditLogs(),
      ]);
      setTickets(Array.isArray(t) ? t : []);
      setRagDocs(Array.isArray(r) ? r : []);
      setAuditLogs(Array.isArray(a) ? a : []);
    } catch (err) {
      notify(`تعذر تحميل البيانات: ${err.message}`, 'error');
    }
  }, [notify]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#admin' && !isAdmin) {
        setShowLogin(true);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [isAdmin]);

  function handleAdminLogin(e) {
    e.preventDefault();
    if (passInput === ADMIN_PASSCODE) {
      sessionStorage.setItem('supportai_admin_auth', '1');
      setIsAdmin(true);
      setShowLogin(false);
      setPassInput('');
      setActiveTab('inbox');
      notify('مرحباً بك في لوحة تحكم فريق الدعم');
    } else {
      notify('كلمة المرور غير صحيحة', 'error');
    }
  }

  function handleAdminLogout() {
    sessionStorage.removeItem('supportai_admin_auth');
    setIsAdmin(false);
    setShowLogin(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', '/');
    }
    notify('تم تسجيل الخروج بنجاح');
  }

  function focusChatBox() {
    if (isAdmin && activeTab !== 'portal') {
      setActiveTab('portal');
    }
    setTimeout(() => {
      const el = document.getElementById('live-chat-input');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    }, 120);
  }

  const pendingCount = tickets.filter((t) => t.status === 'needs_review').length;

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300"
    >
      <header className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 transition-transform duration-200 hover:scale-105">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  SupportAI Hub
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800">
                  <Sparkles className="w-2.5 h-2.5" /> AI
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isAdmin
                  ? 'لوحة إدارة التذاكر والعمليات'
                  : 'مركز الدعم الفني وخدمة العملاء'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAdmin ? (
              <button
                onClick={handleAdminLogout}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all duration-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                تسجيل الخروج
              </button>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-xs transition-all duration-200 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                دخول الإدارة
              </button>
            )}
          </div>
        </div>

        {isAdmin && (
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1.5 overflow-x-auto pb-2.5">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'inbox' && pendingCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                        active
                          ? 'bg-white text-indigo-700'
                          : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 animate-fade-up">
        {!isAdmin ? (
          <CustomerPortal
            tickets={tickets}
            onDataChanged={loadAllData}
            notify={notify}
          />
        ) : (
          <div key={activeTab} className="animate-fade-up">
            {activeTab === 'portal' && (
              <CustomerPortal
                tickets={tickets}
                onDataChanged={loadAllData}
                notify={notify}
              />
            )}
            {activeTab === 'inbox' && (
              <SupportInbox
                tickets={tickets}
                onDataChanged={loadAllData}
                notify={notify}
              />
            )}
            {activeTab === 'rag' && (
              <RagManager
                ragDocs={ragDocs}
                onDataChanged={loadAllData}
                notify={notify}
              />
            )}
            {activeTab === 'monitoring' && (
              <MonitoringView tickets={tickets} auditLogs={auditLogs} />
            )}
            {activeTab === 'settings' && (
              <SettingsView
                onConfigChanged={() => loadAllData()}
                notify={notify}
              />
            )}
          </div>
        )}
      </main>

      {(!isAdmin || activeTab === 'portal') && <FloatingAiRobot />}

      {showLogin && !isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-up">
          <form
            onSubmit={handleAdminLogin}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-sm p-6 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  دخول لوحة الإدارة
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  مخصص لفريق الدعم الفني والمشرفين
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                كلمة المرور
              </label>
              <input
                type="password"
                autoFocus
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="أدخل كلمة المرور..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1.5">
                الباسورد الافتراضي: <span className="font-mono font-bold">123</span>
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 hover:opacity-95 text-white py-2.5 text-xs font-bold shadow-md shadow-indigo-500/20 transition cursor-pointer"
              >
                دخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogin(false);
                  setPassInput('');
                }}
                className="rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2.5 text-xs font-bold transition cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          className={`fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-xs font-bold text-white animate-fade-up ${
            toast.type === 'error'
              ? 'bg-rose-600'
              : 'bg-slate-900 dark:bg-slate-800 dark:border dark:border-slate-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
