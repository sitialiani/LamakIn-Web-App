import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Clock, Sparkles, Utensils, Refrigerator, TrendingUp, BookOpen, Flame, Leaf, Activity, Scale, Droplets, ShieldCheck } from 'lucide-react';
import { useGlobalContext } from '../context/GlobalContext';
import { supabase } from '../services/supabase';
import { useTranslation } from '../hooks/useTranslation';

export default function Dashboard() {
  const { userProfile, session } = useGlobalContext();
  const navigate = useNavigate();
  const { t, translateData, getBilingualText } = useTranslation();
  const [recentRecipes, setRecentRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [totalSubstitutions, setTotalSubstitutions] = useState(0);
  const [weeklyRecipesCount, setWeeklyRecipesCount] = useState(0);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const { data, error } = await supabase.from('recipes')
          .select('*')
          .eq('user_id', session?.user?.id)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        const allRecipes = data || [];
        setRecentRecipes(allRecipes.slice(0, 3));
        
        // Hitung progres minggu ini (7 hari terakhir)
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const weeklyRecipes = allRecipes.filter(r => new Date(r.created_at) >= oneWeekAgo);
        setWeeklyRecipesCount(weeklyRecipes.length);
        
        // Hitung substitusi sehat dari SELURUH resep
        let subs = 0;
        allRecipes.forEach(r => {
           if (r.analysis_json?.modifiedIngredients) {
             r.analysis_json.modifiedIngredients.forEach(ing => {
               const status = ing.status?.toLowerCase();
               if (status === 'diganti' || status === 'dikurangi' || status === 'dihapus' || status === 'replaced' || status === 'reduced' || status === 'omitted' || status === 'deleted') {
                 subs++;
               }
             });
           }
        });
        setTotalSubstitutions(subs);

      } catch (err) {
        console.error("Gagal menarik resep beranda", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (session?.user?.id) {
      fetchRecent();
    } else {
      setIsLoading(false);
    }
  }, [session]);

  const checkHasAnalyzedToday = () => {
    if (recentRecipes.length === 0) return false;
    const latestDate = new Date(recentRecipes[0].created_at);
    const today = new Date();
    return latestDate.toDateString() === today.toDateString();
  };
  const hasAnalyzedToday = checkHasAnalyzedToday();

  // Pilih satu tip harian berdasarkan day of year
  const tipsArray = t('dash_daily_tips');
  const todayDate = new Date();
  const dayOfYear = Math.floor((todayDate - new Date(todayDate.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const dailyTip = Array.isArray(tipsArray) && tipsArray.length > 0 
    ? tipsArray[dayOfYear % tipsArray.length] 
    : t('dash_tips_desc');

  return (
    <div className="w-full mx-auto py-8 animate-fade-in">
      {/* Hero Section dengan Gradient Mewah */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-yellow-400 via-orange-300 to-yellow-500 p-8 md:p-14 shadow-xl mb-12 border border-white/20">
        {/* Dekorasi Background */}
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-white opacity-20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600 opacity-20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4"></div>
        
        <div className="relative z-10 md:w-2/3">
          <div>
            <div className="inline-flex items-center space-x-2 bg-white/40 backdrop-blur-md px-4 py-2 rounded-full mb-6 shadow-sm border border-white/40">
              <Sparkles className="w-4 h-4 text-yellow-800" />
              <span className="text-sm font-bold text-yellow-900">{t('dash_profile_active')}: {userProfile?.condition && userProfile.condition !== "Tidak Ada" && userProfile.condition.toLowerCase() !== "none" ? translateData(userProfile.condition) : t('dash_general')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-yellow-950">{t('dash_hello')}, {userProfile?.name?.split(' ')[0] || t('dash_friend')}!</h1>
            <p className="text-xl text-yellow-900/80 max-w-lg font-medium leading-relaxed">
              {hasAnalyzedToday ? t('dash_hero_desc_active') : t('dash_hero_desc_empty')}
            </p>
          </div>
          
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link 
              to="/analyze"
              className="flex items-center justify-center px-8 py-4 bg-yellow-950 text-white font-black rounded-2xl shadow-[0_8px_20px_rgb(66,32,6,0.3)] hover:bg-yellow-900 hover:shadow-[0_8px_25px_rgb(66,32,6,0.4)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Plus className="w-5 h-5 mr-2" />
              {t('dash_btn_analyze')}
            </Link>
            <Link 
              to="/library"
              className="flex items-center justify-center px-8 py-4 bg-white/30 backdrop-blur-md text-yellow-950 border-2 border-white/40 font-bold rounded-2xl hover:bg-white/50 transition-all duration-300"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              {t('dash_btn_library')}
            </Link>
          </div>
        </div>
      </div>

      {/* Konten Utama 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Kiri: Navigator Fitur Pendukung & Tips */}
        <div className="lg:col-span-1 space-y-6">
          
          <Link to="/fridge" className="block bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md hover:border-yellow-400 transition-all group">
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-yellow-100 text-yellow-600 rounded-2xl group-hover:bg-primary group-hover:text-yellow-900 transition-colors">
                <Refrigerator className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg group-hover:text-yellow-700 transition-colors">{t('dash_fridge_title')}</h3>
            </div>
            <p className="text-sm text-gray-500 font-medium mb-4">
              {t('dash_fridge_desc')}
            </p>
            <span className="text-sm font-bold text-yellow-600 flex items-center group-hover:translate-x-1 transition-transform">
              {t('dash_try_now')} <Plus className="w-4 h-4 ml-1" />
            </span>
          </Link>

          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-3xl p-6 border border-yellow-100 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <TrendingUp className="w-24 h-24" />
             </div>
             <h3 className="font-bold text-yellow-900 mb-2 relative z-10">{t('dash_progress_title')}</h3>
             <div className="flex items-end gap-3 relative z-10">
               <span className="text-4xl font-black text-yellow-600">{weeklyRecipesCount}</span>
               <span className="text-sm font-bold text-yellow-800 pb-1">{t('dash_progress_recipes')}</span>
             </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 border border-green-100 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <ShieldCheck className="w-24 h-24 text-green-600" />
             </div>
             <h3 className="font-bold text-green-900 mb-2 relative z-10">{t('dash_impact_title')}</h3>
             <p className="text-xs text-green-800/80 mb-4 relative z-10">{t('dash_impact_desc')}</p>
             <div className="flex items-end gap-3 relative z-10">
               <span className="text-4xl font-black text-green-600">{totalSubstitutions}</span>
               <span className="text-sm font-bold text-green-800 pb-1">{t('dash_impact_unit')}</span>
             </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm">
            <h3 className="font-bold text-yellow-700 mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> {t('dash_tips_title')}
            </h3>
            <p className="text-sm text-gray-600 font-medium leading-relaxed">
              {dailyTip}
            </p>
          </div>
          
        </div>

        {/* Kanan: Riwayat Analisis Terbaru */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6 px-1">
            <h2 className="text-2xl font-black text-gray-900">{t('dash_recent_title')}</h2>
            <Link to="/library" className="text-sm font-bold text-yellow-600 hover:text-yellow-700 hover:underline">{t('dash_see_all')}</Link>
          </div>
          
          <div className="grid gap-4">
            {isLoading ? (
              <div className="py-12 flex justify-center">
                <div className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : recentRecipes.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <BookOpen className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-500 font-bold">{t('dash_empty_recent')}</p>
                <p className="text-gray-400 text-sm mt-1">{t('dash_empty_recent_sub')}</p>
                <Link to="/analyze" className="mt-4 px-6 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:border-yellow-400 hover:text-yellow-600 transition-colors shadow-sm">
                  {t('dash_btn_analyze_now')}
                </Link>
              </div>
            ) : (
              recentRecipes.map((item) => {
                const badgeStyle = item.analysis_json?.healthScore >= 80 
                  ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                  : item.analysis_json?.healthScore >= 60
                  ? 'bg-yellow-50 text-yellow-600 border-yellow-100'
                  : 'bg-red-50 text-red-600 border-red-100';

                return (
                  <Link 
                    key={item.id} 
                    to={`/recipe/${item.id}`}
                    className="group relative overflow-hidden bg-white p-5 rounded-2xl border border-gray-100 hover:border-yellow-300 hover:shadow-[0_8px_30px_rgb(250,204,21,0.12)] transition-all duration-300 flex items-start gap-5 cursor-pointer transform hover:-translate-y-1"
                  >
                    <div className={`w-16 h-16 rounded-2xl shrink-0 flex items-center justify-center font-black text-xl shadow-sm border ${badgeStyle}`}>
                      {item.analysis_json?.healthScore || '?'}
                    </div>
                    <div className="flex-1 min-w-0 py-1">
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <h4 className="font-bold text-gray-900 truncate text-lg group-hover:text-yellow-600 transition-colors">
                          {getBilingualText(item.analysis_json?.recipeName) || item.name}
                        </h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                        <div className="flex items-center gap-1.5"><Flame className="w-4 h-4 text-orange-400" /> {item.analysis_json?.calories} kcal</div>
                        <div className="flex items-center gap-1.5"><Droplets className="w-4 h-4 text-yellow-500" /> {item.analysis_json?.fat}</div>
                        <div className="flex items-center gap-1.5"><Scale className="w-4 h-4 text-green-500" /> {item.analysis_json?.protein}</div>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
