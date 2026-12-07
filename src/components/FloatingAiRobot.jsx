import { useEffect, useRef, useState } from 'react';

const WELCOME_MESSAGES = [
  'أهلاً بك في مركز الدعم الذكي! 👋',
  'سعداء بخدمتك على مدار الساعة ✨',
  'يمكنك تقديم طلب أو متابعة تذكرتك بكل سهولة',
  'نتمنى لك تجربة سلسة ومميزة معنا',
];

export default function FloatingAiRobot() {
  const [pos, setPos] = useState({ x: 24, y: 24 });
  const [dragging, setDragging] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [wink, setWink] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 24, origY: 24 });

  useEffect(() => {
    const winkTimer = setInterval(() => {
      setWink(true);
      setTimeout(() => setWink(false), 200);
    }, 3800);
    const msgTimer = setInterval(() => {
      setMsgIndex((i) => (i + 1) % WELCOME_MESSAGES.length);
    }, 4500);
    return () => {
      clearInterval(winkTimer);
      clearInterval(msgTimer);
    };
  }, []);

  function startDrag(clientX, clientY) {
    dragRef.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      origX: pos.x,
      origY: pos.y,
    };
    setDragging(true);
  }

  useEffect(() => {
    function onMove(clientX, clientY) {
      if (!dragRef.current.active) return;
      const dx = dragRef.current.startX - clientX;
      const dy = dragRef.current.startY - clientY;
      const maxX = Math.max(20, window.innerWidth - 100);
      const maxY = Math.max(20, window.innerHeight - 120);
      setPos({
        x: Math.min(maxX, Math.max(12, dragRef.current.origX + dx)),
        y: Math.min(maxY, Math.max(12, dragRef.current.origY + dy)),
      });
    }
    function onMouseMove(e) {
      onMove(e.clientX, e.clientY);
    }
    function onTouchMove(e) {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }
    function onEnd() {
      if (dragRef.current.active) {
        dragRef.current.active = false;
        setDragging(false);
      }
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onEnd);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, []);

  return (
    <div
      style={{ right: `${pos.x}px`, bottom: `${pos.y}px` }}
      onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
      onTouchStart={(e) => e.touches[0] && startDrag(e.touches[0].clientX, e.touches[0].clientY)}
      className={`fixed z-40 select-none flex flex-col items-end gap-2 ${
        dragging ? 'cursor-grabbing scale-105' : 'cursor-grab'
      } transition-transform`}
    >
      <div
        key={msgIndex}
        className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-indigo-200/80 dark:border-indigo-700/70 rounded-2xl rounded-br-sm px-3.5 py-2 shadow-lg text-xs font-bold text-slate-800 dark:text-slate-100 animate-fade-up max-w-[230px]"
      >
        {WELCOME_MESSAGES[msgIndex]}
      </div>

      <div className="relative w-20 h-24 flex flex-col items-center justify-center drop-shadow-xl">
        <svg viewBox="0 0 120 135" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="botBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
            <linearGradient id="botHead" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
          </defs>

          <ellipse cx="60" cy="128" rx="24" ry="5" fill="rgba(15,23,42,0.18)" />

          <line x1="60" y1="6" x2="60" y2="20" stroke="#6366f1" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="6" r="5" fill="#10b981" />

          <rect x="26" y="20" width="68" height="44" rx="20" fill="url(#botHead)" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="34" y="28" width="52" height="28" rx="12" fill="#0f172a" />

          <ellipse cx="47" cy="41" rx="4.5" ry={wink ? 1 : 5} fill="#22d3ee" />
          <ellipse cx="73" cy="41" rx="4.5" ry={wink ? 1 : 5} fill="#22d3ee" />
          <path d="M 52 50 Q 60 55 68 50" stroke="#34d399" strokeWidth="2.5" fill="none" strokeLinecap="round" />

          <rect x="19" y="34" width="7" height="16" rx="3.5" fill="#6366f1" />
          <rect x="94" y="34" width="7" height="16" rx="3.5" fill="#6366f1" />

          <rect x="33" y="68" width="54" height="42" rx="18" fill="url(#botBody)" />
          <circle cx="60" cy="88" r="9" fill="#0f172a" opacity="0.35" />
          <circle cx="60" cy="88" r="5" fill="#22d3ee" />

          <rect x="16" y="72" width="13" height="28" rx="6.5" fill="#818cf8" transform="rotate(14 22 72)" />
          <rect x="91" y="72" width="13" height="28" rx="6.5" fill="#818cf8" transform="rotate(-14 97 72)" />

          <path d="M 48 110 L 54 118 L 66 118 L 72 110 Z" fill="#10b981" opacity="0.85" />
        </svg>
      </div>
    </div>
  );
}
