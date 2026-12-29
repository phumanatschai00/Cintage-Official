import { ArrowRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  CARE_INSTRUCTIONS,
  COLLECTION_NAME,
  DOLLY_SIZE_CHART,
  FREE_SHIPPING_THRESHOLD,
  HERO_IMAGE_URL,
  PRODUCT_SPECS,
  SIZE_CHART_IMAGE_URL,
  STORE_POLICIES,
  ZIP_SIZE_CHART,
} from '../data/seed';
import { formatTHB, getAvailableSizes, getTotalStock } from '../utils/format';
import { ProductImage } from './ProductImage';

export function Storefront() {
  const {
    products,
    promotions,
    openProductModal,
    addToCart,
    setCartOpen,
    setActiveView,
    openAuthModal,
    currentUser,
    addToast,
  } = useStore();

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ทั้งหมด');

  const activeProducts = products.filter((p) => p.active);
  const categories = ['ทั้งหมด', ...Array.from(new Set(activeProducts.map((p) => p.category)))];
  const visibleProducts =
    selectedCategory === 'ทั้งหมด'
      ? activeProducts
      : activeProducts.filter((p) => p.category === selectedCategory);

  const activePromotions = promotions.filter((p) => p.active);

  const handleQuickAdd = (productId: string) => {
    const product = activeProducts.find((p) => p.id === productId);
    if (!product) return;
    const avail = getAvailableSizes(product);
    if (avail.length === 0) {
      addToast('สินค้านี้หมดชั่วคราว', 'info');
      return;
    }
    const defaultSize = avail.includes('S') ? 'S' : avail[0];
    const ok = addToCart(product.id, defaultSize, 1);
    if (ok) {
      setCartOpen(true);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      addToast(`คัดลอกรหัส ${code} แล้ว`);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      addToast(`รหัสส่วนลด: ${code}`, 'info');
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F7]">
      {/* Section 1: Hero Campaign */}
      <section id="hero" className="border-b border-[#E2DFDA]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:col-span-6 lg:px-12 lg:py-16">
            <p className="text-xs tracking-wide text-[#78716C] mb-4">
              Cintage (ซินเทจ) <span className="mx-1.5">·</span> สินค้าพร้อมส่งจากกรุงเทพมหานคร
            </p>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.1] tracking-tight text-[#1C1917] [text-wrap:balance]">
              {COLLECTION_NAME}
            </h1>
            <p className="mt-4 font-mono-num text-2xl font-semibold text-[#A0714F]">
              ฿990 <span className="font-sans text-sm font-normal text-[#57534E]">· ไซส์ S และ M</span>
            </p>
            <p className="mt-4 max-w-lg text-[15px] leading-[1.75] text-[#57534E]">
              คอลเลกชันคาร์ดิแกนไหมพรมรุ่นพิเศษ ครบทั้ง 4 สี — Candy Mint, Pink Sugar, Creamy Tiny
              และ Dolly Button (กระดุมสุ่มสี/ลาย) เลือกชมและหยิบลงตะกร้าได้อิสระ
              สมัครสมาชิกเพียงครั้งเดียวเมื่อพร้อมชำระเงินจริง
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex h-12 items-center gap-2.5 bg-[#A0714F] px-7 text-sm font-medium text-white transition-colors hover:bg-[#885C3C] whitespace-nowrap shrink-0"
              >
                <span>เลือกชมทั้ง 4 สี</span>
                <ArrowRight className="h-4 w-4 stroke-[1.75]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('details')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex h-12 items-center border-b border-[#1C1917] px-1 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#A0714F] hover:text-[#A0714F] whitespace-nowrap shrink-0"
              >
                ดูตารางไซส์และเงื่อนไขร้าน
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E2DFDA] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#57534E]">
              <span>จัดส่งฟรีเมื่อครบ {formatTHB(FREE_SHIPPING_THRESHOLD)}</span>
              <span aria-hidden="true">·</span>
              <span>ชำระเงินได้ 4 ช่องทาง</span>
              <span aria-hidden="true">·</span>
              <span>ส่งจากกรุงเทพมหานคร</span>
            </div>
          </div>

          <div className="relative bg-[#FFFFFF] lg:col-span-6 lg:border-l border-[#E2DFDA] flex items-center justify-center p-4 sm:p-6">
            <ProductImage
              src={HERO_IMAGE_URL}
              alt="Pollypocket Cintage♡ CT2245 Cardigan รวม 4 สี"
              crop="center"
              className="aspect-square w-full max-w-xl border border-[#E2DFDA]"
            />
          </div>
        </div>
      </section>

      {/* Section 2: 4 Color Product Cards */}
      <section id="collection" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between pb-7 border-b border-[#E2DFDA]">
          <div>
            <p className="text-xs text-[#78716C] mb-2">
              เสื้อผ้าแฟชั่นผู้หญิง › เสื้อนอกผู้หญิง › สเว็ตเตอร์และคาร์ดิแกนผู้หญิง
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1C1917]">
              คอลเลกชันครบ {activeProducts.length} สี · ราคา 990 บาท
            </h2>
          </div>

          {categories.length > 2 && (
            <div className="flex items-center gap-1 bg-[#F0EFED] p-1 self-start md:self-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#FFFFFF] text-[#1C1917]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => {
            const totalStock = getTotalStock(product);
            const availableSizes = getAvailableSizes(product);
            return (
              <article
                key={product.id}
                className="group flex h-full flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => openProductModal(product.id)}
                  className="block w-full text-left overflow-hidden border border-[#E2DFDA] bg-[#FFFFFF]"
                >
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    crop={product.imageCrop ?? 'top'}
                    className="aspect-square w-full"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                </button>

                <div className="mt-3.5 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
                    <span className="truncate">{product.category}</span>
                    {product.tag && (
                      <span className="whitespace-nowrap shrink-0 text-[#A0714F] font-medium">
                        {product.tag}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openProductModal(product.id)}
                    className="mt-1 text-left text-[15px] font-medium text-[#1C1917] leading-snug transition-colors hover:text-[#A0714F]"
                  >
                    {product.name}
                  </button>

                  <p className="mt-2 font-mono-num text-base font-semibold text-[#1C1917]">
                    {formatTHB(product.price)}
                  </p>

                  <div className="mt-3 pt-3 border-t border-[#E2DFDA] flex items-center justify-between gap-2 mt-auto">
                    <span className="text-[11px] text-[#57534E] tabular-nums">
                      {totalStock > 0
                        ? `ไซส์ ${availableSizes.join(' / ')} · เหลือ ${totalStock}`
                        : 'สินค้าหมด'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openProductModal(product.id)}
                        className="px-2 py-1.5 text-xs text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap"
                      >
                        รายละเอียด
                      </button>
                      <button
                        type="button"
                        disabled={totalStock === 0}
                        onClick={() => handleQuickAdd(product.id)}
                        className="bg-[#1C1917] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#A0714F] disabled:bg-[#E2DFDA] disabled:text-[#78716C] whitespace-nowrap"
                      >
                        เพิ่มลงตะกร้า
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Specifications, Official Size Chart, Care & Policies */}
      <section id="details" className="border-t border-b border-[#E2DFDA] bg-[#F0EFED]/65">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20 space-y-14">
          {/* Size Chart split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E2DFDA] p-4">
              <ProductImage
                src={SIZE_CHART_IMAGE_URL}
                alt="ตารางไซส์ Pollypocket Cintage♡ CT2245 Cardigan"
                crop="center"
                className="aspect-square w-full"
              />
            </div>

            <div className="lg:col-span-7 space-y-7">
              <div>
                <p className="text-xs text-[#78716C] mb-2">
                  ตารางขนาดและข้อมูลจำเพาะ <span className="mx-1.5">·</span> หน่วยเป็นนิ้ว
                </p>
                <h2 className="font-display text-3xl font-medium text-[#1C1917]">
                  Polly Cardigan · 990 Baht (ไซส์ S และ M)
                </h2>
              </div>

              {/* Zip models size table */}
              <div>
                <h3 className="text-xs font-semibold text-[#1C1917] mb-2">
                  Candy Mint / Pink Sugar / Creamy Tiny (รุ่นซิปหน้า)
                </h3>
                <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
                  <table className="w-full min-w-[520px] text-center text-xs">
                    <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">ไซส์</th>
                        <th className="py-2.5 px-3 font-medium">อก</th>
                        <th className="py-2.5 px-3 font-medium">ไหล่</th>
                        <th className="py-2.5 px-3 font-medium">ยาว</th>
                        <th className="py-2.5 px-3 font-medium">ต้นแขน</th>
                        <th className="py-2.5 px-3 font-medium">แขนยาว</th>
                        <th className="py-2.5 px-3 font-medium">ปลายแขน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DFDA] font-mono-num text-[#1C1917]">
                      {ZIP_SIZE_CHART.map((row) => (
                        <tr key={row.size}>
                          <td className="py-2.5 px-3 font-semibold">{row.size}</td>
                          <td className="py-2.5 px-3">{row.chest}</td>
                          <td className="py-2.5 px-3">{row.shoulder}</td>
                          <td className="py-2.5 px-3">{row.length}</td>
                          <td className="py-2.5 px-3">{row.upperArm}</td>
                          <td className="py-2.5 px-3">{row.sleeveLength}</td>
                          <td className="py-2.5 px-3">{row.cuffOpening}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dolly Button size table */}
              <div>
                <h3 className="text-xs font-semibold text-[#1C1917] mb-2">
                  Dolly Button (รุ่นกระดุมหน้า — กระดุมแรนด้อมสี/ลาย)
                </h3>
                <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
                  <table className="w-full min-w-[520px] text-center text-xs">
                    <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">ไซส์</th>
                        <th className="py-2.5 px-3 font-medium">อก</th>
                        <th className="py-2.5 px-3 font-medium">ไหล่</th>
                        <th className="py-2.5 px-3 font-medium">ยาว</th>
                        <th className="py-2.5 px-3 font-medium">ต้นแขน</th>
                        <th className="py-2.5 px-3 font-medium">แขนยาว</th>
                        <th className="py-2.5 px-3 font-medium">ปลายแขน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DFDA] font-mono-num text-[#1C1917]">
                      {DOLLY_SIZE_CHART.map((row) => (
                        <tr key={row.size}>
                          <td className="py-2.5 px-3 font-semibold">{row.size}</td>
                          <td className="py-2.5 px-3">{row.chest}</td>
                          <td className="py-2.5 px-3">{row.shoulder}</td>
                          <td className="py-2.5 px-3">{row.length}</td>
                          <td className="py-2.5 px-3">{row.upperArm}</td>
                          <td className="py-2.5 px-3">{row.sleeveLength}</td>
                          <td className="py-2.5 px-3">{row.cuffOpening}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Specs grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 border-t border-[#E2DFDA] pt-5 text-xs">
                {PRODUCT_SPECS.map((spec) => (
                  <div key={spec.label} className="flex items-start justify-between gap-3 py-1">
                    <span className="text-[#78716C] shrink-0">{spec.label}</span>
                    <span className="text-right font-medium text-[#1C1917]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Care & Policies + Active Promo Codes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#E2DFDA]">
            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#1C1917]">วิธีการดูแลเสื้อ</h3>
              <ul className="space-y-2 text-xs leading-relaxed text-[#57534E]">
                {CARE_INSTRUCTIONS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                เงื่อนไขการสั่งซื้อและการรับประกัน
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-[#57534E] list-disc pl-4">
                {STORE_POLICIES.map((policy) => (
                  <li key={policy}>{policy}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-sm font-semibold text-[#1C1917]">โค้ดส่วนลดที่ใช้งานได้ตอนนี้</h3>
              <div className="divide-y divide-[#E2DFDA] border-t border-b border-[#E2DFDA]">
                {activePromotions.slice(0, 3).map((promo) => (
                  <div key={promo.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono-num font-semibold text-[#1C1917]">
                          {promo.code}
                        </span>
                        <span className="text-[#A0714F] font-medium">
                          {promo.discountType === 'percent'
                            ? `ลด ${promo.value}%`
                            : `ลด ${formatTHB(promo.value)}`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#57534E] truncate">
                        {promo.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(promo.code)}
                      className="inline-flex h-8 items-center gap-1 border border-[#E2DFDA] bg-[#FFFFFF] px-2.5 text-[11px] font-medium text-[#1C1917] hover:border-[#A0714F] shrink-0"
                    >
                      {copiedCode === promo.code ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>แล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>คัดลอก</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className="h-10 bg-[#1C1917] px-5 text-xs font-medium text-white hover:bg-[#A0714F] transition-colors"
                  >
                    สมัครสมาชิกเพื่อสั่งซื้อ
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('admin');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="h-10 border border-[#1C1917] px-5 text-xs font-medium text-[#1C1917] hover:border-[#A0714F] hover:text-[#A0714F] transition-colors"
                >
                  เปิดระบบจัดการร้าน / POS
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Footer */}
      <footer className="bg-[#FAF9F7]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="font-display text-2xl font-semibold text-[#1C1917]">
                Cintage Official
              </div>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#57534E]">
                ร้านค้าอย่างเป็นทางการของ Cintage (ซินเทจ) — Pollypocket Cintage♡ CT2245 Cardigan
                ราคา 990 บาท ไซส์ S และ M จัดส่งจากจังหวัดกรุงเทพมหานคร
              </p>
            </div>
            <div className="md:col-span-3">
              <h4 className="text-xs font-semibold text-[#1C1917] mb-3">เมนูหลัก</h4>
              <ul className="space-y-2 text-sm text-[#57534E]">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="hover:text-[#1C1917]"
                  >
                    หน้าหลัก
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="hover:text-[#1C1917]"
                  >
                    คอลเลกชันทั้ง 4 สี
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('details')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="hover:text-[#1C1917]"
                  >
                    ตารางไซส์และเงื่อนไข
                  </button>
                </li>
              </ul>
            </div>
            <div className="md:col-span-4">
              <h4 className="text-xs font-semibold text-[#1C1917] mb-3">ช่องทางชำระเงิน</h4>
              <p className="text-xs leading-relaxed text-[#57534E]">
                พร้อมเพย์ QR Code · บัตรเครดิต / เดบิต · โอนเงินผ่านธนาคาร · เก็บเงินปลายทาง (COD)
              </p>
              <p className="mt-2 text-xs text-[#78716C]">
                แนะนำชำระเงินทันทีเพื่อรักษาสิทธิ์สินค้า · ส่งจากกรุงเทพมหานคร
              </p>
            </div>
          </div>

          <div className="mt-10 pt-5 border-t border-[#E2DFDA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#78716C]">
            <span>© 2026 Cintage Official. สงวนลิขสิทธิ์</span>
            <span>ข้อมูลบันทึกในเบราว์เซอร์ · พร้อมปรับใช้บน Vercel ทันที</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
