import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD } from '../data/seed';
import { formatTHB } from '../utils/format';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    products,
    promotions,
    cartSubtotal,
    cartDiscount,
    cartDiscountError,
    cartShippingFee,
    cartTotal,
    appliedPromo,
    applyPromoCode,
    clearPromoCode,
    updateCartQuantity,
    removeFromCart,
    openCheckout,
    currentUser,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );

  if (!isCartOpen) return null;

  const activePromos = promotions.filter((p) => p.active);
  const amountForFreeShip = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - Math.max(0, cartSubtotal - cartDiscount),
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in no-print"
      onClick={() => setCartOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้า"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#FAF9F7] border-l border-[#E2DFDA] animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2DFDA] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#A0714F]" />
            <h2 className="text-base font-medium text-[#1C1917]">ตะกร้าสินค้า</h2>
            <span className="font-mono-num text-xs text-[#78716C]">
              ({cart.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center text-[#57534E] hover:text-[#1C1917] transition-colors"
            aria-label="ปิดตะกร้า"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="border-b border-[#E2DFDA] bg-[#F0EFED] px-6 py-2.5 text-xs text-[#57534E]">
            {amountForFreeShip === 0 ? (
              <span className="text-[#1F6A52] font-medium">
                ยอดสั่งซื้อถึงเกณฑ์จัดส่งฟรีเรียบร้อยแล้ว
              </span>
            ) : (
              <span>
                เลือกซื้อเพิ่มอีก{' '}
                <span className="font-mono-num font-medium text-[#1C1917]">
                  {formatTHB(amountForFreeShip)}
                </span>{' '}
                เพื่อรับสิทธิ์จัดส่งฟรี
              </span>
            )}
          </div>
        )}

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 stroke-[1.2] text-[#A8A29E] mb-3" />
              <p className="text-sm font-medium text-[#1C1917]">ยังไม่มีสินค้าในตะกร้า</p>
              <p className="mt-1 text-xs text-[#78716C]">
                เลือกชมคอลเลกชันเสื้อผ้าและหยิบลงตะกร้าได้ทันทีโดยไม่ต้องสมัครสมาชิก
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 border border-[#1C1917] px-5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
              >
                เลือกชมสินค้า
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2DFDA]">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li key={`${item.productId}-${item.size}`} className="flex gap-4 py-4">
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      crop={product.imageCrop ?? 'center'}
                      className="h-24 w-20 shrink-0 border border-[#E2DFDA]"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-[#1C1917] leading-snug line-clamp-2">
                            {product.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size)}
                            className="text-[#78716C] hover:text-[#A63A3A] p-0.5 shrink-0"
                            aria-label={`ลบ ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-[#78716C]">
                          ไซส์ {item.size} <span className="mx-1">·</span> {product.colorLabel}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#E2DFDA] bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.size, item.quantity - 1)
                            }
                            className="h-7 w-7 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F0EFED]"
                            aria-label="ลดจำนวน"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-mono-num w-8 text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.size, item.quantity + 1)
                            }
                            className="h-7 w-7 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F0EFED]"
                            aria-label="เพิ่มจำนวน"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono-num text-sm font-medium text-[#1C1917]">
                          {formatTHB(product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary & Promo */}
        {cart.length > 0 && (
          <div className="border-t border-[#E2DFDA] bg-[#FFFFFF] px-6 py-5 space-y-4">
            {/* Promo input */}
            <div>
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value.toUpperCase());
                    setPromoFeedback(null);
                  }}
                  placeholder="กรอกโค้ดส่วนลด เช่น CINTAGE10"
                  className="h-10 flex-1 border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-xs font-mono uppercase placeholder:font-sans placeholder:normal-case placeholder:text-[#78716C] focus:border-[#A0714F] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 border border-[#1C1917] px-4 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors whitespace-nowrap"
                >
                  ใช้โค้ด
                </button>
              </form>

              {appliedPromo && (
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className={cartDiscountError ? 'text-[#A63A3A]' : 'text-[#1F6A52]'}>
                    {cartDiscountError
                      ? cartDiscountError
                      : `ใช้งานโค้ด ${appliedPromo.code} (ลด ${formatTHB(cartDiscount)})`}
                  </span>
                  <button
                    type="button"
                    onClick={clearPromoCode}
                    className="text-[#78716C] hover:text-[#1C1917] underline"
                  >
                    ยกเลิกโค้ด
                  </button>
                </div>
              )}

              {promoFeedback && !promoFeedback.ok && (
                <p className="mt-1.5 text-xs text-[#A63A3A]">{promoFeedback.message}</p>
              )}

              {!appliedPromo && activePromos.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#78716C]">
                  <span>โค้ดที่ใช้ได้:</span>
                  {activePromos.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        const res = applyPromoCode(p.code);
                        setPromoFeedback(res);
                      }}
                      className="font-mono-num text-[#A0714F] hover:underline"
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-sm border-t border-[#E2DFDA] pt-3">
              <div className="flex justify-between text-[#57534E]">
                <span>ยอดรวมสินค้า</span>
                <span className="font-mono-num">{formatTHB(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-[#1F6A52]">
                  <span>ส่วนลดโปรโมชั่น</span>
                  <span className="font-mono-num">-{formatTHB(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#57534E]">
                <span>ค่าจัดส่ง</span>
                <span className="font-mono-num">
                  {cartShippingFee === 0 ? 'ฟรี' : formatTHB(cartShippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2DFDA] text-base font-semibold text-[#1C1917]">
                <span>ยอดสุทธิ</span>
                <span className="font-mono-num">{formatTHB(cartTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={openCheckout}
              className="w-full h-12 bg-[#A0714F] text-sm font-medium text-white transition-colors hover:bg-[#885C3C]"
            >
              ดำเนินการชำระเงิน
            </button>

            {!currentUser && (
              <p className="text-center text-xs text-[#78716C]">
                ระบบจะให้คุณสมัครสมาชิกหรือเข้าสู่ระบบก่อนยืนยันการสั่งซื้อจริง
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
