import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobalContext } from '../context/GlobalContext';
import { Loader2, Globe } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

const SetupProfile = () => {
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();
  const { saveProfile } = useGlobalContext();
  const { t, currentLang, setLanguage } = useTranslation();

  const handleLangToggle = () => {
    setLanguage(currentLang === 'id' ? 'en' : 'id');
    window.location.reload();
  };

  // State untuk menyimpan semua input user
  const [formData, setFormData] = useState({
    dob: '',
    tinggi: '',
    berat: '',
    aktivitas: '',
    tujuan: '',
    medis: [],
    medisLainnya: '',
    alergi: [],
    alergiLainnya: '',
    rasa: []
  });

  // Validasi per step
  const canProceed = () => {
    if (step === 1) {
      const t = Number(formData.tinggi);
      const b = Number(formData.berat);
      
      const isDobValid = formData.dob !== '';
      const isTinggiValid = t > 0 && t <= 300;
      const isBeratValid = b > 0 && b <= 300;
      
      return isDobValid && isTinggiValid && isBeratValid && formData.aktivitas !== '';
    }
    if (step === 2) {
      const isMedisOked = formData.medis.length > 0 && (formData.medis.includes(t('setup_opt_other')) ? formData.medisLainnya.trim() !== '' : true);
      const isAlergiOked = formData.alergi.length > 0 && (formData.alergi.includes(t('setup_opt_other')) ? formData.alergiLainnya.trim() !== '' : true);
      return isMedisOked && isAlergiOked;
    }
    if (step === 3) {
      return formData.tujuan !== '';
    }
    if (step === 4) {
      return formData.rasa.length > 0;
    }
    return true;
  };

  const nextStep = () => {
    if (canProceed()) setStep(prev => Math.min(prev + 1, 4));
  };
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));
  
  const finishSetup = async () => {
    if (!canProceed()) return;
    
    setIsSaving(true);
    try {
      // Gabungkan medisLainnya dan alergiLainnya ke dalam array utama untuk kemudahan AI
      let finalMedis = formData.medis.filter(m => m !== t('setup_opt_other') && m !== t('setup_opt_none'));
      if (formData.medis.includes(t('setup_opt_other')) && formData.medisLainnya) finalMedis.push(formData.medisLainnya);
      
      let finalAlergi = formData.alergi.filter(a => a !== t('setup_opt_other') && a !== t('setup_opt_none'));
      if (formData.alergi.includes(t('setup_opt_other')) && formData.alergiLainnya) finalAlergi.push(formData.alergiLainnya);

      // Pastikan formatnya gampang dibaca Gemini
      const conditionStr = finalMedis.length > 0 ? finalMedis.join(", ") : t('setup_opt_none');
      const allergyStr = finalAlergi.length > 0 ? finalAlergi.join(", ") : t('setup_opt_none');

      const finalProfileData = {
        dob: formData.dob,
        weight: Number(formData.berat),
        height: Number(formData.tinggi),
        condition: conditionStr,
        allergy: allergyStr,
        goal: formData.tujuan,
        taste: formData.rasa.length > 0 ? formData.rasa.join(", ") : "Bebas",
        language: currentLang === 'en' ? 'Inggris' : 'Indonesia',
        isProfileSetup: true
      };

      await saveProfile(finalProfileData);
      navigate('/');
    } catch (err) {
      console.error(err);
      alert("Error.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handler khusus untuk Array Checkbox (Bisa banyak, dengan logika 'Tidak Ada')
  const handleArrayChange = (field, value) => {
    setFormData(prev => {
      let currentArray = [...prev[field]];
      const optNone = t('setup_opt_none');
      const optOther = t('setup_opt_other');

      if (value === optNone) {
        // Jika klik "Tidak Ada", hapus semua pilihan lain, jadikan hanya "Tidak Ada"
        currentArray = currentArray.includes(optNone) ? [] : [optNone];
        // Reset juga field "lainnya"
        if (field === 'medis') prev.medisLainnya = '';
        if (field === 'alergi') prev.alergiLainnya = '';
      } else {
        // Jika klik pilihan lain, pastikan "Tidak Ada" dihapus
        currentArray = currentArray.filter(item => item !== optNone);
        
        if (currentArray.includes(value)) {
          currentArray = currentArray.filter(item => item !== value);
          // Reset field "lainnya" jika checkbox "Lainnya" di-uncheck
          if (value === optOther && field === 'medis') prev.medisLainnya = '';
          if (value === optOther && field === 'alergi') prev.alergiLainnya = '';
        } else {
          currentArray.push(value);
        }
      }

      return { ...prev, [field]: currentArray };
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 relative">
      <button 
        onClick={handleLangToggle}
        className="absolute top-4 right-4 bg-white/80 backdrop-blur-md px-3 py-2 rounded-xl flex items-center gap-2 text-sm font-bold text-yellow-900 border border-yellow-200 shadow-sm hover:bg-yellow-50 transition-colors z-20"
      >
        <Globe className="w-4 h-4" />
        {currentLang === 'id' ? 'EN' : 'ID'}
      </button>
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8 mt-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{t('setup_title')}</h1>
          <p className="text-gray-600 text-sm md:text-base">{t('setup_desc')}</p>
        </div>

        {/* Progress Bar Indicator */}
        <div className="flex justify-between items-center mb-8 px-2 md:px-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 rounded-full"></div>
          <div className="absolute top-1/2 left-0 h-1 bg-primary -z-10 rounded-full transition-all duration-300" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
          
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-sm md:text-base transition-all duration-300 ${step >= item ? 'bg-primary text-gray-900 shadow-sm' : 'bg-gray-200 text-gray-400'}`}>
              {item}
            </div>
          ))}
        </div>

        <div className="card-container">
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-xl md:text-2xl font-bold mb-6 text-gray-900">{t('setup_step1')}</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">{t('setup_lbl_dob')}</label>
                  <input 
                    type="date"
                    className="input-field cursor-pointer"
                    value={formData.dob}
                    onChange={(e) => setFormData({...formData, dob: e.target.value})}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">{t('setup_lbl_height')}</label>
                    <input 
                      type="number" 
                      className="input-field" 
                      placeholder="170" 
                      value={formData.tinggi}
                      onChange={(e) => setFormData({...formData, tinggi: e.target.value})}
                      onWheel={(e) => e.target.blur()}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">{t('setup_lbl_weight')}</label>
                    <input 
                      type="number" 
                      className="input-field" 
                      placeholder="65" 
                      value={formData.berat}
                      onChange={(e) => setFormData({...formData, berat: e.target.value})}
                      onWheel={(e) => e.target.blur()}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">{t('setup_lbl_activity')}</label>
                  <select 
                    className="input-field cursor-pointer"
                    value={formData.aktivitas}
                    onChange={(e) => setFormData({...formData, aktivitas: e.target.value})}
                  >
                    <option value="">{t('setup_opt_activity')}</option>
                    <option value="Jarang">{t('setup_act_1')}</option>
                    <option value="Ringan">{t('setup_act_2')}</option>
                    <option value="Aktif">{t('setup_act_3')}</option>
                  </select>
                </div>

              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-gray-900">{t('setup_step2')}</h2>
              <div className="p-3 bg-yellow-50 border-l-4 border-primary text-gray-800 mb-6 rounded-r-lg text-sm">
                <p className="font-bold mb-1">{t('setup_warn_title')}</p>
                <p>{t('setup_warn_desc')}</p>
              </div>
              <div className="space-y-6">
                
                {/* Bagian Medis */}
                <div>
                  <label className="block text-gray-900 font-bold mb-2 text-base">{t('setup_lbl_medical')}</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {[t('setup_med_1'), t('setup_med_2'), t('setup_med_3'), t('setup_med_4'), t('setup_opt_other'), t('setup_opt_none')].map((condition, idx) => {
                      const optNone = t('setup_opt_none');
                      const optOther = t('setup_opt_other');
                      const isTidakAda = formData.medis.includes(optNone);
                      const isThisChecked = formData.medis.includes(condition);
                      const isDisabled = isTidakAda && condition !== optNone;

                      return (
                        <div key={idx} className="flex flex-col">
                          <label className={`flex items-center p-3 border-2 rounded-xl transition-colors ${isThisChecked ? 'border-primary bg-yellow-50' : 'border-gray-100 bg-gray-50'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-300'}`}>
                            <input 
                              type="checkbox" 
                              className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" 
                              checked={isThisChecked}
                              onChange={() => handleArrayChange('medis', condition)}
                              disabled={isDisabled}
                            />
                            <span className={`ml-3 font-medium text-sm ${isDisabled ? 'text-gray-400' : 'text-gray-800'}`}>{condition}</span>
                          </label>
                          {/* Input untuk Lainnya (Medis) */}
                          {condition === optOther && isThisChecked && (
                            <input 
                              type="text" 
                              className="mt-2 input-field text-sm py-2 px-3" 
                              placeholder={t('setup_ph_med_other')}
                              value={formData.medisLainnya}
                              onChange={(e) => setFormData({...formData, medisLainnya: e.target.value})}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bagian Alergi */}
                <div>
                  <label className="block text-gray-900 font-bold mb-2 text-base">{t('setup_lbl_allergy')}</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {[t('setup_al_1'), t('setup_al_2'), t('setup_al_3'), t('setup_al_4'), t('setup_opt_other'), t('setup_opt_none')].map((allergy, idx) => {
                      const optNone = t('setup_opt_none');
                      const optOther = t('setup_opt_other');
                      const isTidakAda = formData.alergi.includes(optNone);
                      const isThisChecked = formData.alergi.includes(allergy);
                      const isDisabled = isTidakAda && allergy !== optNone;

                      return (
                        <div key={idx} className="flex flex-col">
                          <label className={`flex items-center p-3 border-2 rounded-xl transition-colors ${isThisChecked ? 'border-primary bg-yellow-50' : 'border-gray-100 bg-gray-50'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-300'}`}>
                            <input 
                              type="checkbox" 
                              className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary" 
                              checked={isThisChecked}
                              onChange={() => handleArrayChange('alergi', allergy)}
                              disabled={isDisabled}
                            />
                            <span className={`ml-3 font-medium text-sm ${isDisabled ? 'text-gray-400' : 'text-gray-800'}`}>{allergy}</span>
                          </label>
                          {/* Input untuk Lainnya (Alergi) */}
                          {allergy === optOther && isThisChecked && (
                            <input 
                              type="text" 
                              className="mt-2 input-field text-sm py-2 px-3" 
                              placeholder={t('setup_ph_al_other')}
                              value={formData.alergiLainnya}
                              onChange={(e) => setFormData({...formData, alergiLainnya: e.target.value})}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="text-xl md:text-2xl font-bold mb-6 text-gray-900">{t('setup_step3')}</h2>
              
              {/* Info BMI Otomatis dan Suggest AI */}
              {formData.tinggi && formData.berat && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl animate-fade-in">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-yellow-900">{t('setup_lbl_bmi')}</span>
                    <span className="px-3 py-1 bg-yellow-950 text-white text-xs font-bold rounded-full">
                      {(() => {
                        const bmi = (Number(formData.berat) / Math.pow(Number(formData.tinggi)/100, 2)).toFixed(1);
                        return bmi;
                      })()}
                    </span>
                  </div>
                  <div className="text-sm text-yellow-800 mb-3">
                    <strong>{t('setup_ai_suggest')}</strong>{' '}
                    {(() => {
                      const bmi = (Number(formData.berat) / Math.pow(Number(formData.tinggi)/100, 2)).toFixed(1);
                      const hasDisease = formData.medis.length > 0 && !formData.medis.includes(t('setup_opt_none'));
                      if (hasDisease) {
                        if (bmi >= 25) return t('setup_ai_suggest_disease_over');
                        if (bmi < 18.5) return t('setup_ai_suggest_disease_under');
                        return t('setup_ai_suggest_disease_ideal');
                      } else {
                        if (bmi < 18.5) return t('setup_ai_suggest_under');
                        if (bmi >= 18.5 && bmi < 25) return t('setup_ai_suggest_ideal');
                        return t('setup_ai_suggest_over');
                      }
                    })()}
                  </div>
                  <button
                    onClick={() => {
                      const bmi = (Number(formData.berat) / Math.pow(Number(formData.tinggi)/100, 2)).toFixed(1);
                      const hasDisease = formData.medis.length > 0 && !formData.medis.includes(t('setup_opt_none'));
                      
                      let suggestedGoal = t('setup_goal_1'); // default Lose Weight
                      if (hasDisease) {
                        if (bmi >= 25) suggestedGoal = t('setup_goal_1');
                        else if (bmi < 18.5) suggestedGoal = t('setup_goal_2');
                        else suggestedGoal = t('setup_goal_3');
                      } else {
                        if (bmi < 18.5) suggestedGoal = t('setup_goal_2');
                        else if (bmi >= 18.5 && bmi < 25) suggestedGoal = t('setup_goal_3');
                      }
                      
                      setFormData({...formData, tujuan: suggestedGoal});
                    }}
                    className="text-xs font-bold px-4 py-2 bg-yellow-400 text-yellow-900 rounded-lg hover:bg-yellow-500 transition-colors shadow-sm w-full md:w-auto"
                  >
                    {t('setup_btn_follow_ai')}
                  </button>
                </div>
              )}
              <div className="space-y-3">
                {[t('setup_goal_1'), t('setup_goal_2'), t('setup_goal_3')].map((goal, idx) => (
                  <label key={idx} className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-colors ${formData.tujuan === goal ? 'border-primary bg-yellow-50' : 'border-gray-100 bg-gray-50 hover:border-gray-300'}`}>
                    <input 
                      type="radio" 
                      name="goal" 
                      className="w-5 h-5 text-primary focus:ring-primary border-gray-300"
                      checked={formData.tujuan === goal}
                      onChange={() => setFormData({...formData, tujuan: goal})}
                    />
                    <span className="ml-3 text-base text-gray-800 font-medium">{goal}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-gray-900">{t('setup_step4')}</h2>
              <p className="text-gray-600 mb-6 text-sm md:text-base">{t('setup_step4_desc')}</p>
              <div className="space-y-3">
                {[t('setup_taste_1'), t('setup_taste_2'), t('setup_taste_3'), t('setup_taste_4')].map((taste, idx) => (
                  <label key={idx} className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-colors ${formData.rasa.includes(taste) ? 'border-primary bg-yellow-50' : 'border-gray-100 bg-gray-50 hover:border-gray-300'}`}>
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary" 
                      checked={formData.rasa.includes(taste)}
                      onChange={() => {
                        setFormData(prev => {
                          const newRasa = prev.rasa.includes(taste) 
                            ? prev.rasa.filter(t => t !== taste)
                            : [...prev.rasa, taste];
                          return { ...prev, rasa: newRasa };
                        })
                      }}
                    />
                    <span className="ml-3 text-base text-gray-800 font-medium">{taste}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Navigasi Bawah dengan Validasi */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between gap-4">
            {step > 1 ? (
              <button onClick={prevStep} className="btn-secondary w-1/3 text-sm md:text-base py-3">{t('btn_back')}</button>
            ) : (
              <div className="w-1/3"></div>
            )}
            
            {step < 4 ? (
              <button 
                onClick={nextStep} 
                className={`w-2/3 text-sm md:text-base py-3 font-bold rounded-xl transition-all duration-200 ${canProceed() ? 'bg-primary text-gray-900 hover:bg-primary-hover shadow-sm transform hover:-translate-y-0.5' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                disabled={!canProceed()}
              >
                {t('btn_next')}
              </button>
            ) : (
              <button 
                onClick={finishSetup} 
                className={`w-2/3 text-sm md:text-base py-3 font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 ${canProceed() && !isSaving ? 'bg-primary text-gray-900 hover:bg-primary-hover shadow-md transform hover:-translate-y-0.5' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                disabled={!canProceed() || isSaving}
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    {t('btn_finish')}
                  </>
                )}
              </button>
            )}
          </div>
          
          {/* Pesan Error jika tidak lengkap */}
          {!canProceed() && (
            <div className="text-center mt-3">
              <p className="text-red-500 text-sm animate-pulse">
                {t('setup_err_incomplete')}
              </p>
              {step === 1 && (
                <p className="text-gray-400 text-xs mt-1">{t('setup_err_number')}</p>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SetupProfile;
