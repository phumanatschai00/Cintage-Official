import { OrderStatus, PaymentMethod, Product, Promotion, SizeKey, SIZES } from '../types/store';

export function formatTHB(amount: number): string {
  return `฿${Math.round(amount).toLocaleString('th-TH')}`;
}

export function formatDateTimeTH(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTH(iso?: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getTotalStock(product: Product): number {
  return SIZES.reduce((sum, size) => sum + (product.stock[size] ?? 0), 0);
}

export function getAvailableSizes(product: Product): SizeKey[] {
  return SIZES.filter((size) => (product.stock[size] ?? 0) > 0);
}

export function calculatePromoDiscount(
  subtotal: number,
  promo: Promotion | null | undefined,
): { discount: number; eligible: boolean; reason?: string } {
  if (!promo) return { discount: 0, eligible: false };
  if (!promo.active) {
    return { discount: 0, eligible: false, reason: 'โค้ดโปรโมชั่นนี้ปิดใช้งานแล้ว' };
  }
  if (subtotal < promo.minSpend) {
    return {
      discount: 0,
      eligible: false,
      reason: `ยอดซื้อขั้นต่ำสำหรับโค้ด ${promo.code} คือ ${formatTHB(promo.minSpend)}`,
    };
  }
  const raw =
    promo.discountType === 'percent' ? (subtotal * promo.value) / 100 : promo.value;
  return {
    discount: Math.min(subtotal, Math.round(raw)),
    eligible: true,
  };
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'promptpay':
      return 'พร้อมเพย์ QR Code';
    case 'card':
      return 'บัตรเครดิต / เดบิต';
    case 'bank_transfer':
      return 'โอนเงินผ่านธนาคาร';
    case 'cod':
      return 'เก็บเงินปลายทาง (COD)';
  }
}

export function getOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'pending':
      return 'รอยืนยัน';
    case 'preparing':
      return 'กำลังเตรียมจัดส่ง';
    case 'shipped':
      return 'จัดส่งแล้ว';
    case 'completed':
      return 'สำเร็จ';
    case 'cancelled':
      return 'ยกเลิก';
  }
}

export function getOrderStatusStyle(status: OrderStatus): string {
  switch (status) {
    case 'completed':
      return 'text-[#1F6A52]';
    case 'shipped':
      return 'text-[#2B5D7A]';
    case 'preparing':
      return 'text-[#8C5C23]';
    case 'pending':
      return 'text-[#6E6A63]';
    case 'cancelled':
      return 'text-[#A63A3A]';
  }
}

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Compress uploaded image files into lightweight JPEG data URLs so they persist
 * reliably inside browser localStorage without exceeding quota.
 */
export function readAndCompressImage(
  file: File,
  maxDimension = 900,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ภาพได้'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('รูปแบบไฟล์ภาพไม่รองรับ'));
      img.onload = () => {
        const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Generate a deterministic 21x21 QR-like module matrix for PromptPay preview.
 * Not a real scannable banking payload; clearly marked as sample preview in UI.
 */
export function buildQrMatrix(seedText: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const nextBit = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return (hash >>> 0) % 100 < 52;
  };

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }
      grid[r][c] = nextBit();
    }
  }

  return grid;
}
