import { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  Building2,
  Check,
  Copy,
  CreditCard,
  QrCode,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentDetails, PaymentMethod } from '../types/store';
import { buildQrMatrix, formatTHB, readAndCompressImage } from '../utils/format';

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  sub: string;
  icon: typeof QrCode;
}> = [
  { id: 'promptpay', label: 'พร้อมเพย์ QR', sub: 'สแกนจ่ายทันที', icon: QrCode },
  { id: 'card', label: 'บัตรเครดิต/เดบิต', sub: 'Visa · Mastercard', icon: CreditCard },
  { id: 'bank_transfer', label: 'โอนผ่านธนาคาร', sub: 'แนบสลิปยืนยัน', icon: Building2 },
  { id: 'cod', label: 'เก็บเงินปลายทาง', sub: 'ชำระเมื่อรับสินค้า', icon: Banknote },
];

export function CheckoutModal() {
  const {
    isCheckoutOpen,
    closeCheckout,
    currentUser,
    cart,
    products,
    cartSubtotal,
    cartDiscount,
    cartShippingFee,
    cartTotal,
    appliedPromo,
    placeOnlineOrder,
    addToast,
  } = useStore();

  const [method, setMethod] = useState<PaymentMethod>('promptpay');
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Common shipping / recipient fields
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Card fields
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Bank transfer slip
  const [slipDataUrl, setSlipDataUrl] = useState('');
  const [slipFileName, setSlipFileName] = useState('');

  // Reference seed for PromptPay preview
  const promptpayRef = useMemo(
    () => `PP-${new Date().getFullYear()}${Math.floor(1000 + (cartTotal % 8999))}`,
    [cartTotal],
  );
  const qrMatrix = useMemo(
    () => buildQrMatrix(`${promptpayRef}-${cartTotal}`),
    [promptpayRef, cartTotal],
  );

  useEffect(() => {
    if (!isCheckoutOpen) return;
    setError('');
    if (currentUser) {
      setRecipientName(currentUser.name);
      setRecipientPhone(currentUser.phone);
      setShippingAddress(currentUser.address);
      setPostalCode(currentUser.postalCode);
      setCardholderName(currentUser.name.toUpperCase());
    }
  }, [isCheckoutOpen, currentUser]);

  if (!isCheckoutOpen || !currentUser) return null;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      addToast(`คัดลอก ${text} แล้ว`);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      addToast(text, 'info');
    }
  };

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file, 700, 0.75);
      setSlipDataUrl(compressed);
      setSlipFileName(file.name);
      addToast('แนบสลิปโอนเงินเรียบร้อยแล้ว');
    } catch {
      setError('ไม่สามารถอ่านไฟล์สลิปได้ กรุณาเลือกไฟล์รูปภาพใหม่');
    }
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!recipientName.trim() || !recipientPhone.trim() || !shippingAddress.trim()) {
      setError('กรุณากรอกชื่อผู้รับ เบอร์โทร และที่อยู่จัดส่งให้ครบถ้วน');
      return;
    }

    let details: PaymentDetails = {
      method,
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      shippingAddress: shippingAddress.trim(),
      postalCode: postalCode.trim(),
    };

    if (method === 'promptpay') {
      details = { ...details, reference: promptpayRef };
    } else if (method === 'card') {
      const cleanCard = cardNumber.replace(/\D/g, '');
      if (cleanCard.length < 13) {
        setError('กรุณากรอกหมายเลขบัตรเครดิต/เดบิตตัวอย่างให้ครบถ้วน');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError('กรุณาระบุวันหมดอายุในรูปแบบ MM/YY');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setError('กรุณาระบุรหัส CVV 3–4 หลัก');
        return;
      }
      details = {
        ...details,
        cardLast4: cleanCard.slice(-4),
        cardholderName: cardholderName.trim() || recipientName.trim(),
      };
    } else if (method === 'bank_transfer') {
      details = {
        ...details,
        bankName: 'ธ.กสิกรไทย (KBank)',
        reference: `TRF-${Date.now().toString().slice(-6)}`,
        slipDataUrl: slipDataUrl || undefined,
        slipFileName: slipFileName || undefined,
      };
    } else if (method === 'cod') {
      if (!postalCode.trim()) {
        setError('กรุณาระบุรหัสไปรษณีย์สำหรับการจัดส่งแบบเก็บเงินปลายทาง');
        return;
      }
      details = {
        ...details,
        note: 'ชำระเงินสดกับพนักงานจัดส่งเมื่อได้รับสินค้า',
      };
    }

    const res = placeOnlineOrder(details);
    if (!res.ok) {
      setError(res.error ?? 'ไม่สามารถบันทึกคำสั่งซื้อได้');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in no-print"
      onClick={closeCheckout}
      role="dialog"
      aria-modal="true"
      aria-label="ชำระเงินคำสั่งซื้อ"
    >
      <form
        onSubmit={handleSubmit}
        className="relative grid w-full max-w-5xl max-h-[92vh] grid-cols-1 lg:grid-cols-12 overflow-y-auto bg-[#FAF9F7] border border-[#E2DFDA] animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeCheckout}
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center text-[#57534E] hover:text-[#1C1917]"
          aria-label="ปิดหน้าชำระเงิน"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Shipping & Payment Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 lg:border-r border-[#E2DFDA]">
          <div>
            <p className="text-xs text-[#78716C]">
              ขั้นตอนการชำระเงิน <span className="mx-1.5">·</span> สมาชิก {currentUser.name}
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium text-[#1C1917]">
              ข้อมูลจัดส่งและช่องทางการชำระเงิน
            </h2>
          </div>

          {error && (
            <div className="border border-[#A63A3A]/40 bg-[#FBF2F2] px-3.5 py-2.5 text-xs text-[#A63A3A]">
              {error}
            </div>
          )}

          {/* Shipping Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#1C1917]">1. ที่อยู่จัดส่ง</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#57534E] mb-1">ชื่อ-นามสกุลผู้รับ</label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#57534E] mb-1">เบอร์โทรศัพท์</label>
                <input
                  type="tel"
                  required
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-9">
                <label className="block text-xs text-[#57534E] mb-1">ที่อยู่จัดส่ง</label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="บ้านเลขที่ ซอย ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด"
                  className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs text-[#57534E] mb-1">รหัสไปรษณีย์</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="10110"
                  className="h-10 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 text-sm font-mono-num focus:border-[#A0714F] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3 pt-2 border-t border-[#E2DFDA]">
            <h3 className="text-xs font-semibold text-[#1C1917]">2. เลือกช่องทางชำระเงิน</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMethod(opt.id);
                      setError('');
                    }}
                    className={`flex flex-col items-start gap-1.5 border p-3 text-left transition-colors ${
                      active
                        ? 'border-[#A0714F] bg-[#F5EEE8]'
                        : 'border-[#E2DFDA] bg-[#FFFFFF] hover:border-[#A0714F]/60'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#A0714F]' : 'text-[#57534E]'}`} />
                    <span className="text-xs font-medium text-[#1C1917] leading-tight">
                      {opt.label}
                    </span>
                    <span className="text-[11px] text-[#78716C] leading-tight">{opt.sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Method-specific panels */}
            <div className="border border-[#E2DFDA] bg-[#FFFFFF] p-4 sm:p-5">
              {method === 'promptpay' && (
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div className="shrink-0 border border-[#E2DFDA] bg-[#FFFFFF] p-3">
                    <svg
                      viewBox="0 0 21 21"
                      className="h-32 w-32 text-[#1C1917]"
                      role="img"
                      aria-label="PromptPay QR Code ตัวอย่าง"
                    >
                      {qrMatrix.map((row, r) =>
                        row.map((cell, c) =>
                          cell ? (
                            <rect
                              key={`${r}-${c}`}
                              x={c}
                              y={r}
                              width="1"
                              height="1"
                              fill="currentColor"
                            />
                          ) : null,
                        ),
                      )}
                    </svg>
                    <p className="mt-1.5 text-center text-[10px] text-[#78716C]">
                      QR ตัวอย่างสำหรับทดสอบ
                    </p>
                  </div>
                  <div className="flex-1 space-y-2 text-xs text-[#57534E] w-full">
                    <p className="text-sm font-medium text-[#1C1917]">พร้อมเพย์ (PromptPay)</p>
                    <p>
                      ยอดที่ต้องชำระ:{' '}
                      <span className="font-mono-num font-semibold text-[#A0714F] text-sm">
                        {formatTHB(cartTotal)}
                      </span>
                    </p>
                    <p>
                      ชื่อบัญชี: <span className="text-[#1C1917]">บจก. ซินเทจ ออฟฟิเชียล (Cintage Official)</span>
                    </p>
                    <div className="flex items-center justify-between gap-2 border border-[#E2DFDA] bg-[#FAF9F7] px-3 py-2">
                      <span className="font-mono-num text-[#1C1917]">081-234-5678</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('0812345678', 'pp')}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A0714F]"
                      >
                        {copiedKey === 'pp' ? (
                          <>
                            <Check className="h-3 w-3" /> คัดลอกแล้ว
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> คัดลอก
                          </>
                        )}
                      </button>
                    </div>
                    <p className="font-mono-num text-[11px] text-[#78716C]">
                      เลขอ้างอิง: {promptpayRef}
                    </p>
                  </div>
                </div>
              )}

              {method === 'card' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[#1C1917]">ข้อมูลบัตร (โหมดตัวอย่าง)</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCardNumber('4242 4242 4242 4242');
                        setCardExpiry('12/29');
                        setCardCvv('123');
                      }}
                      className="text-[11px] text-[#A0714F] hover:underline"
                    >
                      กรอกเลขบัตรตัวอย่าง
                    </button>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#57534E] mb-1">ชื่อบนบัตร</label>
                    <input
                      type="text"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      className="h-9 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-sm focus:border-[#A0714F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#57534E] mb-1">หมายเลขบัตร</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                      placeholder="4242 4242 4242 4242"
                      className="h-9 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-sm font-mono-num focus:border-[#A0714F] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-[#57534E] mb-1">วันหมดอายุ</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                        placeholder="MM/YY"
                        className="h-9 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-sm font-mono-num focus:border-[#A0714F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#57534E] mb-1">CVV</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                        className="h-9 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-sm font-mono-num focus:border-[#A0714F] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {method === 'bank_transfer' && (
                <div className="space-y-3 text-xs text-[#57534E]">
                  <p className="text-sm font-medium text-[#1C1917]">โอนเงินเข้าบัญชีธนาคาร</p>
                  <div className="border border-[#E2DFDA] bg-[#FAF9F7] p-3 space-y-1">
                    <p>ธนาคารกสิกรไทย (KBank) · สาขาสุขุมวิท</p>
                    <p>ชื่อบัญชี: บจก. ซินเทจ ออฟฟิเชียล (Cintage Official)</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono-num text-sm font-semibold text-[#1C1917]">
                        148-2-90481-6
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('1482904816', 'bank')}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A0714F]"
                      >
                        {copiedKey === 'bank' ? (
                          <>
                            <Check className="h-3 w-3" /> คัดลอกแล้ว
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> คัดลอกเลขบัญชี
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="inline-flex h-9 items-center gap-2 border border-[#1C1917] px-3.5 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{slipFileName ? 'เปลี่ยนรูปสลิป' : 'แนบหลักฐานการโอน (ไม่บังคับ)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSlipUpload}
                        className="hidden"
                      />
                    </label>
                    {slipFileName && (
                      <span className="truncate text-[11px] text-[#1F6A52]">{slipFileName}</span>
                    )}
                  </div>
                  {slipDataUrl && (
                    <img
                      src={slipDataUrl}
                      alt="ตัวอย่างสลิปโอนเงิน"
                      className="h-28 w-auto border border-[#E2DFDA] object-contain bg-[#FAF9F7]"
                    />
                  )}
                </div>
              )}

              {method === 'cod' && (
                <div className="space-y-2 text-xs text-[#57534E] leading-relaxed">
                  <p className="text-sm font-medium text-[#1C1917]">เก็บเงินปลายทาง (COD)</p>
                  <p>
                    เจ้าหน้าที่จะจัดส่งพัสดุตามที่อยู่ด้านบน กรุณาเตรียมเงินสดหรือสแกนจ่ายกับพนักงานจำนวน{' '}
                    <span className="font-mono-num font-semibold text-[#A0714F]">
                      {formatTHB(cartTotal)}
                    </span>{' '}
                    เมื่อได้รับสินค้า (ไม่คิดค่าธรรมเนียมเพิ่ม)
                  </p>
                  <p className="text-[11px] text-[#78716C]">
                    * ใช้ข้อมูลชื่อผู้รับ เบอร์โทร และรหัสไปรษณีย์ที่ระบุไว้ด้านบนในการยืนยันพัสดุ
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 bg-[#F0EFED]/65 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#1C1917] pb-3 border-b border-[#E2DFDA]">
              สรุปรายการสั่งซื้อ ({cart.reduce((s, i) => s + i.quantity, 0)} ชิ้น)
            </h3>

            <ul className="divide-y divide-[#E2DFDA] my-2">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li
                    key={`${item.productId}-${item.size}`}
                    className="py-3 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#1C1917]">{product.name}</p>
                      <p className="text-[#78716C] mt-0.5">
                        ไซส์ {item.size} · จำนวน {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono-num text-[#1C1917] shrink-0">
                      {formatTHB(product.price * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="space-y-2 border-t border-[#E2DFDA] pt-4 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>ยอดรวมสินค้า</span>
                <span className="font-mono-num">{formatTHB(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-[#1F6A52]">
                  <span>ส่วนลด ({appliedPromo?.code})</span>
                  <span className="font-mono-num">-{formatTHB(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#57534E]">
                <span>ค่าจัดส่ง</span>
                <span className="font-mono-num">
                  {cartShippingFee === 0 ? 'ฟรี' : formatTHB(cartShippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E2DFDA] pt-3 text-base font-semibold text-[#1C1917]">
                <span>ยอดสุทธิทั้งสิ้น</span>
                <span className="font-mono-num text-lg">{formatTHB(cartTotal)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-2.5">
            <button
              type="submit"
              className="w-full h-12 bg-[#A0714F] text-sm font-medium text-white hover:bg-[#885C3C] transition-colors"
            >
              ยืนยันคำสั่งซื้อ · {formatTHB(cartTotal)}
            </button>
            <button
              type="button"
              onClick={closeCheckout}
              className="w-full h-10 border border-[#E2DFDA] bg-[#FFFFFF] text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
            >
              ย้อนกลับ
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
