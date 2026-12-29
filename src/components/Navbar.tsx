import { useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Navbar() {
  const {
    activeView,
    setActiveView,
    cartCount,
    setCartOpen,
    currentUser,
    openAuthModal,
    setAccountOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const goToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (activeView !== 'storefront') {
      setActiveView('storefront');
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAdmin = () => {
    setMobileMenuOpen(false);
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAccountClick = () => {
    setMobileMenuOpen(false);
    if (currentUser) {
      setAccountOpen(true);
    } else {
      openAuthModal('login');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFDA] bg-[#FAF9F7]/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setActiveView('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 hover:text-[#A0714F] transition-colors"
        >
          Cintage Official
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm text-[#57534E]">
          <button
            type="button"
            onClick={() => goToSection('hero')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              activeView === 'storefront' ? 'text-[#1C1917] font-medium' : ''
            }`}
          >
            หน้าหลัก
          </button>
          <button
            type="button"
            onClick={() => goToSection('collection')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917]"
          >
            คอลเลกชัน
          </button>
          <button
            type="button"
            onClick={() => goToSection('details')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917]"
          >
            ตารางไซส์
          </button>
          <button
            type="button"
            onClick={handleOpenAdmin}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              activeView === 'admin'
                ? 'text-[#A0714F] font-medium underline underline-offset-8 decoration-[#A0714F]'
                : ''
            }`}
          >
            จัดการร้าน
          </button>
          <button
            type="button"
            onClick={handleAccountClick}
            className="whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors hover:text-[#1C1917]"
          >
            <User className="h-3.5 w-3.5 stroke-[1.75]" />
            <span>{currentUser ? currentUser.name.split(' ')[0] : 'สมาชิก'}</span>
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex h-10 items-center gap-2 bg-[#1C1917] px-4 text-sm font-medium text-[#FAF9F7] transition-colors hover:bg-[#A0714F] whitespace-nowrap shrink-0"
            aria-label="เปิดตะกร้าสินค้า"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" />
            <span>ตะกร้า</span>
            <span className="font-mono-num text-xs opacity-90">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center border border-[#E2DFDA] text-[#1C1917] hover:bg-[#F0EFED] transition-colors"
            aria-label="เมนูนำทาง"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2DFDA] bg-[#FAF9F7] px-4 py-4 animate-fade-in">
          <div className="flex flex-col gap-1 text-sm text-[#1C1917]">
            <button
              type="button"
              onClick={() => goToSection('hero')}
              className="py-2.5 text-left border-b border-[#E2DFDA]/70"
            >
              หน้าหลัก
            </button>
            <button
              type="button"
              onClick={() => goToSection('collection')}
              className="py-2.5 text-left border-b border-[#E2DFDA]/70"
            >
              คอลเลกชัน
            </button>
            <button
              type="button"
              onClick={() => goToSection('details')}
              className="py-2.5 text-left border-b border-[#E2DFDA]/70"
            >
              ตารางไซส์และเงื่อนไข
            </button>
            <button
              type="button"
              onClick={handleOpenAdmin}
              className={`py-2.5 text-left border-b border-[#E2DFDA]/70 ${
                activeView === 'admin' ? 'text-[#A0714F] font-medium' : ''
              }`}
            >
              จัดการร้าน / POS
            </button>
            <button
              type="button"
              onClick={handleAccountClick}
              className="py-2.5 text-left flex items-center gap-2"
            >
              <User className="h-4 w-4 text-[#A0714F]" />
              <span>{currentUser ? `บัญชีของ ${currentUser.name}` : 'เข้าสู่ระบบ / สมัครสมาชิก'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
