import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Type, UploadCloud, Sparkles, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { useGlobalContext } from '../context/GlobalContext';
import { analyzeRecipeWithAI } from '../services/gemini';
import { useTranslation } from '../hooks/useTranslation';

export default function AnalyzeRecipe() {
  const [inputType, setInputType] = useState('photo');
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeText, setRecipeText] = useState('');
  const [photoBase64, setPhotoBase64] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { userProfile, setCurrentAnalysis } = useGlobalContext();
  const { t, translateData } = useTranslation();

  const handleAnalyze = async () => {
    if (inputType === 'text' && !recipeText.trim()) return;
    if (inputType === 'photo' && !photoBase64) {
      alert(t('analyze_alert_photo'));
      return;
    }
    
    setIsLoading(true);
    try {
      // Panggil Gemini AI
      const result = await analyzeRecipeWithAI(
        inputType === 'text' ? recipeText : '', 
        userProfile, 
        inputType === 'photo' ? photoBase64 : null,
        recipeTitle
      );
      
      setCurrentAnalysis({
        name: recipeTitle || result.recipeName || t('analyze_result_name'),
        original_text: inputType === 'text' ? recipeText : t('analyze_result_multimodal'),
        analysis_json: result
      });
      
      navigate('/result');
    } catch (error) {
      console.error(error);
      alert(`${t('analyze_alert_fail')}\n\n[Debug Info]: ${error?.message || error}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-[80vh] flex flex-col items-center justify-center animate-fade-in">
        <div className="relative">
          <div className="absolute inset-0 bg-yellow-400 blur-3xl opacity-20 rounded-full animate-pulse"></div>
          <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mt-8 mb-2">{t('analyze_ai_working')}</h2>
        <p className="text-gray-500 font-medium max-w-md text-center">
          {userProfile.condition && userProfile.condition !== "Tidak Ada" && userProfile.condition.toLowerCase() !== "none" ? (
            <>{t('analyze_ai_desc')} <span className="text-red-500 font-bold">{translateData(userProfile.condition)}</span>{t('analyze_ai_desc2')}</>
          ) : (
            <>{t('analyze_ai_desc_healthy')}</>
          )}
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
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t('analyze_title')}</h1>
          <p className="text-gray-600">{t('analyze_desc')}</p>
        </div>

        {/* Input Judul Resep */}
        <div className="mb-8">
          <label className="block text-gray-700 font-bold mb-2">{t('analyze_recipe_name')}</label>
          <input 
            type="text" 
            className="input-field shadow-sm" 
            placeholder={t('analyze_recipe_placeholder')}
            value={recipeTitle}
            onChange={(e) => setRecipeTitle(e.target.value)}
          />
          <p className="text-xs text-gray-500 mt-1">{t('analyze_recipe_helper')}</p>
        </div>

        {/* Tab Selector */}
        <div className="flex p-1.5 bg-gray-100 rounded-xl mb-8 mx-auto max-w-md">
          <button 
            onClick={() => setInputType('photo')}
            className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg text-sm font-bold transition-all duration-200 ${inputType === 'photo' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Camera className="w-4 h-4 mr-2" /> {t('analyze_tab_photo')}
          </button>
          <button 
            onClick={() => setInputType('text')}
            className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg text-sm font-bold transition-all duration-200 ${inputType === 'text' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Type className="w-4 h-4 mr-2" /> {t('analyze_tab_text')}
          </button>
        </div>

        {/* Input Area */}
        {inputType === 'photo' ? (
          <div className="mb-8 animate-fade-in relative">
            <div className={`border-2 border-dashed rounded-3xl p-10 md:p-20 flex flex-col items-center justify-center transition-all overflow-hidden relative group cursor-pointer ${photoPreview ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300 bg-gray-50 hover:bg-white hover:border-primary hover:shadow-sm'}`}>
              <input 
                type="file" 
                accept="image/png, image/jpeg, image/webp"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-50"
                title=""
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  
                  // Batasi max 3MB
                  if (file.size > 3 * 1024 * 1024) {
                    alert(t('analyze_err_size'));
                    return;
                  }

                  // Buat preview dan convert ke Base64
                  const previewUrl = URL.createObjectURL(file);
                  setPhotoPreview(previewUrl);

                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setPhotoBase64(reader.result);
                  };
                  reader.readAsDataURL(file);
                }}
              />
              
              {photoPreview ? (
                <>
                  <img src={photoPreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-10 transition-opacity" />
                  <div className="bg-white p-4 rounded-full shadow-md z-10 text-green-600 mb-3">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <p className="text-gray-900 font-bold text-lg mb-1 z-10">{t('analyze_photo_ready')}</p>
                  <p className="text-gray-600 text-sm z-10">{t('analyze_photo_change')}</p>
                </>
              ) : (
                <>
                  <div className="bg-white p-5 rounded-full shadow-sm mb-4 group-hover:scale-110 group-hover:bg-yellow-50 group-hover:shadow-md transition-all duration-300 relative z-10">
                    <UploadCloud className="w-10 h-10 text-yellow-600" />
                  </div>
                  <p className="text-gray-900 font-bold text-lg mb-2 relative z-10 group-hover:text-primary transition-colors">{t('analyze_photo_upload')}</p>
                  <p className="text-gray-500 text-sm text-center max-w-xs relative z-10">{t('analyze_photo_hint')}</p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="mb-8 animate-fade-in">
            <textarea 
              value={recipeText}
              onChange={(e) => setRecipeText(e.target.value)}
              className="w-full p-6 border-2 border-gray-200 rounded-3xl min-h-[250px] resize-y text-lg focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100 transition-all outline-none bg-gray-50 hover:bg-white" 
              placeholder={t('analyze_text_placeholder')}
            ></textarea>
          </div>
        )}

        <button onClick={handleAnalyze} className="btn-primary w-full text-lg py-4 shadow-primary/30">
          <Sparkles className="w-5 h-5" /> {t('analyze_btn_start')}
        </button>
      </div>
    </div>
  );
}
