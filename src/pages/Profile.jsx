import React, { useState, useEffect } from 'react';
import { useGlobalContext } from '../context/GlobalContext';
import { useTranslation } from '../hooks/useTranslation';
import { User, Activity, Scale, HeartPulse, ShieldAlert, Target, Sparkles, ChefHat, Settings, Globe, CheckCircle2 } from 'lucide-react';

export default function Profile() {
  const { userProfile, session, saveProfile, logout } = useGlobalContext();
  const { t, currentLang, translateData } = useTranslation();
  
  const [selectedLang, setSelectedLang] = useState('Indonesia');
  const [isSavingLang, setIsSavingLang] = useState(false);
  const [isSuccessLang, setIsSuccessLang] = useState(false);

  useEffect(() => {
    setSelectedLang(currentLang === 'en' ? 'Inggris' : 'Indonesia');
  }, [currentLang]);

  if (!userProfile) return null;

  const handleLanguageChange = (e) => {
    setSelectedLang(e.target.value);
    setIsSuccessLang(false);
  };

  const handleSaveLanguage = async () => {
    setIsSavingLang(true);
    await saveProfile({ ...userProfile, language: selectedLang });
    localStorage.setItem('lamakIn_lang', selectedLang === 'Inggris' ? 'en' : 'id');
    setIsSavingLang(false);
    setIsSuccessLang(true);
    setTimeout(() => setIsSuccessLang(false), 3000);
    window.location.reload(); // Reload agar seluruh bahasa terganti dengan bersih
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-3xl font-black text-gray-900 mb-8">{t('profile_title')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Identitas Card */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm col-span-1 md:col-span-3 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg border-4 border-white shrink-0">
            <User className="w-10 h-10 text-white" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-black text-gray-900">{userProfile.name}</h2>
            <p className="text-gray-500 font-medium">{session?.user?.email}</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-center">
              <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{t('profile_age')}</div>
              <div className="font-black text-gray-900 text-xl">{userProfile.age}</div>
            </div>
            <div className="bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-center">
              <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{t('profile_weight')}</div>
              <div className="font-black text-gray-900 text-xl">{userProfile.weight}<span className="text-sm">kg</span></div>
            </div>
            <div className="bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-center">
              <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{t('profile_height')}</div>
              <div className="font-black text-gray-900 text-xl">{userProfile.height}<span className="text-sm">cm</span></div>
            </div>
          </div>
        </div>

        {/* Info Medis */}
        <div className="bg-white rounded-3xl p-6 border border-red-100 shadow-sm col-span-1 md:col-span-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <HeartPulse className="w-32 h-32 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
            <ShieldAlert className="w-5 h-5 text-red-500" /> {t('profile_medical')}
          </h3>
          
          <div className="space-y-4">
            <div>
              <div className="text-sm font-bold text-gray-500 mb-2">{t('profile_disease')}</div>
              <div className="flex flex-wrap gap-2">
                {userProfile.condition === "Tidak Ada" || !userProfile.condition ? (
                  <span className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-bold border border-emerald-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> {t('profile_healthy')}
                  </span>
                ) : (
                  userProfile.condition.split(',').map((c, i) => (
                    <span key={i} className="px-4 py-2 bg-red-50 text-red-700 rounded-xl font-bold border border-red-100">
                      {translateData(c.trim())}
                    </span>
                  ))
                )}
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-50">
              <div className="text-sm font-bold text-gray-500 mb-2">{t('profile_allergy')}</div>
              <div className="flex flex-wrap gap-2">
                {userProfile.allergy === "Tidak Ada" || !userProfile.allergy ? (
                  <span className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl font-bold border border-gray-200">
                    {t('profile_no_allergy')}
                  </span>
                ) : (
                  userProfile.allergy.split(',').map((a, i) => (
                    <span key={i} className="px-4 py-2 bg-orange-50 text-orange-700 rounded-xl font-bold border border-orange-100">
                      {translateData(a.trim())}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tujuan & Rasa */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-3xl p-6 border border-yellow-100 shadow-sm col-span-1 flex flex-col justify-between relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
            <Target className="w-24 h-24 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-yellow-900 flex items-center gap-2 mb-4 relative z-10">
              <Target className="w-5 h-5" /> {t('profile_goal')}
            </h3>
            <p className="text-xl font-black text-yellow-800 leading-tight relative z-10 mb-6 tracking-tight">
              {translateData(userProfile.goal) || t('profile_default_goal')}
            </p>

            <h3 className="text-sm font-bold text-yellow-700 flex items-center gap-2 mb-2 relative z-10">
              <ChefHat className="w-4 h-4" /> {t('profile_taste')}
            </h3>
            <p className="font-bold text-gray-800 relative z-10 tracking-tight">
              {translateData(userProfile.taste) || t('profile_default_taste')}
            </p>
          </div>
        </div>

      </div>

      {/* Pengaturan Tambahan */}
      <div className="mt-6 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
          <Settings className="w-5 h-5 text-gray-600" /> {t('profile_settings')}
        </h3>
        
        <div className="max-w-sm">
          <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
            <Globe className="w-4 h-4" /> {t('profile_lang_label')}
          </label>
          <div className="flex flex-col gap-3">
            <select 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white transition-colors cursor-pointer"
              value={selectedLang}
              onChange={handleLanguageChange}
              disabled={isSavingLang}
            >
              <option value="Indonesia">Bahasa Indonesia</option>
              <option value="Inggris">English</option>
            </select>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleSaveLanguage}
                disabled={isSavingLang || selectedLang === userProfile.language}
                className="btn-primary py-2 px-6 shadow-none text-sm w-auto"
              >
                {isSavingLang ? t('btn_loading') : t('btn_save')}
              </button>
              
              {isSuccessLang && (
                <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-sm animate-fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('profile_lang_saved')}
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3 leading-relaxed">
            {t('profile_lang_desc')}
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button 
          onClick={logout}
          className="px-6 py-3 bg-red-50 text-red-600 font-bold rounded-xl border border-red-100 hover:bg-red-100 transition-colors"
        >
          {t('btn_logout')}
        </button>
      </div>
    </div>
  );
}
