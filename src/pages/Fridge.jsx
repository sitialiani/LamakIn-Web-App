import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Refrigerator, ArrowLeft, Loader2 } from 'lucide-react';
import { useGlobalContext } from '../context/GlobalContext';
import { generateRecipeFromFridge } from '../services/gemini';
import { useTranslation } from '../hooks/useTranslation';

export default function Fridge() {
  const [fridgeItems, setFridgeItems] = useState('');
  const [isStrictHealthy, setIsStrictHealthy] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { userProfile, setCurrentAnalysis } = useGlobalContext();
  const { t } = useTranslation();

  const handleGenerate = async () => {
    if (!fridgeItems.trim()) {
      alert(t('fridge_alert_empty'));
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await generateRecipeFromFridge(fridgeItems, userProfile, isStrictHealthy);
      
      setCurrentAnalysis({
        name: result.recipeName || t('fridge_creative_recipe'),
        original_text: `${t('fridge_made_from')} ${fridgeItems}`,
        analysis_json: result
      });
      
      navigate('/result');
    } catch (error) {
      console.error(error);
      alert(t('fridge_alert_fail'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-[80vh] flex flex-col items-center justify-center animate-fade-in">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-400 blur-3xl opacity-20 rounded-full animate-pulse"></div>
          <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mt-8 mb-2">{t('fridge_ai_loading')}</h2>
        <p className="text-gray-500 font-medium max-w-md text-center">
          {t('fridge_ai_desc')} <span className="text-red-500 font-bold">{userProfile.condition}</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto py-8 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900 font-semibold mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> {t('btn_back')}
      </button>

      <div className="card-container border-t-4 border-t-primary">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
            <Refrigerator className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t('fridge_title')}</h1>
          <p className="text-gray-600">{t('fridge_desc')}</p>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 font-bold mb-3">{t('fridge_input_label')}</label>
          <textarea 
            className="input-field min-h-[150px] resize-y" 
            placeholder={t('fridge_input_placeholder')}
            value={fridgeItems}
            onChange={(e) => setFridgeItems(e.target.value)}
          ></textarea>
        </div>

        <div className="flex items-center gap-3 mb-8 bg-gray-50 p-4 rounded-xl border border-gray-100">
          <label className="flex items-center text-gray-800 font-medium cursor-pointer">
            <input 
              type="checkbox" 
              checked={isStrictHealthy}
              onChange={(e) => setIsStrictHealthy(e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary mr-3" 
            />
            {t('fridge_check_healthy')}
          </label>
        </div>

        <button onClick={handleGenerate} className="btn-primary w-full text-lg py-4 shadow-primary/30">
          <Search className="w-5 h-5" /> {t('fridge_btn_search')}
        </button>
      </div>
    </div>
  );
}
