import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  SEED_MEMBERS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROMOTIONS,
  STANDARD_SHIPPING_FEE,
} from '../data/seed';
import {
  AdminTab,
  AppView,
  CartItem,
  Member,
  Order,
  OrderStatus,
  PaymentDetails,
  Product,
  Promotion,
  SizeKey,
  ToastItem,
  ToastTone,
} from '../types/store';
import { calculatePromoDiscount, safeReadStorage, safeWriteStorage } from '../utils/format';

const STORAGE_KEYS = {
  products: 'cintage_official_v2_products',
  members: 'cintage_official_v2_members',
  promotions: 'cintage_official_v2_promotions',
  orders: 'cintage_official_v2_orders',
  cart: 'cintage_official_v2_cart',
  promoCode: 'cintage_official_v2_active_promo',
  sessionMemberId: 'cintage_official_v2_session_member_id',
};

interface PlaceOrderResult {
  ok: boolean;
  error?: string;
  order?: Order;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  member?: Member;
}

interface StoreContextValue {
  // Persisted Data
  products: Product[];
  members: Member[];
  promotions: Promotion[];
  orders: Order[];
  cart: CartItem[];
  appliedPromoCode: string;
  appliedPromo: Promotion | null;
  currentUser: Member | null;

  // Derived Totals
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartDiscountError?: string;
  cartShippingFee: number;
  cartTotal: number;

  // Navigation & UI State
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  selectedProductId: string | null;
  openProductModal: (productId: string) => void;
  closeProductModal: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  authMode: 'login' | 'register';
  authReason: string;
  openAuthModal: (mode?: 'login' | 'register', reason?: string, resumeCheckout?: boolean) => void;
  closeAuthModal: () => void;
  isAccountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  openCheckout: () => void;
  closeCheckout: () => void;
  receiptOrder: Order | null;
  openReceipt: (order: Order) => void;
  closeReceipt: () => void;

  // Toasts
  toasts: ToastItem[];
  addToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;

  // Cart Actions
  addToCart: (productId: string, size: SizeKey, quantity?: number) => boolean;
  updateCartQuantity: (productId: string, size: SizeKey, quantity: number) => void;
  removeFromCart: (productId: string, size: SizeKey) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;

