import { useMemo, useState } from 'react';
import {
  Banknote,
  Building2,
  CreditCard,
  Minus,
  Plus,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CartItem, PaymentMethod, SizeKey, SIZES } from '../../types/store';
import { calculatePromoDiscount, formatTHB, getTotalStock } from '../../utils/format';
import { ProductImage } from '../ProductImage';

const POS_METHODS: Array<{ id: PaymentMethod; label: string; icon: typeof QrCode }> = [
  { id: 'promptpay', label: 'พร้อมเพย์ QR', icon: QrCode },
  { id: 'card', label: 'บัตรเครดิต', icon: CreditCard },
  { id: 'bank_transfer', label: 'โอนธนาคาร', icon: Building2 },
  { id: 'cod', label: 'เงินสด / COD', icon: Banknote },
];

export function PosView() {
  const { products, members, promotions, placePosOrder, addToast } = useStore();
  const [search, setSearch] = useState('');
  const [posCart, setPosCart] = useState<CartItem[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.colorLabel.toLowerCase().includes(q)
      );
    });
  }, [products, search]);

  const activePromotions = useMemo(
    () => promotions.filter((p) => p.active),
    [promotions],
  );

  const subtotal = useMemo(
    () =>
      posCart.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0),
    [posCart, products],
  );

  const selectedPromo = useMemo(
    () => promotions.find((p) => p.code.toUpperCase() === promoCode.toUpperCase()) ?? null,
    [promotions, promoCode],
  );

  const promoResult = useMemo(
    () => calculatePromoDiscount(subtotal, selectedPromo),
    [subtotal, selectedPromo],
  );

  const total = Math.max(0, subtotal - promoResult.discount);

  const addItemToPos = (productId: string, size: SizeKey) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const avail = product.stock[size] ?? 0;
    const existing = posCart.find((i) => i.productId === productId && i.size === size);
    const nextQty = (existing?.quantity ?? 0) + 1;
    if (nextQty > avail) {
      addToast(`${product.name} (${size}) คงเหลือ ${avail} ชิ้น`, 'info');
      return;
    }
    setPosCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.size === size);
      if (idx >= 0) {
        const clone = [...prev];
        clone[idx] = { ...clone[idx], quantity: nextQty };
        return clone;
      }
      return [...prev, { productId, size, quantity: 1 }];
    });
  };

  const updatePosQty = (productId: string, size: SizeKey, quantity: number) => {
    if (quantity <= 0) {
      setPosCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
      return;
    }
    const product = products.find((p) => p.id === productId);
    const maxStock = product ? product.stock[size] ?? 0 : quantity;
    if (quantity > maxStock) {
      addToast(`ไซส์ ${size} คงเหลือสูงสุด ${maxStock} ชิ้น`, 'info');
      return;
    }
    setPosCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size ? { ...i, quantity } : i,
      ),
    );
  };

  const handleCheckoutPos = () => {
    if (posCart.length === 0) {
      addToast('กรุณาเลือกรายการสินค้าเข้าบิลก่อน', 'info');
      return;
    }
    const res = placePosOrder({
      items: posCart,
      memberId: selectedMemberId || undefined,
      customerName: walkInName.trim() || 'ลูกค้าหน้าร้าน (Walk-in)',
      promoCode: promoResult.eligible && selectedPromo ? selectedPromo.code : undefined,
      payment: {
        method: paymentMethod,
        reference:
          paymentMethod === 'promptpay' || paymentMethod === 'bank_transfer'
            ? `POS-${Date.now().toString().slice(-6)}`
            : undefined,
        cardLast4: paymentMethod === 'card' ? '4242' : undefined,
      },
    });
    if (res.ok) {
      setPosCart([]);
      setPromoCode('');
      setSelectedMemberId('');
      setWalkInName('');
    } else {
      addToast(res.error ?? 'บันทึกการขายไม่สำเร็จ', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Catalog Picker */}
      <div className="xl:col-span-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium text-[#1C1917]">เครื่องบันทึกการขายหน้าร้าน (POS)</h2>
            <p className="text-xs text-[#78716C]">เลือกไซส์บนการ์ดสินค้าเพื่อหยิบลงบิลทันที</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#78716C]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อรุ่น หรือ SKU..."
              className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] pl-9 pr-3 text-xs focus:border-[#A0714F] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const totalStock = getTotalStock(product);
            return (
              <div
                key={product.id}
                className="flex flex-col border border-[#E2DFDA] bg-[#FFFFFF] p-3"
              >
                <ProductImage
                  src={product.imageUrl}
                  alt={product.name}
                  crop={product.imageCrop ?? 'center'}
                  className="aspect-[4/3] w-full mb-3 border border-[#E2DFDA]/60"
                />
                <p className="text-[11px] font-mono-num text-[#78716C]">
                  {product.sku} · คงเหลือ {totalStock}
                </p>
                <h3 className="mt-0.5 text-sm font-medium text-[#1C1917] leading-snug line-clamp-1">
                  {product.name}
                </h3>
                <p className="font-mono-num text-sm font-semibold text-[#A0714F] mt-1">
                  {formatTHB(product.price)}
                </p>

                <div className="mt-3 pt-3 border-t border-[#E2DFDA] grid grid-cols-2 gap-1.5">
                  {SIZES.map((size) => {
                    const qty = product.stock[size] ?? 0;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={qty === 0}
                        onClick={() => addItemToPos(product.id, size)}
                        className="flex flex-col items-center justify-center border border-[#E2DFDA] py-1.5 text-[11px] transition-colors hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white disabled:bg-[#F0EFED] disabled:text-[#A8A29E] disabled:cursor-not-allowed"
                        title={`เพิ่มไซส์ ${size} (คงเหลือ ${qty})`}
                      >
                        <span className="font-medium">ไซส์ {size}</span>
                        <span className="font-mono-num text-[10px] opacity-75">เหลือ {qty}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Current POS Bill */}
      <div className="xl:col-span-5 border border-[#E2DFDA] bg-[#FFFFFF] flex flex-col">
        <div className="border-b border-[#E2DFDA] px-5 py-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1C1917]">
            รายการบิลปัจจุบัน ({posCart.reduce((s, i) => s + i.quantity, 0)})
          </h3>
          {posCart.length > 0 && (
            <button
              type="button"
              onClick={() => setPosCart([])}
              className="text-xs text-[#78716C] hover:text-[#A63A3A]"
            >
              ล้างบิล
            </button>
          )}
        </div>

        {/* Customer selector */}
        <div className="border-b border-[#E2DFDA] px-5 py-3.5 space-y-2.5 bg-[#FAF9F7]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="h-9 border border-[#E2DFDA] bg-[#FFFFFF] px-2.5 text-xs focus:border-[#A0714F] focus:outline-none"
            >
              <option value="">ลูกค้าหน้าร้าน (Walk-in)</option>
              {members
                .filter((m) => m.role === 'member')
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.tier})
                  </option>
                ))}
            </select>
            {!selectedMemberId ? (
              <input
                type="text"
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="ชื่อลูกค้า (ไม่บังคับ)"
                className="h-9 border border-[#E2DFDA] bg-[#FFFFFF] px-2.5 text-xs focus:border-[#A0714F] focus:outline-none"
              />
            ) : (
              <div className="flex items-center px-2.5 text-xs text-[#57534E]">
                ผูกกับประวัติสมาชิกอัตโนมัติ
              </div>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="max-h-72 overflow-y-auto px-5 py-2">
          {posCart.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#78716C]">
              กดเลือกไซส์บนการ์ดสินค้าเพื่อเพิ่มรายการ
            </p>
          ) : (
            <ul className="divide-y divide-[#E2DFDA]">
              {posCart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li
                    key={`${item.productId}-${item.size}`}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#1C1917] truncate">{product.name}</p>
                      <p className="text-[#78716C]">
                        ไซส์ {item.size} · {formatTHB(product.price)}
                      </p>
                    </div>
                    <div className="inline-flex items-center border border-[#E2DFDA]">
                      <button
                        type="button"
                        onClick={() =>
                          updatePosQty(item.productId, item.size, item.quantity - 1)
                        }
                        className="h-7 w-7 inline-flex items-center justify-center hover:bg-[#F0EFED]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-num w-7 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updatePosQty(item.productId, item.size, item.quantity + 1)
                        }
                        className="h-7 w-7 inline-flex items-center justify-center hover:bg-[#F0EFED]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-mono-num font-medium text-[#1C1917] w-16 text-right">
                      {formatTHB(product.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updatePosQty(item.productId, item.size, 0)}
                      className="text-[#78716C] hover:text-[#A63A3A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Promo & Payment */}
        <div className="border-t border-[#E2DFDA] p-5 space-y-4 bg-[#FAF9F7]">
          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              โปรโมชั่น
            </label>
            <select
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-2.5 text-xs focus:border-[#A0714F] focus:outline-none"
            >
              <option value="">ไม่ใช้โค้ดส่วนลด</option>
              {activePromotions.map((p) => (
                <option key={p.id} value={p.code}>
                  {p.code} —{' '}
                  {p.discountType === 'percent' ? `ลด ${p.value}%` : `ลด ${formatTHB(p.value)}`} (ขั้นต่ำ{' '}
                  {formatTHB(p.minSpend)})
                </option>
              ))}
            </select>
            {promoCode && promoResult.reason && (
              <p className="mt-1 text-[11px] text-[#A63A3A]">{promoResult.reason}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1.5">
              ช่องทางชำระเงิน
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {POS_METHODS.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`flex items-center gap-2 border px-2.5 py-2 text-xs transition-colors ${
                      active
                        ? 'border-[#A0714F] bg-[#F5EEE8] text-[#1C1917] font-medium'
                        : 'border-[#E2DFDA] bg-[#FFFFFF] text-[#57534E]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#E2DFDA] text-xs">
            <div className="flex justify-between text-[#57534E]">
              <span>ยอดรวม</span>
              <span className="font-mono-num">{formatTHB(subtotal)}</span>
            </div>
            {promoResult.discount > 0 && (
              <div className="flex justify-between text-[#1F6A52]">
                <span>ส่วนลด ({promoCode})</span>
                <span className="font-mono-num">-{formatTHB(promoResult.discount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1.5 border-t border-[#E2DFDA] text-base font-semibold text-[#1C1917]">
              <span>ยอดสุทธิ</span>
              <span className="font-mono-num">{formatTHB(total)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={posCart.length === 0}
            onClick={handleCheckoutPos}
            className="w-full h-11 bg-[#A0714F] text-sm font-medium text-white hover:bg-[#885C3C] disabled:bg-[#E2DFDA] disabled:text-[#78716C] transition-colors"
          >
            รับชำระและออกใบเสร็จ · {formatTHB(total)}
          </button>
        </div>
      </div>
    </div>
  );
}
