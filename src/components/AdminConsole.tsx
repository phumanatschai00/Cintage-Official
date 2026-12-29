import { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  ClipboardList,
  Lock,
  RotateCcw,
  Shirt,
  Tag,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminTab } from '../types/store';
import { MembersView } from './admin/MembersView';
import { OrdersView } from './admin/OrdersView';
import { PosView } from './admin/PosView';
import { ProductsView } from './admin/ProductsView';
import { PromotionsView } from './admin/PromotionsView';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof Calculator }> = [
  { id: 'pos', label: 'ขายหน้าร้าน (POS)', icon: Calculator },
  { id: 'orders', label: 'ภาพรวมและออเดอร์', icon: ClipboardList },
  { id: 'products', label: 'สินค้าและสต็อก', icon: Shirt },
  { id: 'promotions', label: 'โปรโมชั่น', icon: Tag },
  { id: 'members', label: 'สมาชิก', icon: Users },
];

export function AdminConsole() {
  const { currentUser, login, adminTab, setAdminTab, setActiveView, resetAllData } = useStore();
  const [email, setEmail] = useState('admin@cintageofficial.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Admin Login Gate
  if (!currentUser || currentUser.role !== 'admin') {
    const handleAdminSignIn = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      const res = login(email, password);
      if (!res.ok) {
        setError(res.error ?? 'เข้าสู่ระบบผู้ดูแลไม่สำเร็จ');
        return;
      }
      if (res.member?.role !== 'admin') {
        setError('บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ (Admin) กรุณาใช้บัญชีผู้ดูแล');
      }
    };

    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#FAF9F7] px-4 py-16 flex items-center justify-center">
        <div className="w-full max-w-md border border-[#E2DFDA] bg-[#FFFFFF] p-8">
          <div className="flex items-center gap-2 text-xs text-[#A0714F] mb-2">
            <Lock className="h-3.5 w-3.5" />
            <span>พื้นที่ผู้ดูแลระบบ (Admin &amp; POS)</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#1C1917]">
            เข้าสู่ระบบจัดการร้าน
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
            ใช้สำหรับขายหน้าร้าน POS จัดการสินค้า ราคา สต็อก โปรโมชั่น และข้อมูลสมาชิก
          </p>

          {error && (
            <div className="mt-4 border border-[#A63A3A]/40 bg-[#FBF2F2] px-3 py-2 text-xs text-[#A63A3A]">
              {error}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                อีเมลผู้ดูแลระบบ
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">รหัสผ่าน</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin123"
                className="h-10 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 bg-[#1C1917] text-sm font-medium text-white hover:bg-[#A0714F] transition-colors"
            >
              เข้าสู่ระบบแอดมิน
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#E2DFDA] flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setEmail('admin@cintageofficial.com');
                setPassword('admin123');
              }}
              className="text-[#A0714F] hover:underline font-medium"
            >
              กรอกรหัสตัวอย่าง (admin123)
            </button>
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="text-[#57534E] hover:text-[#1C1917]"
            >
              กลับหน้าร้าน
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAF9F7] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-[#E2DFDA] bg-[#FFFFFF]">
        <div>
          <div className="px-5 py-5 border-b border-[#E2DFDA]">
            <p className="text-[11px] text-[#78716C]">ระบบจัดการหลังบ้าน</p>
            <p className="text-sm font-medium text-[#1C1917] mt-0.5 truncate">
              {currentUser.name}
            </p>
          </div>

          <nav className="p-3 space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminTab(tab.id)}
                  className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#F5EEE8] text-[#A0714F]'
                      : 'text-[#57534E] hover:bg-[#FAF9F7] hover:text-[#1C1917]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E2DFDA] space-y-2">
          <button
            type="button"
            onClick={() => setActiveView('storefront')}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#57534E] hover:text-[#1C1917] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับไปหน้าหลักร้าน</span>
          </button>

          {confirmReset ? (
            <div className="border border-[#E2DFDA] bg-[#FAF9F7] p-2.5 space-y-2 text-[11px]">
              <p className="text-[#57534E]">ต้องการคืนค่าข้อมูลตัวอย่างเริ่มต้นใช่หรือไม่?</p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    resetAllData();
                    setConfirmReset(false);
                  }}
                  className="flex-1 bg-[#A63A3A] py-1 text-white"
                >
                  ยืนยัน
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 border border-[#E2DFDA] bg-[#FFFFFF] py-1"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#78716C] hover:text-[#A63A3A] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>รีเซ็ตข้อมูลตัวอย่าง</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Tab Bar */}
      <div className="lg:hidden border-b border-[#E2DFDA] bg-[#FFFFFF] px-3 py-2 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = adminTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAdminTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap ${
                  active ? 'bg-[#F5EEE8] text-[#A0714F]' : 'text-[#57534E]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <section className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
        {adminTab === 'pos' && <PosView />}
        {adminTab === 'orders' && <OrdersView />}
        {adminTab === 'products' && <ProductsView />}
        {adminTab === 'promotions' && <PromotionsView />}
        {adminTab === 'members' && <MembersView />}
      </section>
    </main>
  );
}