  // Auth Actions
  login: (email: string, password: string) => AuthResult;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    address: string;
    postalCode: string;
  }) => AuthResult;
  logout: () => void;

  // Checkout / Orders
  placeOnlineOrder: (payment: PaymentDetails) => PlaceOrderResult;
  placePosOrder: (payload: {
    items: CartItem[];
    customerName: string;
    memberId?: string;
    promoCode?: string;
    payment: PaymentDetails;
  }) => PlaceOrderResult;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Admin CRUD: Products
  saveProduct: (product: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteProduct: (id: string) => void;

  // Admin CRUD: Promotions
  savePromotion: (promo: Omit<Promotion, 'id'> & { id?: string }) => { ok: boolean; error?: string };
  deletePromotion: (id: string) => void;
  togglePromotionActive: (id: string) => void;

  // Admin CRUD: Members
  saveMember: (member: Omit<Member, 'id' | 'createdAt'> & { id?: string }) => { ok: boolean; error?: string };
  deleteMember: (id: string) => { ok: boolean; error?: string };

  // Reset Demo Data
  resetAllData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() =>
    safeReadStorage<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS),
  );
  const [members, setMembers] = useState<Member[]>(() =>
    safeReadStorage<Member[]>(STORAGE_KEYS.members, SEED_MEMBERS),
  );
  const [promotions, setPromotions] = useState<Promotion[]>(() =>
    safeReadStorage<Promotion[]>(STORAGE_KEYS.promotions, SEED_PROMOTIONS),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    safeReadStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS),
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    safeReadStorage<CartItem[]>(STORAGE_KEYS.cart, []),
  );
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>(() =>
    safeReadStorage<string>(STORAGE_KEYS.promoCode, ''),
  );
  const [sessionMemberId, setSessionMemberId] = useState<string | null>(() =>
    safeReadStorage<string | null>(STORAGE_KEYS.sessionMemberId, null),
  );

  // Navigation & Modal states
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [adminTab, setAdminTab] = useState<AdminTab>('pos');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isAuthOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authReason, setAuthReason] = useState('');
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  const [isAccountOpen, setAccountOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Persist to localStorage
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.products, products);
  }, [products]);
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.members, members);
  }, [members]);
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.promotions, promotions);
  }, [promotions]);
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.promoCode, appliedPromoCode);
  }, [appliedPromoCode]);
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.sessionMemberId, sessionMemberId);
  }, [sessionMemberId]);

  const currentUser = useMemo(
    () => (sessionMemberId ? members.find((m) => m.id === sessionMemberId) ?? null : null),
    [members, sessionMemberId],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  // Derived cart financials
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + product.price * item.quantity;
    }, 0);
  }, [cart, products]);

  const appliedPromo = useMemo(() => {
    if (!appliedPromoCode) return null;
    return promotions.find((p) => p.code.toUpperCase() === appliedPromoCode.toUpperCase()) ?? null;
  }, [promotions, appliedPromoCode]);

  const promoCalc = useMemo(
    () => calculatePromoDiscount(cartSubtotal, appliedPromo),
    [cartSubtotal, appliedPromo],
  );

  const cartDiscount = promoCalc.discount;
  const cartDiscountError = appliedPromo ? promoCalc.reason : undefined;
  const afterDiscount = Math.max(0, cartSubtotal - cartDiscount);
  const cartShippingFee =
    cart.length === 0 ? 0 : afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const cartTotal = afterDiscount + cartShippingFee;

  // Modals
  const openProductModal = useCallback((productId: string) => {
    setSelectedProductId(productId);
  }, []);
  const closeProductModal = useCallback(() => {
    setSelectedProductId(null);
  }, []);

  const openAuthModal = useCallback(
    (mode: 'login' | 'register' = 'login', reason = '', resumeCheckout = false) => {
      setAuthMode(mode);
      setAuthReason(reason);
      setPendingCheckoutAfterAuth(resumeCheckout);
      setAuthOpen(true);
    },
    [],
  );

  const closeAuthModal = useCallback(() => {
    setAuthOpen(false);
    setAuthReason('');
    setPendingCheckoutAfterAuth(false);
  }, []);

  const openCheckout = useCallback(() => {
    if (cart.length === 0) {
      addToast('ยังไม่มีสินค้าในตะกร้า', 'info');
      return;
    }
    if (!currentUser) {
      setCartOpen(false);
      openAuthModal(
        'register',
        'กรุณาสมัครสมาชิกหรือเข้าสู่ระบบก่อนดำเนินการชำระเงินจริง',
        true,
      );
      return;
    }
    setCartOpen(false);
    setCheckoutOpen(true);
  }, [cart.length, currentUser, openAuthModal, addToast]);

  const closeCheckout = useCallback(() => {
    setCheckoutOpen(false);
  }, []);

  const openReceipt = useCallback((order: Order) => {
    setReceiptOrder(order);
  }, []);

  const closeReceipt = useCallback(() => {
    setReceiptOrder(null);
  }, []);

  // Cart Actions
  const addToCart = useCallback(
    (productId: string, size: SizeKey, quantity = 1): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product || !product.active) {
        addToast('ไม่พบสินค้านี้หรือสินค้าหยุดจำหน่าย', 'error');
        return false;
      }
      const available = product.stock[size] ?? 0;
      const existing = cart.find((i) => i.productId === productId && i.size === size);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (available <= 0) {
        addToast(`ไซส์ ${size} หมดชั่วคราว`, 'error');
        return false;
      }
      if (nextQty > available) {
        addToast(`ไซส์ ${size} คงเหลือเพียง ${available} ชิ้น`, 'info');
        return false;
      }
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === productId && i.size === size);
        if (idx >= 0) {
          const clone = [...prev];
          clone[idx] = { ...clone[idx], quantity: nextQty };
          return clone;
        }
        return [...prev, { productId, size, quantity }];
      });
      addToast(`เพิ่ม ${product.name} (${size}) ลงตะกร้าแล้ว`);
      return true;
    },
    [products, cart, addToast],
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: SizeKey, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
        return;
      }
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? product.stock[size] ?? 0 : quantity;
      if (quantity > maxStock) {
        addToast(`ไซส์ ${size} คงเหลือสูงสุด ${maxStock} ชิ้น`, 'info');
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.size === size ? { ...i, quantity } : i,
        ),
      );
    },
    [products, addToast],
  );

  const removeFromCart = useCallback((productId: string, size: SizeKey) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromoCode('');
  }, []);

  const applyPromoCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        return { ok: false, message: 'กรุณากรอกรหัสโปรโมชั่น' };
      }
      const found = promotions.find((p) => p.code.toUpperCase() === code);
      if (!found) {
        return { ok: false, message: `ไม่พบรหัสส่วนลด "${code}"` };
      }
      const calc = calculatePromoDiscount(cartSubtotal, found);
      if (!calc.eligible) {
        return { ok: false, message: calc.reason ?? 'ไม่สามารถใช้โค้ดนี้ได้' };
      }
      setAppliedPromoCode(found.code.toUpperCase());
      addToast(`ใช้โค้ดส่วนลด ${found.code} เรียบร้อยแล้ว`);
      return { ok: true, message: `ใช้โค้ด ${found.code} สำเร็จ` };
    },
    [promotions, cartSubtotal, addToast],
  );

  const clearPromoCode = useCallback(() => {
    setAppliedPromoCode('');
  }, []);

  // Auth Actions
  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const member = members.find(
        (m) => m.email.toLowerCase() === normalized && m.password === password,
      );
      if (!member) {
        return { ok: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
      }
      setSessionMemberId(member.id);
      setAuthOpen(false);
      setAuthReason('');
      addToast(`ยินดีต้อนรับกลับมา คุณ${member.name}`);
      if (pendingCheckoutAfterAuth && cart.length > 0) {
        setPendingCheckoutAfterAuth(false);
        setCheckoutOpen(true);
      }
      return { ok: true, member };
    },
    [members, pendingCheckoutAfterAuth, cart.length, addToast],
  );

  const register = useCallback(
    (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      address: string;
      postalCode: string;
    }): AuthResult => {
      const normalized = payload.email.trim().toLowerCase();
      if (!payload.name.trim() || !normalized || !payload.password.trim()) {
        return { ok: false, error: 'กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบถ้วน' };
      }
      if (payload.password.length < 4) {
        return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' };
      }
      if (members.some((m) => m.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'อีเมลนี้ถูกใช้งานเป็นสมาชิกแล้ว' };
      }
      const newMember: Member = {
        id: `mem-${Date.now()}`,
        name: payload.name.trim(),
        email: normalized,
        phone: payload.phone.trim(),
        password: payload.password,
        role: 'member',
        tier: 'Classic',
        address: payload.address.trim(),
        postalCode: payload.postalCode.trim(),
        createdAt: new Date().toISOString(),
      };
      setMembers((prev) => [newMember, ...prev]);
      setSessionMemberId(newMember.id);
      setAuthOpen(false);
      setAuthReason('');
      addToast(`สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ${newMember.name}`);
      if (pendingCheckoutAfterAuth && cart.length > 0) {
        setPendingCheckoutAfterAuth(false);
        setCheckoutOpen(true);
      }
      return { ok: true, member: newMember };
    },
    [members, pendingCheckoutAfterAuth, cart.length, addToast],
  );

  const logout = useCallback(() => {
    setSessionMemberId(null);
    setAccountOpen(false);
    addToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  }, [addToast]);

  // Shared stock validation & deduction
  const createOrderFromItems = useCallback(
    (payload: {
      channel: 'online' | 'pos';
      items: CartItem[];
      memberId?: string;
      customerName: string;
      customerEmail?: string;
      customerPhone?: string;
      promoCode?: string;
      shippingFee: number;
      payment: PaymentDetails;
      status: OrderStatus;
    }): PlaceOrderResult => {
      if (payload.items.length === 0) {
        return { ok: false, error: 'ไม่มีรายการสินค้าในคำสั่งซื้อ' };
      }

      // Validate stock
      for (const item of payload.items) {
        const product = products.find((p) => p.id === item.productId);
        if (!product) {
          return { ok: false, error: 'ไม่พบข้อมูลสินค้าบางรายการ' };
        }
        const available = product.stock[item.size] ?? 0;
        if (item.quantity > available) {
          return {
            ok: false,
            error: `${product.name} (${item.size}) คงเหลือเพียง ${available} ชิ้น`,
          };
        }
      }

      const orderItems = payload.items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        return {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          colorLabel: product.colorLabel,
          size: item.size,
          quantity: item.quantity,
          unitPrice: product.price,
          imageUrl: product.imageUrl,
          imageCrop: product.imageCrop,
        };
      });

      const subtotal = orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const promo = payload.promoCode
        ? promotions.find((p) => p.code.toUpperCase() === payload.promoCode?.toUpperCase())
        : null;
      const calc = calculatePromoDiscount(subtotal, promo);
      const discount = calc.eligible ? calc.discount : 0;
      const total = Math.max(0, subtotal - discount) + payload.shippingFee;

      // Deduct stock
      setProducts((prev) =>
        prev.map((product) => {
          const matching = payload.items.filter((i) => i.productId === product.id);
          if (matching.length === 0) return product;
          const nextStock = { ...product.stock };
          for (const m of matching) {
            nextStock[m.size] = Math.max(0, (nextStock[m.size] ?? 0) - m.quantity);
          }
          return { ...product, stock: nextStock };
        }),
      );

      const nextSeq = 1001 + orders.length;
      const order: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `CT-${nextSeq}`,
        channel: payload.channel,
        memberId: payload.memberId,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        items: orderItems,
        subtotal,
        promoCode: calc.eligible && promo ? promo.code : undefined,
        discount,
        shippingFee: payload.shippingFee,
        total,
        payment: payload.payment,
        status: payload.status,
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [order, ...prev]);
      return { ok: true, order };
    },
    [products, promotions, orders.length],
  );

  const placeOnlineOrder = useCallback(
    (payment: PaymentDetails): PlaceOrderResult => {
      if (!currentUser) {
        return { ok: false, error: 'กรุณาเข้าสู่ระบบสมาชิกก่อนยืนยันคำสั่งซื้อ' };
      }
      const afterDisc = Math.max(0, cartSubtotal - cartDiscount);
      const shipping = afterDisc >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      const result = createOrderFromItems({
        channel: 'online',
        items: cart,
        memberId: currentUser.id,
        customerName: payment.recipientName?.trim() || currentUser.name,
        customerEmail: currentUser.email,
        customerPhone: payment.recipientPhone?.trim() || currentUser.phone,
        promoCode: appliedPromo?.code,
        shippingFee: shipping,
        payment,
        status: payment.method === 'cod' ? 'preparing' : 'pending',
      });

      if (result.ok && result.order) {
        clearCart();
        setCheckoutOpen(false);
        setReceiptOrder(result.order);
        addToast(`สั่งซื้อสำเร็จ เลขที่ใบเสร็จ ${result.order.orderNumber}`);
      }
      return result;
    },
    [
      currentUser,
      cartSubtotal,
      cartDiscount,
      createOrderFromItems,
      cart,
      appliedPromo,
      clearCart,
      addToast,
    ],
  );

  const placePosOrder = useCallback(
    (payload: {
      items: CartItem[];
      customerName: string;
      memberId?: string;
      promoCode?: string;
      payment: PaymentDetails;
    }): PlaceOrderResult => {
      const member = payload.memberId
        ? members.find((m) => m.id === payload.memberId)
        : undefined;
      const result = createOrderFromItems({
        channel: 'pos',
        items: payload.items,
        memberId: member?.id,
        customerName: member?.name ?? (payload.customerName.trim() || 'ลูกค้าหน้าร้าน (Walk-in)'),
        customerEmail: member?.email,
        customerPhone: member?.phone,
        promoCode: payload.promoCode,
        shippingFee: 0,
        payment: payload.payment,
        status: 'completed',
      });
      if (result.ok && result.order) {
        setReceiptOrder(result.order);
        addToast(`บันทึกการขายหน้าร้าน ${result.order.orderNumber} เรียบร้อย`);
      }
      return result;
    },
    [members, createOrderFromItems, addToast],
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      addToast('อัปเดตสถานะคำสั่งซื้อแล้ว');
    },
    [addToast],
  );

  // Admin CRUD: Products
  const saveProduct = useCallback(
    (payload: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => {
      if (payload.id) {
        setProducts((prev) =>
          prev.map((p) => (p.id === payload.id ? { ...p, ...payload, id: p.id } : p)),
        );
        addToast(`บันทึกการแก้ไขสินค้า "${payload.name}" แล้ว`);
      } else {
        const newProduct: Product = {
          ...payload,
          id: `prod-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        setProducts((prev) => [newProduct, ...prev]);
        addToast(`เพิ่มสินค้าใหม่ "${payload.name}" เรียบร้อยแล้ว`);
      }
    },
    [addToast],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((i) => i.productId !== id));
      addToast(`ลบสินค้า${target ? ` "${target.name}"` : ''} เรียบร้อยแล้ว`, 'info');
    },
    [products, addToast],
  );

  // Admin CRUD: Promotions
  const savePromotion = useCallback(
    (payload: Omit<Promotion, 'id'> & { id?: string }): { ok: boolean; error?: string } => {
      const code = payload.code.trim().toUpperCase();
      if (!code) return { ok: false, error: 'กรุณาระบุรหัสโปรโมชั่น' };
      const duplicate = promotions.find(
        (p) => p.code.toUpperCase() === code && p.id !== payload.id,
      );
      if (duplicate) {
        return { ok: false, error: `รหัสโปรโมชั่น "${code}" มีอยู่แล้ว` };
      }
      if (payload.id) {
        setPromotions((prev) =>
          prev.map((p) => (p.id === payload.id ? { ...payload, id: p.id, code } : p)),
        );
        addToast(`แก้ไขโปรโมชั่น "${code}" เรียบร้อยแล้ว`);
      } else {
        const newPromo: Promotion = {
          ...payload,
          id: `promo-${Date.now()}`,
          code,
        };
        setPromotions((prev) => [newPromo, ...prev]);
        addToast(`เพิ่มโปรโมชั่น "${code}" เรียบร้อยแล้ว`);
      }
      return { ok: true };
    },
    [promotions, addToast],
  );

  const deletePromotion = useCallback(
    (id: string) => {
      const target = promotions.find((p) => p.id === id);
      setPromotions((prev) => prev.filter((p) => p.id !== id));
      if (target && appliedPromoCode.toUpperCase() === target.code.toUpperCase()) {
        setAppliedPromoCode('');
      }
      addToast(`ลบโปรโมชั่น${target ? ` "${target.code}"` : ''} แล้ว`, 'info');
    },
    [promotions, appliedPromoCode, addToast],
  );

  const togglePromotionActive = useCallback(
    (id: string) => {
      setPromotions((prev) =>
        prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
      );
      addToast('เปลี่ยนสถานะโปรโมชั่นเรียบร้อย');
    },
    [addToast],
  );

  // Admin CRUD: Members
  const saveMember = useCallback(
    (payload: Omit<Member, 'id' | 'createdAt'> & { id?: string }): { ok: boolean; error?: string } => {
      const email = payload.email.trim().toLowerCase();
      if (!payload.name.trim() || !email) {
        return { ok: false, error: 'กรุณากรอกชื่อและอีเมลสมาชิก' };
      }
      const duplicate = members.find(
        (m) => m.email.toLowerCase() === email && m.id !== payload.id,
      );
      if (duplicate) {
        return { ok: false, error: 'อีเมลนี้มีอยู่ในระบบแล้ว' };
      }
      if (payload.id) {
        setMembers((prev) =>
          prev.map((m) => (m.id === payload.id ? { ...m, ...payload, id: m.id, email } : m)),
        );
        addToast(`บันทึกข้อมูลสมาชิก "${payload.name}" เรียบร้อยแล้ว`);
      } else {
        const newMember: Member = {
          ...payload,
          id: `mem-${Date.now()}`,
          email,
          createdAt: new Date().toISOString(),
        };
        setMembers((prev) => [newMember, ...prev]);
        addToast(`เพิ่มสมาชิกใหม่ "${payload.name}" เรียบร้อยแล้ว`);
      }
      return { ok: true };
    },
    [members, addToast],
  );

  const deleteMember = useCallback(
    (id: string): { ok: boolean; error?: string } => {
      const target = members.find((m) => m.id === id);
      if (!target) return { ok: false, error: 'ไม่พบข้อมูลสมาชิก' };
      if (target.id === sessionMemberId) {
        return { ok: false, error: 'ไม่สามารถลบบัญชีที่กำลังเข้าสู่ระบบอยู่ได้' };
      }
      setMembers((prev) => prev.filter((m) => m.id !== id));
      addToast(`ลบสมาชิก "${target.name}" เรียบร้อยแล้ว`, 'info');
      return { ok: true };
    },
    [members, sessionMemberId, addToast],
  );

  const resetAllData = useCallback(() => {
    setProducts(SEED_PRODUCTS);
    setMembers(SEED_MEMBERS);
    setPromotions(SEED_PROMOTIONS);
    setOrders(SEED_ORDERS);
    setCart([]);
    setAppliedPromoCode('');
    addToast('รีเซ็ตข้อมูลตัวอย่างเริ่มต้นเรียบร้อยแล้ว', 'info');
  }, [addToast]);

  const value: StoreContextValue = {
    products,
    members,
    promotions,
    orders,
    cart,
    appliedPromoCode,
    appliedPromo,
    currentUser,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartDiscountError,
    cartShippingFee,
    cartTotal,
    activeView,
    setActiveView,
    adminTab,
    setAdminTab,
    selectedProductId,
    openProductModal,
    closeProductModal,
    isCartOpen,
    setCartOpen,
    isAuthOpen,
    authMode,
    authReason,
    openAuthModal,
    closeAuthModal,
    isAccountOpen,
    setAccountOpen,
    isCheckoutOpen,
    openCheckout,
    closeCheckout,
    receiptOrder,
    openReceipt,
    closeReceipt,
    toasts,
    addToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    clearPromoCode,
    login,
    register,
    logout,
    placeOnlineOrder,
    placePosOrder,
    updateOrderStatus,
    saveProduct,
    deleteProduct,
    savePromotion,
    deletePromotion,
    togglePromotionActive,
    saveMember,
    deleteMember,
    resetAllData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
