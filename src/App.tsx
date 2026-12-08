import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Home,
  LayoutGrid,
  Maximize2,
  Package,
  ShoppingCart,
  Smartphone,
  User,
  Wifi,
  Battery,
  Signal,
  Sparkles,
} from 'lucide-react';
import { BrandLogoMark, BrandWordmark } from './components/BrandMark';
import {
  INITIAL_ADDRESSES,
  INITIAL_CART,
  INITIAL_ORDERS,
  INITIAL_SAVED_PREVIEWS,
  INITIAL_SAVED_SHADE_IDS,
  INITIAL_WISHLIST_IDS,
  PAINT_PRODUCTS,
  PAINT_SHADES,
} from './data/catalog';
import { AuthScreens } from './screens/AuthScreens';
import { HomeAndFinderScreens } from './screens/HomeAndFinderScreens';
import { ShopAndOrderScreens } from './screens/ShopAndOrderScreens';
import { ToolsScreens } from './screens/ToolsScreens';
import {
  CartItem,
  FilterState,
  OrderRecord,
  PackSize,
  PaintProduct,
  PaintShade,
  RoomType,
  SavedCalculation,
  SavedPreview,
  ScreenId,
} from './types';

interface ScreenNavGroup {
  group: string;
  items: { num: string; id: ScreenId; label: string }[];
}

const SCREEN_GROUPS: ScreenNavGroup[] = [
  {
    group: 'Entry Flow',
    items: [
      { num: '01', id: 'splash', label: 'Splash Screen' },
      { num: '02', id: 'onboarding', label: 'Onboarding' },
      { num: '03', id: 'login', label: 'Login / Sign Up' },
    ],
  },
  {
    group: 'Discover & Filter',
    items: [
      { num: '04', id: 'home', label: 'Home Dashboard' },
      { num: '05', id: 'smart-finder', label: 'Smart Colour Finder' },
      { num: '06', id: 'filters', label: 'Advanced Filters' },
      { num: '07', id: 'explore', label: 'Paint Preview Tool' },
    ],
  },
  {
    group: 'Visualize & Calculate',
    items: [
      { num: '08', id: 'ar-preview', label: 'Live Camera AR Preview' },
      { num: '09', id: 'calculator', label: 'Quantity Calculator' },
      { num: '10', id: 'compare', label: 'Compare Products' },
    ],
  },
  {
    group: 'Shop & Track',
    items: [
      { num: '11', id: 'wishlist', label: 'Wishlist / Favourites' },
      { num: '12', id: 'product-detail', label: 'Product Details' },
      { num: '13', id: 'cart', label: 'Shopping Cart' },
      { num: '14', id: 'checkout', label: 'Easy Checkout' },
      { num: '15', id: 'order-success', label: 'Order Success' },
      { num: '16', id: 'order-tracking', label: 'Order Tracking' },
      { num: '17', id: 'profile', label: 'Profile & Account' },
    ],
  },
];

const SCREENS_WITH_BOTTOM_NAV: ScreenId[] = [
  'home',
  'explore',
  'cart',
  'order-tracking',
  'profile',
  'wishlist',
  'smart-finder',
  'ar-preview',
  'calculator',
  'compare',
];

