import { Member, Order, Product, Promotion, SizeMeasurementRow } from '../types/store';

export const STORE_NAME = 'Cintage Official';
export const COLLECTION_NAME = 'Pollypocket Cintage♡ CT2245 Cardigan';
export const HERO_IMAGE_URL = '/assets/aistudio/th-11134201-81ztf-msu5iucubdohb9_2d69822e.webp';
export const SIZE_CHART_IMAGE_URL =
  '/assets/aistudio/th-11134201-81ztk-msu5iuzhn6yv02_589d8fb5.webp';
export const FREE_SHIPPING_THRESHOLD = 1500;
export const STANDARD_SHIPPING_FEE = 50;

export const ZIP_SIZE_CHART: SizeMeasurementRow[] = [
  {
    size: 'S',
    chest: '42"',
    shoulder: '16.5"',
    length: '22"',
    upperArm: '19"',
    sleeveLength: '24"',
    cuffOpening: '7"-10"',
  },
  {
    size: 'M',
    chest: '46"',
    shoulder: '19.5"',
    length: '25"',
    upperArm: '20"',
    sleeveLength: '25"',
    cuffOpening: '7"-10"',
  },
];

export const DOLLY_SIZE_CHART: SizeMeasurementRow[] = [
  {
    size: 'S',
    chest: '42"',
    shoulder: '16.5"',
    length: '22"',
    upperArm: '20"',
    sleeveLength: '24"',
    cuffOpening: '7"-10"',
  },
  {
    size: 'M',
    chest: '48"',
    shoulder: '19.5"',
    length: '26"',
    upperArm: '21"',
    sleeveLength: '25"',
    cuffOpening: '7"-10"',
  },
];

export const PRODUCT_SPECS = [
  {
    label: 'หมวดหมู่',
    value: 'เสื้อผ้าแฟชั่นผู้หญิง › เสื้อนอกผู้หญิง › สเว็ตเตอร์และคาร์ดิแกนผู้หญิง',
  },
  { label: 'คลัง', value: 'สินค้าพร้อมส่ง' },
  { label: 'แบรนด์สินค้า', value: 'Cintage (ซินเทจ)' },
  { label: 'ราคา / ไซส์', value: '990 บาท · ไซส์ S และ M' },
  { label: 'ขนาดใหญ่', value: 'ไม่' },
  { label: 'ส่งจาก', value: 'จังหวัดกรุงเทพมหานคร' },
];

export const CARE_INSTRUCTIONS = [
  '1. กลับด้านเสื้อก่อนซัก',
  '2. ใส่ถุงซักยืดอายุ ลดแรงปั่น ไม่อบผ้า',
  '3. ไม่ตากเสื้อในที่แดดจัดเกินไป',
  '4. กลับด้านเสื้อรีดจากด้านใน อย่าใช้อุณหภูมิสูงเพื่อป้องกันลายสกรีนเสีย',
  '5. ห้ามใช้น้ำยาปรับผ้านุ่มเด็ดขาด เพราะจะกัดสีของผ้า',
  '6. ห้ามใช้น้ำยาซักผ้าขาว ไฮเตอร์ ผงซักฟอก หรือสูตรเข้มข้น แนะนำน้ำยาซักผ้าเด็ก',
];

