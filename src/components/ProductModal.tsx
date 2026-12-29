import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CARE_INSTRUCTIONS, STORE_POLICIES } from '../data/seed';
import { SizeKey, SIZES } from '../types/store';
import { formatTHB, getAvailableSizes } from '../utils/format';
import { ProductImage } from './ProductImage';

export function ProductModal() {
  const { products, selectedProductId, closeProductModal, addToCart, setCartOpen } = useStore();
  const product = products.find((p) => p.id === selectedProductId) ?? null;

  const [selectedSize, setSelectedSize] = useState<SizeKey>('S');
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [infoTab, setInfoTab] = useState<'size' | 'care' | 'policy'>('size');

  useEffect(() => {
    if (!product) return;
    const avail = getAvailableSizes(product);
    setSelectedSize(avail.includes('S') ? 'S' : avail[0] ?? 'S');
    setQuantity(1);
    setActiveImageIdx(0);
    setInfoTab('size');
  }, [product]);

  if (!product) return null;

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ url: product.imageUrl, label: product.name, crop: product.imageCrop }];

  const currentMedia = gallery[activeImageIdx] ?? gallery[0];
  const stockForSize = product.stock[selectedSize] ?? 0;

  const handleAdd = () => {
    if (addToCart(product.id, selectedSize, quantity)) {
      closeProductModal();
      setCartOpen(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
      onClick={closeProductModal}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative grid w-full max-w-5xl max-h-[92vh] grid-cols-1 md:grid-cols-12 overflow-y-auto bg-[#FAF9F7] border border-[#E2DFDA] animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeProductModal}
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center bg-[#FFFFFF]/90 border border-[#E2DFDA] text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Gallery */}
        <div className="md:col-span-5 bg-[#FFFFFF] border-b md:border-b-0 md:border-r border-[#E2DFDA] flex flex-col">
          <ProductImage
            src={currentMedia.url}
            alt={currentMedia.label}
            crop={currentMedia.crop ?? 'center'}
            className="aspect-square w-full"
          />
          {gallery.length > 1 && (
            <div className="flex items-center gap-2 p-3 border-t border-[#E2DFDA] overflow-x-auto">
              {gallery.map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`h-16 w-16 shrink-0 border transition-colors ${
                    idx === activeImageIdx
                      ? 'border-[#A0714F]'
                      : 'border-[#E2DFDA] opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`ดูภาพที่ ${idx + 1}: ${item.label}`}
                >
                  <ProductImage
                    src={item.url}
                    alt={item.label}
                    crop={item.crop ?? 'center'}
                    className="h-full w-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module + Specs/Size/Care Tabs */}
        <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs text-[#78716C]">
              Cintage (ซินเทจ) <span className="mx-1.5">·</span> {product.sku}{' '}
              <span className="mx-1.5">·</span> พร้อมส่งจากกรุงเทพมหานคร
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-medium leading-tight text-[#1C1917]">
              {product.name}
            </h2>
            <p className="mt-1 text-xs text-[#78716C]">
              {product.nameEn} <span className="mx-1">·</span> {product.colorLabel}
            </p>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-mono-num text-2xl font-semibold text-[#1C1917]">
                {formatTHB(product.price)}
              </span>
              <span className="text-xs text-[#78716C]">ไซส์ S และ M</span>
            </div>

            <p className="mt-4 text-sm leading-[1.7] text-[#57534E]">{product.description}</p>

            {/* Size selector (S & M) */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#1C1917]">เลือกไซส์</span>
                <span className="text-[#57534E] tabular-nums">
                  {stockForSize > 0
                    ? `คงเหลือ ${stockForSize} ตัว`
                    : 'ไซส์นี้หมดชั่วคราว'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {SIZES.map((size) => {
                  const s = product.stock[size] ?? 0;
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={s === 0}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`h-11 border text-sm font-medium transition-colors tabular-nums ${
                        active
                          ? 'border-[#1C1917] bg-[#1C1917] text-white'
                          : s === 0
                            ? 'border-[#E2DFDA] bg-[#F0EFED] text-[#A8A29E] line-through cursor-not-allowed'
                            : 'border-[#E2DFDA] bg-[#FFFFFF] text-[#1C1917] hover:border-[#A0714F]'
                      }`}
                    >
                      ไซส์ {size} {s > 0 ? `(${s})` : '(หมด)'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity stepper */}
            <div className="mt-4 flex items-center gap-4">
              <span className="text-xs font-medium text-[#1C1917]">จำนวน</span>
              <div className="inline-flex items-center border border-[#E2DFDA] bg-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F0EFED]"
                  aria-label="ลดจำนวน"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-num w-10 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stockForSize), q + 1))}
                  className="h-9 w-9 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F0EFED]"
                  aria-label="เพิ่มจำนวน"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Info Tabs: Size Chart / Care / Policy */}
            <div className="mt-6 border-t border-[#E2DFDA] pt-4">
              <div className="flex items-center gap-1 bg-[#F0EFED] p-1 mb-3">
                <button
                  type="button"
                  onClick={() => setInfoTab('size')}
                  className={`flex-1 py-1.5 text-xs font-medium transition-colors ${
                    infoTab === 'size' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#57534E]'
                  }`}
                >
                  ตารางไซส์ (นิ้ว)
                </button>
                <button
                  type="button"
                  onClick={() => setInfoTab('care')}
                  className={`flex-1 py-1.5 text-xs font-medium transition-colors ${
                    infoTab === 'care' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#57534E]'
                  }`}
                >
                  วิธีดูแลเสื้อ
                </button>
                <button
                  type="button"
                  onClick={() => setInfoTab('policy')}
                  className={`flex-1 py-1.5 text-xs font-medium transition-colors ${
                    infoTab === 'policy' ? 'bg-[#FFFFFF] text-[#1C1917]' : 'text-[#57534E]'
                  }`}
                >
                  เงื่อนไขร้าน
                </button>
              </div>

              {infoTab === 'size' && (
                <div>
                  {product.sizeChart && product.sizeChart.length > 0 ? (
                    <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
                      <table className="w-full min-w-[420px] text-center text-[11px]">
                        <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
                          <tr>
                            <th className="py-2 px-2 font-medium">ไซส์</th>
                            <th className="py-2 px-2 font-medium">อก</th>
                            <th className="py-2 px-2 font-medium">ไหล่</th>
                            <th className="py-2 px-2 font-medium">ยาว</th>
                            <th className="py-2 px-2 font-medium">ต้นแขน</th>
                            <th className="py-2 px-2 font-medium">แขนยาว</th>
                            <th className="py-2 px-2 font-medium">ปลายแขน</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2DFDA] font-mono-num">
                          {product.sizeChart.map((row) => (
                            <tr key={row.size}>
                              <td className="py-2 px-2 font-semibold">{row.size}</td>
                              <td className="py-2 px-2">{row.chest}</td>
                              <td className="py-2 px-2">{row.shoulder}</td>
                              <td className="py-2 px-2">{row.length}</td>
                              <td className="py-2 px-2">{row.upperArm}</td>
                              <td className="py-2 px-2">{row.sleeveLength}</td>
                              <td className="py-2 px-2">{row.cuffOpening}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-[#57534E]">ไซส์ S และ M มาตรฐานร้าน</p>
                  )}
                  <p className="mt-2 text-[11px] text-[#78716C]">{product.fabricNote}</p>
                </div>
              )}

              {infoTab === 'care' && (
                <ul className="space-y-1.5 text-xs text-[#57534E] leading-relaxed">
                  {CARE_INSTRUCTIONS.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}

              {infoTab === 'policy' && (
                <ul className="space-y-1.5 text-xs text-[#57534E] leading-relaxed list-disc pl-4 max-h-40 overflow-y-auto">
                  {STORE_POLICIES.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E2DFDA]">
            <button
              type="button"
              disabled={stockForSize === 0}
              onClick={handleAdd}
              className="w-full h-12 inline-flex items-center justify-center gap-2.5 bg-[#A0714F] text-sm font-medium text-white transition-colors hover:bg-[#885C3C] disabled:bg-[#E2DFDA] disabled:text-[#78716C]"
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.75]" />
              <span>
                {stockForSize > 0
                  ? `เพิ่มลงตะกร้า · ${formatTHB(product.price * quantity)}`
                  : 'สินค้าหมดชั่วคราว'}
              </span>
            </button>
            <p className="mt-2 text-center text-[11px] text-[#78716C]">
              กดสั่งแล้วแนะนำชำระเงินทันทีเพื่อรักษาสิทธิ์ · อัดวิดีโอตอนแกะพัสดุทุกครั้ง
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
