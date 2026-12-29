import { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ImageCropPreset, Product, SIZES, SizeKey } from '../../types/store';
import { formatTHB, getTotalStock, readAndCompressImage } from '../../utils/format';
import { ProductImage } from '../ProductImage';

interface ProductFormState {
  id?: string;
  sku: string;
  name: string;
  nameEn: string;
  category: string;
  colorLabel: string;
  price: number;
  compareAtPrice: string;
  tag: string;
  description: string;
  fabricNote: string;
  careNote: string;
  imageUrl: string;
  imageCrop: ImageCropPreset;
  stock: Record<SizeKey, number>;
  active: boolean;
}

const EMPTY_FORM: ProductFormState = {
  sku: '',
  name: '',
  nameEn: '',
  category: 'คาร์ดิแกนซิปหน้า',
  colorLabel: '',
  price: 990,
  compareAtPrice: '',
  tag: '',
  description: '',
  fabricNote: '',
  careNote: '',
  imageUrl: '/assets/aistudio/th-11134201-81zth-msu5ivbj99mp7b_1d9edf32.webp',
  imageCrop: 'top',
  stock: { S: 5, M: 5 },
  active: true,
};

export function ProductsView() {
  const { products, saveProduct, deleteProduct, addToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      sku: `CT2245-${String(products.length + 1).padStart(2, '0')}`,
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      sku: p.sku,
      name: p.name,
      nameEn: p.nameEn,
      category: p.category,
      colorLabel: p.colorLabel,
      price: p.price,
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      tag: p.tag ?? '',
      description: p.description,
      fabricNote: p.fabricNote,
      careNote: p.careNote,
      imageUrl: p.imageUrl,
      imageCrop: p.imageCrop ?? 'center',
      stock: { ...p.stock },
      active: p.active,
    });
    setModalOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file, 850, 0.8);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl, imageCrop: 'center' }));
      addToast('อัปโหลดรูปสินค้าเรียบร้อย');
    } catch {
      addToast('ไม่สามารถอ่านไฟล์ภาพได้', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('กรุณาระบุชื่อสินค้า', 'error');
      return;
    }
    saveProduct({
      id: form.id,
      sku: form.sku.trim() || `ML-${Date.now().toString().slice(-4)}`,
      name: form.name.trim(),
      nameEn: form.nameEn.trim() || form.name.trim(),
      category: form.category.trim() || 'Apparel',
      colorLabel: form.colorLabel.trim() || 'Signature',
      price: Math.max(0, Number(form.price) || 0),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      tag: form.tag.trim() || undefined,
      description: form.description.trim(),
      fabricNote: form.fabricNote.trim() || 'ผ้าคัดเกรดพิเศษ',
      careNote: form.careNote.trim() || 'ซักมือด้วยน้ำเย็น',
      imageUrl: form.imageUrl.trim(),
      imageCrop: form.imageCrop,
      stock: {
        S: Math.max(0, Number(form.stock.S) || 0),
        M: Math.max(0, Number(form.stock.M) || 0),
      },
      active: form.active,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-[#1C1917]">จัดการสินค้า ราคา และจำนวนสต็อก</h2>
          <p className="text-xs text-[#78716C]">
            แก้ไขราคา สต็อกแยกไซส์ หรืออัปโหลดเปลี่ยนรูปเสื้อจริงได้ทันที
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center justify-center gap-2 bg-[#A0714F] px-5 text-xs font-medium text-white hover:bg-[#885C3C] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>เพิ่มสินค้าใหม่</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
            <tr>
              <th className="py-3 px-4 font-medium">สินค้า</th>
              <th className="py-3 px-4 font-medium">หมวด / สี</th>
              <th className="py-3 px-4 font-medium text-right">ราคา</th>
              <th className="py-3 px-4 font-medium text-center">สต็อก (S / M)</th>
              <th className="py-3 px-4 font-medium">สถานะ</th>
              <th className="py-3 px-4 font-medium text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DFDA]">
            {products.map((p) => {
              const total = getTotalStock(p);
              return (
                <tr key={p.id} className="hover:bg-[#FAF9F7]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <ProductImage
                        src={p.imageUrl}
                        alt={p.name}
                        crop={p.imageCrop ?? 'center'}
                        className="h-14 w-11 shrink-0 border border-[#E2DFDA]"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-[#1C1917]">{p.name}</p>
                        <p className="font-mono-num text-[11px] text-[#78716C]">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#57534E]">
                    <p>{p.category}</p>
                    <p className="text-[11px] text-[#78716C]">{p.colorLabel}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num font-medium text-[#1C1917]">
                    {formatTHB(p.price)}
                  </td>
                  <td className="py-3 px-4 text-center font-mono-num">
                    <span className="text-[#1C1917]">
                      {p.stock.S} / {p.stock.M}
                    </span>
                    <p className="text-[11px] text-[#78716C]">รวม {total} ตัว</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className={p.active ? 'text-[#1F6A52] font-medium' : 'text-[#78716C]'}>
                      {p.active ? 'เปิดขาย' : 'ปิดซ่อน'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {confirmDeleteId === p.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteProduct(p.id);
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
                          aria-label={`ลบ ${p.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#FAF9F7] border border-[#E2DFDA] p-6 sm:p-8 space-y-5 animate-modal-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2DFDA] pb-3">
              <h3 className="text-base font-semibold text-[#1C1917]">
                {form.id ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#57534E] hover:text-[#1C1917]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Image editor */}
            <div className="flex flex-col sm:flex-row gap-4 border border-[#E2DFDA] bg-[#FFFFFF] p-4">
              <ProductImage
                src={form.imageUrl}
                alt={form.name || 'ตัวอย่างรูปสินค้า'}
                crop={form.imageCrop}
                className="h-36 w-28 shrink-0 border border-[#E2DFDA]"
              />
              <div className="flex-1 space-y-2.5 text-xs">
                <label className="block font-medium text-[#1C1917]">รูปภาพสินค้า</label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-9 items-center gap-1.5 border border-[#1C1917] px-3 font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>อัปโหลดรูปจากเครื่อง</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="hidden"
                    />
                  </label>
                  <select
                    value={form.imageCrop}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        imageCrop: e.target.value as ImageCropPreset,
                      }))
                    }
                    className="h-9 border border-[#E2DFDA] bg-[#FAF9F7] px-2.5"
                  >
                    <option value="center">จัดกรอบกลาง</option>
                    <option value="top">จัดกรอบชิดบน</option>
                    <option value="mint">โฟกัสคาร์ดิแกนซ้าย</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="หรือวาง URL / เส้นทางรูปภาพ"
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-3 text-xs focus:border-[#A0714F] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#57534E] mb-1">ชื่อสินค้า (ภาษาไทย)</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">ชื่อภาษาอังกฤษ</label>
                <input
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm((prev) => ({ ...prev, nameEn: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">รหัสสินค้า (SKU)</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">โทนสี / รายละเอียดสี</label>
                <input
                  type="text"
                  value={form.colorLabel}
                  onChange={(e) => setForm((prev) => ({ ...prev, colorLabel: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">ราคาขาย (บาท)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, price: Number(e.target.value) }))
                  }
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">ราคาเต็มก่อนลด (ไม่บังคับ)</label>
                <input
                  type="number"
                  min={0}
                  value={form.compareAtPrice}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, compareAtPrice: e.target.value }))
                  }
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">หมวดหมู่</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">ป้ายกำกับสั้น (เช่น New Arrival)</label>
                <input
                  type="text"
                  value={form.tag}
                  onChange={(e) => setForm((prev) => ({ ...prev, tag: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
            </div>

            {/* Per-size stock */}
            <div className="text-xs">
              <label className="block text-[#57534E] mb-1.5 font-medium">จำนวนสต็อกแยกตามไซส์</label>
              <div className="grid grid-cols-2 gap-3">
                {SIZES.map((size) => (
                  <div key={size} className="border border-[#E2DFDA] bg-[#FFFFFF] p-2">
                    <span className="block text-[11px] text-[#78716C] mb-1">ไซส์ {size}</span>
                    <input
                      type="number"
                      min={0}
                      value={form.stock[size]}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          stock: { ...prev.stock, [size]: Number(e.target.value) },
                        }))
                      }
                      className="h-8 w-full border border-[#E2DFDA] bg-[#FAF9F7] px-2 font-mono-num focus:border-[#A0714F] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#57534E] mb-1">คำอธิบายสินค้า</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 py-2 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                  className="accent-[#A0714F]"
                />
                <span className="text-[#1C1917]">เปิดแสดงและจำหน่ายบนหน้าร้าน</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E2DFDA] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 border border-[#E2DFDA] bg-[#FFFFFF] px-5 text-xs text-[#57534E]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-10 bg-[#A0714F] px-6 text-xs font-medium text-white hover:bg-[#885C3C]"
              >
                บันทึกสินค้า
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
