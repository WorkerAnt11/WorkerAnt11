import { useState } from 'react';
import { MessageSquare, RotateCcw, Send } from 'lucide-react';
import type { ActivityItem, DemoUser } from '../types/nursery';
import { formatShortDate } from '../utils/nurseryLogic';

interface TeamActivityViewProps {
  user: DemoUser;
  activities: ActivityItem[];
  onPostNote: (payload: { title: string; message: string }) => Promise<void>;
  onResetDemo: () => Promise<void>;
}

const FILTER_OPTIONS = [
  { id: 'all', label: 'Semua' },
  { id: 'inspection', label: 'Pengecekan' },
  { id: 'sale', label: 'Penjualan' },
  { id: 'stock', label: 'Stok & Harga' },
  { id: 'note', label: 'Catatan Tim' },
] as const;

const TYPE_LABELS: Record<ActivityItem['type'], string> = {
  inspection: 'Pengecekan',
  verification: 'Verifikasi Owner',
  sale: 'Penjualan',
  stock_adjustment: 'Opname Stok',
  pricing: 'Update Harga',
  disposal: 'Kompos',
  note: 'Catatan Tim',
};

export function TeamActivityView({
  user,
  activities,
  onPostNote,
  onResetDemo,
}: TeamActivityViewProps) {
  const isOwner = user.role === 'owner';

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const [filter, setFilter] = useState<(typeof FILTER_OPTIONS)[number]['id']>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSubmitNote = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (message.trim().length < 3) {
      setError('Tuliskan pesan minimal 3 karakter.');
      return;
    }

    setSending(true);
    try {
      await onPostNote({
        title: title.trim(),
        message: message.trim(),
      });
      setTitle('');
      setMessage('');
      setSuccess('Catatan terkirim dan langsung terlihat oleh seluruh tim.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim catatan.');
    } finally {
      setSending(false);
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await onResetDemo();
      setConfirmReset(false);
      setSuccess('Data demo telah dikembalikan ke kondisi awal.');
    } finally {
      setResetting(false);
    }
  };

  const filteredActivities = activities.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'inspection') {
      return item.type === 'inspection' || item.type === 'verification';
    }
    if (filter === 'sale') return item.type === 'sale';
    if (filter === 'stock') {
      return (
        item.type === 'stock_adjustment' ||
        item.type === 'pricing' ||
        item.type === 'disposal'
      );
    }
    return item.type === 'note';
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#14211A]">
          Aktivitas & Catatan Karyawan ↔ Owner
        </h1>
        <p className="mt-1 text-sm text-[#58685E]">
          Semua pencatatan operasional dan pesan koordinasi antar shift tampil serentak untuk Owner dan Karyawan.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Note Composer & Demo Reset */}
        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white border border-[#E2E6E1] rounded-xl p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-[#14211A]">
              {isOwner ? 'Kirim Arahan ke Karyawan' : 'Kirim Laporan ke Owner'}
            </h2>
            <p className="mt-0.5 text-xs text-[#58685E]">
              Pengirim: <span className="font-semibold text-[#14211A]">{user.name}</span> ({isOwner ? 'Owner' : 'Karyawan'})
            </p>

            <form onSubmit={handleSubmitNote} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="note-title"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Judul Singkat (Opsional)
                </label>
                <input
                  id="note-title"
                  type="text"
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isOwner
                      ? 'Contoh: Promo Sore Rak Grade C'
                      : 'Contoh: Laporan Kondisi Rak Karantina'
                  }
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg focus:outline-none focus:border-[#1F6A45]"
                />
              </div>

              <div>
                <label
                  htmlFor="note-message"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Isi Pesan / Arahan
                </label>
                <textarea
                  id="note-message"
                  rows={4}
                  maxLength={320}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isOwner
                      ? 'Tulis arahan harga, promo bundling, atau prioritas rak untuk shift hari ini...'
                      : 'Laporkan kendala stok, kondisi tanaman karantina, atau permintaan diskon pembeli...'
                  }
                  className="mt-1.5 w-full px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg focus:outline-none focus:border-[#1F6A45]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F5C6C6] text-xs font-medium text-[#B91C1C]"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-[#EEF7F2] border border-[#C3E1D0] text-xs font-medium text-[#175436]"
                >
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#1F6A45] hover:bg-[#195638] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? 'Mengirim...' : 'Kirim Catatan ke Tim'}</span>
              </button>
            </form>
          </section>

          {isOwner && (
            <section className="bg-white border border-[#E2E6E1] rounded-xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#14211A]">
                Kontrol Demo Prototype (Owner)
              </h2>
              <p className="text-xs text-[#58685E] leading-relaxed">
                Ingin memulai ulang simulasi dari awal? Kembalikan seluruh stok contoh, pengecekan, dan transaksi ke dataset awal.
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[38px] px-3.5 py-2 text-xs font-semibold text-[#3C4D42] bg-[#F2F4F1] hover:bg-[#E5EAE4] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Data Demo ke Awal</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={handleConfirmReset}
                    className="min-h-[38px] px-3.5 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer disabled:opacity-60"
                  >
                    {resetting ? 'Mereset...' : 'Ya, Kembalikan Data Awal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[38px] px-3 py-2 text-xs font-medium text-[#58685E] hover:text-[#14211A] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right: Chronological Activity Timeline */}
        <section className="xl:col-span-7 bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E6E1] space-y-3">
            <h2 className="font-display text-base font-bold text-[#14211A]">
              Linimasa Operasional ({filteredActivities.length})
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F1] rounded-lg">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    filter === opt.id
                      ? 'bg-white text-[#14211A] font-semibold shadow-xs'
                      : 'text-[#58685E] hover:text-[#14211A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filteredActivities.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-6 h-6 text-[#64756B] mx-auto" />
              <p className="mt-2 text-sm font-medium text-[#14211A]">
                Belum ada aktivitas pada kategori ini
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEFE9]">
              {filteredActivities.map((item) => (
                <article key={item.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-[#14211A]">
                        {item.actorName}
                      </span>
                      <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                      <span
                        className={`font-medium ${
                          item.actorRole === 'owner'
                            ? 'text-[#175436]'
                            : 'text-[#58685E]'
                        }`}
                      >
                        {item.actorRole === 'owner' ? 'Owner' : 'Karyawan'}
                      </span>
                      <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                      <span className="text-[#64756B]">{TYPE_LABELS[item.type]}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#73847A] tabular-nums">
                      {formatShortDate(item.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-[#14211A]">
                    {item.summary}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#58685E] leading-relaxed">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
