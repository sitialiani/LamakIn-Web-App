import React, { useState, useEffect } from 'react';
import { useGlobalContext } from '../context/GlobalContext';
import { useTranslation } from '../hooks/useTranslation';
import { User, Activity, Scale, HeartPulse, ShieldAlert, Target, Sparkles, ChefHat, Settings, Globe, CheckCircle2, Edit2, Save, X } from 'lucide-react';

export default function Profile() {
  const { userProfile, session, saveProfile, logout } = useGlobalContext();
  const { t, currentLang, translateData } = useTranslation();
  
  const [selectedLang, setSelectedLang] = useState('Indonesia');
  const [isSavingLang, setIsSavingLang] = useState(false);
  const [isSuccessLang, setIsSuccessLang] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    weight: '',
    height: '',
    condition: [],
    conditionLainnya: '',
    allergy: [],
    allergyLainnya: '',
    goal: '',
    taste: []
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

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
    try {
      await saveProfile({ ...userProfile, language: selectedLang });
      localStorage.setItem('lamakIn_lang', selectedLang === 'Inggris' ? 'en' : 'id');
      setIsSuccessLang(true);
      setTimeout(() => {
        setIsSuccessLang(false);
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan bahasa. Silakan coba lagi.");
    } finally {
      setIsSavingLang(false);
    }
  };

  const enterEditMode = () => {
    const parseArray = (str) => {
      if (!str || str === "Tidak Ada" || str === "None" || str === t('setup_opt_none')) return [t('setup_opt_none')];
      return str.split(',').map(s => s.trim());
    };
    
    const currentConditions = parseArray(userProfile.condition);
    const currentAllergies = parseArray(userProfile.allergy);
    
    const predefinedMed = [t('setup_med_1'), t('setup_med_2'), t('setup_med_3'), t('setup_med_4'), t('setup_opt_none'), "Tidak Ada", "None"];
    const conditionLainnyaVal = currentConditions.find(c => !predefinedMed.includes(c)) || '';
    if (conditionLainnyaVal) currentConditions.push(t('setup_opt_other'));
    
    const predefinedAl = [t('setup_al_1'), t('setup_al_2'), t('setup_al_3'), t('setup_al_4'), t('setup_opt_none'), "Tidak Ada", "None"];
    const allergyLainnyaVal = currentAllergies.find(a => !predefinedAl.includes(a)) || '';
    if (allergyLainnyaVal) currentAllergies.push(t('setup_opt_other'));

    setEditData({
      weight: userProfile.weight || '',
      height: userProfile.height || '',
      condition: currentConditions.filter(c => predefinedMed.includes(c) || c === t('setup_opt_other')).map(c => (c==="Tidak Ada"||c==="None") ? t('setup_opt_none') : c),
      conditionLainnya: conditionLainnyaVal,
      allergy: currentAllergies.filter(a => predefinedAl.includes(a) || a === t('setup_opt_other')).map(a => (a==="Tidak Ada"||a==="None") ? t('setup_opt_none') : a),
      allergyLainnya: allergyLainnyaVal,
      goal: userProfile.goal || '',
      taste: userProfile.taste ? userProfile.taste.split(',').map(s => s.trim()) : []
    });
    setIsEditing(true);
  };

  const handleArrayChange = (field, value) => {
    setEditData(prev => {
      let currentArray = [...prev[field]];
      const optNone = t('setup_opt_none');
      const optOther = t('setup_opt_other');

      if (value === optNone) {
        currentArray = currentArray.includes(optNone) ? [] : [optNone];
        if (field === 'condition') prev.conditionLainnya = '';
        if (field === 'allergy') prev.allergyLainnya = '';
      } else {
        currentArray = currentArray.filter(item => item !== optNone);
        if (currentArray.includes(value)) {
          currentArray = currentArray.filter(item => item !== value);
          if (value === optOther && field === 'condition') prev.conditionLainnya = '';
          if (value === optOther && field === 'allergy') prev.allergyLainnya = '';
        } else {
          currentArray.push(value);
        }
      }
      return { ...prev, [field]: currentArray };
    });
  };

  const handleTasteChange = (taste) => {
    setEditData(prev => {
      const newTaste = prev.taste.includes(taste) 
        ? prev.taste.filter(t => t !== taste)
        : [...prev.taste, taste];
      return { ...prev, taste: newTaste };
    });
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      let finalMedis = editData.condition.filter(m => m !== t('setup_opt_other') && m !== t('setup_opt_none'));
      if (editData.condition.includes(t('setup_opt_other')) && editData.conditionLainnya) {
        finalMedis.push(editData.conditionLainnya);
      }
      
      let finalAlergi = editData.allergy.filter(a => a !== t('setup_opt_other') && a !== t('setup_opt_none'));
      if (editData.allergy.includes(t('setup_opt_other')) && editData.allergyLainnya) {
        finalAlergi.push(editData.allergyLainnya);
      }

      const conditionStr = finalMedis.length > 0 ? finalMedis.join(", ") : t('setup_opt_none');
      const allergyStr = finalAlergi.length > 0 ? finalAlergi.join(", ") : t('setup_opt_none');

      await saveProfile({
        ...userProfile,
        weight: Number(editData.weight),
        height: Number(editData.height),
        condition: conditionStr,
        allergy: allergyStr,
        goal: editData.goal,
        taste: editData.taste.length > 0 ? editData.taste.join(", ") : "Bebas"
      });
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan profil.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const activeWeight = isEditing ? editData.weight : userProfile.weight;
  const activeHeight = isEditing ? editData.height : userProfile.height;
  const bmi = activeHeight && activeWeight 
    ? (Number(activeWeight) / Math.pow(Number(activeHeight) / 100, 2)).toFixed(1) 
    : '-';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black text-gray-900">{t('profile_title')}</h1>
        {!isEditing ? (
          <button 
            onClick={enterEditMode}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 font-bold rounded-xl hover:bg-yellow-200 transition-colors"
          >
            <Edit2 className="w-4 h-4" /> {t('profile_edit')}
          </button>
        ) : (
          <div className="flex gap-2">
            <button 
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
            >
              <X className="w-4 h-4" /> {t('btn_cancel')}
            </button>
            <button 
              onClick={handleSaveProfile}
              disabled={isSavingProfile}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-yellow-950 font-bold rounded-xl hover:bg-yellow-600 transition-colors"
            >
              <Save className="w-4 h-4" /> {isSavingProfile ? t('btn_loading') : t('btn_save')}
            </button>
          </div>
        )}
      </div>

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
          <div className="flex flex-wrap justify-center gap-4">
            <div className="bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-center">
              <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{t('profile_age')}</div>
              <div className="font-black text-gray-900 text-xl">{userProfile.age}</div>
            </div>
            <div className="bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-center">
              <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{t('profile_weight')}</div>
              {isEditing ? (
                <input type="number" className="w-16 text-center font-black text-xl bg-white border rounded" value={editData.weight} onChange={e => setEditData({...editData, weight: e.target.value})} />
              ) : (
                <div className="font-black text-gray-900 text-xl">{userProfile.weight}<span className="text-sm">kg</span></div>
              )}
            </div>
            <div className="bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-center">
              <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{t('profile_height')}</div>
              {isEditing ? (
                <input type="number" className="w-16 text-center font-black text-xl bg-white border rounded" value={editData.height} onChange={e => setEditData({...editData, height: e.target.value})} />
              ) : (
                <div className="font-black text-gray-900 text-xl">{userProfile.height}<span className="text-sm">cm</span></div>
              )}
            </div>
            <div className="bg-yellow-50 px-4 py-3 rounded-2xl border border-yellow-200 text-center shadow-sm">
              <div className="text-yellow-800 text-xs font-bold uppercase tracking-wider mb-1">BMI</div>
              <div className="font-black text-yellow-950 text-xl">{bmi}</div>
            </div>
          </div>
        </div>

        {/* Info Medis */}
        <div className="bg-white rounded-3xl p-6 border border-red-100 shadow-sm col-span-1 md:col-span-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <HeartPulse className="w-32 h-32 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6 relative z-10">
            <ShieldAlert className="w-5 h-5 text-red-500" /> {t('profile_medical')}
          </h3>
          
          <div className="space-y-6 relative z-10">
            <div>
              <div className="text-sm font-bold text-gray-500 mb-3">{t('profile_disease')}</div>
              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[t('setup_med_1'), t('setup_med_2'), t('setup_med_3'), t('setup_med_4'), t('setup_opt_other'), t('setup_opt_none')].map((condition, idx) => {
                    const optNone = t('setup_opt_none');
                    const optOther = t('setup_opt_other');
                    const isTidakAda = editData.condition.includes(optNone);
                    const isThisChecked = editData.condition.includes(condition);
                    const isDisabled = isTidakAda && condition !== optNone;

                    return (
                      <div key={idx} className="flex flex-col">
                        <label className={`flex items-center p-2.5 border-2 rounded-xl transition-colors ${isThisChecked ? 'border-primary bg-yellow-50' : 'border-gray-100 bg-gray-50'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-300'}`}>
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-primary rounded border-gray-300" 
                            checked={isThisChecked}
                            onChange={() => handleArrayChange('condition', condition)}
                            disabled={isDisabled}
                          />
                          <span className={`ml-2 font-medium text-xs ${isDisabled ? 'text-gray-400' : 'text-gray-800'}`}>{condition}</span>
                        </label>
                        {condition === optOther && isThisChecked && (
                          <input 
                            type="text" 
                            className="mt-2 w-full p-2 text-xs border rounded-lg" 
                            placeholder={t('setup_ph_med_other')}
                            value={editData.conditionLainnya}
                            onChange={(e) => setEditData({...editData, conditionLainnya: e.target.value})}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {userProfile.condition === "Tidak Ada" || userProfile.condition === t('setup_opt_none') || !userProfile.condition ? (
                    <span className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-bold border border-emerald-100 flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4" /> {t('profile_healthy')}
                    </span>
                  ) : (
                    userProfile.condition.split(',').map((c, i) => (
                      <span key={i} className="px-4 py-2 bg-red-50 text-red-700 rounded-xl font-bold border border-red-100 text-sm">
                        {translateData(c.trim())}
                      </span>
                    ))
                  )}
                </div>
              )}
            </div>
            
            <div className="pt-4 border-t border-gray-50">
              <div className="text-sm font-bold text-gray-500 mb-3">{t('profile_allergy')}</div>
              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[t('setup_al_1'), t('setup_al_2'), t('setup_al_3'), t('setup_al_4'), t('setup_opt_other'), t('setup_opt_none')].map((allergy, idx) => {
                    const optNone = t('setup_opt_none');
                    const optOther = t('setup_opt_other');
                    const isTidakAda = editData.allergy.includes(optNone);
                    const isThisChecked = editData.allergy.includes(allergy);
                    const isDisabled = isTidakAda && allergy !== optNone;

                    return (
                      <div key={idx} className="flex flex-col">
                        <label className={`flex items-center p-2.5 border-2 rounded-xl transition-colors ${isThisChecked ? 'border-primary bg-yellow-50' : 'border-gray-100 bg-gray-50'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-300'}`}>
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-primary rounded border-gray-300" 
                            checked={isThisChecked}
                            onChange={() => handleArrayChange('allergy', allergy)}
                            disabled={isDisabled}
                          />
                          <span className={`ml-2 font-medium text-xs ${isDisabled ? 'text-gray-400' : 'text-gray-800'}`}>{allergy}</span>
                        </label>
                        {allergy === optOther && isThisChecked && (
                          <input 
                            type="text" 
                            className="mt-2 w-full p-2 text-xs border rounded-lg" 
                            placeholder={t('setup_ph_al_other')}
                            value={editData.allergyLainnya}
                            onChange={(e) => setEditData({...editData, allergyLainnya: e.target.value})}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {userProfile.allergy === "Tidak Ada" || userProfile.allergy === t('setup_opt_none') || !userProfile.allergy ? (
                    <span className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl font-bold border border-gray-200 text-sm">
                      {t('profile_no_allergy')}
                    </span>
                  ) : (
                    userProfile.allergy.split(',').map((a, i) => (
                      <span key={i} className="px-4 py-2 bg-orange-50 text-orange-700 rounded-xl font-bold border border-orange-100 text-sm">
                        {translateData(a.trim())}
                      </span>
                    ))
                  )}
                </div>
              )}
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
            {isEditing ? (
              <div className="space-y-2 mb-6 relative z-10">
                {[t('setup_goal_1'), t('setup_goal_2'), t('setup_goal_3')].map((goal, idx) => (
                  <label key={idx} className={`flex items-start p-2 border-2 rounded-xl cursor-pointer transition-colors ${editData.goal === goal ? 'border-yellow-400 bg-yellow-100/50' : 'border-white/50 bg-white/30 hover:border-yellow-300'}`}>
                    <input 
                      type="radio" 
                      name="goal" 
                      className="mt-0.5 w-3.5 h-3.5 text-yellow-600"
                      checked={editData.goal === goal}
                      onChange={() => setEditData({...editData, goal: goal})}
                    />
                    <span className="ml-2 text-xs text-yellow-900 font-bold leading-tight">{goal}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-xl font-black text-yellow-800 leading-tight relative z-10 mb-6 tracking-tight">
                {translateData(userProfile.goal) || t('profile_default_goal')}
              </p>
            )}

            <h3 className="text-sm font-bold text-yellow-700 flex items-center gap-2 mb-3 relative z-10">
              <ChefHat className="w-4 h-4" /> {t('profile_taste')}
            </h3>
            {isEditing ? (
              <div className="grid grid-cols-2 gap-2 relative z-10">
                {[t('setup_taste_1'), t('setup_taste_2'), t('setup_taste_3'), t('setup_taste_4')].map((taste, idx) => (
                  <label key={idx} className={`flex items-center p-2 border-2 rounded-xl cursor-pointer transition-colors ${editData.taste.includes(taste) ? 'border-yellow-400 bg-yellow-100/50' : 'border-white/50 bg-white/30 hover:border-yellow-300'}`}>
                    <input 
                      type="checkbox" 
                      className="w-3.5 h-3.5 text-yellow-600 rounded" 
                      checked={editData.taste.includes(taste)}
                      onChange={() => handleTasteChange(taste)}
                    />
                    <span className="ml-2 text-xs text-yellow-900 font-bold">{taste}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="font-bold text-gray-800 relative z-10 tracking-tight">
                {translateData(userProfile.taste) || t('profile_default_taste')}
              </p>
            )}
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
                disabled={isSavingLang || selectedLang === (currentLang === 'en' ? 'Inggris' : 'Indonesia')}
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