export const STORE_POLICIES = [
  'หากซื้อสินค้าส่งต่อจากผู้อื่น หรือไม่ได้กดออเดอร์กับทางร้านโดยตรง ถ้าสินค้ามีปัญหาจะไม่สามารถเปลี่ยนคืนสินค้าได้ทุกกรณี',
  'กดแล้วแนะนำชำระเงินทันที ทางร้านอาจใส่สต็อกเกินจำนวน หากสินค้าหมดขออนุญาตยกเลิกโดยไม่แจ้งล่วงหน้า เพื่อป้องกันการกดกั๊กสินค้า',
  'กดสีผิดจะไม่ได้รับเปลี่ยน เนื่องจากผ้าแต่ละลายจะใช้เนื้อผ้าต่างกัน (สีและความหนาอาจคลาดเคลื่อนประมาณ 5%–10% จากกระบวนการทอแต่ละล็อต)',
  'รบกวนอัดวิดีโอตอนแกะพัสดุทุกครั้ง ให้เห็นซองหน้า-หลังไม่มีรอยฉีกขาด เพื่อใช้ยืนยันกรณีได้รับสินค้าไม่ครบ',
  'ไม่รับเปลี่ยนที่อยู่และออเดอร์ในแชท ต้องยกเลิกแล้วสั่งใหม่ และไม่รับยกเลิกหลังกดนัดรับ/ขึ้นเลขพัสดุแล้ว',
  'ไม่รับเปลี่ยนสินค้า/คืน ยกเว้นความผิดของทางร้าน (เช่น ผิดแบบ ผิดไซส์) โดยสินค้าต้องไม่ผ่านการใช้งานและซัก ป้ายแท็กอยู่ครบ',
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-ct2245-mint',
    sku: 'CT2245-CM',
    name: 'Pollypocket Cintage♡ CT2245 — Candy Mint',
    nameEn: 'Cable-Knit Zip Cardigan · Candy Mint',
    category: 'คาร์ดิแกนซิปหน้า',
    colorLabel: 'Candy Mint',
    price: 990,
    description:
      'คาร์ดิแกนไหมพรมลายเปียซิปหน้า รุ่น Pollypocket Cintage♡ CT2245 สี Candy Mint ขอบคอและปลายแขนขลิบชมพู-ม่วง ตกแต่งงานปักน่ารักและจี้หัวซิปรูปโบว์สีชมพู พร้อมส่งจากกรุงเทพมหานคร',
    fabricNote: 'ผ้าไหมพรมถักลายเปีย (สีและความหนาอาจต่างกัน 5%–10% ตามล็อตทอ)',
    careNote: 'กลับด้านใส่ถุงซัก ลดแรงปั่น ไม่อบผ้า ห้ามน้ำยาปรับผ้านุ่ม แนะนำน้ำยาซักผ้าเด็ก',
    tag: 'Candy Mint',
    imageUrl: '/assets/aistudio/th-11134201-81zth-msu5ivbj99mp7b_1d9edf32.webp',
    imageCrop: 'top',
    gallery: [
      {
        url: '/assets/aistudio/th-11134201-81zth-msu5ivbj99mp7b_1d9edf32.webp',
        label: 'Candy Mint',
        crop: 'top',
      },
      {
        url: '/assets/aistudio/th-11134201-81ztk-msu5iv38vrb5e6_9c922c4e.webp',
        label: 'ดีเทลลายเปียและหัวซิปโบว์',
        crop: 'center',
      },
      {
        url: HERO_IMAGE_URL,
        label: 'รวม 4 สีในคอลเลกชัน',
        crop: 'center',
      },
      {
        url: SIZE_CHART_IMAGE_URL,
        label: 'ตารางไซส์ S / M',
        crop: 'center',
      },
    ],
    sizeChart: ZIP_SIZE_CHART,
    stock: { S: 10, M: 12 },
    active: true,
    createdAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'prod-ct2245-pink',
    sku: 'CT2245-PS',
    name: 'Pollypocket Cintage♡ CT2245 — Pink Sugar',
    nameEn: 'Soft Knit Zip Cardigan · Pink Sugar',
    category: 'คาร์ดิแกนซิปหน้า',
    colorLabel: 'Pink Sugar',
    price: 990,
    description:
      'คาร์ดิแกนไหมพรมเรียบซิปหน้า รุ่น Pollypocket Cintage♡ CT2245 สี Pink Sugar โทนชมพูพาสเทลหวานละมุน ปักลาย Cintage Official หัวใจ ดาว ตัว P พร้อมหัวซิปโลหะ ct และป้ายอาร์ม Polly Pocket',
    fabricNote: 'ผ้าไหมพรมถักละเอียด (แต่ละสีและลายใช้เนื้อผ้าต่างกัน)',
    careNote: 'กลับด้านใส่ถุงซัก ลดแรงปั่น ไม่อบผ้า ห้ามน้ำยาปรับผ้านุ่ม แนะนำน้ำยาซักผ้าเด็ก',
    tag: 'Pink Sugar',
    imageUrl: '/assets/aistudio/th-11134201-81zte-msu5iuvm445cb8_50ae5730.webp',
    imageCrop: 'top',
    gallery: [
      {
        url: '/assets/aistudio/th-11134201-81zte-msu5iuvm445cb8_50ae5730.webp',
        label: 'Pink Sugar',
        crop: 'top',
      },
      {
        url: '/assets/aistudio/th-11134201-81ztj-msu5iv1q524kd5_0c4411a8.webp',
        label: 'ดีเทลงานปักและหัวซิป ct',
        crop: 'center',
      },
      {
        url: HERO_IMAGE_URL,
        label: 'รวม 4 สีในคอลเลกชัน',
        crop: 'center',
      },
      {
        url: SIZE_CHART_IMAGE_URL,
        label: 'ตารางไซส์ S / M',
        crop: 'center',
      },
    ],
    sizeChart: ZIP_SIZE_CHART,
    stock: { S: 9, M: 14 },
    active: true,
    createdAt: '2026-12-20T09:05:00.000Z',
  },
  {
    id: 'prod-ct2245-creamy',
    sku: 'CT2245-CT',
    name: 'Pollypocket Cintage♡ CT2245 — Creamy Tiny',
    nameEn: 'Speckled Zip Cardigan · Creamy Tiny',
    category: 'คาร์ดิแกนซิปหน้า',
    colorLabel: 'Creamy Tiny',
    price: 990,
    description:
      'คาร์ดิแกนซิปหน้าลายจุดพาสเทลจิ๋ว รุ่น Pollypocket Cintage♡ CT2245 สี Creamy Tiny แต่งป้ายอาร์ม Polly Pocket ที่อกซ้าย งานปักชายเสื้อ Cintage Official และจี้หัวซิป Polly Pocket สีเทอร์คอยซ์',
    fabricNote: 'ผ้าถักเนื้อนุ่มลายจุดพาสเทล (สีและความหนาอาจต่างกัน 5%–10% ตามล็อตทอ)',
    careNote: 'กลับด้านใส่ถุงซัก ลดแรงปั่น ไม่อบผ้า ห้ามน้ำยาปรับผ้านุ่ม แนะนำน้ำยาซักผ้าเด็ก',
    tag: 'Creamy Tiny',
    imageUrl: '/assets/aistudio/th-11134201-81ztj-msu5iv5u3jlybc_6694ab1f.webp',
    imageCrop: 'top',
    gallery: [
      {
        url: '/assets/aistudio/th-11134201-81ztj-msu5iv5u3jlybc_6694ab1f.webp',
        label: 'Creamy Tiny',
        crop: 'top',
      },
      {
        url: '/assets/aistudio/th-11134201-81zti-msu5iuuxc5j6bd_5291c358.webp',
        label: 'ลุคเต็มตัว Creamy Tiny',
        crop: 'top',
      },
      {
        url: HERO_IMAGE_URL,
        label: 'รวม 4 สีในคอลเลกชัน',
        crop: 'center',
      },
      {
        url: SIZE_CHART_IMAGE_URL,
        label: 'ตารางไซส์ S / M',
        crop: 'center',
      },
    ],
    sizeChart: ZIP_SIZE_CHART,
    stock: { S: 11, M: 10 },
    active: true,
    createdAt: '2026-12-20T09:10:00.000Z',
  },
  {
    id: 'prod-ct2245-dolly',
    sku: 'CT2245-DB',
    name: 'Pollypocket Cintage♡ CT2245 — Dolly Button',
    nameEn: 'Cable-Knit Button Cardigan · Dolly Button',
    category: 'คาร์ดิแกนกระดุมหน้า',
    colorLabel: 'Dolly Button (กระดุมสุ่มสี/ลาย)',
    price: 990,
    description:
      'คาร์ดิแกนไหมพรมลายเปียแบบกระดุมหน้า รุ่น Pollypocket Cintage♡ CT2245 สี Dolly Button (กระดุมจะเป็นแบบแรนด้อมสี/ลาย) แต่งกระดุมดอกไม้สุดคิวต์ทั้งด้านหน้าและปลายแขน ไซส์ S อก 42" และ M อก 48"',
    fabricNote: 'ผ้าไหมพรมถักลายเปีย (กระดุมแต่ละตัวเป็นแบบสุ่มสี/ลาย)',
    careNote: 'กลับด้านใส่ถุงซัก ลดแรงปั่น ไม่อบผ้า ห้ามน้ำยาปรับผ้านุ่ม แนะนำน้ำยาซักผ้าเด็ก',
    tag: 'Dolly Button',
    imageUrl: '/assets/aistudio/th-11134201-81ztj-msu5iutnri8469_61999581.webp',
    imageCrop: 'top',
    gallery: [
      {
        url: '/assets/aistudio/th-11134201-81ztj-msu5iutnri8469_61999581.webp',
        label: 'Dolly Button',
        crop: 'top',
      },
      {
        url: HERO_IMAGE_URL,
        label: 'รวม 4 สีในคอลเลกชัน',
        crop: 'center',
      },
      {
        url: SIZE_CHART_IMAGE_URL,
        label: 'ตารางไซส์รุ่นกระดุม S / M',
        crop: 'center',
      },
    ],
    sizeChart: DOLLY_SIZE_CHART,
    stock: { S: 8, M: 9 },
    active: true,
    createdAt: '2026-12-20T09:15:00.000Z',
  },
];

