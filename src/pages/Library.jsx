import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ShoppingCart, ChevronLeft, ChevronRight, Plus, CheckCircle2, Circle, X, BookOpen, Bookmark, ChefHat, Loader2, Trash2, Printer } from 'lucide-react';
import { supabase } from '../services/supabase';
import { useGlobalContext } from '../context/GlobalContext';
import { useTranslation } from '../hooks/useTranslation';

export default function Library() {
  const navigate = useNavigate();
  const { setCurrentAnalysis, session, userProfile, saveProfile } = useGlobalContext();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('koleksi'); 
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(true);
  
  const [weekOffset, setWeekOffset] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [groceries, setGroceries] = useState([]);
  const [calendarData, setCalendarData] = useState(userProfile?.libraryData?.calendarData || {});
  const [recipePortions, setRecipePortions] = useState(userProfile?.libraryData?.recipePortions || {});

  useEffect(() => {
    if (activeTab === 'koleksi' || activeTab === 'menu') {
      fetchRecipes();
    }
  }, [activeTab]);

  const fetchRecipes = async () => {
    try {
      setLoadingRecipes(true);
      const { data, error } = await supabase.from('recipes')
        .select('*')
        .eq('user_id', session?.user?.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setSavedRecipes(data || []);
    } catch (err) {
      console.error("Error fetching recipes:", err);
    } finally {
      setLoadingRecipes(false);
    }
  };

  const openRecipeDetail = (recipe) => {
    setCurrentAnalysis({
      id: recipe.id,
      name: recipe.name,
      original_text: recipe.original_text,
      analysis_json: recipe.analysis_json
    });
    navigate('/result');
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm(t('lib_confirm_delete'))) return;
    try {
      await supabase.from('recipes').delete().eq('id', id);
      setSavedRecipes(savedRecipes.filter(r => r.id !== id));
    } catch (err) {
      console.error("Gagal menghapus resep:", err);
      alert(t('lib_fail_delete'));
    }
  };

  const getWeekDates = () => {
    const baseDate = new Date();
    const currentDay = baseDate.getDay();
    const diff = baseDate.getDate() - currentDay + (currentDay === 0 ? -6 : 1); 
    const startDate = new Date(baseDate.setDate(diff));
    startDate.setDate(startDate.getDate() + (weekOffset * 7));
    
    const dates = [];
    const monthNames = t('lib_months');
    const dayNames = t('lib_days');
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      
      const dateKey = `${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]}`;
      
      dates.push({
        dayName: dayNames[d.getDay()],
        dateNum: d.getDate(),
        month: monthNames[d.getMonth()],
        year: d.getFullYear(),
        dateKey: dateKey,
        recipe: calendarData[dateKey] || null
      });
    }
    return dates;
  };

  const weekDates = getWeekDates();
  const weekLabel = `${weekDates[0].dateNum} ${weekDates[0].month} - ${weekDates[6].dateNum} ${weekDates[6].month} ${weekDates[6].year}`;

  const handleAddMenu = (dateInfo) => {
    setSelectedDate(dateInfo.dateKey);
    setShowModal(true);
  };

  const handleSelectRecipeForCalendar = (recipe) => {
    setCalendarData({
      ...calendarData,
      [selectedDate]: recipe
    });
    setShowModal(false);
  };

  const handleDatePicked = (e) => {
    if (!e.target.value) return;
    const pickedDate = new Date(e.target.value);
    const baseDate = new Date();
    
    const pickedDay = pickedDate.getDay();
    const pickedDiff = pickedDate.getDate() - pickedDay + (pickedDay === 0 ? -6 : 1);
    const pickedMonday = new Date(new Date(pickedDate).setDate(pickedDiff));
    pickedMonday.setHours(0,0,0,0);
    
    const currentDay = baseDate.getDay();
    const currentDiff = baseDate.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
    const currentMonday = new Date(new Date(baseDate).setDate(currentDiff));
    currentMonday.setHours(0,0,0,0);
    
    const diffTime = pickedMonday.getTime() - currentMonday.getTime();
    const diffWeeks = Math.round(diffTime / (1000 * 60 * 60 * 24 * 7));
    
    setWeekOffset(diffWeeks);
  };

  // State telah dipindahkan ke atas agar tidak error

  // Ref untuk userProfile agar sinkron saat menyimpan tanpa memicu re-render loop
  const userProfileRef = React.useRef(userProfile);
  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);

  // Simpan ke Supabase secara otomatis (Debounce 1.5 detik)
  useEffect(() => {
    if (!userProfileRef.current) return;
    
    // Jangan simpan jika data masih sama persis dengan yang ada di database
    const dbCal = userProfileRef.current.libraryData?.calendarData;
    const dbPort = userProfileRef.current.libraryData?.recipePortions;
    if (JSON.stringify(dbCal) === JSON.stringify(calendarData) && 
        JSON.stringify(dbPort) === JSON.stringify(recipePortions)) {
      return;
    }

    const timeoutId = setTimeout(() => {
      saveProfile({
        ...userProfileRef.current,
        libraryData: { calendarData, recipePortions }
      });
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [calendarData, recipePortions, saveProfile]);

  useEffect(() => {
    const newGroceries = [];
    let idCounter = 1;
    Object.entries(calendarData).forEach(([dateKey, recipe]) => {
      const port = recipePortions[dateKey] || 1;
      if (recipe?.analysis_json?.modifiedIngredients) {
        recipe.analysis_json.modifiedIngredients.forEach((ing) => {
          if (ing.status !== "dihapus") {
            let qtyStr = t('lib_according_recipe');
            if (ing.amount !== undefined && ing.amount !== null) {
              if (ing.amount === 0) {
                qtyStr = t('lib_to_taste');
              } else {
                qtyStr = `${(ing.amount * port)} ${ing.unit || ''}`.trim();
              }
            }
            
            newGroceries.push({
              id: idCounter++,
              recipeName: recipe.name,
              portions: port,
              name: ing.item || ing.replacement,
              qty: qtyStr,
              checked: false
            });
          }
        });
      }
    });
    setGroceries(newGroceries);
  }, [calendarData, recipePortions, t]);

  const toggleCheck = (id) => {
    setGroceries(groceries.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-8 animate-fade-in relative">
      
      <div className="print:hidden relative rounded-3xl overflow-hidden mb-8 bg-gradient-to-br from-yellow-400 via-primary to-yellow-500 text-yellow-950 shadow-sm border border-yellow-300/50 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex-1 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-yellow-950 mb-3 tracking-tight">{t('lib_title')}</h1>
          <p className="text-lg text-yellow-900/80 font-medium leading-relaxed max-w-xl mx-auto md:mx-0">
            {t('lib_desc')}
          </p>
        </div>
      </div>

      <div className="flex p-1.5 space-x-2 bg-gray-100 rounded-2xl mb-8 max-w-2xl border border-gray-200 shadow-inner overflow-x-auto no-print">
        <button
          onClick={() => setActiveTab('koleksi')}
          className={`flex-1 flex items-center justify-center py-2.5 px-4 min-w-[150px] text-sm font-bold rounded-xl transition-all duration-300 ${
            activeTab === 'koleksi' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Bookmark className="w-4 h-4 mr-2" />
          {t('lib_tab_collection')}
        </button>
        <button
          onClick={() => setActiveTab('menu')}
          className={`flex-1 flex items-center justify-center py-2.5 px-4 min-w-[150px] text-sm font-bold rounded-xl transition-all duration-300 ${
            activeTab === 'menu' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
          }`}
        >
          <CalendarDays className="w-4 h-4 mr-2" />
          {t('lib_tab_calendar')}
        </button>
        <button
          onClick={() => setActiveTab('belanja')}
          className={`flex-1 flex items-center justify-center py-2.5 px-4 min-w-[150px] text-sm font-bold rounded-xl transition-all duration-300 ${
            activeTab === 'belanja' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
          }`}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {t('lib_tab_shopping')}
        </button>
      </div>

      <div className="transition-all duration-500">
        
        {activeTab === 'koleksi' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm animate-fade-in">
             <h2 className="text-2xl font-bold text-gray-900 flex items-center mb-8 pb-6 border-b border-gray-100">
                <Bookmark className="w-6 h-6 mr-3 text-primary" />
                {t('lib_saved_recipes')}
              </h2>
              
              {loadingRecipes ? (
                <div className="flex flex-col justify-center items-center py-20 text-gray-400">
                  <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
                  <p className="font-medium text-gray-500">{t('lib_loading')}</p>
                </div>
              ) : savedRecipes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <ChefHat className="w-16 h-16 text-gray-300 mb-4" />
                  <p className="text-gray-500 font-bold mb-2">{t('lib_empty_recipes')}</p>
                  <button onClick={() => navigate('/analyze')} className="text-primary font-bold hover:underline">{t('dash_btn_analyze_now')}</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {savedRecipes.map((recipe) => (
                    <div 
                      key={recipe.id} 
                      onClick={() => openRecipeDetail(recipe)}
                      className="group flex flex-col text-left bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-yellow-400 transition-all overflow-hidden relative cursor-pointer"
                    >
                      <button 
                        onClick={(e) => handleDelete(e, recipe.id)} 
                        className="absolute top-2 left-2 bg-white/90 p-1.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm border border-gray-100 z-10 opacity-0 group-hover:opacity-100"
                        title={t('lib_btn_delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="h-32 bg-gradient-to-br from-yellow-100 to-orange-50 flex flex-col items-center justify-center relative w-full">
                        <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm border border-white flex items-center">
                          <CheckCircle2 className="w-3 h-3 text-green-500 mr-1" />
                          <span className="text-[10px] font-bold text-gray-700">{t('lib_score')} {recipe.analysis_json?.healthScore}</span>
                        </div>
                        <ChefHat className="w-12 h-12 text-yellow-600/30 group-hover:scale-110 transition-transform" />
                      </div>
                      <div className="p-5 flex-1">
                        <h3 className="font-bold text-gray-900 mb-2 leading-snug group-hover:text-yellow-700">{recipe.name}</h3>
                        <div className="flex gap-2">
                          <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded border border-orange-100">{recipe.analysis_json?.calories} kcal</span>
                          <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">{t('lib_ai_mod')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm animate-fade-in">
            <div className="flex flex-col sm:flex-row items-center justify-between mb-8 pb-6 border-b border-gray-100 gap-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <CalendarDays className="w-6 h-6 mr-3 text-primary" />
                {t('lib_tab_calendar')}
              </h2>
              <div className="relative flex items-center bg-gray-50 rounded-xl p-1.5 border border-gray-200">
                <button onClick={() => setWeekOffset(w => w - 1)} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-500 hover:text-gray-900"><ChevronLeft className="w-5 h-5" /></button>
                <div className="relative flex flex-col items-center">
                  <button 
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className="px-5 py-2 text-sm font-bold text-gray-800 tracking-wide w-56 text-center hover:bg-white hover:shadow-sm rounded-lg transition-all"
                  >
                    {weekLabel}
                  </button>
                  {showDatePicker && (
                    <div className="absolute top-full mt-2 z-50 bg-white p-3 rounded-xl shadow-xl border border-gray-100 flex flex-col animate-fade-in">
                      <label className="text-xs font-bold text-gray-500 mb-2">{t('lib_tab_calendar')}</label>
                      <input 
                        type="date" 
                        className="p-2 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:border-yellow-400"
                        onChange={handleDatePicked}
                      />
                    </div>
                  )}
                </div>
                <button onClick={() => setWeekOffset(w => w + 1)} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-500 hover:text-gray-900"><ChevronRight className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {weekDates.map((item, i) => (
                <div key={i} className="flex flex-col min-h-[220px] bg-gray-50/70 rounded-2xl border border-gray-100 p-3 transition-colors hover:bg-gray-50">
                  <div className="text-center mb-4">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.dayName}</p>
                    <p className="text-xl font-black text-gray-900">{item.dateNum}</p>
                  </div>
                  {item.recipe ? (
                    <div className="bg-white p-3.5 text-left rounded-xl border border-yellow-200 shadow-sm mb-2 group relative">
                       <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            const newData = {...calendarData};
                            delete newData[item.dateKey];
                            setCalendarData(newData);
                            const newPorts = {...recipePortions};
                            delete newPorts[item.dateKey];
                            setRecipePortions(newPorts);
                          }} 
                          className="absolute -top-2 -right-2 bg-red-100 p-1 rounded-full text-red-500 hover:bg-red-200 transition-colors shadow-sm z-10 opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      <div className="text-[9px] font-black uppercase tracking-wider mb-2 w-fit px-2 py-0.5 rounded-md border bg-green-50 text-green-700 border-green-200">
                        {t('lib_main_menu')}
                      </div>
                      <p className="text-xs font-bold text-gray-900 leading-snug">
                        {item.recipe.name}
                      </p>
                      
                      <div className="mt-3 flex justify-start">
                        <div className="flex items-center bg-gray-50 hover:bg-gray-100 rounded-full p-0.5 border border-gray-200 transition-colors shadow-sm">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const cur = recipePortions[item.dateKey] || 1;
                              setRecipePortions({...recipePortions, [item.dateKey]: Math.max(1, cur - 1)});
                            }}
                            className="w-5 h-5 flex items-center justify-center text-gray-500 hover:text-gray-900 rounded-full hover:bg-white hover:shadow-sm transition-all text-sm font-bold"
                          >-</button>
                          <span className="text-[10px] font-bold text-gray-700 w-10 text-center select-none">
                            {recipePortions[item.dateKey] || 1} x
                          </span>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const cur = recipePortions[item.dateKey] || 1;
                              setRecipePortions({...recipePortions, [item.dateKey]: cur + 1});
                            }}
                            className="w-5 h-5 flex items-center justify-center text-gray-500 hover:text-gray-900 rounded-full hover:bg-white hover:shadow-sm transition-all text-sm font-bold"
                          >+</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => handleAddMenu(item)} className="flex-1 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center opacity-60 hover:opacity-100 hover:border-yellow-300 hover:bg-yellow-50/50 transition-all cursor-pointer group">
                      <Plus className="w-5 h-5 text-gray-400 group-hover:text-yellow-500 mb-1" />
                      <span className="text-[10px] font-bold text-gray-400 group-hover:text-yellow-600">{t('lib_pick_collection')}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'belanja' && (
          <div className="bg-white rounded-3xl p-6 md:p-10 border border-gray-200 shadow-sm animate-fade-in max-w-4xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0">
            {/* Print-only Header */}
            <div className="hidden print:block text-center mb-8 border-b-2 border-gray-900 pb-4">
              <h1 className="text-3xl font-black text-gray-900 uppercase tracking-widest">Daftar Belanjaan</h1>
              <p className="text-gray-500 mt-1 font-medium italic">Dihasilkan oleh LamakIn AI</p>
            </div>

            <div className="flex items-center justify-between mb-2 print:hidden">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <ShoppingCart className="w-6 h-6 mr-3 text-primary" /> {t('lib_shopping_title')}
              </h2>
              {groceries.length > 0 && (
                <button onClick={() => window.print()} className="no-print flex items-center text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl transition-all shadow-sm border border-gray-200 hover:border-gray-300">
                  <Printer className="w-4 h-4 mr-2" /> Cetak
                </button>
              )}
            </div>
            <p className="text-gray-500 font-medium text-sm mb-8 pb-6 border-b border-gray-100 print:hidden">
              {t('lib_shopping_desc')}
            </p>
            
            {groceries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 font-bold mb-2">{t('lib_empty_shopping')}</p>
                <p className="text-gray-400 text-sm">{t('lib_empty_shopping_sub')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {Object.entries(
                  groceries.reduce((acc, item) => {
                    const key = `${item.recipeName} (${item.portions}x)`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(item);
                    return acc;
                  }, {})
                ).map(([groupName, items], idx) => (
                  <div key={idx} className="space-y-3 animate-fade-in">
                    <h3 className="font-bold text-yellow-900 border-b border-yellow-100 pb-2 mb-3 flex items-center">
                      <ChefHat className="w-5 h-5 mr-2 text-yellow-600" />
                      {groupName}
                    </h3>
                    {items.map((item) => (
                      <button 
                        key={item.id}
                        onClick={() => toggleCheck(item.id)}
                        className={`w-full flex items-center p-4 rounded-2xl border transition-all ${
                          item.checked 
                          ? 'bg-gray-50 border-gray-200 opacity-60' 
                          : 'bg-white border-gray-200 shadow-sm hover:border-yellow-400'
                        }`}
                      >
                        {item.checked ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500 mr-4 shrink-0" />
                        ) : (
                          <Circle className="w-6 h-6 text-gray-300 mr-4 shrink-0" />
                        )}
                        <div className="text-left flex-1 flex flex-col md:flex-row md:items-center justify-between">
                          <p className={`font-bold text-sm md:text-base ${item.checked ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                            {item.name}
                          </p>
                          <p className={`text-xs md:text-sm font-bold uppercase tracking-wider mt-1 md:mt-0 ${item.checked ? 'text-gray-400' : 'text-yellow-600 bg-yellow-50 px-3 py-1 rounded-lg border border-yellow-100'}`}>
                            {item.qty}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Tambah Menu */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-gray-900 text-lg">{t('lib_modal_title')}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              <p className="text-sm text-gray-600 mb-4">{t('lib_modal_date')} <span className="font-bold text-gray-900">{selectedDate}</span></p>
              
              <div className="space-y-3">
                {savedRecipes.length > 0 ? savedRecipes.map(recipe => (
                  <button key={recipe.id} onClick={() => handleSelectRecipeForCalendar(recipe)} className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-yellow-400 hover:bg-yellow-50/30 transition-all group">
                    <p className="font-bold text-gray-900 group-hover:text-yellow-700">{recipe.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{recipe.analysis_json?.calories} kcal • {t('lib_score')} {recipe.analysis_json?.healthScore}</p>
                  </button>
                )) : (
                  <p className="text-center text-gray-500 text-sm py-4">{t('lib_modal_empty')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
