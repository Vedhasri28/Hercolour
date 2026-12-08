import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calculator,
  Camera,
  Check,
  Image as ImageIcon,
  Layers,
  Moon,
  Palette,
  Scale,
  Share2,
  ShoppingCart,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Upload,
} from 'lucide-react';
import { PaintTinGraphic } from '../components/BrandMark';
import { RoomVisualizerCanvas } from '../components/RoomVisualizerCanvas';
import { PAINT_PRODUCTS, PAINT_SHADES, formatINR } from '../data/catalog';
import {
  FinishType,
  PackSize,
  PaintProduct,
  PaintShade,
  RoomType,
  SavedCalculation,
  SavedPreview,
  ScreenId,
} from '../types';

interface ToolsScreensProps {
  screen: 'ar-preview' | 'calculator' | 'compare';
  activeShade: PaintShade;
  setActiveShade: (shade: PaintShade) => void;
  activeRoom: RoomType;
  setActiveRoom: (room: RoomType) => void;
  compareIds: [string, string];
  setCompareIds: React.Dispatch<React.SetStateAction<[string, string]>>;
  onNavigate: (screen: ScreenId) => void;
  onSavePreview: (preview: Omit<SavedPreview, 'id' | 'savedAt'>) => void;
  onSaveCalculation: (calc: Omit<SavedCalculation, 'id' | 'savedAt'>) => void;
  onAddToCart: (product: PaintProduct, shade: PaintShade, size?: PackSize) => void;
  onSelectProduct: (productId: string) => void;
  showToast: (msg: string) => void;
}

