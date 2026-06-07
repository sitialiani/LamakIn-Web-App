import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2, ShieldCheck, Flame, Droplets, Scale, ChefHat, Sparkles, ArrowDownRight, ArrowUpRight, Loader2, Activity, Printer, XCircle, PlusCircle } from 'lucide-react';
import { useGlobalContext } from '../context/GlobalContext';
import { supabase } from '../services/supabase';
import { useTranslation } from '../hooks/useTranslation';

export default function AnalysisResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentAnalysis, setCurrentAnalysis, userProfile, session } = useGlobalContext();
  const { t, translateData, getBilingualText } = useTranslation();
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    const fetchRecipe = async () => {
      if (id) {
        try {
          const { data, error } = await supabase.from('recipes').select('*').eq('id', id).single();
          if (data) {
            setCurrentAnalysis({
              id: data.id,
              name: data.name,
              original_text: data.original_text,
              analysis_json: data.analysis_json
            });
            setIsSaved(true);
          }
        } catch (err) {
          console.error("Gagal menarik resep", err);
        }
      } else if (currentAnalysis?.id) {
        setIsSaved(true);
      }
      setIsLoading(false);
    };
    
    if (!currentAnalysis || currentAnalysis.id !== id) {
      fetchRecipe();
    } else {
      setIsLoading(false);
      if (currentAnalysis.id) setIsSaved(true);
    }
  }, [id, currentAnalysis, setCurrentAnalysis]);

  if (isLoading) {
    return <div className="w-full h-[70vh] flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!currentAnalysis || !currentAnalysis.analysis_json) {
    return (
      <div className="w-full h-[70vh] flex flex-col items-center justify-center text-center animate-fade-in">
        <h2 className="text-3xl font-black text-gray-900 mb-4">{t('result_no_data')}</h2>
        <p className="text-gray-500 mb-8">{t('result_no_data_desc')}</p>
        <button onClick={() => navigate('/analyze')} className="btn-primary py-3 px-8 text-lg">{t('result_btn_to_analyze')}</button>
      </div>
    );
  }

  const { name, original_text, analysis_json } = currentAnalysis;
  const { healthScore, calories, carbs, protein, fat, recommendedMealType, mealTypeReason, modifiedIngredients, modifiedSteps, aiNotes } = analysis_json;
  
  const displayTitle = getBilingualText(analysis_json.recipeName) || getBilingualText(name);

  const handleSave = async () => {
    setIsSaved(true);
    try {
      const { error } = await supabase.from('recipes').insert([
        {
          name: name,
          original_text: original_text,
          analysis_json: analysis_json,
          user_id: session?.user?.id
        }
      ]);
      if (error) throw error;
    } catch (error) {
      console.error("Gagal menyimpan ke Supabase:", error);
      alert(`${t('result_fail_save')} ${error?.message || error?.details || JSON.stringify(error)}`);
      setIsSaved(false);
    }
  };

  const getStatusIcon = (status) => {
    const s = typeof status === 'string' ? status.toLowerCase() : 'aman';
    switch (s) {
      case 'diganti':
      case 'replaced': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'dikurangi':
      case 'reduced': return <ArrowDownRight className="w-5 h-5 text-blue-600" />;
      case 'ditambah':
      case 'increased': return <ArrowUpRight className="w-5 h-5 text-yellow-600" />;
      case 'dihapus':
      case 'omitted':
      case 'deleted': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'baru':
      case 'new': return <PlusCircle className="w-5 h-5 text-yellow-600" />;
      default: return <CheckCircle2 className="w-4 h-4 text-gray-600 group-hover:text-yellow-600" />;
    }
  };

  const getStatusBg = (status) => {
    const s = typeof status === 'string' ? status.toLowerCase() : 'aman';
    switch (s) {
      case 'diganti':
      case 'replaced': return 'bg-green-100';
      case 'dikurangi':
      case 'reduced': return 'bg-blue-100';
      case 'ditambah':
      case 'increased':
      case 'baru':
      case 'new': return 'bg-yellow-100';
      case 'dihapus':
      case 'omitted':
      case 'deleted': return 'bg-red-100';
      default: return 'bg-gray-100';
    }
  };

  const getStatusText = (status) => {
    const s = typeof status === 'string' ? status.toLowerCase() : 'aman';
    if (s === 'diganti' || s === 'replaced') return t('status_diganti');
    if (s === 'dikurangi' || s === 'reduced') return t('status_dikurangi');
    if (s === 'ditambah' || s === 'increased') return t('status_ditambah');
    if (s === 'dihapus' || s === 'omitted' || s === 'deleted') return t('status_dihapus');
    if (s === 'baru' || s === 'new') return t('status_baru');
    return t('status_aman');
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-6 animate-fade-in">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-8 no-print">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900 font-bold transition-colors bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 group hover:border-gray-300">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" /> {t('btn_back')}
        </button>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => window.print()}
            className="flex items-center px-4 py-2.5 rounded-full font-bold text-sm bg-white text-gray-700 border border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all shadow-sm"
          >
            <Printer className="w-4 h-4 mr-2 text-gray-500" /> {t('result_btn_print')}
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaved}
            className={`flex items-center px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-sm border ${
              isSaved 
              ? 'bg-yellow-400 text-yellow-950 border-yellow-500' 
              : 'bg-white text-gray-900 border-gray-200 hover:border-yellow-400 hover:bg-yellow-50'
            }`}
          >
            {isSaved ? (
              <><CheckCircle2 className="w-4 h-4 mr-2" /> {t('result_btn_saved')}</>
            ) : (
              <><Bookmark className="w-4 h-4 mr-2 text-yellow-500" /> {t('result_btn_save')}</>
            )}
          </button>
        </div>
      </div>

      {/* Print-only Minimal Header */}
      <div className="hidden print:flex flex-col mb-8 border-b-2 border-gray-900 pb-6">
        <h1 className="text-4xl font-black text-gray-900 mb-2">{displayTitle}</h1>
        <div className="flex items-end justify-between">
          <p className="text-gray-600 font-medium max-w-xl italic">{t('result_hero_desc')}</p>
          <div className="text-right flex items-center gap-4">
            <div className="text-right">
              <span className="text-3xl font-black text-green-600 block leading-none">{healthScore}</span>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('result_ai_score')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section (Screen only) */}
      <div className="print:hidden relative rounded-3xl overflow-hidden mb-10 bg-gradient-to-br from-yellow-400 via-primary to-yellow-500 text-yellow-950 shadow-sm border border-yellow-300/50 flex flex-col md:flex-row items-center justify-between gap-10 p-8 md:p-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        
        <div className="relative z-10 flex-1 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 bg-white/40 backdrop-blur-md px-4 py-2 rounded-full mb-4 shadow-sm border border-white/40">
            <ShieldCheck className="w-4 h-4 text-yellow-900" />
            <span className="text-sm font-bold text-yellow-900">{t('result_optimized_for')} {userProfile?.condition && userProfile.condition !== "Tidak Ada" && userProfile.condition.toLowerCase() !== "none" ? translateData(userProfile.condition) : t('result_diet_healthy')}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-yellow-950 mb-4 tracking-tight">{displayTitle}</h1>
          <p className="text-lg text-yellow-900/80 max-w-xl mx-auto md:mx-0 font-medium leading-relaxed mb-4">
            {t('result_hero_desc')}
          </p>
        </div>

        {/* Health Score Ring */}
        <div className="relative z-10 shrink-0 flex flex-col items-center">
          <div className="relative w-40 h-40 bg-white/30 backdrop-blur-md rounded-full p-3 shadow-inner border border-white/40 group">
            <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="10" />
              <circle 
                cx="50" cy="50" r="42" 
                fill="none" 
                stroke={healthScore >= 75 ? "#22c55e" : healthScore >= 50 ? "#eab308" : "#ef4444"}
                strokeWidth="10" 
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - healthScore} 
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-black text-yellow-950 tracking-tighter">{healthScore}</span>
              <span className="text-[11px] font-black text-yellow-900/70 uppercase mt-0.5">{t('result_ai_score')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 print:block">
        
        {/* Kiri: Ringkasan Gizi & AI */}
        <div className="lg:col-span-5 space-y-6 print:mb-8">
          
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow print:border-gray-900 print:shadow-none print:rounded-none">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight flex items-center print:mb-4">
              {t('result_nutrition')}
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100 group hover:bg-orange-100 transition-colors print:bg-white print:border-gray-300 print:rounded-lg">
                <Flame className="w-5 h-5 text-orange-500 mb-2 group-hover:scale-110 transition-transform print:hidden" />
                <p className="text-2xl font-black text-gray-900 mb-1">{calories}</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('result_cal')}</p>
              </div>
              <div className="bg-yellow-50 rounded-2xl p-4 border border-yellow-100 group hover:bg-yellow-100 transition-colors print:bg-white print:border-gray-300 print:rounded-lg">
                <Droplets className="w-5 h-5 text-yellow-500 mb-2 group-hover:scale-110 transition-transform print:hidden" />
                <p className="text-2xl font-black text-gray-900 mb-1">{fat}</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('result_fat')}</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-4 border border-green-200 group hover:bg-green-100 transition-colors print:bg-white print:border-gray-300 print:rounded-lg">
                <Scale className="w-5 h-5 text-green-600 mb-2 group-hover:scale-110 transition-transform print:hidden" />
                <p className="text-2xl font-black text-green-700 mb-1 print:text-gray-900">{protein}</p>
                <p className="text-xs font-bold text-green-800 uppercase tracking-wider print:text-gray-500">{t('result_protein')}</p>
              </div>
              <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200 group hover:bg-blue-100 transition-colors print:bg-white print:border-gray-300 print:rounded-lg">
                <Activity className="w-5 h-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform print:hidden" />
                <p className="text-2xl font-black text-blue-700 mb-1 print:text-gray-900">{carbs}</p>
                <p className="text-xs font-bold text-blue-800 uppercase tracking-wider print:text-gray-500">{t('result_carbs')}</p>
              </div>
            </div>
          </div>

          {/* AI Meal Suggestion */}
          {recommendedMealType && (
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow print:border-gray-900 print:shadow-none print:rounded-none">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center text-lg">
                <ChefHat className="w-5 h-5 mr-2 text-yellow-600" /> {t('result_meal_suggestion_title')}
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                 <span className="font-black text-gray-900 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-lg border border-gray-200">{recommendedMealType}</span>
              </p>
              {mealTypeReason && (
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-sm text-gray-600 italic leading-relaxed">
                    "{getBilingualText(mealTypeReason)}"
                  </p>
                </div>
              )}
            </div>
          )}

          {/* AI Notes */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-3xl p-6 md:p-8 border border-yellow-100 shadow-sm relative overflow-hidden hover:shadow-md transition-shadow print:bg-white print:border-gray-900 print:rounded-none print:shadow-none">
            <div className="absolute top-0 right-0 p-4 opacity-10 print:hidden">
              <Sparkles className="w-32 h-32" />
            </div>
            <h3 className="font-bold text-yellow-900 mb-5 relative z-10 flex items-center text-lg">
              <Sparkles className="w-5 h-5 mr-2" /> {t('result_ai_notes')}
            </h3>
            <div className="space-y-4 relative z-10">
              <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl border border-white shadow-sm hover:-translate-y-1 transition-transform">
                <p className="text-gray-800 font-medium text-sm leading-relaxed">{getBilingualText(aiNotes)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Kanan: Resep */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full print:border-none print:shadow-none print:p-0">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-8 pb-6 border-b border-gray-100 flex items-center print:border-gray-900 print:mb-4">
              <ChefHat className="w-7 h-7 mr-3 text-primary print:hidden" /> {t('result_composition')}
            </h2>
            
            <div className="space-y-10">
              {/* Bahan */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-5">{t('result_ingredients')}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {modifiedIngredients?.map((ing, idx) => {
                    const s = typeof ing.status === 'string' ? ing.status.toLowerCase() : 'aman';
                    return (
                      <div key={idx} className="group bg-white rounded-2xl p-3 border border-gray-100 shadow-sm hover:border-yellow-400 hover:bg-yellow-50/30 transition-all flex items-center">
                        <div className={`h-10 w-10 rounded-xl ${getStatusBg(s)} flex items-center justify-center mr-3 shrink-0`}>
                          {getStatusIcon(s)}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-bold ${s === 'dihapus' || s === 'omitted' || s === 'deleted' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{getBilingualText(ing.replacement)}</p>
                          {s !== 'aman' && s !== 'baru' && s !== 'new' && ing.original && getBilingualText(ing.original).toLowerCase() !== 'baru' && getBilingualText(ing.original).toLowerCase() !== 'new' && (
                            <p className="text-[11px] text-gray-500 line-through mt-0.5">{getBilingualText(ing.original)}</p>
                          )}
                          {s !== 'aman' && (
                            <p className={`text-[10px] font-bold uppercase tracking-wider mt-1.5 ${
                              s === 'diganti' || s === 'replaced' ? 'text-green-600' :
                              s === 'dikurangi' || s === 'reduced' ? 'text-blue-600' : 
                              s === 'dihapus' || s === 'omitted' || s === 'deleted' ? 'text-red-600' : 'text-yellow-600'
                            }`}>
                              {getStatusText(s)} {ing.reason ? `- ${getBilingualText(ing.reason)}` : ''}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Cara Membuat */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-5">{t('result_steps')}</h3>
                <div className="grid gap-4">
                  {modifiedSteps?.map((step, idx) => (
                    <div key={idx} className={`group rounded-2xl p-5 shadow-sm transition-all flex items-start ${step.isModified ? 'bg-yellow-50/30 border border-yellow-200/50 hover:border-yellow-400 hover:shadow-md' : 'bg-white border border-gray-100 hover:border-yellow-400 hover:shadow-md'}`}>
                      <div className={`h-10 w-10 rounded-xl font-black flex items-center justify-center mr-4 shrink-0 transition-colors ${step.isModified ? 'bg-yellow-100 text-yellow-700 group-hover:bg-primary group-hover:text-yellow-950' : 'bg-gray-100 text-gray-600 group-hover:bg-primary group-hover:text-yellow-950'}`}>
                        {step.stepNumber}
                      </div>
                      <div className={step.isModified ? "pt-0.5" : "pt-2"}>
                        {step.isModified && step.badge && (
                          <span className="inline-flex items-center text-[10px] font-bold text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded mb-2 uppercase tracking-wider">
                            <Sparkles className="w-3 h-3 mr-1" /> {getBilingualText(step.badge)}
                          </span>
                        )}
                        <p className="text-sm text-gray-800 leading-relaxed font-medium">{getBilingualText(step.text)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
