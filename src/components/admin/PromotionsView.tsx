import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PromoDiscountType, Promotion } from '../../types/store';
import { formatDateTH, formatTHB } from '../../utils/format';

interface PromoFormState {
  id?: string;
  code: string;
  description: string;
  discountType: PromoDiscountType;
  value: number;
  minSpend: number;
  validUntil: string;
  active: boolean;
}

const EMPTY_PROMO: PromoFormState = {
  code: '',
  description: '',
  discountType: 'percent',
  value: 10,
  minSpend: 1000,
  validUntil: '2027-06-30',
  active: true,
};

export function PromotionsView() {
  const { promotions, savePromotion, deletePromotion, togglePromotionActive, addToast } =
    useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<PromoFormState>(EMPTY_PROMO);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openEdit = (p: Promotion) => {
    setForm({
      id: p.id,
      code: p.code,
      description: p.description,
      discountType: p.discountType,
      value: p.value,
      minSpend: p.minSpend,
      validUntil: p.validUntil ?? '',
      active: p.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = savePromotion({
      id: form.id,
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || 'ส่วนลดพิเศษจากร้าน Cintage Official',
      discountType: form.discountType,
      value: Math.max(1, Number(form.value) || 0),
      minSpend: Math.max(0, Number(form.minSpend) || 0),
      validUntil: form.validUntil || undefined,
      active: form.active,
    });
    if (!res.ok) {
      addToast(res.error ?? 'ไม่สามารถบันทึกโปรโมชั่นได้', 'error');
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-[#1C1917]">จัดการโปรโมชั่นและโค้ดส่วนลด</h2>
          <p className="text-xs text-[#78716C]">
            โค้ดที่เปิดใช้งานจะเชื่อมต่อไปยังตะกร้าสินค้าหน้าร้านและเครื่อง POS ทันที
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_PROMO);
            setModalOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 bg-[#A0714F] px-5 text-xs font-medium text-white hover:bg-[#885C3C] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>เพิ่มโปรโมชั่น</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
            <tr>
              <th className="py-3 px-4 font-medium">รหัสโค้ด</th>
              <th className="py-3 px-4 font-medium">รายละเอียด</th>
              <th className="py-3 px-4 font-medium text-right">ส่วนลด</th>
              <th className="py-3 px-4 font-medium text-right">ยอดขั้นต่ำ</th>
              <th className="py-3 px-4 font-medium">หมดเขต</th>
              <th className="py-3 px-4 font-medium">สถานะ</th>
              <th className="py-3 px-4 font-medium text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DFDA]">
            {promotions.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#78716C]">
                  ยังไม่มีโปรโมชั่นในระบบ
                </td>
              </tr>
            ) : (
              promotions.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F7]">
                  <td className="py-3 px-4 font-mono-num font-semibold text-[#1C1917]">
                    {p.code}
                  </td>
                  <td className="py-3 px-4 text-[#57534E]">{p.description}</td>
                  <td className="py-3 px-4 text-right font-mono-num font-medium text-[#A0714F]">
                    {p.discountType === 'percent' ? `${p.value}%` : formatTHB(p.value)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1C1917]">
                    {formatTHB(p.minSpend)}
                  </td>
                  <td className="py-3 px-4 text-[#57534E]">{formatDateTH(p.validUntil)}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => togglePromotionActive(p.id)}
                      className={`text-xs font-medium underline underline-offset-4 ${
                        p.active ? 'text-[#1F6A52]' : 'text-[#78716C]'
                      }`}
                    >
                      {p.active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {confirmDeleteId === p.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deletePromotion(p.id);
                            setConfirmDeleteId(null);
                          }}
                          className="bg-[#A63A3A] px-2.5 py-1 text-[11px] text-white"
                        >
                          ยืนยันลบ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="border border-[#E2DFDA] px-2 py-1 text-[11px]"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex h-8 items-center gap-1 border border-[#E2DFDA] px-2.5 hover:border-[#A0714F]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#E2DFDA] text-[#57534E] hover:border-[#A63A3A] hover:text-[#A63A3A]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            className="relative w-full max-w-md bg-[#FAF9F7] border border-[#E2DFDA] p-6 space-y-4 animate-modal-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2DFDA] pb-3">
              <h3 className="text-base font-semibold text-[#1C1917]">
                {form.id ? 'แก้ไขโปรโมชั่น' : 'เพิ่มโปรโมชั่นใหม่'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#57534E]" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#57534E] mb-1">รหัสโปรโมชั่น</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="เช่น SAVE200"
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num uppercase focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">รายละเอียดโปรโมชั่น</label>
                <input
                  type="text"
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="เช่น ส่วนลดพิเศษต้อนรับคอลเลกชันใหม่"
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#57534E] mb-1">ประเภทส่วนลด</label>
                  <select
                    value={form.discountType}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        discountType: e.target.value as PromoDiscountType,
                      }))
                    }
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-2.5 focus:border-[#A0714F] focus:outline-none"
                  >
                    <option value="percent">เปอร์เซ็นต์ (%)</option>
                    <option value="fixed">จำนวนเงิน (บาท)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#57534E] mb-1">
                    มูลค่า ({form.discountType === 'percent' ? '%' : 'บาท'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={form.discountType === 'percent' ? 100 : undefined}
                    required
                    value={form.value}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, value: Number(e.target.value) }))
                    }
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#57534E] mb-1">ยอดซื้อขั้นต่ำ (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.minSpend}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, minSpend: Number(e.target.value) }))
                    }
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#57534E] mb-1">วันที่หมดเขต</label>
                  <input
                    type="date"
                    value={form.validUntil}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, validUntil: e.target.value }))
                    }
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-2.5 focus:border-[#A0714F] focus:outline-none"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                  className="accent-[#A0714F]"
                />
                <span>เปิดใช้งานโค้ดนี้ทันที</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E2DFDA] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 border border-[#E2DFDA] bg-[#FFFFFF] px-4 text-xs text-[#57534E]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-9 bg-[#A0714F] px-5 text-xs font-medium text-white hover:bg-[#885C3C]"
              >
                บันทึกโปรโมชั่น
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