export default function App() {
  // Start on Splash Screen so the 2-second paint splash animation plays and auto-opens Onboarding!
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [wideMode, setWideMode] = useState(false);

  // User state (defaults to PDF persona: Anbarasan)
  const [userName, setUserName] = useState('Anbarasan');
  const [userEmail, setUserEmail] = useState('anbarasan@gmail.com');

  // Interactive Catalog, Visualizer & Commerce state
  const [selectedProductId, setSelectedProductId] = useState<string>(PAINT_PRODUCTS[0].id);
  const [activeShade, setActiveShade] = useState<PaintShade>(PAINT_SHADES[1]);
  const [activeRoom, setActiveRoom] = useState<RoomType>('Living Room');
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    brand: 'All',
    colourFamily: 'All',
    finish: 'All',
    maxPrice: 5000,
    type: 'All',
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(INITIAL_WISHLIST_IDS);
  const [savedShadeIds, setSavedShadeIds] = useState<string[]>(INITIAL_SAVED_SHADE_IDS);
  const [savedPreviews, setSavedPreviews] = useState<SavedPreview[]>(INITIAL_SAVED_PREVIEWS);
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [compareIds, setCompareIds] = useState<[string, string]>([
    PAINT_PRODUCTS[0].id,
    PAINT_PRODUCTS[1].id,
  ]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([
    PAINT_PRODUCTS[0].id,
    PAINT_PRODUCTS[1].id,
  ]);

  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [appliedCoupon, setAppliedCoupon] = useState<string>('');
  const [addresses] = useState(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(INITIAL_ADDRESSES[0].id);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [activeOrderId, setActiveOrderId] = useState<string>(INITIAL_ORDERS[0].id);
  const [profileSheet, setProfileSheet] = useState<
    'none' | 'addresses' | 'payments' | 'stores' | 'settings' | 'help'
  >('none');

  // Toast notification state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  // Scroll viewport to top on screen change
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [screen]);

  const navigateTo = (next: ScreenId) => {
    setProfileSheet('none');
    setScreen(next);
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
    navigateTo('product-detail');
  };

  const handleTryShadeOnWall = (shade: PaintShade, room?: RoomType) => {
    setActiveShade(shade);
    if (room) setActiveRoom(room);
    navigateTo('ar-preview');
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const toggleSavedShade = (shadeId: string) => {
    setSavedShadeIds((prev) =>
      prev.includes(shadeId) ? prev.filter((id) => id !== shadeId) : [shadeId, ...prev]
    );
  };

  const handleAddToCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        showToast('Already in Compare list');
        return prev;
      }
      showToast('Added to Compare — tap Compare to view');
      return [prev[1], productId];
    });
  };

  const handleAddToCart = (
    product: PaintProduct,
    shade: PaintShade,
    size?: PackSize
  ) => {
    const chosenSize = size || product.defaultSize;
    const unitPrice = product.sizePrices[chosenSize];
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.productId === product.id && i.size === chosenSize && i.shadeId === shade.id
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        {
          id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          shadeId: shade.id,
          size: chosenSize,
          quantity: 1,
          unitPrice,
        },
        ...prev,
      ];
    });
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === cartItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== cartItemId));
    showToast('Removed item from Cart');
  };

  const handleSavePreview = (preview: Omit<SavedPreview, 'id' | 'savedAt'>) => {
    setSavedPreviews((prev) => [
      {
        ...preview,
        id: `prev-${Date.now()}`,
        savedAt: 'Just now',
      },
      ...prev,
    ]);
    if (!savedShadeIds.includes(preview.shadeId)) {
      setSavedShadeIds((prev) => [preview.shadeId, ...prev]);
    }
  };

  const handleSaveCalculation = (calc: Omit<SavedCalculation, 'id' | 'savedAt'>) => {
    setSavedCalculations((prev) => [
      {
        ...calc,
        id: `calc-${Date.now()}`,
        savedAt: 'Just now',
      },
      ...prev,
    ]);
  };

  const handlePlaceOrder = (paymentMethod: string, totalAmount: number) => {
    const newId = `HC${Math.floor(100000000 + Math.random() * 899999999)}`;
    const itemsSummary =
      cart.length > 0
        ? cart
            .map((item) => {
              const p = PAINT_PRODUCTS.find((x) => x.id === item.productId);
              return `${p?.name || 'Paint'} (${item.size} × ${item.quantity})`;
            })
            .join(', ')
        : 'Royal Matt Emulsion (20L)';

    const addr = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
    const newOrder: OrderRecord = {
      id: newId,
      placedDate: 'Today',
      estimatedDelivery: 'In 2 Days',
      statusStep: 1,
      paymentMethod,
      totalAmount,
      deliveryPartner: 'Ecom Express',
      itemsSummary,
      address: addr,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newId);
    setCart([]);
    setAppliedCoupon('');
    navigateTo('order-success');
  };

  const totalCartItems = cart.reduce((s, i) => s + i.quantity, 0);
  const showBottomNav = SCREENS_WITH_BOTTOM_NAV.includes(screen);

  const renderActiveScreen = () => {
    if (screen === 'splash' || screen === 'onboarding' || screen === 'login') {
      return (
        <AuthScreens
          screen={screen}
          onNavigate={navigateTo}
          onLoginSuccess={(name, email) => {
            setUserName(name);
            setUserEmail(email);
            showToast(`Welcome back, ${name}!`);
            navigateTo('home');
          }}
        />
      );
    }

    if (
      screen === 'home' ||
      screen === 'smart-finder' ||
      screen === 'filters' ||
      screen === 'explore'
    ) {
      return (
        <HomeAndFinderScreens
          screen={screen}
          userName={userName}
          filters={filters}
          setFilters={setFilters}
          wishlistIds={wishlistIds}
          toggleWishlist={toggleWishlist}
          compareIds={compareIds}
          onAddToCompare={handleAddToCompare}
          recentlyViewedIds={recentlyViewedIds}
          onNavigate={navigateTo}
          onSelectProduct={handleSelectProduct}
          onTryShadeOnWall={handleTryShadeOnWall}
          onOpenStoreLocator={() => {
            setScreen('profile');
            setProfileSheet('stores');
          }}
        />
      );
    }

    if (screen === 'ar-preview' || screen === 'calculator' || screen === 'compare') {
      return (
        <ToolsScreens
          screen={screen}
          activeShade={activeShade}
          setActiveShade={setActiveShade}
          activeRoom={activeRoom}
          setActiveRoom={setActiveRoom}
          compareIds={compareIds}
          setCompareIds={setCompareIds}
          onNavigate={navigateTo}
          onSavePreview={handleSavePreview}
          onSaveCalculation={handleSaveCalculation}
          onAddToCart={handleAddToCart}
          onSelectProduct={handleSelectProduct}
          showToast={showToast}
        />
      );
    }

    return (
      <ShopAndOrderScreens
        screen={screen}
        userName={userName}
        userEmail={userEmail}
        selectedProductId={selectedProductId}
        wishlistIds={wishlistIds}
        toggleWishlist={toggleWishlist}
        savedShadeIds={savedShadeIds}
        toggleSavedShade={toggleSavedShade}
        savedPreviews={savedPreviews}
        savedCalculations={savedCalculations}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateCartQty={handleUpdateCartQty}
        onRemoveCartItem={handleRemoveCartItem}
        appliedCoupon={appliedCoupon}
        setAppliedCoupon={setAppliedCoupon}
        addresses={addresses}
        selectedAddressId={selectedAddressId}
        setSelectedAddressId={setSelectedAddressId}
        orders={orders}
        activeOrderId={activeOrderId}
        setActiveOrderId={setActiveOrderId}
        onPlaceOrder={handlePlaceOrder}
        onNavigate={navigateTo}
        onSelectProduct={handleSelectProduct}
        onTryShadeOnWall={handleTryShadeOnWall}
        profileSheet={profileSheet}
        setProfileSheet={setProfileSheet}
        showToast={showToast}
      />
    );
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#F4F1FA] via-[#FBF9FD] to-[#F2EEF8] flex flex-col lg:flex-row">
      {/* =================================================
          DESKTOP LEFT STUDIO RAIL: 17-Screen Prototype Map
         ================================================= */}
      <aside className="hidden lg:flex lg:w-[320px] xl:w-[348px] shrink-0 bg-white/85 backdrop-blur-xl border-r border-purple-100/90 flex-col justify-between h-screen sticky top-0">
        <div className="p-6 pb-4 border-b border-purple-100/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BrandLogoMark size={38} />
              <BrandWordmark size="sm" />
            </div>
            <button
              onClick={() => setWideMode(!wideMode)}
              title={wideMode ? 'Switch to Mobile Device Frame' : 'Switch to Expanded View'}
              className="p-2 rounded-xl bg-[#F6F4FA] hover:bg-purple-100 text-[#4C1D95] transition"
            >
              {wideMode ? (
                <Smartphone className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>
          <div className="mt-3.5 flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100/80">
            <span className="text-[11px] font-bold text-[#4C1D95] flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5" />
              All 17 Wireframe Screens
            </span>
            <span className="text-[10px] font-extrabold text-[#DB2777]">Interactive</span>
          </div>
        </div>

        {/* Scrollable 17-screen map */}
        <nav className="flex-1 overflow-y-auto thin-scrollbar px-4 py-4 space-y-4">
          {SCREEN_GROUPS.map((grp) => (
            <div key={grp.group}>
              <div className="px-2.5 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#847C99]">
                {grp.group}
              </div>
              <div className="space-y-1">
                {grp.items.map((item) => {
                  const active = screen === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition ${
                        active
                          ? 'bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] text-white shadow-sm'
                          : 'text-[#322B45] hover:bg-purple-50'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#F3F0FA] text-[#6D28D9]'
                        }`}
                      >
                        {item.num}
                      </span>
                      <span className="text-xs font-semibold truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer UX Laws badge */}
        <div className="p-4 border-t border-purple-100/70 bg-[#FAF8FF]">
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#4C1D95]">
            <Sparkles className="w-3.5 h-3.5 text-[#DB2777]" />
            UX Principles Applied
          </div>
          <p className="text-[10px] text-[#645E78] mt-1 leading-relaxed">
            Hick&apos;s Law · Fitts&apos;s Law · Miller&apos;s Law · Aesthetic–Usability Effect
          </p>
        </div>
      </aside>

      {/* =================================================
          MAIN INTERACTIVE APP STAGE
         ================================================= */}
      <main className="flex-1 flex flex-col items-center justify-center lg:py-5 lg:px-6 min-h-screen">
        {/* Mobile/Tablet compact screen switcher strip (visible on < lg) */}
        <div className="lg:hidden w-full bg-white border-b border-purple-100 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SCREEN_GROUPS.flatMap((g) => g.items).map((item) => (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition ${
                screen === item.id
                  ? 'bg-[#4C1D95] text-white'
                  : 'bg-[#F6F4FA] text-[#645E78]'
              }`}
            >
              {item.num}. {item.label}
            </button>
          ))}
        </div>

        {/* Interactive App Device Frame (or Wide View) */}
        <div
          className={`relative w-full flex flex-col bg-[#F7F6FA] overflow-hidden transition-all duration-300 ${
            wideMode
              ? 'max-w-[540px] lg:h-[calc(100vh-40px)] lg:rounded-[34px] lg:shadow-[0_24px_65px_rgba(45,20,88,0.16)] lg:border lg:border-purple-200/80'
              : 'lg:w-[402px] lg:h-[min(844px,calc(100vh-36px))] lg:rounded-[44px] lg:shadow-[0_28px_70px_rgba(45,20,88,0.22)] lg:ring-[10px] lg:ring-[#1E182B]'
          } min-h-[calc(100vh-44px)] lg:min-h-0`}
        >
          {/* Simulated iOS Status Bar (visible on desktop device frame) */}
          {!wideMode && (
            <div className="hidden lg:flex items-center justify-between px-7 pt-3 pb-1.5 bg-white text-[#181426] shrink-0 select-none z-30">
              <span className="text-[11px] font-extrabold tracking-tight">9:41</span>
              <div className="w-24 h-5 rounded-full bg-[#181426]" />
              <div className="flex items-center gap-1.5">
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
                <Battery className="w-4 h-4" />
              </div>
            </div>
          )}

          {/* Toast Notification Banner */}
          {toastMsg && (
            <div className="absolute top-14 left-4 right-4 z-50 flex justify-center pointer-events-none">
              <div className="px-4 py-2.5 rounded-2xl bg-[#181426]/95 backdrop-blur-md text-white text-xs font-bold shadow-xl flex items-center gap-2 animate-screen-enter">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{toastMsg}</span>
              </div>
            </div>
          )}

          {/* Scrollable Active Screen Content */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto thin-scrollbar bg-[#F7F6FA]"
          >
            {renderActiveScreen()}
          </div>

          {/* Persistent Bottom Navigation Bar (Fitts's Law: Easy-to-tap targets) */}
          {showBottomNav && (
            <nav className="shrink-0 bg-white/95 backdrop-blur-md border-t border-purple-100/80 px-3 pt-2 pb-3 lg:pb-3.5 grid grid-cols-5 items-center z-30">
              {[
                { id: 'home' as ScreenId, label: 'Home', icon: Home },
                { id: 'explore' as ScreenId, label: 'Explore', icon: Compass },
                { id: 'cart' as ScreenId, label: 'Cart', icon: ShoppingCart, badge: totalCartItems },
                { id: 'order-tracking' as ScreenId, label: 'Orders', icon: Package },
                { id: 'profile' as ScreenId, label: 'Profile', icon: User },
              ].map(({ id, label, icon: Icon, badge }) => {
                const active =
                  screen === id ||
                  (id === 'explore' &&
                    (screen === 'smart-finder' ||
                      screen === 'ar-preview' ||
                      screen === 'calculator' ||
                      screen === 'compare')) ||
                  (id === 'profile' && screen === 'wishlist');

                return (
                  <button
                    key={id}
                    onClick={() => navigateTo(id)}
                    className={`relative flex flex-col items-center gap-0.5 py-1 rounded-xl transition ${
                      active ? 'text-[#5B21B6]' : 'text-[#847C99] hover:text-[#3B1E6D]'
                    }`}
                  >
                    <div
                      className={`relative p-1.5 rounded-xl transition ${
                        active ? 'bg-purple-100/80' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {badge !== undefined && badge > 0 && (
                        <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DB2777] text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs">
                          {badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-bold">{label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </main>
    </div>
  );
}
