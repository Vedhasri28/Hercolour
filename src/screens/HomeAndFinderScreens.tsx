import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Calculator,
  Camera,
  Check,
  ChefHat,
  Crown,
  Flame,
  Heart,
  Menu,
  Scale,
  Search,
  SlidersHorizontal,
  Sofa,
  Sparkles,
  Star,
  BedDouble,
  Palette,
  Minimize2,
  X,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { AnbarasanAvatar, BrandLogoMark, PaintTinGraphic } from '../components/BrandMark';
import { RoomVisualizerCanvas } from '../components/RoomVisualizerCanvas';
import { COLOUR_FAMILIES, PAINT_PRODUCTS, PAINT_SHADES, formatINR } from '../data/catalog';
import {
  ColourFamily,
  FilterState,
  FinishType,
  PaintProduct,
  PaintShade,
  PaintUsageType,
  RoomType,
  ScreenId,
  StyleType,
} from '../types';

interface HomeAndFinderProps {
  screen: 'home' | 'smart-finder' | 'filters' | 'explore';
  userName: string;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  compareIds: [string, string];
  onAddToCompare: (productId: string) => void;
  recentlyViewedIds: string[];
  onNavigate: (screen: ScreenId) => void;
  onSelectProduct: (productId: string) => void;
  onTryShadeOnWall: (shade: PaintShade, room?: RoomType) => void;
  onOpenStoreLocator: () => void;
}

