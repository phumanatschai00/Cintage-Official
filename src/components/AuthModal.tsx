import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AuthModal() {
  const { isAuthOpen, authMode, authReason, closeAuthModal, login, register } = useStore();
  const [tab, setTab] = useState<'login' | 'register'>(authMode);
  const [error, setError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');

  useEffect(() => {
    setTab(authMode);
    setError('');
  }, [authMode, isAuthOpen]);

  if (!isAuthOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(loginEmail, loginPassword);
    if (!res.ok) setError(res.error ?? 'เข้าสู่ระบบไม่สำเร็จ');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = register({ name, email, phone, password, address, postalCode });
    if (!res.ok) setError(res.error ?? 'สมัครสมาชิกไม่สำเร็จ');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in no-print"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-label="ระบบสมาชิก"
    >
      <div
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#FAF9F7] border border-[#E2DFDA] p-6 sm:p-8 animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center text-[#57534E] hover:text-[#1C1917]"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-display text-2xl font-semibold text-[#1C1917]">Cintage Official</p>
        <p className="mt-1 text-xs text-[#78716C]">
          ระบบสมาชิกสำหรับสั่งซื้อสินค้าและติดตามประวัติคำสั่งซื้อ
        </p>

        {authReason && (
          <div className="mt-4 border border-[#A0714F]/40 bg-[#F5EEE8] px-3.5 py-2.5 text-xs text-[#6B482E] leading-relaxed">
            {authReason}
          </div>
        )}

        {/* Segmented tabs */}
        <div className="mt-5 grid grid-cols-2 bg-[#F0EFED] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2 text-xs font-medium transition-colors ${
              tab === 'login' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#57534E]'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`py-2 text-xs font-medium transition-colors ${
              tab === 'register' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#57534E]'
            }`}
          >
            สมัครสมาชิกใหม่
          </button>
        </div>

        {error && (
          <div className="mt-4 border border-[#A63A3A]/40 bg-[#FBF2F2] px-3 py-2 text-xs text-[#A63A3A]">
            {error}
          </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1.5">อีเมล</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="member@cintageofficial.com"
                className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1.5">รหัสผ่าน</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#1C1917] text-sm font-medium text-white hover:bg-[#A0714F] transition-colors"
            >
              เข้าสู่ระบบ
            </button>

            <div className="border-t border-[#E2DFDA] pt-4 space-y-2">
              <p className="text-[11px] text-[#78716C]">บัญชีตัวอย่างสำหรับทดสอบระบบ</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('member@cintageofficial.com');
                    setLoginPassword('123456');
                  }}
                  className="border border-[#E2DFDA] bg-[#FFFFFF] px-3 py-2 text-left text-[11px] hover:border-[#A0714F] transition-colors"
                >
                  <div className="font-medium text-[#1C1917]">สมาชิก (Member)</div>
                  <div className="font-mono-num text-[#78716C] truncate">
                    member@cintageofficial.com
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('admin@cintageofficial.com');
                    setLoginPassword('admin123');
                  }}
                  className="border border-[#E2DFDA] bg-[#FFFFFF] px-3 py-2 text-left text-[11px] hover:border-[#A0714F] transition-colors"
                >
                  <div className="font-medium text-[#1C1917]">แอดมิน (Admin)</div>
                  <div className="font-mono-num text-[#78716C] truncate">
                    admin@cintageofficial.com
                  </div>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">ชื่อ-นามสกุล</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น กัญญารัตน์ ใจดี"
                className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">อีเมล</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">เบอร์โทร</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">รหัสผ่าน</label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 4 ตัวอักษร"
                className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">ที่อยู่จัดส่ง</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด"
                className="w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">รหัสไปรษณีย์</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="10110"
                className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm font-mono-num focus:border-[#A0714F] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#A0714F] text-sm font-medium text-white hover:bg-[#885C3C] transition-colors mt-1"
            >
              สมัครสมาชิกและดำเนินการต่อ
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
