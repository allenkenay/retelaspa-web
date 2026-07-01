"use client";
import React from "react";

interface InviteOpinionModalProps {
  open: boolean;
  onClose: () => void;
  onSend: (email: string, note: string) => Promise<void>;
  loading: boolean;
}

export default function InviteOpinionModal({ open, onClose, onSend, loading }: InviteOpinionModalProps) {
  const [email, setEmail] = React.useState("");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Ingresa un email válido");
      return;
    }
    await onSend(email, note);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative animate-fade-in">
        <button
          className="absolute top-3 right-3 text-zinc-400 hover:text-zinc-600 text-xl"
          onClick={onClose}
          aria-label="Cerrar"
          disabled={loading}
        >
          ×
        </button>
        <div className="flex flex-col items-center mb-4">
          <div className="mb-2 text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12H8m8 0a8 8 0 11-16 0 8 8 0 0116 0z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-zinc-800">Invitar a dar opinión</h2>
          <p className="text-sm text-zinc-500 mt-1 text-center">Envía una invitación personalizada para que tu cliente deje su opinión sobre su experiencia.</p>
        </div>
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Email del cliente <span className="text-red-500">*</span></label>
            <input
              type="email"
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              placeholder="cliente@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoFocus
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Nota (opcional)</label>
            <textarea
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none min-h-20"
              placeholder="Puedes agregar un mensaje personalizado para tu cliente"
              value={note}
              onChange={e => setNote(e.target.value)}
              disabled={loading}
            />
          </div>
          {error && <div className="text-red-600 text-sm text-center">{error}</div>}
          <div className="flex gap-2 mt-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center h-10 rounded-md bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition disabled:opacity-60"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2"><span className="loader border-white"></span> Enviando...</span>
              ) : (
                "Enviar invitación"
              )}
            </button>
            <button
              type="button"
              className="flex-1 inline-flex items-center justify-center h-10 rounded-md border border-zinc-300 bg-white text-zinc-700 font-semibold text-sm hover:bg-zinc-100 transition"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
      <style jsx>{`
        .loader {
          border: 2px solid #e5e7eb;
          border-top: 2px solid #fff;
          border-radius: 50%;
          width: 1em;
          height: 1em;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
