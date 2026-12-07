import { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  Database,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { deleteRagDocument, uploadRagDocument } from '../services/n8nClient';

export default function RagManager({ ragDocs, onDataChanged, notify }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function processFiles(files) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadRagDocument(file);
      }
      await onDataChanged();
      notify(`تمت فهرسة ${files.length} ملف في قاعدة المعرفة بنجاح`);
    } catch (err) {
      notify(`فشل رفع الملف: ${err.message}`, 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleDelete(docId, name) {
    try {
      await deleteRagDocument(docId);
      await onDataChanged();
      notify(`تم حذف "${name}" من قاعدة المعرفة`);
    } catch (err) {
      notify(`تعذر حذف الملف: ${err.message}`, 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                إدارة قاعدة المعرفة (RAG)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                أضف ملفات السياسات والأدلة الإرشادية لتحديث إجابات المساعد الذكي فوراً
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            الملفات المفهرسة: {ragDocs.length}
          </span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            processFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
            dragOver
              ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/40 scale-[1.01]'
              : 'border-slate-300 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-500 bg-slate-50/60 dark:bg-slate-800/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md,.csv,.docx"
            onChange={(e) => processFiles(e.target.files)}
            className="hidden"
          />
          <UploadCloud className="w-11 h-11 text-violet-600 dark:text-violet-400 mx-auto mb-3 transition-transform duration-200 hover:scale-110" />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {uploading ? 'جاري رفع وفهرسة الملفات...' : 'اسحب الملفات وأفلتها هنا، أو اضغط للاختيار'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            الصيغ المدعومة: PDF, TXT, MD, CSV, DOCX
          </p>
        </div>
      </div>

      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            المستندات النشطة في قاعدة المعرفة
          </h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {ragDocs.map((doc) => (
            <div
              key={doc.id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {doc.name}
                    </span>
                    <span className="text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                      {doc.type} • {doc.sizeKb} KB
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> مفهرس ({doc.chunks} مقطع)
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleDelete(doc.id, doc.name)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 transition self-end sm:self-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                حذف
              </button>
            </div>
          ))}
          {ragDocs.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              لا توجد مستندات مرفوعة حالياً.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
