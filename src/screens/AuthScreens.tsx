import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { BrandLogoMark, BrandWordmark } from '../components/BrandMark';
import {
  ONBOARDING_PAINT_THEMES,
  OnboardingPaintCarousel,
  TopDownPaintBoxSVG,
} from '../components/OnboardingPaintCarousel';
import { SplashPaintShowcase } from '../components/SplashPaintShowcase';
import { ScreenId } from '../types';

interface AuthScreensProps {
  screen: 'splash' | 'onboarding' | 'login';
  onNavigate: (screen: ScreenId) => void;
  onLoginSuccess: (name: string, email: string) => void;
}

export const AuthScreens: React.FC<AuthScreensProps> = ({
  screen,
  onNavigate,
  onLoginSuccess,
}) => {
  const [slide, setSlide] = useState(0);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [rollTick, setRollTick] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('Anbarasan');
  const [email, setEmail] = useState('anbarasan@gmail.com');
  const [password, setPassword] = useState('hercolours2026');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const selectOnboardingSlide = (targetIdx: number) => {
    const count = ONBOARDING_PAINT_THEMES.length;
    const normalizedTarget = ((targetIdx % count) + count) % count;
    let delta = normalizedTarget - slide;
    // Choose shortest smooth rotational arc (e.g. 3 -> 0 rotates +1 step smoothly instead of jumping back 3!)
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    setSlide(normalizedTarget);
    setWheelAngle((prev) => prev - delta * 90);
    setRollTick((t) => t + 1); // Reset auto-roll interval cleanly after manual interaction
  };

  // Automatic rolling colour & paint-box wheel on Onboarding screen (every 2.6s)
  useEffect(() => {
    if (screen !== 'onboarding') return;
    const count = ONBOARDING_PAINT_THEMES.length;
    const timer = window.setInterval(() => {
      setSlide((prev) => (prev + 1) % count);
      setWheelAngle((prev) => prev - 90);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [screen, rollTick]);

  // 1. SPLASH SCREEN (Pastel 3D Sculpted Paint Bucket Showcase Animation — same workflow!)
  if (screen === 'splash') {
    return (
      <SplashPaintShowcase
        onGetStarted={() => onNavigate('onboarding')}
        onSkipToApp={() => onNavigate('home')}
      />
    );
  }

  // 2. ONBOARDING SCREEN (Rotary Paint-Box Wheel Animation — same workflow: Skip / Next / Login)
  if (screen === 'onboarding') {
    const activeTheme = ONBOARDING_PAINT_THEMES[slide];
    const totalSlides = ONBOARDING_PAINT_THEMES.length;

    return (
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          touchStartX.current = null;
          if (dx < -40) selectOnboardingSlide(slide + 1);
          else if (dx > 40) selectOnboardingSlide(slide - 1);
        }}
        className="relative h-full min-h-[760px] flex flex-col justify-between overflow-hidden animate-screen-enter transition-colors duration-700"
        style={{ backgroundColor: activeTheme.canvasBg }}
      >
        {/* ORGANIC WAVY LIQUID PAINT BLOB (Top-left & Bottom-right morphing silhouette matching reference!) */}
        <svg
          viewBox="0 0 400 780"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Main lush wavy paint blob on upper-left behind text */}
          <path
            d="M0,0 L285,0 C315,75 268,140 296,210 C320,270 250,330 198,358 C135,392 80,342 0,378 Z"
            fill={activeTheme.blobColor}
            className="transition-colors duration-700"
          />
          {/* Secondary organic paint wave curving under the active paint box */}
          <path
            d="M150,515 C225,445 335,442 400,485 L400,780 L0,780 L0,695 C65,650 88,572 150,515 Z"
            fill={activeTheme.blobColor}
            opacity="0.22"
            className="transition-colors duration-700"
          />
        </svg>

        {/* Top Header Bar */}
        <div className="relative z-20 flex items-center justify-between px-6 pt-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/95 shadow-sm flex items-center justify-center">
              <BrandLogoMark size={22} />
            </div>
            <span className="font-serif-brand text-lg text-white drop-shadow-xs">
              Her Colours
            </span>
          </div>
          <button
            onClick={() => onNavigate('login')}
            className="text-xs font-bold text-white/95 hover:text-white px-3.5 py-1.5 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md transition"
          >
            Skip
          </button>
        </div>

        {/* Hero Typography + 4 Circular Paint-Box Selectors (inspired by reference left column) */}
        <div className="relative z-20 px-6 pt-3">
          <div key={`copy-${activeTheme.id}`} className="animate-text-rise">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/18 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              {activeTheme.badgeLabel}
            </span>
            <h2 className="mt-2.5 text-[25px] font-extrabold text-white leading-[1.15] tracking-tight drop-shadow-xs max-w-[270px]">
              {activeTheme.title}
            </h2>
            <p className="mt-2 text-xs text-white/90 leading-relaxed max-w-[255px]">
              {activeTheme.subtitle}
            </p>
          </div>

          {/* 4 Glossy Circular Paint-Box Thumbnails (tap any to spin wheel!) */}
          <div className="mt-5 flex items-center gap-2.5">
            {ONBOARDING_PAINT_THEMES.map((item, idx) => {
              const isSelected = slide === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectOnboardingSlide(idx)}
                  title={`Spin to ${item.shadeName}`}
                  className={`relative rounded-full p-0.5 transition-all duration-300 ${
                    isSelected
                      ? 'scale-110 ring-2 ring-white shadow-[0_6px_16px_rgba(0,0,0,0.28)]'
                      : 'opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <TopDownPaintBoxSVG theme={item} size={42} mini />
                </button>
              );
            })}
          </div>
        </div>

        {/* ROTATING 4-PAINT-BOX CAROUSEL STAGE */}
        <div className="relative z-20 px-2 -mt-2">
          <OnboardingPaintCarousel
            activeIndex={slide}
            cumulativeAngle={wheelAngle}
            onSelectIndex={selectOnboardingSlide}
          />
        </div>

        {/* Bottom Progress Dots + Same Workflow Next / Continue to Login CTA */}
        <div className="relative z-20 px-6 pb-7 pt-2 space-y-4">
          <div className="flex items-center justify-center gap-2">
            {ONBOARDING_PAINT_THEMES.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => selectOnboardingSlide(idx)}
                aria-label={`Slide ${idx + 1}: ${item.shadeName}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  slide === idx ? 'w-7 bg-white shadow-xs' : 'w-2 bg-white/45 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => {
              if (slide < totalSlides - 1) selectOnboardingSlide(slide + 1);
              else onNavigate('login');
            }}
            className="w-full py-4 rounded-2xl text-white font-extrabold text-sm shadow-[0_12px_28px_rgba(0,0,0,0.24)] hover:brightness-110 active:scale-[0.98] transition-all duration-500 flex items-center justify-center gap-2"
            style={{ backgroundColor: activeTheme.blobColor }}
          >
            {slide < totalSlides - 1 ? 'Next' : 'Continue to Login'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // 3. LOGIN / SIGN UP SCREEN
  return (
    <div className="h-full min-h-[760px] flex flex-col justify-between px-6 py-8 bg-gradient-to-b from-[#FAF8FF] to-white animate-screen-enter">
      <div>
        <div className="flex items-center justify-center gap-2.5 mb-8 mt-2">
          <BrandLogoMark size={38} />
          <BrandWordmark size="md" />
        </div>

        <div className="text-center mb-7">
          <h1 className="text-2xl font-extrabold text-[#181426] tracking-tight">
            {isSignUp ? 'Create Account' : 'Welcome Back!'}
          </h1>
          <p className="text-xs text-[#645E78] mt-1">
            {isSignUp
              ? 'Join Her Colours to save palettes & preview walls'
              : 'Login to continue designing your dream home'}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLoginSuccess(name.trim() || 'Anbarasan', email.trim() || 'anbarasan@gmail.com');
          }}
          className="space-y-4"
        >
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-[#3B1E6D] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#847C99] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white border border-purple-100 focus:border-[#6D28D9] focus:ring-2 focus:ring-purple-100 outline-none text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#3B1E6D] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#847C99] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="anbarasan@gmail.com"
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white border border-purple-100 focus:border-[#6D28D9] focus:ring-2 focus:ring-purple-100 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B1E6D] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#847C99] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-3.5 rounded-2xl bg-white border border-purple-100 focus:border-[#6D28D9] focus:ring-2 focus:ring-purple-100 outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#847C99] hover:text-[#6D28D9]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!isSignUp && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotSent(true)}
                className="text-xs font-semibold text-[#6D28D9] hover:underline"
              >
                {forgotSent ? 'Reset link sent to email ✓' : 'Forgot Password?'}
              </button>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white font-bold text-sm shadow-lg shadow-purple-900/20 hover:brightness-105 active:scale-[0.98] transition"
          >
            {isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-medium text-[#847C99]">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Google Auth */}
        <button
          onClick={() => onLoginSuccess('Anbarasan', 'anbarasan@gmail.com')}
          className="w-full py-3.5 rounded-2xl bg-white border border-slate-200 hover:border-purple-300 text-[#181426] font-semibold text-sm flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.98] transition"
        >
          <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#4285F4] via-[#EA4335] to-[#FBBC05] text-white text-[11px] font-extrabold flex items-center justify-center">
            G
          </span>
          Continue with Google
        </button>
      </div>

      <p className="text-center text-xs text-[#645E78] mt-6">
        {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="font-bold text-[#6D28D9] hover:underline"
        >
          {isSignUp ? 'Login' : 'Sign Up'}
        </button>
      </p>
    </div>
  );
};