export const SEED_MEMBERS: Member[] = [
  {
    id: 'mem-admin-01',
    name: 'ณัฐธิดา วรากร (ผู้จัดการร้าน)',
    email: 'admin@cintageofficial.com',
    phone: '081-234-5678',
    password: 'admin123',
    role: 'admin',
    tier: 'Gold',
    address: '88 ถนนสุขุมวิท แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพมหานคร',
    postalCode: '10110',
    createdAt: '2026-10-15T08:00:00.000Z',
  },
  {
    id: 'mem-cust-01',
    name: 'พิมพ์ชนก วัฒนศิริ',
    email: 'member@cintageofficial.com',
    phone: '089-456-7890',
    password: '123456',
    role: 'member',
    tier: 'Silver',
    address: '142/9 ซอยอารีย์ 4 แขวงสามเสนใน เขตพญาไท กรุงเทพมหานคร',
    postalCode: '10400',
    createdAt: '2026-11-02T14:20:00.000Z',
  },
  {
    id: 'mem-cust-02',
    name: 'ธนัท กิตติเจริญ',
    email: 'thanat.k@example.com',
    phone: '086-778-9012',
    password: '123456',
    role: 'member',
    tier: 'Classic',
    address: '55 ถนนนิมมานเหมินท์ ซอย 9 ตำบลสุเทพ อำเภอเมืองเชียงใหม่ เชียงใหม่',
    postalCode: '50200',
    createdAt: '2026-11-20T16:45:00.000Z',
  },
];

