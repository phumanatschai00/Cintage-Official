import { Check, Printer, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDateTimeTH,
  formatTHB,
  getOrderStatusLabel,
  getPaymentMethodLabel,
} from '../utils/format';

export function ReceiptModal() {
  const { receiptOrder, closeReceipt } = useStore();

  if (!receiptOrder) return null;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/45 p-4 animate-fade-in"
      onClick={closeReceipt}
      role="dialog"
      aria-modal="true"
      aria-label={`ใบเสร็จ ${receiptOrder.orderNumber}`}
    >
      <div
        className="printable-receipt relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#FFFFFF] border border-[#E2DFDA] p-6 sm:p-8 animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeReceipt}
          className="no-print absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center text-[#57534E] hover:text-[#1C1917]"
          aria-label="ปิดใบเสร็จ"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center border-b border-[#E2DFDA] pb-5">
          <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center border border-[#1F6A52] text-[#1F6A52]">
            <Check className="h-5 w-5" />
          </div>
          <p className="font-display text-2xl font-semibold text-[#1C1917]">Cintage Official</p>
          <p className="text-xs text-[#78716C] mt-0.5">
            ใบเสร็จรับเงิน / สรุปคำสั่งซื้อ ({receiptOrder.channel === 'pos' ? 'หน้าร้าน POS' : 'ออนไลน์'})
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-y-2 text-xs">
          <span className="text-[#78716C]">เลขที่ใบเสร็จ</span>
          <span className="font-mono-num text-right font-semibold text-[#1C1917]">
            {receiptOrder.orderNumber}
          </span>
          <span className="text-[#78716C]">วันที่ทำรายการ</span>
          <span className="text-right text-[#1C1917]">
            {formatDateTimeTH(receiptOrder.createdAt)}
          </span>
          <span className="text-[#78716C]">ลูกค้า</span>
          <span className="text-right text-[#1C1917]">{receiptOrder.customerName}</span>
          <span className="text-[#78716C]">ช่องทางชำระเงิน</span>
          <span className="text-right text-[#1C1917]">
            {getPaymentMethodLabel(receiptOrder.payment.method)}
          </span>
          {receiptOrder.payment.cardLast4 && (
            <>
              <span className="text-[#78716C]">บัตรที่ใช้ชำระ</span>
              <span className="font-mono-num text-right text-[#1C1917]">
                •••• {receiptOrder.payment.cardLast4}
              </span>
            </>
          )}
          {receiptOrder.payment.reference && (
            <>
              <span className="text-[#78716C]">เลขอ้างอิง</span>
              <span className="font-mono-num text-right text-[#1C1917]">
                {receiptOrder.payment.reference}
              </span>
            </>
          )}
          <span className="text-[#78716C]">สถานะ</span>
          <span className="text-right font-medium text-[#1F6A52]">
            {getOrderStatusLabel(receiptOrder.status)}
          </span>
        </div>

        {receiptOrder.payment.shippingAddress && (
          <div className="mt-4 border-t border-[#E2DFDA] pt-3 text-xs text-[#57534E]">
            <span className="font-medium text-[#1C1917]">ที่อยู่จัดส่ง: </span>
            {receiptOrder.payment.shippingAddress}{' '}
            {receiptOrder.payment.postalCode ?? ''}
          </div>
        )}

        <div className="mt-5 border-t border-b border-[#E2DFDA] py-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#78716C] border-b border-[#E2DFDA]">
                <th className="py-2 text-left font-normal">รายการสินค้า</th>
                <th className="py-2 text-center font-normal">จำนวน</th>
                <th className="py-2 text-right font-normal">รวม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DFDA]/60">
              {receiptOrder.items.map((item, idx) => (
                <tr key={`${item.productId}-${item.size}-${idx}`}>
                  <td className="py-2.5 pr-2">
                    <p className="font-medium text-[#1C1917]">{item.name}</p>
                    <p className="text-[11px] text-[#78716C]">
                      ไซส์ {item.size} · {formatTHB(item.unitPrice)}
                    </p>
                  </td>
                  <td className="py-2.5 text-center font-mono-num text-[#1C1917]">
                    {item.quantity}
                  </td>
                  <td className="py-2.5 text-right font-mono-num text-[#1C1917]">
                    {formatTHB(item.unitPrice * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-1.5 text-xs">
          <div className="flex justify-between text-[#57534E]">
            <span>ยอดรวมสินค้า</span>
            <span className="font-mono-num">{formatTHB(receiptOrder.subtotal)}</span>
          </div>
          {receiptOrder.discount > 0 && (
            <div className="flex justify-between text-[#1F6A52]">
              <span>
                ส่วนลด {receiptOrder.promoCode ? `(${receiptOrder.promoCode})` : ''}
              </span>
              <span className="font-mono-num">-{formatTHB(receiptOrder.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#57534E]">
            <span>ค่าจัดส่ง</span>
            <span className="font-mono-num">
              {receiptOrder.shippingFee === 0 ? 'ฟรี' : formatTHB(receiptOrder.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#E2DFDA] text-base font-semibold text-[#1C1917]">
            <span>ยอดสุทธิทั้งสิ้น</span>
            <span className="font-mono-num">{formatTHB(receiptOrder.total)}</span>
          </div>
        </div>

        {receiptOrder.payment.slipDataUrl && (
          <div className="mt-4 border-t border-[#E2DFDA] pt-3">
            <p className="text-[11px] text-[#78716C] mb-2">หลักฐานการโอนที่แนบ</p>
            <img
              src={receiptOrder.payment.slipDataUrl}
              alt="สลิปโอนเงิน"
              className="h-28 w-auto border border-[#E2DFDA] object-contain"
            />
          </div>
        )}

        <div className="no-print mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 border border-[#1C1917] text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>พิมพ์ใบเสร็จ</span>
          </button>
          <button
            type="button"
            onClick={closeReceipt}
            className="flex-1 h-10 bg-[#A0714F] text-xs font-medium text-white hover:bg-[#885C3C] transition-colors"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
}
