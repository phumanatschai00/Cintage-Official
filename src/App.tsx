import { AccountModal } from './components/AccountModal';
import { AdminConsole } from './components/AdminConsole';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Navbar } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { ReceiptModal } from './components/ReceiptModal';
import { Storefront } from './components/Storefront';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';

function AppShell() {
  const { activeView } = useStore();

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1C1917]">
      <Navbar />
      {activeView === 'storefront' ? <Storefront /> : <AdminConsole />}

      {/* Modals & Drawers */}
      <ProductModal />
      <CartDrawer />
      <AuthModal />
      <AccountModal />
      <CheckoutModal />
      <ReceiptModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
