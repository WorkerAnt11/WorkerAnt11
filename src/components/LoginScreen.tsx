import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Store,
} from 'lucide-react';

interface LoginScreenProps {
  onLogin: (accountId: string, password: string) => Promise<void>;
  initialAccountId?: string;
  loading: boolean;
  error: string | null;
}

interface AccountOption {
  id: string;
  roleLabel: string;
  name: string;
  title: string;
  email: string;
  permissions: string;
}

const ACCOUNT_OPTIONS: AccountOption[] = [
  {
    id: 'owner-azka',
    roleLabel: 'Owner',
    name: 'Azka Altaf Farrel',
    title: 'Owner Kebun',
    email: 'azka@kanigara.demo',
    permissions: 'Verifikasi pengecekan · Atur harga diskon · Pantau omzet & stok live',
  },
  {
    id: 'staff-fikri',
    roleLabel: 'Karyawan',
    name: 'Fikri Bagus Fadillah',
    title: 'Staf QC & Gudang',
    email: 'fikri@kanigara.demo',
    permissions: 'Catat pengecekan reject · Update stok rak · Lihat arahan Owner',
  },
  {
    id: 'staff-dimas',
    roleLabel: 'Karyawan',
    name: 'Dimas Pratama',
    title: 'Kasir & Penjualan',
    email: 'dimas@kanigara.demo',
    permissions: 'Catat transaksi penjualan · Cek ketersediaan stok · Kirim laporan',
  },
];

const HERO_IMAGE_URL = '/assets/catalog/kanigara_cover.jpg';

