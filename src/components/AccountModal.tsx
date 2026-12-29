import { LogOut, Receipt, Settings, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDateTimeTH,
  formatTHB,
  getOrderStatusLabel,
  getOrderStatusStyle,
  getPaymentMethodLabel,
} from '../utils/format';

export function AccountModal() {
  const {
    isAccountOpen,
    setAccountOpen,
    currentUser,
    orders,
    openReceipt,
    logout,
    setActiveView,
  } = useStore();

  if (!isAccountOpen || !currentUser) return null;

  const myOrders = orders.filter(
    (o) => o.memberId === currentUser.id || o.customerEmail === currentUser.email,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in no-print"
      onClick={() => setAccountOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="บัญชีสมาชิก"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#FAF9F7] border-l border-[#E2DFDA] animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2DFDA] px-6 py-4">
          <h2 className="text-base font-medium text-[#1C1917]">บัญชีสมาชิก</h2>
          <button
            type="button"
            onClick={() => setAccountOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center text-[#57534E] hover:text-[#1C1917]"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* Profile Summary */}
          <div className="border-b border-[#E2DFDA] pb-6">
            <p className="text-xs text-[#78716C]">
              ระดับ {currentUser.tier} <span className="mx-1.5">·</span>{' '}
              {currentUser.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'สมาชิก (Member)'}
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-medium text-[#1C1917]">
              {currentUser.name}
            </h3>
            <div className="mt-3 space-y-1 text-xs text-[#57534E]">
              <p>{currentUser.email}</p>
              <p>{currentUser.phone || 'ยังไม่ระบุเบอร์โทร'}</p>
              <p className="leading-relaxed">
                {currentUser.address
                  ? `${currentUser.address} ${currentUser.postalCode}`
                  : 'ยังไม่ระบุที่อยู่จัดส่ง'}
              </p>
            </div>

            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  setActiveView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="mt-4 inline-flex h-9 items-center gap-2 border border-[#1C1917] px-4 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>เปิดหน้าจัดการร้าน / POS</span>
              </button>
            )}
          </div>

          {/* Order History */}
          <div>
            <h4 className="text-xs font-semibold text-[#1C1917] mb-3">
              ประวัติคำสั่งซื้อ ({myOrders.length})
            </h4>

            {myOrders.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#78716C] border border-dashed border-[#E2DFDA]">
                ยังไม่มีประวัติการสั่งซื้อ
              </p>
            ) : (
              <ul className="divide-y divide-[#E2DFDA] border-t border-b border-[#E2DFDA]">
                {myOrders.map((order) => (
                  <li key={order.id} className="py-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono-num font-semibold text-[#1C1917]">
                          {order.orderNumber}
                        </span>
                        <span className="text-[#78716C]">·</span>
                        <span className={`font-medium ${getOrderStatusStyle(order.status)}`}>
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#57534E]">
                        {formatDateTimeTH(order.createdAt)} ·{' '}
                        {getPaymentMethodLabel(order.payment.method)}
                      </p>
                      <p className="mt-0.5 font-mono-num text-sm font-medium text-[#1C1917]">
                        {formatTHB(order.total)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openReceipt(order)}
                      className="inline-flex h-8 items-center gap-1.5 border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-xs text-[#1C1917] hover:border-[#A0714F] shrink-0"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>ใบเสร็จ</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="border-t border-[#E2DFDA] bg-[#FFFFFF] px-6 py-4">
          <button
            type="button"
            onClick={logout}
            className="w-full h-10 inline-flex items-center justify-center gap-2 border border-[#E2DFDA] text-xs font-medium text-[#57534E] hover:border-[#A63A3A] hover:text-[#A63A3A] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