export const SEED_PROMOTIONS: Promotion[] = [
  {
    id: 'promo-cintage10',
    code: 'CINTAGE10',
    description: 'ส่วนลด 10% สำหรับคาร์ดิแกนรุ่น CT2245 เมื่อซื้อครบ 990 บาท',
    discountType: 'percent',
    value: 10,
    minSpend: 990,
    active: true,
    validUntil: '2027-03-31',
  },
  {
    id: 'promo-welcome100',
    code: 'WELCOME100',
    description: 'ส่วนลดสมาชิกใหม่ 100 บาท เมื่อสั่งซื้อครบ 990 บาทขึ้นไป',
    discountType: 'fixed',
    value: 100,
    minSpend: 990,
    active: true,
    validUntil: '2027-06-30',
  },
  {
    id: 'promo-polly150',
    code: 'POLLY150',
    description: 'ซื้อครบ 2 ตัว (1,980 บาท) ลดเพิ่มทันที 150 บาท',
    discountType: 'fixed',
    value: 150,
    minSpend: 1900,
    active: true,
    validUntil: '2027-02-28',
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord-seed-1001',
    orderNumber: 'CT-1001',
    channel: 'online',
    memberId: 'mem-cust-01',
    customerName: 'พิมพ์ชนก วัฒนศิริ',
    customerEmail: 'member@cintageofficial.com',
    customerPhone: '089-456-7890',
    items: [
      {
        productId: 'prod-ct2245-mint',
        sku: 'CT2245-CM',
        name: 'Pollypocket Cintage♡ CT2245 — Candy Mint',
        colorLabel: 'Candy Mint',
        size: 'S',
        quantity: 1,
        unitPrice: 990,
        imageUrl: '/assets/aistudio/th-11134201-81zth-msu5ivbj99mp7b_1d9edf32.webp',
        imageCrop: 'top',
      },
      {
        productId: 'prod-ct2245-creamy',
        sku: 'CT2245-CT',
        name: 'Pollypocket Cintage♡ CT2245 — Creamy Tiny',
        colorLabel: 'Creamy Tiny',
        size: 'M',
        quantity: 1,
        unitPrice: 990,
        imageUrl: '/assets/aistudio/th-11134201-81ztj-msu5iv5u3jlybc_6694ab1f.webp',
        imageCrop: 'top',
      },
    ],
    subtotal: 1980,
    promoCode: 'POLLY150',
    discount: 150,
    shippingFee: 0,
    total: 1830,
    payment: {
      method: 'promptpay',
      reference: 'PP-20261224-1001',
      shippingAddress: '142/9 ซอยอารีย์ 4 แขวงสามเสนใน เขตพญาไท กรุงเทพมหานคร',
      postalCode: '10400',
    },
    status: 'completed',
    createdAt: '2026-12-24T11:30:00.000Z',
  },
  {
    id: 'ord-seed-1002',
    orderNumber: 'CT-1002',
    channel: 'pos',
    customerName: 'ลูกค้าหน้าร้าน (Walk-in)',
    items: [
      {
        productId: 'prod-ct2245-pink',
        sku: 'CT2245-PS',
        name: 'Pollypocket Cintage♡ CT2245 — Pink Sugar',
        colorLabel: 'Pink Sugar',
        size: 'S',
        quantity: 1,
        unitPrice: 990,
        imageUrl: '/assets/aistudio/th-11134201-81zte-msu5iuvm445cb8_50ae5730.webp',
        imageCrop: 'top',
      },
    ],
    subtotal: 990,
    promoCode: 'CINTAGE10',
    discount: 99,
    shippingFee: 0,
    total: 891,
    payment: {
      method: 'card',
      cardLast4: '4242',
      cardholderName: 'WALK-IN GUEST',
    },
    status: 'completed',
    createdAt: '2026-12-27T15:12:00.000Z',
  },
];