export function LoginScreen({
  onLogin,
  initialAccountId,
  loading,
  error,
}: LoginScreenProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialAccountId && ACCOUNT_OPTIONS.some((a) => a.id === initialAccountId)
      ? initialAccountId
      : 'owner-azka',
  );
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      initialAccountId &&
      ACCOUNT_OPTIONS.some((a) => a.id === initialAccountId)
    ) {
      setSelectedId(initialAccountId);
      setPassword('');
      setLocalError(null);
      passwordInputRef.current?.focus();
    }
  }, [initialAccountId]);

  const selectedAccount =
    ACCOUNT_OPTIONS.find((item) => item.id === selectedId) ?? ACCOUNT_OPTIONS[0];

  const handleSelectAccount = (id: string) => {
    setSelectedId(id);
    setLocalError(null);
    passwordInputRef.current?.focus();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    if (!password.trim()) {
      setLocalError('Silakan masukkan password terlebih dahulu.');
      passwordInputRef.current?.focus();
      return;
    }
    await onLogin(selectedId, password);
  };

  const displayedError = localError || error;

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#14211A] flex flex-col">
      <header className="w-full border-b border-[#E2E6E1] bg-white">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight text-[#14211A] whitespace-nowrap shrink-0">
            Kanigara Nurseries
          </span>
          <p className="hidden md:block text-sm text-[#58685E] truncate">
            Manajemen Tanaman Reject · Katalog Asli 313 Pohon, Semak, & Material
          </p>
          <span className="text-xs font-medium text-[#58685E] whitespace-nowrap shrink-0">
            Akses Terproteksi Password
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Visual Showcase */}
        <section className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
          <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] w-full">
            <img
              src={HERO_IMAGE_URL}
              alt="Sampul Katalog Produk Kanigara Nurseries 2024"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1A14]/95 via-[#0E1A14]/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
              <p className="text-xs font-medium text-[#CBE3D5] tracking-wide">
                Kanigara Nurseries · Katalog Produk Asli & Sinkronisasi Tim
              </p>
              <h1
                className="mt-2 font-display text-2xl sm:text-3xl font-bold leading-tight text-white max-w-lg"
                style={{ textWrap: 'balance' }}
              >
                Kelola tanaman reject jadi omzet yang terukur dan transparan.
              </h1>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/15">
                <div className="flex items-start gap-2.5">
                  <ClipboardCheck className="w-4 h-4 text-[#A7DFC0] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Pengecekan QC</p>
                    <p className="text-xs text-white/75 mt-0.5">
                      Catat Grade B, Grade C, atau Karantina
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Store className="w-4 h-4 text-[#A7DFC0] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Stok & Kasir</p>
                    <p className="text-xs text-white/75 mt-0.5">
                      Stok otomatis berkurang saat terjual
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#A7DFC0] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Verifikasi Owner</p>
                    <p className="text-xs text-white/75 mt-0.5">
                      Pantau tim & atur harga secara langsung
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Interactive Login Form */}
        <section className="lg:col-span-6 bg-white border border-[#E2E6E1] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14211A]">
              Masuk ke Ruang Kerja Tim
            </h2>
            <p className="mt-1.5 text-sm text-[#58685E] leading-relaxed">
              Pilih akun Owner atau Karyawan lalu masukkan password. Data stok, pengecekan, dan penjualan tersinkronisasi langsung antar akun.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <fieldset>
                <legend className="text-xs font-semibold text-[#3C4D42] mb-2.5">
                  Pilih Akun
                </legend>
                <div className="space-y-2.5">
                  {ACCOUNT_OPTIONS.map((account) => {
                    const isSelected = account.id === selectedId;
                    return (
                      <label
                        key={account.id}
                        htmlFor={`account-${account.id}`}
                        className={`flex items-start gap-3.5 p-3.5 rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#1F6A45] bg-[#F2F8F4]'
                            : 'border-[#E2E6E1] bg-white hover:border-[#B9C6BC]'
                        }`}
                      >
                        <input
                          id={`account-${account.id}`}
                          type="radio"
                          name="account"
                          value={account.id}
                          checked={isSelected}
                          onChange={() => handleSelectAccount(account.id)}
                          className="mt-1 h-4 w-4 accent-[#1F6A45] cursor-pointer"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-sm font-semibold text-[#14211A]">
                              {account.name}
                            </span>
                            <span aria-hidden="true" className="text-[#9BA8A0]">
                              ·
                            </span>
                            <span
                              className={`text-xs font-semibold ${
                                account.roleLabel === 'Owner'
                                  ? 'text-[#1F6A45]'
                                  : 'text-[#4B5E52]'
                              }`}
                            >
                              {account.roleLabel}
                            </span>
                            <span aria-hidden="true" className="text-[#9BA8A0]">
                              ·
                            </span>
                            <span className="text-xs text-[#64756B]">
                              {account.title}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#58685E]">
                            {account.permissions}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-[#7A8A80]">
                            {account.email}
                          </p>
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-[#1F6A45] shrink-0 mt-0.5" />
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Password {selectedAccount.roleLabel} ({selectedAccount.name})
                </label>
                <div className="relative mt-1.5">
                  <Lock className="w-4 h-4 text-[#73847A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={passwordInputRef}
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (localError) setLocalError(null);
                    }}
                    placeholder={`Masukkan password ${selectedAccount.roleLabel}`}
                    className="w-full min-h-[44px] pl-10 pr-11 py-2.5 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:border-[#1F6A45] focus:ring-2 focus:ring-[#1F6A45]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#64756B] hover:text-[#14211A] rounded-md cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {displayedError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F5C6C6] text-xs font-medium text-[#B91C1C]"
                >
                  {displayedError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] px-5 py-3 bg-[#1F6A45] hover:bg-[#195638] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {loading
                    ? 'Memverifikasi akun...'
                    : `Masuk sebagai ${selectedAccount.roleLabel} (${selectedAccount.name})`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E8ECE7] space-y-2.5 text-xs text-[#58685E]">
            <div className="p-3 rounded-lg bg-[#F6F8F6] border border-[#E2E6E1] flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#14211A]">Petunjuk Password Demo</span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#3C4D42]">
                <span>
                  Owner:{' '}
                  <span className="font-mono font-semibold text-[#175436]">Owner1234</span>
                </span>
                <span aria-hidden="true" className="text-[#9BA8A0]">
                  ·
                </span>
                <span>
                  Karyawan:{' '}
                  <span className="font-mono font-semibold text-[#14211A]">Member1234</span>
                </span>
              </div>
            </div>
            <p className="text-[#64756B]">
              Tip: Buka link ini di 2 tab berbeda untuk menguji tampilan Owner dan Karyawan secara bersamaan.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
