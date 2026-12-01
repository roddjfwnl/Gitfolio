import React from 'react';

export default function Modal({ modal, onClose }) {
  if (!modal) return null;

  const { title, message, type = 'alert', onConfirm } = modal;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1C1C1E] p-7 shadow-2xl border border-neutral-200/80 dark:border-neutral-800 transition-all">
        <h3 className="text-lg font-bold text-neutral-900 dark:text-white tracking-tight">
          {title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 whitespace-pre-line">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          {type === 'confirm' && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
            >
              아니오
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className={`rounded-full px-6 py-2.5 text-sm font-semibold text-white transition-colors ${
              type === 'confirm'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-neutral-900 dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200'
            }`}
          >
            {type === 'confirm' ? '예' : '확인'}
          </button>
        </div>
      </div>
    </div>
  );
}