export const HomeAndFinderScreens: React.FC<HomeAndFinderProps> = ({
  screen,
  userName,
  filters,
  setFilters,
  wishlistIds,
  toggleWishlist,
  compareIds,
  onAddToCompare,
  recentlyViewedIds,
  onNavigate,
  onSelectProduct,
  onTryShadeOnWall,
  onOpenStoreLocator,
}) => {
  const [heroShadeIdx, setHeroShadeIdx] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);

  // Smart Colour Finder state
  const [selectedRoom, setSelectedRoom] = useState<RoomType>('Living Room');
  const [selectedStyle, setSelectedStyle] = useState<StyleType>('Modern');

  // Explore catalog tabs & load more
  const [exploreTab, setExploreTab] = useState<'All' | 'Trending' | 'New Arrivals'>('All');
  const [visibleCount, setVisibleCount] = useState(4);

  const heroShades = [PAINT_SHADES[0], PAINT_SHADES[1], PAINT_SHADES[2], PAINT_SHADES[3]];
  const activeHeroShade = heroShades[heroShadeIdx];

  // Filtered products
  const filteredProducts = useMemo(() => {
    return PAINT_PRODUCTS.filter((p) => {
      if (
        filters.search.trim() &&
        !`${p.name} ${p.brand} ${p.finish} ${p.type}`
          .toLowerCase()
          .includes(filters.search.toLowerCase())
      ) {
        return false;
      }
      if (filters.brand !== 'All' && p.brand !== filters.brand) return false;
      if (filters.finish !== 'All' && p.finish !== filters.finish) return false;
      if (filters.type !== 'All' && p.type !== filters.type) return false;
      if (p.basePrice > filters.maxPrice) return false;
      if (
        filters.colourFamily !== 'All' &&
        !p.availableFamilies.includes(filters.colourFamily)
      ) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.brand !== 'All') c++;
    if (filters.colourFamily !== 'All') c++;
    if (filters.finish !== 'All') c++;
    if (filters.type !== 'All') c++;
    if (filters.maxPrice < 5000) c++;
    return c;
  }, [filters]);

  // AI Smart Colour Finder recommendations
  const aiRecommendedShades = useMemo(() => {
    const scored = PAINT_SHADES.map((shade) => {
      let score = 70;
      if (shade.rooms.includes(selectedRoom)) score += 16;
      if (shade.styles.includes(selectedStyle)) score += 12;
      if (shade.trending) score += 2;
      return { shade, score: Math.min(score, 99) };
    }).sort((a, b) => b.score - a.score);
    return scored.slice(0, 6);
  }, [selectedRoom, selectedStyle]);

  const getProductShade = (product: PaintProduct) =>
    PAINT_SHADES.find((s) => s.id === product.defaultShadeId) || PAINT_SHADES[0];

  // ==========================================
  // 4. HOME DASHBOARD
  // ==========================================
  if (screen === 'home') {
    const recentProducts = recentlyViewedIds
      .map((id) => PAINT_PRODUCTS.find((p) => p.id === id))
      .filter(Boolean) as PaintProduct[];

    return (
      <div className="relative pb-6 animate-screen-enter">
        {/* Top App Bar */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md px-5 pt-4 pb-3 border-b border-purple-100/60">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDrawer(true)}
                className="w-9 h-9 rounded-xl bg-[#F6F4FA] hover:bg-purple-100/70 flex items-center justify-center text-[#3B1E6D] transition"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5">
                <AnbarasanAvatar size={36} className="ring-2 ring-purple-100" />
                <div>
                  <p className="text-[11px] font-medium text-[#645E78] leading-none">
                    Coimbatore · Home
                  </p>
                  <h1 className="text-base font-extrabold text-[#181426] leading-tight mt-0.5">
                    Hi, {userName}
                  </h1>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-9 h-9 rounded-xl bg-[#F6F4FA] hover:bg-purple-100/70 flex items-center justify-center text-[#3B1E6D] transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#DB2777] ring-2 ring-white" />
            </button>
          </div>

          {/* Fitts's Law: Top Quick Search Bar */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#847C99] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onNavigate('explore');
                }}
                placeholder="Search colours, brands, products..."
                className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#F6F4FA] border border-transparent focus:border-[#6D28D9]/40 focus:bg-white text-xs text-[#181426] outline-none transition"
              />
            </div>
            <button
              onClick={() => onNavigate('filters')}
              className="relative w-10 h-10 rounded-2xl bg-[#4C1D95] text-white flex items-center justify-center shadow-sm hover:bg-[#5B21B6] transition shrink-0"
              aria-label="Advanced Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DB2777] text-[9px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Notifications Popover */}
        {showNotifications && (
          <div className="mx-5 mt-3 p-4 rounded-2xl bg-white border border-purple-100 shadow-lg space-y-2.5 animate-screen-enter">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3B1E6D]">Notifications</span>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => {
                setShowNotifications(false);
                onNavigate('order-tracking');
              }}
              className="w-full text-left p-2.5 rounded-xl bg-purple-50/70 hover:bg-purple-50 transition"
            >
              <p className="text-xs font-bold text-[#181426]">Order #HC123456789 is Out for Delivery</p>
              <p className="text-[11px] text-[#645E78] mt-0.5">Ecom Express arrives today by 6:00 PM</p>
            </button>
            <div className="p-2.5 rounded-xl bg-pink-50/60">
              <p className="text-xs font-bold text-[#181426]">Use HERCOLOURS10 for 10% OFF</p>
              <p className="text-[11px] text-[#645E78] mt-0.5">Valid on all Asian Paints & Dulux buckets</p>
            </div>
          </div>
        )}

        {/* Quick Navigation Drawer */}
        {showDrawer && (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setShowDrawer(false)}
            />
            <div className="relative w-72 max-w-[82%] bg-white h-full p-6 flex flex-col justify-between shadow-2xl z-10">
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <BrandLogoMark size={32} />
                    <span className="font-serif-brand text-xl text-[#3B1E6D]">Her Colours</span>
                  </div>
                  <button
                    onClick={() => setShowDrawer(false)}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-5 space-y-1.5">
                  {[
                    { label: 'AR Wall Visualizer', icon: Camera, target: 'ar-preview' as ScreenId },
                    { label: 'Paint Quantity Calculator', icon: Calculator, target: 'calculator' as ScreenId },
                    { label: 'AI Smart Colour Finder', icon: Sparkles, target: 'smart-finder' as ScreenId },
                    { label: 'Compare Paint Products', icon: Scale, target: 'compare' as ScreenId },
                    { label: 'Wishlist & Saved Previews', icon: Heart, target: 'wishlist' as ScreenId },
                    { label: 'Track My Orders', icon: Check, target: 'order-tracking' as ScreenId },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        setShowDrawer(false);
                        onNavigate(item.target);
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-[#181426] hover:bg-purple-50 hover:text-[#6D28D9] transition"
                    >
                      <item.icon className="w-4 h-4 text-[#6D28D9]" />
                      {item.label}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      onOpenStoreLocator();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-[#181426] hover:bg-purple-50 hover:text-[#6D28D9] transition"
                  >
                    <MapPin className="w-4 h-4 text-[#DB2777]" />
                    Nearby Store Locator
                  </button>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 text-[11px] text-[#847C99]">
                Her Colours v2.0 · Coimbatore
              </div>
            </div>
          </div>
        )}

        <div className="px-5 pt-4 space-y-6">
          {/* 0.5-SECOND ATTENTION GRAB HERO BANNER */}
          <section className="relative rounded-3xl overflow-hidden shadow-[0_12px_30px_rgba(76,29,149,0.16)] border border-purple-100">
            <div className="h-48 relative">
              <RoomVisualizerCanvas
                room="Living Room"
                wallHex={activeHeroShade.hex}
                finish="Satin"
                lighting="Daylight"
                compact
              />
              {/* Editorial gradient scrim for crisp readability */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#1E1038]/85 via-[#2E1654]/50 to-transparent" />

              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                <div className="max-w-[66%]">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-semibold">
                    <Sparkles className="w-3 h-3 text-amber-300" /> AR Wall Studio
                  </span>
                  <h2 className="mt-2 text-[21px] font-extrabold text-white leading-[1.15] tracking-tight">
                    Find Your Perfect Paint Colour
                  </h2>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => onNavigate('explore')}
                    className="px-4 py-2.5 rounded-xl bg-white text-[#4C1D95] font-extrabold text-xs shadow-md hover:bg-purple-50 active:scale-95 transition flex items-center gap-1.5"
                  >
                    Explore Colours
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Live Hero Wall Swatch Switcher */}
                  <div className="flex items-center gap-1.5 bg-black/35 backdrop-blur-md px-2 py-1.5 rounded-full">
                    {heroShades.map((sh, i) => (
                      <button
                        key={sh.id}
                        onClick={() => setHeroShadeIdx(i)}
                        title={`Preview ${sh.name}`}
                        className={`w-4 h-4 rounded-full transition-transform ${
                          heroShadeIdx === i ? 'scale-125 ring-2 ring-white' : 'opacity-80'
                        }`}
                        style={{ backgroundColor: sh.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* QUICK ACTIONS (2x2 Grid — Miller's Law & Fitts's Law) */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-[#181426]">Quick Actions</h3>
              <button
                onClick={() => onNavigate('explore')}
                className="text-xs font-semibold text-[#6D28D9]"
              >
                View All
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate('ar-preview')}
                className="group p-4 rounded-2xl bg-gradient-to-br from-[#F5F3FF] to-[#EDE9FE] border border-purple-100/80 text-left hover:shadow-md active:scale-[0.98] transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shadow-sm mb-3 group-hover:scale-105 transition">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="text-xs font-extrabold text-[#181426]">Paint Preview (AR)</div>
                <div className="text-[11px] text-[#645E78] mt-0.5">Try shades live on walls</div>
              </button>

              <button
                onClick={() => onNavigate('calculator')}
                className="group p-4 rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border border-orange-100 text-left hover:shadow-md active:scale-[0.98] transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EA580C] text-white flex items-center justify-center shadow-sm mb-3 group-hover:scale-105 transition">
                  <Calculator className="w-5 h-5" />
                </div>
                <div className="text-xs font-extrabold text-[#181426]">Quantity Calculator</div>
                <div className="text-[11px] text-[#645E78] mt-0.5">Exact litres & buckets</div>
              </button>

              <button
                onClick={() => onNavigate('smart-finder')}
                className="group p-4 rounded-2xl bg-gradient-to-br from-[#FDF2F8] to-[#FCE7F3] border border-pink-100 text-left hover:shadow-md active:scale-[0.98] transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#DB2777] text-white flex items-center justify-center shadow-sm mb-3 group-hover:scale-105 transition">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="text-xs font-extrabold text-[#181426]">Smart Colour Finder</div>
                <div className="text-[11px] text-[#645E78] mt-0.5">AI palettes by room</div>
              </button>

              <button
                onClick={() => onNavigate('compare')}
                className="group p-4 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5] border border-emerald-100 text-left hover:shadow-md active:scale-[0.98] transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#059669] text-white flex items-center justify-center shadow-sm mb-3 group-hover:scale-105 transition">
                  <Scale className="w-5 h-5" />
                </div>
                <div className="text-xs font-extrabold text-[#181426]">Compare Products</div>
                <div className="text-[11px] text-[#645E78] mt-0.5">Finish, price & ratings</div>
              </button>
            </div>
          </section>

          {/* FEATURED COLOURS */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#181426]">Featured Colours</h3>
                <p className="text-[11px] text-[#645E78]">Tap any shade to try on your wall</p>
              </div>
              <button
                onClick={() => onNavigate('ar-preview')}
                className="text-xs font-semibold text-[#6D28D9]"
              >
                View All
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {PAINT_SHADES.slice(0, 6).map((shade) => (
                <button
                  key={shade.id}
                  onClick={() => onTryShadeOnWall(shade)}
                  className="shrink-0 w-28 rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden hover:shadow-md active:scale-95 transition text-left"
                >
                  <div
                    className="h-20 w-full relative"
                    style={{ backgroundColor: shade.hex }}
                  >
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/30 backdrop-blur-sm text-[9px] font-bold text-white">
                      Try AR
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="text-[11px] font-bold text-[#181426] truncate">
                      {shade.name}
                    </div>
                    <div className="text-[10px] text-[#847C99]">{shade.code}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* RECOMMENDED PAINTS / RECENTLY VIEWED */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-[#181426]">
                {recentProducts.length > 0 ? 'Recently Viewed' : 'Popular Paints'}
              </h3>
              <button
                onClick={() => onNavigate('explore')}
                className="text-xs font-semibold text-[#6D28D9]"
              >
                Shop All
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(recentProducts.length >= 2 ? recentProducts.slice(0, 2) : PAINT_PRODUCTS.slice(0, 2)).map(
                (product) => {
                  const shade = getProductShade(product);
                  const isWished = wishlistIds.includes(product.id);
                  return (
                    <div
                      key={product.id}
                      onClick={() => onSelectProduct(product.id)}
                      className="cursor-pointer rounded-2xl bg-white border border-slate-100 p-3 shadow-sm hover:shadow-md transition relative"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center"
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isWished ? 'fill-[#DB2777] text-[#DB2777]' : 'text-slate-400'
                          }`}
                        />
                      </button>
                      <div className="h-24 rounded-xl bg-[#F8F6FC] flex items-center justify-center mb-2.5">
                        <PaintTinGraphic
                          shadeHex={shade.hex}
                          brand={product.brand}
                          finish={product.finish}
                          size="md"
                        />
                      </div>
                      <div className="text-[10px] font-semibold text-[#6D28D9]">
                        {product.brand}
                      </div>
                      <div className="text-xs font-extrabold text-[#181426] truncate mt-0.5">
                        {product.name}
                      </div>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-xs font-extrabold text-[#3B1E6D]">
                          {formatINR(product.basePrice)}
                        </span>
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-500">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {product.rating}
                        </span>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ==========================================
  // 5. SMART COLOUR FINDER (AI)
  // ==========================================
  if (screen === 'smart-finder') {
    const rooms: { id: RoomType; icon: React.FC<{ className?: string }> }[] = [
      { id: 'Living Room', icon: Sofa },
      { id: 'Bedroom', icon: BedDouble },
      { id: 'Kitchen', icon: ChefHat },
      { id: 'Office', icon: Briefcase },
    ];

    const styles: { id: StyleType; icon: React.FC<{ className?: string }> }[] = [
      { id: 'Modern', icon: Sparkles },
      { id: 'Minimal', icon: Minimize2 },
      { id: 'Classic', icon: Crown },
      { id: 'Bold', icon: Flame },
    ];

    const topShade = aiRecommendedShades[0].shade;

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
              <h1 className="text-base font-extrabold text-[#181426]">Smart Colour Finder</h1>
              <p className="text-[11px] text-[#645E78]">AI-powered shade matching</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#6D28D9] text-[10px] font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> AI
          </span>
        </header>

        <div className="px-5 pt-5 space-y-6">
          {/* 1. Choose Room Type */}
          <section>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#645E78] mb-3">
              1. Choose Room Type
            </h2>
            <div className="grid grid-cols-4 gap-2.5">
              {rooms.map(({ id, icon: Icon }) => {
                const active = selectedRoom === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedRoom(id)}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition ${
                      active
                        ? 'bg-[#4C1D95] text-white border-[#4C1D95] shadow-md shadow-purple-900/20'
                        : 'bg-white text-[#181426] border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold text-center leading-tight">
                      {id.replace(' Room', '')}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Choose Style */}
          <section>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#645E78] mb-3">
              2. Choose Style
            </h2>
            <div className="grid grid-cols-4 gap-2.5">
              {styles.map(({ id, icon: Icon }) => {
                const active = selectedStyle === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedStyle(id)}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition ${
                      active
                        ? 'bg-[#DB2777] text-white border-[#DB2777] shadow-md shadow-pink-600/20'
                        : 'bg-white text-[#181426] border-slate-200 hover:border-pink-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold">{id}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Live AI Preview Card */}
          <section className="rounded-3xl overflow-hidden bg-white border border-purple-100 shadow-sm">
            <div className="h-36 relative">
              <RoomVisualizerCanvas
                room={selectedRoom}
                wallHex={topShade.hex}
                finish="Matte"
                lighting="Daylight"
                compact
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-extrabold text-[#4C1D95] shadow-sm">
                Top AI Pick · {aiRecommendedShades[0].score}% Match
              </div>
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-xl shadow-inner border border-black/10"
                  style={{ backgroundColor: topShade.hex }}
                />
                <div>
                  <div className="text-xs font-extrabold text-[#181426]">{topShade.name}</div>
                  <div className="text-[11px] text-[#645E78]">{topShade.mood}</div>
                </div>
              </div>
              <button
                onClick={() => onTryShadeOnWall(topShade, selectedRoom)}
                className="px-3 py-2 rounded-xl bg-[#6D28D9] text-white text-[11px] font-bold hover:bg-[#5B21B6] transition"
              >
                Try on Wall
              </button>
            </div>
          </section>

          {/* Recommended Colours For You */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-[#181426]">Recommended Colours For You</h2>
              <span className="text-[11px] text-[#6D28D9] font-semibold">
                {selectedStyle} · {selectedRoom}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {aiRecommendedShades.map(({ shade, score }) => (
                <button
                  key={shade.id}
                  onClick={() => onTryShadeOnWall(shade, selectedRoom)}
                  className="group rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden text-left hover:shadow-md active:scale-95 transition"
                >
                  <div
                    className="h-20 relative"
                    style={{ backgroundColor: shade.hex }}
                  >
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/30 text-white text-[9px] font-bold">
                      {score}%
                    </span>
                  </div>
                  <div className="p-2">
                    <div className="text-[11px] font-bold text-[#181426] truncate">
                      {shade.name}
                    </div>
                    <div className="text-[9px] text-[#847C99]">{shade.code}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <button
            onClick={() => onNavigate('explore')}
            className="w-full py-4 rounded-2xl bg-[#4C1D95] hover:bg-[#5B21B6] text-white font-bold text-sm shadow-lg shadow-purple-900/20 active:scale-[0.98] transition"
          >
            See More Colours
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // 6. ADVANCED FILTERS
  // ==========================================
  if (screen === 'filters') {
    const brands = ['All', 'Asian Paints', 'Berger Paints', 'Nerolac', 'Dulux'];
    const finishes: (FinishType | 'All')[] = ['All', 'Matte', 'Satin', 'Gloss', 'Textured'];
    const types: (PaintUsageType | 'All')[] = ['All', 'Interior', 'Exterior'];

    return (
      <div className="min-h-full flex flex-col justify-between pb-6 animate-screen-enter bg-white">
        <div>
          <header className="sticky top-0 z-20 bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('explore')}
                className="w-9 h-9 rounded-xl bg-[#F6F4FA] flex items-center justify-center text-[#3B1E6D]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1 className="text-base font-extrabold text-[#181426]">Filters</h1>
            </div>
            <button
              onClick={() =>
                setFilters({
                  search: '',
                  brand: 'All',
                  colourFamily: 'All',
                  finish: 'All',
                  maxPrice: 5000,
                  type: 'All',
                })
              }
              className="text-xs font-bold text-[#DB2777] hover:underline"
            >
              Clear All
            </button>
          </header>

          <div className="px-5 pt-5 space-y-6">
            {/* Brand */}
            <section>
              <label className="block text-xs font-extrabold text-[#181426] mb-2.5">
                Brand
              </label>
              <select
                value={filters.brand}
                onChange={(e) => setFilters((f) => ({ ...f, brand: e.target.value }))}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#F6F4FA] border border-purple-100 text-xs font-semibold text-[#181426] outline-none focus:border-[#6D28D9]"
              >
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b === 'All' ? 'All Paint Brands' : b}
                  </option>
                ))}
              </select>
            </section>

            {/* Colour Family */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-extrabold text-[#181426]">Colour Family</label>
                {filters.colourFamily !== 'All' && (
                  <span className="text-[11px] font-semibold text-[#6D28D9]">
                    {filters.colourFamily}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {COLOUR_FAMILIES.map((fam) => {
                  const active = filters.colourFamily === fam.name;
                  return (
                    <button
                      key={fam.name}
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          colourFamily:
                            f.colourFamily === fam.name ? 'All' : (fam.name as ColourFamily),
                        }))
                      }
                      className={`p-2 rounded-2xl border flex flex-col items-center gap-1.5 transition ${
                        active
                          ? 'border-[#6D28D9] bg-purple-50/70'
                          : 'border-slate-100 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-full shadow-inner border border-black/10 flex items-center justify-center"
                        style={{ backgroundColor: fam.swatch }}
                      >
                        {active && (
                          <Check
                            className={`w-4 h-4 ${
                              fam.name === 'Whites & Cream' ? 'text-[#4C1D95]' : 'text-white'
                            }`}
                          />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold text-[#181426] text-center leading-tight">
                        {fam.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Finish */}
            <section>
              <label className="block text-xs font-extrabold text-[#181426] mb-2.5">
                Finish
              </label>
              <div className="flex flex-wrap gap-2">
                {finishes.map((fin) => {
                  const active = filters.finish === fin;
                  return (
                    <button
                      key={fin}
                      onClick={() => setFilters((f) => ({ ...f, finish: fin }))}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                        active
                          ? 'bg-[#4C1D95] text-white border-[#4C1D95] shadow-sm'
                          : 'bg-[#F6F4FA] text-[#181426] border-transparent hover:border-purple-200'
                      }`}
                    >
                      {fin}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Price Range */}
            <section>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold text-[#181426]">Price Range</label>
                <span className="text-xs font-extrabold text-[#6D28D9]">
                  Up to {formatINR(filters.maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={5000}
                step={100}
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))
                }
                className="w-full hc-slider"
              />
              <div className="flex justify-between text-[11px] font-medium text-[#847C99] mt-1.5">
                <span>₹0</span>
                <span>₹2,500</span>
                <span>₹5,000+</span>
              </div>
            </section>

            {/* Type: Interior / Exterior */}
            <section>
              <label className="block text-xs font-extrabold text-[#181426] mb-2.5">
                Paint Type
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {types.map((tp) => {
                  const active = filters.type === tp;
                  return (
                    <button
                      key={tp}
                      onClick={() => setFilters((f) => ({ ...f, type: tp }))}
                      className={`py-3 rounded-2xl text-xs font-bold border transition ${
                        active
                          ? 'bg-[#DB2777] text-white border-[#DB2777] shadow-sm'
                          : 'bg-[#F6F4FA] text-[#181426] border-transparent hover:border-pink-200'
                      }`}
                    >
                      {tp}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="px-5 pt-6">
          <button
            onClick={() => onNavigate('explore')}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] text-white font-bold text-sm shadow-lg shadow-purple-900/20 active:scale-[0.98] transition"
          >
            Show Results ({filteredProducts.length})
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // 7. PAINT PREVIEW TOOL / EXPLORE CATALOG
  // ==========================================
  const displayedProducts = filteredProducts.filter((p) => {
    if (exploreTab === 'Trending') return p.rating >= 4.4;
    if (exploreTab === 'New Arrivals') return p.finish === 'Textured' || p.finish === 'Gloss' || p.brand !== 'Asian Paints';
    return true;
  });

  return (
    <div className="pb-6 animate-screen-enter">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 pt-4 pb-3 border-b border-purple-100/60 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-extrabold text-[#181426]">Explore Paints & Colours</h1>
            <p className="text-[11px] text-[#645E78]">
              {displayedProducts.length} products matching your preferences
            </p>
          </div>
          <button
            onClick={() => onNavigate('ar-preview')}
            className="px-3 py-1.5 rounded-xl bg-purple-50 text-[#6D28D9] text-xs font-bold flex items-center gap-1.5 hover:bg-purple-100 transition"
          >
            <Palette className="w-3.5 h-3.5" />
            AR Studio
          </button>
        </div>

        {/* Search + Filter */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#847C99] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search paints, finishes..."
              className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#F6F4FA] text-xs text-[#181426] outline-none focus:bg-white focus:ring-2 focus:ring-purple-200"
            />
          </div>
          <button
            onClick={() => onNavigate('filters')}
            className="relative px-3.5 py-2.5 rounded-2xl bg-[#4C1D95] text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter
            {activeFilterCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#DB2777] text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick tabs */}
        <div className="flex items-center gap-2">
          {(['All', 'Trending', 'New Arrivals'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setExploreTab(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                exploreTab === tab
                  ? 'bg-[#181426] text-white'
                  : 'bg-[#F6F4FA] text-[#645E78] hover:text-[#181426]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="px-5 pt-4 space-y-4">
        {/* Active filter pills */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {filters.brand !== 'All' && (
              <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#4C1D95] text-[10px] font-bold">
                {filters.brand}
              </span>
            )}
            {filters.colourFamily !== 'All' && (
              <span className="px-2.5 py-1 rounded-full bg-pink-100 text-[#BE185D] text-[10px] font-bold">
                {filters.colourFamily}
              </span>
            )}
            {filters.finish !== 'All' && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                {filters.finish}
              </span>
            )}
            {filters.type !== 'All' && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {filters.type}
              </span>
            )}
            <button
              onClick={() =>
                setFilters({
                  search: '',
                  brand: 'All',
                  colourFamily: 'All',
                  finish: 'All',
                  maxPrice: 5000,
                  type: 'All',
                })
              }
              className="text-[10px] font-bold text-[#DB2777] underline ml-1"
            >
              Reset
            </button>
          </div>
        )}

        {displayedProducts.length === 0 ? (
          <div className="py-12 text-center bg-white rounded-3xl border border-slate-100 p-6">
            <p className="text-sm font-extrabold text-[#181426]">No paints match these filters</p>
            <p className="text-xs text-[#645E78] mt-1">
              Try widening your price range or clearing a filter.
            </p>
            <button
              onClick={() =>
                setFilters({
                  search: '',
                  brand: 'All',
                  colourFamily: 'All',
                  finish: 'All',
                  maxPrice: 5000,
                  type: 'All',
                })
              }
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-xs font-bold"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3.5">
              {displayedProducts.slice(0, visibleCount).map((product) => {
                const shade = getProductShade(product);
                const isWished = wishlistIds.includes(product.id);
                const inCompare = compareIds.includes(product.id);
                return (
                  <div
                    key={product.id}
                    onClick={() => onSelectProduct(product.id)}
                    className="cursor-pointer rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
                  >
                    <div className="p-3">
                      <div className="relative h-28 rounded-xl bg-gradient-to-b from-[#FAF8FF] to-[#F3F0FA] flex items-center justify-center mb-2.5">
                        {product.badge && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/90 text-[#4C1D95] text-[9px] font-extrabold shadow-xs">
                            {product.badge}
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product.id);
                          }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 shadow-xs flex items-center justify-center"
                          aria-label="Toggle wishlist"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isWished ? 'fill-[#DB2777] text-[#DB2777]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                        <PaintTinGraphic
                          shadeHex={shade.hex}
                          brand={product.brand}
                          finish={product.finish}
                          size="md"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#6D28D9]">
                          {product.brand}
                        </span>
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-500">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {product.rating}
                        </span>
                      </div>

                      <h3 className="text-xs font-extrabold text-[#181426] mt-0.5 line-clamp-1">
                        {product.name}
                      </h3>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: shade.hex }}
                        />
                        <span className="text-[10px] text-[#645E78] truncate">
                          {product.finish} · {product.type}
                        </span>
                      </div>
                    </div>

                    <div className="px-3 pb-3 pt-1 flex items-center justify-between border-t border-slate-50">
                      <span className="text-sm font-extrabold text-[#3B1E6D]">
                        {formatINR(product.basePrice)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCompare(product.id);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition ${
                          inCompare
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-[#645E78] hover:bg-purple-100 hover:text-[#6D28D9]'
                        }`}
                      >
                        <Scale className="w-3 h-3" />
                        {inCompare ? 'Added' : 'Compare'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {visibleCount < displayedProducts.length && (
              <button
                onClick={() => setVisibleCount(displayedProducts.length)}
                className="w-full py-3.5 rounded-2xl bg-white border border-purple-200 text-[#4C1D95] font-bold text-xs hover:bg-purple-50 transition"
              >
                Load More ({displayedProducts.length - visibleCount} more)
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
