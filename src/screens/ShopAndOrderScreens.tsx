import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Headphones,
  Heart,
  Home,
  LogOut,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Star,
  Store,
  Tag,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { AnbarasanAvatar, PaintTinGraphic } from '../components/BrandMark';
import { RoomVisualizerCanvas } from '../components/RoomVisualizerCanvas';
import {
  COUPONS,
  NEARBY_STORES,
  PAINT_PRODUCTS,
  PAINT_SHADES,
  formatINR,
} from '../data/catalog';
import {
  CartItem,
  OrderRecord,
  PackSize,
  PaintProduct,
  PaintShade,
  RoomType,
  SavedCalculation,
  SavedPreview,
  ScreenId,
  UserAddress,
} from '../types';

interface ShopAndOrderProps {
  screen:
    | 'wishlist'
    | 'product-detail'
    | 'cart'
    | 'checkout'
    | 'order-success'
    | 'order-tracking'
    | 'profile';
  userName: string;
  userEmail: string;
  selectedProductId: string;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  savedShadeIds: string[];
  toggleSavedShade: (shadeId: string) => void;
  savedPreviews: SavedPreview[];
  savedCalculations: SavedCalculation[];
  cart: CartItem[];
  onAddToCart: (product: PaintProduct, shade: PaintShade, size?: PackSize) => void;
  onUpdateCartQty: (cartItemId: string, delta: number) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  appliedCoupon: string;
  setAppliedCoupon: (code: string) => void;
  addresses: UserAddress[];
  selectedAddressId: string;
  setSelectedAddressId: (id: string) => void;
  orders: OrderRecord[];
  activeOrderId: string;
  setActiveOrderId: (id: string) => void;
  onPlaceOrder: (paymentMethod: string, total: number) => void;
  onNavigate: (screen: ScreenId) => void;
  onSelectProduct: (productId: string) => void;
  onTryShadeOnWall: (shade: PaintShade, room?: RoomType) => void;
  profileSheet: 'none' | 'addresses' | 'payments' | 'stores' | 'settings' | 'help';
  setProfileSheet: React.Dispatch<
    React.SetStateAction<'none' | 'addresses' | 'payments' | 'stores' | 'settings' | 'help'>
  >;
  showToast: (msg: string) => void;
}

