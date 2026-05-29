import React, { useState } from 'react';
import { useGlobalContext } from '../context/GlobalContext';
import { useTranslation } from '../hooks/useTranslation';
import { Accessibility, X, ZoomIn, Type, PlaySquare, MousePointer2, Contrast, ArrowLeftRight, Navigation, RotateCcw, CheckCircle2 } from 'lucide-react';

export default function AccessibilityWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSavedMsg, setShowSavedMsg] = useState(false);
  const { userProfile, saveProfile } = useGlobalContext();
  const { t } = useTranslation();

  if (!userProfile) return null;

  const defaultA11y = {
    textZoom: 100,
    highContrast: false,
    dyslexia: false,
    bigCursor: false,
    readingGuide: false,
    textSpacing: false,
    highlightLinks: false,
    stopAnimations: false
  };

  const a11y = userProfile.a11y || defaultA11y;

  const handleUpdate = async (newA11y) => {
    await saveProfile({ ...userProfile, a11y: newA11y });
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);
  };

  const toggleFeature = (key) => {
    const newA11y = { ...a11y, [key]: !a11y[key] };
    handleUpdate(newA11y);
  };

  const resetSettings = () => {
    handleUpdate(defaultA11y);
  };

  const toggles = [
    { key: 'highContrast', label: t('a11y_contrast'), icon: Contrast },
    { key: 'dyslexia', label: t('a11y_dyslexia'), icon: Type },
    { key: 'bigCursor', label: t('a11y_cursor'), icon: Navigation },
    { key: 'readingGuide', label: t('a11y_reading_guide'), icon: MousePointer2 },
    { key: 'textSpacing', label: t('a11y_spacing'), icon: ArrowLeftRight },
    { key: 'highlightLinks', label: t('a11y_links'), icon: MousePointer2 },
    { key: 'stopAnimations', label: t('a11y_animation'), icon: PlaySquare }
  ];

  return (
    <div className="fixed bottom-24 right-4 md:bottom-8 md:right-8 z-50">
      {/* Tombol Utama */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-amber-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:from-yellow-500 hover:to-orange-500 transition-all border-4 border-white transform hover:scale-110"
        title={t('a11y_title')}
      >
        <Accessibility className="w-7 h-7" />
      </button>

      {/* Panel Widget */}
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-[340px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in origin-bottom-right">
          
          <div className="bg-gradient-to-r from-yellow-500 to-amber-500 p-4 flex justify-between items-center text-white">
            <h3 className="font-black flex items-center gap-2 text-lg">
              <Accessibility className="w-6 h-6" /> {t('a11y_title')}
            </h3>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1.5 rounded-xl transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-5 space-y-5 max-h-[65vh] overflow-y-auto">
            <p className="text-xs text-gray-500 text-center font-medium">
              {t('a11y_desc')}
            </p>
            
            {/* Range Slider untuk Ukuran Teks */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-gray-800 font-bold">
                  <ZoomIn className="w-5 h-5 text-amber-500" />
                  {t('a11y_zoom')}
                </div>
                <span className="text-sm font-black text-amber-600">{a11y.textZoom}%</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="180" 
                step="10"
                value={a11y.textZoom}
                onChange={(e) => handleUpdate({ ...a11y, textZoom: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-wider">
                <span>Default</span>
                <span>Max</span>
              </div>
            </div>

            {/* Grid Toggle Fitur */}
            <div className="grid grid-cols-2 gap-3">
              {toggles.map((feat) => {
                const Icon = feat.icon;
                const isActive = a11y[feat.key];
                return (
                  <button
                    key={feat.key}
                    onClick={() => toggleFeature(feat.key)}
                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border-2 transition-all ${
                      isActive 
                        ? 'border-amber-500 bg-amber-50 text-amber-800 shadow-sm' 
                        : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isActive ? 'text-amber-500' : 'text-gray-400'}`} />
                    <span className="font-bold text-xs text-center leading-tight">{feat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Aksi Bawah */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button 
                onClick={resetSettings}
                className="flex items-center gap-2 text-sm font-bold text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> {t('a11y_reset')}
              </button>
              
              <div className="h-6 flex items-center">
                {showSavedMsg && (
                  <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold animate-fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('a11y_saved')}
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