export const ToolsScreens: React.FC<ToolsScreensProps> = ({
  screen,
  activeShade,
  setActiveShade,
  activeRoom,
  setActiveRoom,
  compareIds,
  setCompareIds,
  onNavigate,
  onSavePreview,
  onSaveCalculation,
  onAddToCart,
  onSelectProduct,
  showToast,
}) => {
  // === AR Preview state ===
  const [arMode, setArMode] = useState<'3D Studio' | 'Live Camera' | 'Upload Photo'>('3D Studio');
  const [finish, setFinish] = useState<FinishType>('Matte');
  const [lighting, setLighting] = useState<'Daylight' | 'Warm Sunset' | 'Evening Lamp'>('Daylight');
  const [splitPercent, setSplitPercent] = useState(100);
  const [customHex, setCustomHex] = useState<string | null>(null);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clean up camera stream when leaving Live Camera mode or unmounting
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [cameraStream]);

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    }
  };

  const startLiveCamera = async () => {
    setArMode('Live Camera');
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API unavailable in this browser. Showing 3D AR Studio instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setCameraStream(stream);
      showToast('Live AR Camera active — aim at any wall!');
    } catch {
      setCameraError('Camera permission declined or no webcam detected. You can still preview in 3D Room Studio or upload a wall photo!');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const url = URL.createObjectURL(file);
    setUploadedPhoto(url);
    setArMode('Upload Photo');
    setSplitPercent(72);
    showToast('Wall photo uploaded! Drag slider to compare Before & After.');
  };

  // === Quantity Calculator state (defaults match PDF wireframe: 400 sq.ft, 18L, 20L bucket) ===
  const [calcRoomType, setCalcRoomType] = useState<string>('Living Room');
  const [lengthFt, setLengthFt] = useState<number>(12);
  const [widthFt, setWidthFt] = useState<number>(10);
  const [heightFt, setHeightFt] = useState<number>(10);
  const [doors, setDoors] = useState<number>(1);
  const [windows, setWindows] = useState<number>(2);
  const [coats, setCoats] = useState<number>(2);
  const [calcProductId, setCalcProductId] = useState<string>(PAINT_PRODUCTS[0].id);
  const [calcPulse, setCalcPulse] = useState(false);

  const calcProduct =
    PAINT_PRODUCTS.find((p) => p.id === calcProductId) || PAINT_PRODUCTS[0];

  // Realistic paintable wall area calculation
  const rawPerimeterArea = 2 * (Math.max(1, lengthFt) + Math.max(1, widthFt)) * Math.max(1, heightFt);
  const deductions = Math.max(0, doors) * 20 + Math.max(0, windows) * 10;
  const totalWallArea = Math.max(40, Math.round(rawPerimeterArea - deductions));
  // Effective coverage per coat (~45–60 sq.ft/L for standard primer+double finish, or scaled cleanly)
  const litresPerCoat = totalWallArea / (calcProduct.coverageSqFtPerLitre * 0.37);
  const paintRequiredLitres = Math.max(1, Math.round(litresPerCoat * coats));

  const getSuggestedPack = (litres: number): { label: string; size: PackSize } => {
    if (litres <= 1) return { label: '1 Litre (1 Can)', size: '1 Litre' };
    if (litres <= 4) return { label: '4 Litre (1 Bucket)', size: '4 Litre' };
    if (litres <= 10) return { label: '10 Litre (1 Bucket)', size: '10 Litre' };
    if (litres <= 20) return { label: '20 Litre (1 Bucket)', size: '20 Litre' };
    const buckets = Math.ceil(litres / 20);
    return { label: `20 Litre (${buckets} Buckets)`, size: '20 Litre' };
  };

  const suggested = getSuggestedPack(paintRequiredLitres);

  // ==========================================
  // 8. LIVE CAMERA AR PREVIEW (WALL VISUALIZER)
  // ==========================================
  if (screen === 'ar-preview') {
    const displayedHex = customHex || activeShade.hex;
    const displayedName = customHex ? `Custom (${customHex.toUpperCase()})` : activeShade.name;

    return (
      <div className="pb-6 animate-screen-enter">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 py-3.5 border-b border-purple-100/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                stopCamera();
                onNavigate('home');
              }}
              className="w-9 h-9 rounded-xl bg-[#F6F4FA] flex items-center justify-center text-[#3B1E6D]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-sm font-extrabold text-[#181426]">AR Wall Preview</h1>
              <p className="text-[11px] text-[#645E78]">Real-time wall visualizer</p>
            </div>
          </div>

          <button
            onClick={() => {
              onSavePreview({
                room: activeRoom,
                shadeId: activeShade.id,
                finish,
                lighting,
              });
              showToast(`Saved "${displayedName}" ${activeRoom} preview to Favourites!`);
            }}
            className="px-3 py-2 rounded-xl bg-purple-50 text-[#6D28D9] text-xs font-bold flex items-center gap-1.5 hover:bg-purple-100 transition"
          >
            <Bookmark className="w-3.5 h-3.5" />
            Save
          </button>
        </header>

        <div className="px-5 pt-4 space-y-4">
          {/* Mode Switcher: 3D Studio | Live Camera | Upload Photo */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F3F0FA]">
            <button
              onClick={() => {
                stopCamera();
                setUploadedPhoto(null);
                setCameraError(null);
                setArMode('3D Studio');
              }}
              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                arMode === '3D Studio'
                  ? 'bg-white text-[#4C1D95] shadow-sm'
                  : 'text-[#645E78]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              3D Studio
            </button>
            <button
              onClick={startLiveCamera}
              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                arMode === 'Live Camera'
                  ? 'bg-white text-[#4C1D95] shadow-sm'
                  : 'text-[#645E78]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Live Camera
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                arMode === 'Upload Photo'
                  ? 'bg-white text-[#4C1D95] shadow-sm'
                  : 'text-[#645E78]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          {cameraError && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 font-medium">
              {cameraError}
            </div>
          )}

          {/* MAIN VISUALIZER STAGE */}
          <div className="relative rounded-3xl overflow-hidden shadow-lg border border-purple-100 h-64">
            <RoomVisualizerCanvas
              room={activeRoom}
              wallHex={displayedHex}
              finish={finish}
              lighting={lighting}
              splitPercent={splitPercent}
              uploadedImageUrl={arMode === 'Upload Photo' ? uploadedPhoto : null}
              liveCameraStream={arMode === 'Live Camera' ? cameraStream : null}
            />

            {/* Active shade HUD badge */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-md shadow-md">
                <span
                  className="w-4 h-4 rounded-full border border-black/15"
                  style={{ backgroundColor: displayedHex }}
                />
                <span className="text-[11px] font-extrabold text-[#181426]">{displayedName}</span>
                <span className="text-[10px] font-semibold text-[#645E78]">· {finish}</span>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-[10px] font-bold text-white">
                {splitPercent < 98 ? 'Split View' : 'Full Wall'}
              </span>
            </div>
          </div>

          {/* Before / After Comparison Slider */}
          <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#3B1E6D]">Before / After Split Preview</span>
              <span className="font-semibold text-[#645E78]">{splitPercent}% Painted</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              className="w-full hc-slider"
            />
          </div>

          {/* Room & Lighting Selectors */}
          {arMode === '3D Studio' && (
            <div className="space-y-2.5">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {(['Living Room', 'Bedroom', 'Kitchen', 'Office'] as RoomType[]).map((rm) => (
                  <button
                    key={rm}
                    onClick={() => setActiveRoom(rm)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 transition ${
                      activeRoom === rm
                        ? 'bg-[#4C1D95] text-white'
                        : 'bg-white border border-slate-200 text-[#645E78]'
                    }`}
                  >
                    {rm}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'Daylight', icon: Sun },
                    { id: 'Warm Sunset', icon: Sunset },
                    { id: 'Evening Lamp', icon: Moon },
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setLighting(id)}
                    className={`py-2 px-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 border transition ${
                      lighting === id
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-white border-slate-100 text-[#645E78]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {id.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Finish Sheen Selector */}
          <div className="flex items-center justify-between gap-1.5">
            {(['Matte', 'Satin', 'Gloss', 'Textured'] as FinishType[]).map((fin) => (
              <button
                key={fin}
                onClick={() => setFinish(fin)}
                className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition ${
                  finish === fin
                    ? 'bg-[#DB2777] text-white border-[#DB2777]'
                    : 'bg-white text-[#645E78] border-slate-200'
                }`}
              >
                {fin}
              </button>
            ))}
          </div>

          {/* Change Colour Swatch Tray */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-extrabold text-[#181426] flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#6D28D9]" />
                Change Colour
              </span>
              <label className="text-[11px] font-bold text-[#6D28D9] cursor-pointer flex items-center gap-1">
                Custom
                <input
                  type="color"
                  value={displayedHex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  className="w-5 h-5 rounded-full cursor-pointer border-0 bg-transparent"
                />
              </label>
            </div>

            <div className="grid grid-cols-8 gap-2">
              {PAINT_SHADES.map((sh) => {
                const isSelected = !customHex && activeShade.id === sh.id;
                return (
                  <button
                    key={sh.id}
                    onClick={() => {
                      setCustomHex(null);
                      setActiveShade(sh);
                    }}
                    title={sh.name}
                    className={`w-8 h-8 rounded-full border border-black/10 transition transform ${
                      isSelected
                        ? 'scale-110 ring-2 ring-offset-2 ring-[#6D28D9]'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: sh.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Fitts's Law Bottom Dual CTA */}
          <div className="grid grid-cols-5 gap-2.5 pt-1">
            <button
              onClick={() => {
                stopCamera();
                onNavigate('compare');
              }}
              className="col-span-2 py-3.5 rounded-2xl bg-white border-2 border-[#4C1D95] text-[#4C1D95] font-extrabold text-xs hover:bg-purple-50 transition flex items-center justify-center gap-1.5"
            >
              <Scale className="w-4 h-4" />
              Compare
            </button>
            <button
              onClick={() => {
                const matchingProduct =
                  PAINT_PRODUCTS.find((p) => p.finish === finish) || PAINT_PRODUCTS[0];
                onAddToCart(matchingProduct, activeShade);
                showToast(`Added ${matchingProduct.name} (${displayedName}) to Cart!`);
              }}
              className="col-span-3 py-3.5 rounded-2xl bg-gradient-to-r from-[#5B21B6] to-[#DB2777] text-white font-extrabold text-xs shadow-lg shadow-purple-900/20 active:scale-[0.98] transition flex items-center justify-center gap-1.5"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 9. PAINT QUANTITY CALCULATOR
  // ==========================================
  if (screen === 'calculator') {
    const estimatedPrice = calcProduct.sizePrices[suggested.size];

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
              <h1 className="text-base font-extrabold text-[#181426]">Quantity Calculator</h1>
              <p className="text-[11px] text-[#645E78]">Never buy too much or too little paint</p>
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
        </header>

        <div className="px-5 pt-5 space-y-5">
          {/* Room Type Selector */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {['Living Room', 'Bedroom', 'Kitchen', 'Exterior Wall'].map((rt) => (
              <button
                key={rt}
                onClick={() => setCalcRoomType(rt)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold shrink-0 transition ${
                  calcRoomType === rt
                    ? 'bg-[#4C1D95] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-[#645E78]'
                }`}
              >
                {rt}
              </button>
            ))}
          </div>

          {/* Dimension Form matching Wireframe 9 */}
          <div className="bg-white rounded-3xl p-4 border border-purple-100/80 shadow-xs space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  Room Length (ft)
                </label>
                <input
                  type="number"
                  min={4}
                  max={100}
                  value={lengthFt}
                  onChange={(e) => setLengthFt(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F4FA] text-sm font-extrabold text-[#181426] outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  Room Width (ft)
                </label>
                <input
                  type="number"
                  min={4}
                  max={100}
                  value={widthFt}
                  onChange={(e) => setWidthFt(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F4FA] text-sm font-extrabold text-[#181426] outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  Height (ft)
                </label>
                <input
                  type="number"
                  min={6}
                  max={30}
                  value={heightFt}
                  onChange={(e) => setHeightFt(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F6F4FA] text-sm font-extrabold text-[#181426] outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  No. of Doors
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={doors}
                  onChange={(e) => setDoors(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F6F4FA] text-sm font-extrabold text-[#181426] outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  Windows
                </label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={windows}
                  onChange={(e) => setWindows(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F6F4FA] text-sm font-extrabold text-[#181426] outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
            </div>

            {/* Coats & Paint Product */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  Number of Coats
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((c) => (
                    <button
                      key={c}
                      onClick={() => setCoats(c)}
                      className={`py-2 rounded-xl text-xs font-extrabold transition ${
                        coats === c
                          ? 'bg-[#DB2777] text-white'
                          : 'bg-[#F6F4FA] text-[#645E78]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#645E78] mb-1">
                  Paint Product
                </label>
                <select
                  value={calcProductId}
                  onChange={(e) => setCalcProductId(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#F6F4FA] text-[11px] font-bold text-[#181426] outline-none"
                >
                  {PAINT_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => {
                setCalcPulse(true);
                setTimeout(() => setCalcPulse(false), 450);
                showToast(`Updated estimate: ${totalWallArea} sq.ft. · ${paintRequiredLitres} Litres`);
              }}
              className="w-full py-3.5 rounded-2xl bg-[#181426] hover:bg-[#2E2640] text-white font-bold text-xs transition"
            >
              Calculate Exact Paint
            </button>
          </div>

          {/* Results Summary Card */}
          <div
            className={`rounded-3xl bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#7C3AED] text-white p-5 shadow-lg shadow-purple-900/20 space-y-4 transition-transform ${
              calcPulse ? 'scale-[1.02]' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-purple-200 uppercase tracking-wider">
                {calcRoomType} Estimate
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                {calcProduct.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3">
                <div className="text-[10px] text-purple-200">Total Wall Area</div>
                <div className="text-xl font-extrabold mt-0.5">{totalWallArea} sq.ft.</div>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3">
                <div className="text-[10px] text-purple-200">Paint Required</div>
                <div className="text-xl font-extrabold mt-0.5">
                  {paintRequiredLitres} L{' '}
                  <span className="text-[11px] font-semibold text-purple-200">
                    ({coats} Coats)
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white text-[#181426] rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold text-[#645E78] uppercase">
                  Suggested Pack
                </div>
                <div className="text-sm font-extrabold text-[#3B1E6D]">{suggested.label}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-[#645E78]">Est. Cost</div>
                <div className="text-base font-extrabold text-[#DB2777]">
                  {formatINR(estimatedPrice)}
                </div>
              </div>
            </div>
          </div>

          {/* Save & Add to Cart CTAs */}
          <div className="grid grid-cols-5 gap-2.5">
            <button
              onClick={() => {
                onSaveCalculation({
                  roomType: calcRoomType,
                  wallArea: totalWallArea,
                  litresRequired: paintRequiredLitres,
                  coats,
                  suggestedPack: suggested.label,
                });
                showToast('Calculation saved to your Profile!');
              }}
              className="col-span-2 py-3.5 rounded-2xl bg-white border border-purple-200 text-[#4C1D95] font-bold text-xs hover:bg-purple-50 transition"
            >
              Save Plan
            </button>
            <button
              onClick={() => {
                onAddToCart(calcProduct, activeShade, suggested.size);
                showToast(`Added ${calcProduct.name} (${suggested.size}) to Cart!`);
                onNavigate('cart');
              }}
              className="col-span-3 py-3.5 rounded-2xl bg-gradient-to-r from-[#5B21B6] to-[#DB2777] text-white font-extrabold text-xs shadow-lg shadow-purple-900/20 active:scale-[0.98] transition flex items-center justify-center gap-1.5"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 10. COMPARE PAINT PRODUCTS
  // ==========================================
  const prodA = PAINT_PRODUCTS.find((p) => p.id === compareIds[0]) || PAINT_PRODUCTS[0];
  const prodB = PAINT_PRODUCTS.find((p) => p.id === compareIds[1]) || PAINT_PRODUCTS[1];
  const shadeA = PAINT_SHADES.find((s) => s.id === prodA.defaultShadeId) || PAINT_SHADES[0];
  const shadeB = PAINT_SHADES.find((s) => s.id === prodB.defaultShadeId) || PAINT_SHADES[1];

  const rows: { label: string; a: string; b: string; highlight?: 'a' | 'b' }[] = [
    { label: 'Brand', a: prodA.brand, b: prodB.brand },
    { label: 'Finish', a: prodA.finish, b: prodB.finish },
    {
      label: 'Price',
      a: formatINR(prodA.basePrice),
      b: formatINR(prodB.basePrice),
      highlight: prodA.basePrice < prodB.basePrice ? 'a' : prodB.basePrice < prodA.basePrice ? 'b' : undefined,
    },
    {
      label: 'Rating',
      a: `★ ${prodA.rating} (${prodA.reviewsCount})`,
      b: `★ ${prodB.rating} (${prodB.reviewsCount})`,
      highlight: prodA.rating > prodB.rating ? 'a' : prodB.rating > prodA.rating ? 'b' : undefined,
    },
    {
      label: 'Coverage',
      a: `${prodA.coverageSqFtPerLitre} sq.ft/L`,
      b: `${prodB.coverageSqFtPerLitre} sq.ft/L`,
      highlight:
        prodA.coverageSqFtPerLitre > prodB.coverageSqFtPerLitre
          ? 'a'
          : prodB.coverageSqFtPerLitre > prodA.coverageSqFtPerLitre
          ? 'b'
          : undefined,
    },
    { label: 'Washability', a: prodA.washability, b: prodB.washability },
    { label: 'Dry Time', a: prodA.dryingTime.replace(' touch dry', ''), b: prodB.dryingTime.replace(' touch dry', '') },
    {
      label: 'Warranty',
      a: `${prodA.warrantyYears} Years`,
      b: `${prodB.warrantyYears} Years`,
      highlight:
        prodA.warrantyYears > prodB.warrantyYears
          ? 'a'
          : prodB.warrantyYears > prodA.warrantyYears
          ? 'b'
          : undefined,
    },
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
            <h1 className="text-base font-extrabold text-[#181426]">Compare Paints</h1>
            <p className="text-[11px] text-[#645E78]">Side-by-side decision helper</p>
          </div>
        </div>
        <button
          onClick={() =>
            showToast(`Copied comparison link: ${prodA.name} vs ${prodB.name}`)
          }
          className="w-9 h-9 rounded-xl bg-[#F6F4FA] text-[#3B1E6D] flex items-center justify-center hover:bg-purple-100 transition"
          aria-label="Share comparison"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </header>

      <div className="px-5 pt-4 space-y-4">
        {/* Product Header Cards with Swap dropdowns */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { prod: prodA, shade: shadeA, idx: 0 as const },
            { prod: prodB, shade: shadeB, idx: 1 as const },
          ].map(({ prod, shade, idx }) => (
            <div
              key={idx}
              className="rounded-3xl bg-white border border-purple-100 p-3 shadow-xs flex flex-col items-center text-center"
            >
              <select
                value={prod.id}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setCompareIds((prev) =>
                    idx === 0 ? [nextId, prev[1]] : [prev[0], nextId]
                  );
                }}
                className="w-full text-[10px] font-bold text-[#6D28D9] bg-purple-50 rounded-lg px-2 py-1 mb-2 outline-none"
              >
                {PAINT_PRODUCTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <div
                onClick={() => onSelectProduct(prod.id)}
                className="cursor-pointer py-1"
              >
                <PaintTinGraphic
                  shadeHex={shade.hex}
                  brand={prod.brand}
                  finish={prod.finish}
                  size="md"
                />
              </div>

              <h3 className="text-xs font-extrabold text-[#181426] mt-1 line-clamp-2 min-h-[32px]">
                {prod.name}
              </h3>

              <button
                onClick={() => onSelectProduct(prod.id)}
                className="mt-2 w-full py-2 rounded-xl bg-[#F6F4FA] hover:bg-purple-100 text-[#4C1D95] text-[11px] font-extrabold transition"
              >
                Select
              </button>
            </div>
          ))}
        </div>

        {/* Comparison Matrix Table */}
        <div className="rounded-3xl bg-white border border-slate-100 shadow-xs overflow-hidden divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-12 items-center py-3 px-3 text-xs">
              <div className="col-span-4 text-[11px] font-bold text-[#645E78]">{r.label}</div>
              <div
                className={`col-span-4 text-center font-bold text-[11px] ${
                  r.highlight === 'a'
                    ? 'text-emerald-700 bg-emerald-50 py-1 rounded-lg'
                    : 'text-[#181426]'
                }`}
              >
                {r.a}
              </div>
              <div
                className={`col-span-4 text-center font-bold text-[11px] ${
                  r.highlight === 'b'
                    ? 'text-emerald-700 bg-emerald-50 py-1 rounded-lg'
                    : 'text-[#181426]'
                }`}
              >
                {r.b}
              </div>
            </div>
          ))}
        </div>

        {/* Add Both to Cart CTA matching Wireframe 10 */}
        <button
          onClick={() => {
            onAddToCart(prodA, shadeA);
            onAddToCart(prodB, shadeB);
            showToast(`Added both ${prodA.name} & ${prodB.name} to Cart!`);
            onNavigate('cart');
          }}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#4C1D95] to-[#6D28D9] text-white font-extrabold text-sm shadow-lg shadow-purple-900/20 active:scale-[0.98] transition flex items-center justify-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          Add Both to Cart ({formatINR(prodA.basePrice + prodB.basePrice)})
        </button>
      </div>
    </div>
  );
};