export const ShopAndOrderScreens: React.FC<ShopAndOrderProps> = ({
  screen,
  userName,
  userEmail,
  selectedProductId,
  wishlistIds,
  toggleWishlist,
  savedShadeIds,
  toggleSavedShade,
  savedPreviews,
  savedCalculations,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onRemoveCartItem,
  appliedCoupon,
  setAppliedCoupon,
  addresses,
  selectedAddressId,
  setSelectedAddressId,
  orders,
  activeOrderId,
  setActiveOrderId,
  onPlaceOrder,
  onNavigate,
  onSelectProduct,
  onTryShadeOnWall,
  profileSheet,
  setProfileSheet,
  showToast,
}) => {
  // Wishlist tab
  const [wishlistTab, setWishlistTab] = useState<'Products' | 'Colours' | 'Previews'>('Products');

  // Product detail local state
  const product =
    PAINT_PRODUCTS.find((p) => p.id === selectedProductId) || PAINT_PRODUCTS[0];
  const [selectedSize, setSelectedSize] = useState<PackSize>(product.defaultSize);
  const [selectedDetailShadeId, setSelectedDetailShadeId] = useState<string>(
    product.defaultShadeId
  );
  const [showSpecs, setShowSpecs] = useState(false);
  const [showReviews, setShowReviews] = useState(false);

  // Sync size/shade when selected product changes
  React.useEffect(() => {
    setSelectedSize(product.defaultSize);
    setSelectedDetailShadeId(product.defaultShadeId);
  }, [product.id, product.defaultSize, product.defaultShadeId]);

  // Cart & Checkout local state
  const [showCoupons, setShowCoupons] = useState(false);
  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [paymentMethod, setPaymentMethod] = useState<
    'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Cash on Delivery'
  >('UPI');
  const [showAddressPicker, setShowAddressPicker] = useState(false);

  // Cart math
  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const couponObj = COUPONS.find(
    (c) => c.code.toUpperCase() === appliedCoupon.trim().toUpperCase()
  );
  const discount = couponObj
    ? couponObj.type === 'percent'
      ? Math.min(Math.round((subtotal * couponObj.value) / 100), couponObj.max)
      : subtotal >= 1500
      ? couponObj.value
      : 0
    : 0;
  const deliveryFee = 0;
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];
  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0];

  // ==========================================
  // 11. WISHLIST / FAVOURITES
  // ==========================================
  if (screen === 'wishlist') {
    const wishedProducts = PAINT_PRODUCTS.filter((p) => wishlistIds.includes(p.id));
    const wishedShades = PAINT_SHADES.filter((s) => savedShadeIds.includes(s.id));

    return (
      <div className="pb-8 animate-screen-enter">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 pt-4 pb-3 border-b border-purple-100/70 space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('profile')}
              className="w-9 h-9 rounded-xl bg-[#F6F4FA] flex items-center justify-center text-[#3B1E6D]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-[#181426]">My Wishlist</h1>
              <p className="text-[11px] text-[#645E78]">
                Saved paints, colours & room previews
              </p>
            </div>
          </div>

          {/* IA Tabs: Products | Colours | Previews */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F3F0FA]">
            {(['Products', 'Colours', 'Previews'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setWishlistTab(tab)}
                className={`py-2 rounded-xl text-[11px] font-bold transition ${
                  wishlistTab === tab
                    ? 'bg-white text-[#4C1D95] shadow-xs'
                    : 'text-[#645E78]'
                }`}
              >
                {tab} (
                {tab === 'Products'
                  ? wishedProducts.length
                  : tab === 'Colours'
                  ? wishedShades.length
                  : savedPreviews.length}
                )
              </button>
            ))}
          </div>
        </header>

        <div className="px-5 pt-4 space-y-3.5">
          {wishlistTab === 'Products' && (
            <>
              {wishedProducts.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-slate-100">
                  <Heart className="w-9 h-9 text-pink-300 mx-auto mb-2" />
                  <p className="text-sm font-extrabold text-[#181426]">No favourite paints yet</p>
                  <button
                    onClick={() => onNavigate('explore')}
                    className="mt-3 px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-xs font-bold"
                  >
                    Explore Paints
                  </button>
                </div>
              ) : (
                <>
                  {wishedProducts.map((p) => {
                    const shade =
                      PAINT_SHADES.find((s) => s.id === p.defaultShadeId) || PAINT_SHADES[0];
                    return (
                      <div
                        key={p.id}
                        onClick={() => onSelectProduct(p.id)}
                        className="cursor-pointer bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs flex items-center gap-3.5 hover:shadow-sm transition"
                      >
                        <div className="w-16 h-16 rounded-xl bg-[#F8F6FC] flex items-center justify-center shrink-0">
                          <PaintTinGraphic
                            shadeHex={shade.hex}
                            brand={p.brand}
                            finish={p.finish}
                            size="sm"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-extrabold text-[#181426] truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#645E78]">{p.brand}</div>
                          <div className="text-sm font-extrabold text-[#4C1D95] mt-1">
                            {formatINR(p.basePrice)}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(p.id);
                            }}
                            className="p-1.5 rounded-lg bg-pink-50 text-[#DB2777]"
                            aria-label="Remove from wishlist"
                          >
                            <Heart className="w-4 h-4 fill-[#DB2777]" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToCart(p, shade);
                              showToast(`Added ${p.name} to Cart`);
                            }}
                            className="p-1.5 rounded-lg bg-purple-50 text-[#4C1D95] hover:bg-purple-100"
                            aria-label="Add to cart"
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={() => {
                      wishedProducts.forEach((p) => {
                        const sh =
                          PAINT_SHADES.find((s) => s.id === p.defaultShadeId) ||
                          PAINT_SHADES[0];
                        onAddToCart(p, sh);
                      });
                      showToast(`Moved all ${wishedProducts.length} items to Cart!`);
                      onNavigate('cart');
                    }}
                    className="w-full py-4 rounded-2xl bg-[#4C1D95] hover:bg-[#5B21B6] text-white font-extrabold text-sm shadow-lg shadow-purple-900/20 active:scale-[0.98] transition mt-2"
                  >
                    Move All to Cart
                  </button>
                </>
              )}
            </>
          )}

          {wishlistTab === 'Colours' && (
            <div className="grid grid-cols-2 gap-3">
              {wishedShades.map((sh) => (
                <div
                  key={sh.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-xs"
                >
                  <div className="h-24 relative" style={{ backgroundColor: sh.hex }}>
                    <button
                      onClick={() => toggleSavedShade(sh.id)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center"
                    >
                      <Heart className="w-3.5 h-3.5 fill-[#DB2777] text-[#DB2777]" />
                    </button>
                  </div>
                  <div className="p-3">
                    <div className="text-xs font-extrabold text-[#181426]">{sh.name}</div>
                    <div className="text-[10px] text-[#645E78]">{sh.code} · {sh.family}</div>
                    <button
                      onClick={() => onTryShadeOnWall(sh)}
                      className="mt-2.5 w-full py-2 rounded-xl bg-purple-50 text-[#4C1D95] text-[11px] font-bold hover:bg-purple-100 transition"
                    >
                      Try on Wall
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {wishlistTab === 'Previews' && (
            <div className="space-y-3">
              {savedPreviews.map((prev) => {
                const sh = PAINT_SHADES.find((s) => s.id === prev.shadeId) || PAINT_SHADES[0];
                return (
                  <div
                    key={prev.id}
                    className="bg-white rounded-3xl overflow-hidden border border-purple-100 shadow-xs"
                  >
                    <div className="h-36">
                      <RoomVisualizerCanvas
                        room={prev.room}
                        wallHex={sh.hex}
                        finish={prev.finish}
                        lighting={prev.lighting}
                        compact
                      />
                    </div>
                    <div className="p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-extrabold text-[#181426]">
                          {prev.room} · {sh.name}
                        </div>
                        <div className="text-[10px] text-[#645E78]">
                          {prev.finish} · {prev.lighting} · {prev.savedAt}
                        </div>
                      </div>
                      <button
                        onClick={() => onTryShadeOnWall(sh, prev.room)}
                        className="px-3 py-1.5 rounded-xl bg-[#6D28D9] text-white text-[11px] font-bold"
                      >
                        Reopen
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // 12. PRODUCT DETAILS
  // ==========================================
  if (screen === 'product-detail') {
    const activeShade =
      PAINT_SHADES.find((s) => s.id === selectedDetailShadeId) || PAINT_SHADES[0];
    const isWished = wishlistIds.includes(product.id);
    const currentPrice = product.sizePrices[selectedSize];

    return (
      <div className="pb-6 animate-screen-enter bg-white min-h-full">
        {/* Tinted Showcase Header */}
        <div
          className="relative px-5 pt-4 pb-6 transition-colors duration-300"
          style={{
            background: `linear-gradient(180deg, ${activeShade.hex}28 0%, #FFFFFF 100%)`,
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => onNavigate('explore')}
              className="w-9 h-9 rounded-xl bg-white/90 shadow-xs flex items-center justify-center text-[#3B1E6D]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleWishlist(product.id)}
                className="w-9 h-9 rounded-xl bg-white/90 shadow-xs flex items-center justify-center"
                aria-label="Wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWished ? 'fill-[#DB2777] text-[#DB2777]' : 'text-[#3B1E6D]'
                  }`}
                />
              </button>
              <button
                onClick={() =>
                  showToast(`Shared ${product.name} (${activeShade.name}) link!`)
                }
                className="w-9 h-9 rounded-xl bg-white/90 shadow-xs flex items-center justify-center text-[#3B1E6D]"
                aria-label="Share"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <PaintTinGraphic
              shadeHex={activeShade.hex}
              brand={product.brand}
              finish={product.finish}
              size="lg"
            />
            {/* Fitts's Law: Prominent "Try on Wall" button */}
            <button
              onClick={() => onTryShadeOnWall(activeShade)}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#4C1D95] text-white text-xs font-extrabold shadow-lg shadow-purple-900/25 hover:bg-[#5B21B6] active:scale-95 transition flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Try "{activeShade.name}" on Wall
            </button>
          </div>
        </div>

        <div className="px-5 space-y-5">
          {/* Core Product Info */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6D28D9]">{product.brand}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#4C1D95] text-[10px] font-bold">
                {product.finish} · {product.type}
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-[#181426] mt-1">{product.name}</h1>

            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i <= Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-[#181426]">{product.rating}</span>
              <span className="text-xs text-[#847C99]">({product.reviewsCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-2xl font-extrabold text-[#3B1E6D]">
                {formatINR(currentPrice)}
              </span>
              <span className="text-xs font-semibold text-[#645E78]">({selectedSize})</span>
            </div>

            <p className="text-xs text-[#645E78] leading-relaxed mt-2.5">
              {product.description}
            </p>
          </div>

          {/* Shade Swatch Picker */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#181426]">Select Shade</span>
              <span className="text-[11px] font-bold text-[#6D28D9]">
                {activeShade.name} ({activeShade.code})
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
              {PAINT_SHADES.slice(0, 10).map((sh) => (
                <button
                  key={sh.id}
                  onClick={() => setSelectedDetailShadeId(sh.id)}
                  className={`w-9 h-9 rounded-full shrink-0 border border-black/10 transition ${
                    activeShade.id === sh.id
                      ? 'ring-2 ring-offset-2 ring-[#6D28D9] scale-105'
                      : ''
                  }`}
                  style={{ backgroundColor: sh.hex }}
                  title={sh.name}
                />
              ))}
            </div>
          </div>

          {/* Select Size (1L, 4L, 10L, 20L) */}
          <div>
            <span className="block text-xs font-extrabold text-[#181426] mb-2">
              Select Size
            </span>
            <div className="grid grid-cols-4 gap-2">
              {(['1 Litre', '4 Litre', '10 Litre', '20 Litre'] as PackSize[]).map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 px-1 rounded-xl border text-center transition ${
                      active
                        ? 'bg-[#4C1D95] text-white border-[#4C1D95] shadow-sm'
                        : 'bg-[#F6F4FA] text-[#181426] border-transparent hover:border-purple-200'
                    }`}
                  >
                    <div className="text-[11px] font-extrabold">{sz}</div>
                    <div
                      className={`text-[10px] font-semibold mt-0.5 ${
                        active ? 'text-purple-200' : 'text-[#645E78]'
                      }`}
                    >
                      {formatINR(product.sizePrices[sz])}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progressive Disclosure (Miller's Law) */}
          <div className="space-y-2">
            <div className="rounded-2xl border border-slate-100 bg-[#FAF9FC] overflow-hidden">
              <button
                onClick={() => setShowSpecs(!showSpecs)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-extrabold text-[#181426]"
              >
                <span>Technical Specifications & Highlights</span>
                {showSpecs ? (
                  <ChevronUp className="w-4 h-4 text-[#6D28D9]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#645E78]" />
                )}
              </button>
              {showSpecs && (
                <div className="px-4 pb-3.5 space-y-2 text-[11px] text-[#645E78] border-t border-slate-100 pt-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      Coverage: <strong className="text-[#181426]">{product.coverageSqFtPerLitre} sq.ft/L</strong>
                    </div>
                    <div>
                      Washability: <strong className="text-[#181426]">{product.washability}</strong>
                    </div>
                    <div>
                      Dry Time: <strong className="text-[#181426]">{product.dryingTime}</strong>
                    </div>
                    <div>
                      Warranty: <strong className="text-[#181426]">{product.warrantyYears} Years</strong>
                    </div>
                  </div>
                  <ul className="space-y-1 pt-1">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-[#FAF9FC] overflow-hidden">
              <button
                onClick={() => setShowReviews(!showReviews)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-extrabold text-[#181426]"
              >
                <span>Customer Reviews ({product.reviewsCount})</span>
                {showReviews ? (
                  <ChevronUp className="w-4 h-4 text-[#6D28D9]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#645E78]" />
                )}
              </button>
              {showReviews && (
                <div className="px-4 pb-3.5 space-y-2.5 border-t border-slate-100 pt-2.5 text-[11px]">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between font-bold text-[#181426]">
                      <span>Karthikeyan K · Coimbatore</span>
                      <span className="text-amber-500">★ 5.0</span>
                    </div>
                    <p className="text-[#645E78] mt-1">
                      Previewed Blossom Mauve in the AR tool first — the final wall matched 100%!
                    </p>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between font-bold text-[#181426]">
                      <span>Gayathri R · Interior Designer</span>
                      <span className="text-amber-500">★ 4.5</span>
                    </div>
                    <p className="text-[#645E78] mt-1">
                      Zero odour and super smooth coverage in two coats. Quantity calculator was spot on.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom CTAs */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => {
                onAddToCart(product, activeShade, selectedSize);
                showToast(`Added ${product.name} (${selectedSize}) to Cart!`);
              }}
              className="py-4 rounded-2xl border-2 border-[#4C1D95] text-[#4C1D95] font-extrabold text-xs hover:bg-purple-50 active:scale-[0.98] transition"
            >
              Add to Cart
            </button>
            <button
              onClick={() => {
                onAddToCart(product, activeShade, selectedSize);
                onNavigate('checkout');
              }}
              className="py-4 rounded-2xl bg-gradient-to-r from-[#5B21B6] to-[#DB2777] text-white font-extrabold text-xs shadow-lg shadow-purple-900/20 active:scale-[0.98] transition"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 13. SHOPPING CART
  // ==========================================
  if (screen === 'cart') {
    return (
      <div className="pb-6 animate-screen-enter">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-purple-100/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="w-9 h-9 rounded-xl bg-[#F6F4FA] flex items-center justify-center text-[#3B1E6D]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-[#181426]">My Cart</h1>
              <p className="text-[11px] text-[#645E78]">
                {cart.reduce((s, i) => s + i.quantity, 0)} items ready to paint
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('calculator')}
            className="text-[11px] font-bold text-[#6D28D9] bg-purple-50 px-3 py-1.5 rounded-xl"
          >
            Check Litres
          </button>
        </header>

        <div className="px-5 pt-4 space-y-4">
          {cart.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-100">
              <ShoppingBag className="w-10 h-10 text-purple-300 mx-auto mb-3" />
              <p className="text-sm font-extrabold text-[#181426]">Your cart is empty</p>
              <p className="text-xs text-[#645E78] mt-1">
                Explore curated shades or use the AR room preview to pick your paint.
              </p>
              <button
                onClick={() => onNavigate('explore')}
                className="mt-4 px-5 py-3 rounded-2xl bg-[#4C1D95] text-white text-xs font-bold"
              >
                Explore Paints
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.map((item) => {
                  const p = PAINT_PRODUCTS.find((x) => x.id === item.productId);
                  const sh = PAINT_SHADES.find((x) => x.id === item.shadeId) || PAINT_SHADES[0];
                  if (!p) return null;

                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs flex items-center gap-3"
                    >
                      <div className="w-16 h-16 rounded-xl bg-[#F8F6FC] flex items-center justify-center shrink-0">
                        <PaintTinGraphic
                          shadeHex={sh.hex}
                          brand={p.brand}
                          finish={p.finish}
                          size="sm"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-extrabold text-[#181426] truncate">
                            {p.name}
                          </h3>
                          <button
                            onClick={() => onRemoveCartItem(item.id)}
                            className="text-slate-300 hover:text-rose-500 transition"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: sh.hex }}
                          />
                          <span className="text-[11px] text-[#645E78] truncate">
                            {item.size} · {sh.name}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          <span className="text-sm font-extrabold text-[#3B1E6D]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>

                          <div className="flex items-center gap-2 bg-[#F6F4FA] rounded-xl px-1.5 py-1">
                            <button
                              onClick={() => onUpdateCartQty(item.id, -1)}
                              className="w-6 h-6 rounded-lg bg-white text-[#3B1E6D] flex items-center justify-center shadow-2xs"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-extrabold w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateCartQty(item.id, 1)}
                              className="w-6 h-6 rounded-lg bg-[#4C1D95] text-white flex items-center justify-center shadow-2xs"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Apply Coupon Section */}
              <div className="bg-white rounded-2xl border border-purple-100 overflow-hidden">
                <button
                  onClick={() => setShowCoupons(!showCoupons)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-extrabold text-[#3B1E6D]"
                >
                  <span className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#DB2777]" />
                    {appliedCoupon ? `Coupon Applied: ${appliedCoupon}` : 'Apply Coupon'}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${showCoupons ? 'rotate-90' : ''}`}
                  />
                </button>
                {showCoupons && (
                  <div className="px-4 pb-4 space-y-2 border-t border-slate-100 pt-3">
                    {COUPONS.map((c) => (
                      <div
                        key={c.code}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/60 border border-purple-100"
                      >
                        <div>
                          <div className="text-xs font-extrabold text-[#4C1D95]">{c.code}</div>
                          <div className="text-[10px] text-[#645E78]">{c.label}</div>
                        </div>
                        <button
                          onClick={() => {
                            setAppliedCoupon(c.code);
                            setCouponInput(c.code);
                            setShowCoupons(false);
                            showToast(`Coupon ${c.code} applied!`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#4C1D95] text-white text-[10px] font-bold"
                        >
                          Apply
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Summary */}
              <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs space-y-2.5 text-xs">
                <div className="flex justify-between text-[#645E78]">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#181426]">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span className="font-bold">−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#645E78]">
                  <span>Delivery Charges</span>
                  <span className="font-bold text-emerald-600">₹0 (Free)</span>
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex justify-between items-center text-sm">
                  <span className="font-extrabold text-[#181426]">Total</span>
                  <span className="text-lg font-extrabold text-[#3B1E6D]">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onNavigate('checkout')}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#5B21B6] to-[#DB2777] text-white font-extrabold text-sm shadow-lg shadow-purple-900/20 active:scale-[0.98] transition"
              >
                Proceed to Checkout
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // 14. EASY CHECKOUT
  // ==========================================
  if (screen === 'checkout') {
    const paymentOptions: {
      id: 'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Cash on Delivery';
      sub: string;
      icon: React.FC<{ className?: string }>;
    }[] = [
      { id: 'UPI', sub: 'Google Pay, PhonePe, Paytm', icon: Smartphone },
      { id: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
      { id: 'Net Banking', sub: 'All major Indian banks', icon: Building2 },
      { id: 'Cash on Delivery', sub: 'Pay upon paint delivery', icon: Wallet },
    ];

    return (
      <div className="pb-8 animate-screen-enter">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-purple-100/70">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => onNavigate('cart')}
              className="w-9 h-9 rounded-xl bg-[#F6F4FA] flex items-center justify-center text-[#3B1E6D]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-base font-extrabold text-[#181426]">Easy Checkout</h1>
          </div>

          {/* 3-step indicator matching Wireframe 14 */}
          <div className="flex items-center justify-between text-[11px] font-bold px-2">
            <span className="flex items-center gap-1.5 text-[#4C1D95]">
              <span className="w-5 h-5 rounded-full bg-[#4C1D95] text-white flex items-center justify-center text-[10px]">
                1
              </span>
              Address
            </span>
            <div className="h-0.5 flex-1 mx-2 bg-[#4C1D95]" />
            <span className="flex items-center gap-1.5 text-[#4C1D95]">
              <span className="w-5 h-5 rounded-full bg-[#4C1D95] text-white flex items-center justify-center text-[10px]">
                2
              </span>
              Payment
            </span>
            <div className="h-0.5 flex-1 mx-2 bg-purple-200" />
            <span className="flex items-center gap-1.5 text-[#847C99]">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-[#6D28D9] flex items-center justify-center text-[10px]">
                3
              </span>
              Review
            </span>
          </div>
        </header>

        <div className="px-5 pt-4 space-y-5">
          {/* Deliver To Card */}
          <section className="bg-white rounded-3xl p-4 border border-purple-100 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#181426] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#DB2777]" />
                Deliver to
              </span>
              <button
                onClick={() => setShowAddressPicker(!showAddressPicker)}
                className="text-xs font-bold text-[#6D28D9] hover:underline"
              >
                {showAddressPicker ? 'Done' : 'Change'}
              </button>
            </div>

            {!showAddressPicker ? (
              <div className="text-xs text-[#645E78] leading-relaxed">
                <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-[#4C1D95] font-bold text-[10px] mb-1">
                  {activeAddress.label}
                </span>
                <p className="font-bold text-[#181426]">{activeAddress.recipient}</p>
                <p>{activeAddress.line1}</p>
                <p>{activeAddress.cityPin}</p>
              </div>
            ) : (
              <div className="space-y-2 mt-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    onClick={() => {
                      setSelectedAddressId(addr.id);
                      setShowAddressPicker(false);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border text-xs transition ${
                      addr.id === selectedAddressId
                        ? 'border-[#6D28D9] bg-purple-50/70'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="font-extrabold text-[#181426]">{addr.label}</div>
                    <div className="text-[#645E78]">
                      {addr.line1}, {addr.cityPin}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="space-y-2.5">
            <h2 className="text-xs font-extrabold text-[#181426]">Payment Method</h2>
            <div className="space-y-2">
              {paymentOptions.map(({ id, sub, icon: Icon }) => {
                const selected = paymentMethod === id;
                return (
                  <button
                    key={id}
                    onClick={() => setPaymentMethod(id)}
                    className={`w-full p-3.5 rounded-2xl border flex items-center justify-between transition ${
                      selected
                        ? 'border-[#6D28D9] bg-purple-50/60 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-purple-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          selected ? 'bg-[#4C1D95] text-white' : 'bg-[#F6F4FA] text-[#645E78]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-extrabold text-[#181426]">{id}</div>
                        <div className="text-[10px] text-[#645E78]">{sub}</div>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selected ? 'border-[#6D28D9]' : 'border-slate-300'
                      }`}
                    >
                      {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#6D28D9]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Have a Coupon? */}
          <section className="bg-white rounded-2xl p-3.5 border border-slate-100">
            <label className="block text-xs font-extrabold text-[#181426] mb-2">
              Have a Coupon?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Try HERCOLOURS10"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F6F4FA] text-xs font-semibold uppercase outline-none focus:ring-2 focus:ring-purple-200"
              />
              <button
                onClick={() => {
                  const found = COUPONS.find(
                    (c) => c.code === couponInput.trim().toUpperCase()
                  );
                  if (found) {
                    setAppliedCoupon(found.code);
                    showToast(`Applied ${found.code} — saved ${formatINR(found.value)}!`);
                  } else {
                    showToast('Try HERCOLOURS10, FIRSTPAINT, or FREECOAT');
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-[#181426] text-white text-xs font-bold"
              >
                Apply
              </button>
            </div>
          </section>

          {/* Total & Place Order */}
          <div className="bg-purple-50/70 rounded-3xl p-4 border border-purple-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#645E78]">Total Amount</div>
                <div className="text-xl font-extrabold text-[#3B1E6D]">
                  {formatINR(grandTotal || 4150)}
                </div>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                100% Secure
              </div>
            </div>

            <button
              onClick={() => onPlaceOrder(paymentMethod, grandTotal || 4150)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#5B21B6] via-[#6D28D9] to-[#DB2777] text-white font-extrabold text-sm shadow-lg shadow-purple-900/25 active:scale-[0.98] transition"
            >
              Place Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 15. ORDER SUCCESS
  // ==========================================
  if (screen === 'order-success') {
    const latestOrder = orders[0];
    return (
      <div className="min-h-[760px] flex flex-col items-center justify-between px-6 py-12 bg-gradient-to-b from-[#FAF8FF] to-white text-center animate-screen-enter">
        <div className="w-full" />

        <div className="flex flex-col items-center">
          <div className="relative mb-6 animate-pop-in">
            <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Check className="w-9 h-9 stroke-[3]" />
              </div>
            </div>
            {/* Paint dot confetti */}
            <span className="absolute -top-1 -right-2 w-3.5 h-3.5 rounded-full bg-[#DB2777]" />
            <span className="absolute bottom-1 -left-3 w-3 h-3 rounded-full bg-[#FACC15]" />
            <span className="absolute top-6 -left-4 w-2.5 h-2.5 rounded-full bg-[#6D28D9]" />
          </div>

          <h1 className="text-2xl font-extrabold text-[#181426]">Order Confirmed!</h1>
          <p className="text-xs text-[#645E78] mt-2 max-w-[240px] leading-relaxed">
            Thank you for shopping with Her Colours. Your custom-tinted paint buckets are being prepared.
          </p>

          <div className="mt-7 w-full rounded-3xl bg-white border border-purple-100 shadow-sm p-5 space-y-3 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#645E78]">Order ID</span>
              <span className="font-extrabold text-[#3B1E6D]">{latestOrder.id}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#645E78]">Estimated Delivery</span>
              <span className="font-extrabold text-emerald-700">
                {latestOrder.estimatedDelivery}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#645E78]">Payment Method</span>
              <span className="font-bold text-[#181426]">{latestOrder.paymentMethod}</span>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
              <span className="font-bold text-[#181426]">Amount Paid</span>
              <span className="text-sm font-extrabold text-[#DB2777]">
                {formatINR(latestOrder.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="w-full space-y-2.5 mt-8">
          <button
            onClick={() => {
              setActiveOrderId(latestOrder.id);
              onNavigate('order-tracking');
            }}
            className="w-full py-4 rounded-2xl bg-[#4C1D95] hover:bg-[#5B21B6] text-white font-extrabold text-sm shadow-lg shadow-purple-900/20 transition"
          >
            Track Order
          </button>
          <button
            onClick={() => onNavigate('home')}
            className="w-full py-3.5 rounded-2xl bg-[#F6F4FA] text-[#4C1D95] font-bold text-xs hover:bg-purple-100 transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // 16. ORDER TRACKING
  // ==========================================
  if (screen === 'order-tracking') {
    const timeline = [
      { title: 'Order Confirmed', time: '20 May 2024, 10:30 AM' },
      { title: 'Packed', time: '20 May 2024, 02:15 PM' },
      { title: 'Shipped', time: '21 May 2024, 09:20 AM' },
      { title: 'Out for Delivery', time: '22 May 2024, 08:40 AM' },
      { title: 'Delivered', time: `Expected: ${activeOrder.estimatedDelivery}, 06:00 PM` },
    ];

    return (
      <div className="pb-8 animate-screen-enter">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-purple-100/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="w-9 h-9 rounded-xl bg-[#F6F4FA] flex items-center justify-center text-[#3B1E6D]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-[#181426]">Track Order</h1>
              <p className="text-[11px] text-[#645E78]">Live delivery milestones</p>
            </div>
          </div>
          {orders.length > 1 && (
            <select
              value={activeOrder.id}
              onChange={(e) => setActiveOrderId(e.target.value)}
              className="text-[10px] font-bold bg-purple-50 text-[#4C1D95] px-2.5 py-1.5 rounded-lg outline-none"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.id}
                </option>
              ))}
            </select>
          )}
        </header>

        <div className="px-5 pt-4 space-y-4">
          {/* Order Header Card */}
          <div className="bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] text-white rounded-3xl p-4 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">Order ID: {activeOrder.id}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
                {formatINR(activeOrder.totalAmount)}
              </span>
            </div>
            <p className="text-[11px] text-purple-200 mt-1">
              Placed on {activeOrder.placedDate}
            </p>
            <p className="text-[11px] text-white/90 mt-2 line-clamp-2 bg-white/10 rounded-xl p-2">
              {activeOrder.itemsSummary}
            </p>
          </div>

          {/* Vertical Live Timeline */}
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs">
            <div className="space-y-0">
              {timeline.map((step, idx) => {
                const completed = idx < activeOrder.statusStep;
                const current = idx === activeOrder.statusStep;
                const isLast = idx === timeline.length - 1;
                return (
                  <div key={step.title} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          completed
                            ? 'bg-emerald-500 text-white'
                            : current
                            ? 'bg-[#6D28D9] text-white ring-4 ring-purple-100'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {completed ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : current ? (
                          <Truck className="w-3.5 h-3.5" />
                        ) : (
                          <Package className="w-3.5 h-3.5" />
                        )}
                      </div>
                      {!isLast && (
                        <div
                          className={`w-0.5 h-9 my-1 ${
                            completed ? 'bg-emerald-400' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </div>
                    <div className="pb-4">
                      <div
                        className={`text-xs font-extrabold ${
                          current
                            ? 'text-[#4C1D95]'
                            : completed
                            ? 'text-[#181426]'
                            : 'text-[#948FA6]'
                        }`}
                      >
                        {step.title}
                        {current && (
                          <span className="ml-2 px-2 py-0.5 rounded-full bg-purple-100 text-[#6D28D9] text-[9px] font-bold">
                            In Progress
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#645E78] mt-0.5">{step.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Partner Card matching Wireframe 16 */}
          <div className="bg-white rounded-2xl p-4 border border-purple-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#4C1D95] flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-[#645E78]">Delivery Partner</div>
                <div className="text-xs font-extrabold text-[#181426]">
                  {activeOrder.deliveryPartner}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => showToast(`Calling ${activeOrder.deliveryPartner} courier...`)}
                className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center hover:bg-emerald-100 transition"
                aria-label="Call courier"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                onClick={() => showToast(`Opened live chat with ${activeOrder.deliveryPartner}`)}
                className="w-9 h-9 rounded-xl bg-purple-50 text-[#6D28D9] flex items-center justify-center hover:bg-purple-100 transition"
                aria-label="Message courier"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                onNavigate('profile');
                setProfileSheet('help');
              }}
              className="py-3.5 rounded-2xl bg-[#181426] text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Headphones className="w-4 h-4" />
              Need Help?
            </button>
            <button
              onClick={() => {
                onAddToCart(PAINT_PRODUCTS[0], PAINT_SHADES[1]);
                showToast('Added order items back to Cart for Reorder!');
                onNavigate('cart');
              }}
              className="py-3.5 rounded-2xl bg-purple-50 text-[#4C1D95] font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              Reorder
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 17. PROFILE & ACCOUNT
  // ==========================================
  const menuItems = [
    {
      label: 'My Orders',
      sub: `${orders.length} active order`,
      icon: Package,
      action: () => onNavigate('order-tracking'),
    },
    {
      label: 'Wishlist & Saved Previews',
      sub: `${wishlistIds.length} paints · ${savedPreviews.length} previews`,
      icon: Heart,
      action: () => onNavigate('wishlist'),
    },
    {
      label: 'Saved Addresses',
      sub: `${addresses.length} locations in Coimbatore`,
      icon: MapPin,
      action: () => setProfileSheet('addresses'),
    },
    {
      label: 'Payment Methods',
      sub: 'UPI, Cards & Net Banking',
      icon: CreditCard,
      action: () => setProfileSheet('payments'),
    },
    {
      label: 'Nearby Store Locator',
      sub: '3 Her Colours studios near you',
      icon: Store,
      action: () => setProfileSheet('stores'),
    },
    {
      label: 'Settings',
      sub: 'Notifications, units & theme',
      icon: Settings,
      action: () => setProfileSheet('settings'),
    },
    {
      label: 'Help & Support',
      sub: '24/7 paint expert assistance',
      icon: Headphones,
      action: () => setProfileSheet('help'),
    },
  ];

  return (
    <div className="pb-8 animate-screen-enter relative">
      <header className="bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#9D174D] text-white px-5 pt-6 pb-8 rounded-b-[32px] shadow-md">
        <div className="flex items-center gap-3.5">
          <AnbarasanAvatar size={60} className="ring-3 ring-white/40 shadow-md" />
          <div>
            <h1 className="text-lg font-extrabold leading-tight">{userName}</h1>
            <p className="text-xs text-purple-100">{userEmail}</p>
            <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
              <Home className="w-3 h-3" /> Homeowner · Coimbatore
            </span>
          </div>
        </div>

        {/* Saved Stats Bar */}
        <div className="grid grid-cols-3 gap-2 mt-5">
          <div className="bg-white/12 backdrop-blur-xs rounded-2xl p-2.5 text-center">
            <div className="text-base font-extrabold">{savedPreviews.length}</div>
            <div className="text-[10px] text-purple-100">AR Previews</div>
          </div>
          <div className="bg-white/12 backdrop-blur-xs rounded-2xl p-2.5 text-center">
            <div className="text-base font-extrabold">{savedCalculations.length + 1}</div>
            <div className="text-[10px] text-purple-100">Saved Plans</div>
          </div>
          <div className="bg-white/12 backdrop-blur-xs rounded-2xl p-2.5 text-center">
            <div className="text-base font-extrabold">{orders.length}</div>
            <div className="text-[10px] text-purple-100">Orders</div>
          </div>
        </div>
      </header>

      <div className="px-5 pt-5 space-y-2.5">
        {menuItems.map(({ label, sub, icon: Icon, action }) => (
          <button
            key={label}
            onClick={action}
            className="w-full bg-white rounded-2xl p-3.5 border border-slate-100 shadow-2xs hover:border-purple-200 flex items-center justify-between transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F6F4FA] text-[#5B21B6] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-extrabold text-[#181426]">{label}</div>
                <div className="text-[10px] text-[#645E78]">{sub}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        ))}

        <button
          onClick={() => {
            showToast('Logged out safely');
            onNavigate('login');
          }}
          className="w-full bg-rose-50 hover:bg-rose-100 rounded-2xl p-3.5 text-rose-600 flex items-center justify-between transition mt-2"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white text-rose-600 flex items-center justify-center">
              <LogOut className="w-4 h-4" />
            </div>
            <span className="text-xs font-extrabold">Logout</span>
          </div>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Sub-Panels / Bottom Sheets so every Profile option works interactively */}
      {profileSheet !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setProfileSheet('none')}
          />
          <div className="relative w-full max-w-[380px] bg-white rounded-3xl p-5 shadow-2xl z-10 max-h-[75vh] overflow-y-auto animate-screen-enter">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
              <h3 className="text-sm font-extrabold text-[#181426]">
                {profileSheet === 'addresses' && 'Saved Addresses'}
                {profileSheet === 'payments' && 'Payment Methods'}
                {profileSheet === 'stores' && 'Nearby Paint Stores (Coimbatore)'}
                {profileSheet === 'settings' && 'App Settings'}
                {profileSheet === 'help' && 'Paint Expert Help & Support'}
              </h3>
              <button
                onClick={() => setProfileSheet('none')}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {profileSheet === 'addresses' && (
              <div className="space-y-2.5">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className={`p-3.5 rounded-2xl border text-xs ${
                      a.id === selectedAddressId
                        ? 'border-[#6D28D9] bg-purple-50/50'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#4C1D95]">{a.label}</span>
                      {a.id === selectedAddressId && (
                        <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Default
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-[#181426] mt-1">{a.recipient}</p>
                    <p className="text-[#645E78]">{a.line1}, {a.cityPin}</p>
                    <p className="text-[#645E78] mt-0.5">{a.phone}</p>
                  </div>
                ))}
              </div>
            )}

            {profileSheet === 'payments' && (
              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-center justify-between">
                  <div>
                    <div className="font-extrabold text-[#181426]">anbarasan@okaxis</div>
                    <div className="text-[10px] text-[#645E78]">Verified UPI ID · Primary</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="font-extrabold text-[#181426]">HDFC Visa •••• 4821</div>
                    <div className="text-[10px] text-[#645E78]">Expires 09/28</div>
                  </div>
                  <CreditCard className="w-4 h-4 text-[#6D28D9]" />
                </div>
              </div>
            )}

            {profileSheet === 'stores' && (
              <div className="space-y-3">
                {NEARBY_STORES.map((st) => (
                  <div
                    key={st.id}
                    className="p-3.5 rounded-2xl border border-purple-100 bg-[#FAF9FC] space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#181426]">{st.name}</div>
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#4C1D95] text-[10px] font-bold shrink-0">
                        {st.distanceKm} km
                      </span>
                    </div>
                    <p className="text-[11px] text-[#645E78]">{st.area}</p>
                    <div className="flex items-center gap-3 text-[10px] text-[#645E78]">
                      <span className="text-amber-500 font-bold">★ {st.rating}</span>
                      <span>Open until {st.openUntil}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {st.services.map((srv) => (
                        <span
                          key={srv}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[9px] font-semibold text-[#4C1D95]"
                        >
                          {srv}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => showToast(`Calling ${st.name} (${st.phone})...`)}
                      className="mt-1.5 w-full py-2 rounded-xl bg-[#4C1D95] text-white text-[11px] font-bold"
                    >
                      Call Store · {st.phone}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {profileSheet === 'settings' && (
              <div className="space-y-3 text-xs">
                {[
                  { label: 'Order & Delivery Alerts', on: true },
                  { label: 'AI Colour Trend Digest', on: true },
                  { label: 'Measurement Units (Feet / Litres)', on: true },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F4FA]"
                  >
                    <span className="font-bold text-[#181426]">{s.label}</span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                      Enabled
                    </span>
                  </div>
                ))}
              </div>
            )}

            {profileSheet === 'help' && (
              <div className="space-y-3 text-xs">
                <p className="text-[#645E78] leading-relaxed">
                  Need help choosing finishes, matching lighting, or booking a verified painter in Coimbatore?
                </p>
                <button
                  onClick={() => {
                    setProfileSheet('none');
                    showToast('Connected to Her Colours Paint Specialist!');
                  }}
                  className="w-full py-3 rounded-2xl bg-[#4C1D95] text-white font-bold"
                >
                  Book Free 15-Min Colour Consultation
                </button>
                <div className="p-3 rounded-2xl bg-purple-50 text-[#4C1D95] font-semibold text-center">
                  Toll-Free Support: 1800-120-7246
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
