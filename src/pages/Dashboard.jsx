import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Clock, ArrowRight, BookOpen, Sparkles, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const recentRecipes = [
    { id: 1, name: 'Soto Ayam Kuah Bening', time: '2 jam yang lalu', cal: '320 kcal', status: 'Sehat' },
    { id: 2, name: 'Rendang Daging Sapi', time: 'Kemarin', cal: '450 kcal', status: 'Modifikasi' },
    { id: 3, name: 'Sayur Sop Bening', time: '2 hari yang lalu', cal: '150 kcal', status: 'Sangat Sehat' },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-6 py-8 animate-in fade-in duration-500">
      {/* Hero / Greeting Section */}
      <div className="relative rounded-3xl overflow-hidden mb-12 bg-gradient-to-br from-[#FFD54F] via-[#FACC15] to-[#FBBF24] text-yellow-950 shadow-xl shadow-yellow-200/40">
        {/* Abstract Background pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl -translate-x-1/3 translate-y-1/3"></div>
        </div>
        
        <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <div className="inline-flex items-center space-x-2 bg-white/40 backdrop-blur-md px-4 py-2 rounded-full mb-6 border border-white/50 shadow-sm">
              <Sparkles className="w-4 h-4 text-yellow-700" />
              <span className="text-sm font-bold text-yellow-900">Profil Aktif: Hipertensi</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-yellow-950">Halo, Budi 👋</h1>
            <p className="text-xl text-yellow-900/80 max-w-lg font-medium leading-relaxed">
              Siap memasak masakan sehat hari ini? Temukan cara cerdas memodifikasi resep favorit Anda.
            </p>
          </div>
          <Link 
            to="/analyze" 
            className="flex-shrink-0 group relative flex items-center justify-center p-1"
          >
            <div className="absolute inset-0 bg-white rounded-full blur opacity-40 group-hover:opacity-100 transition duration-300"></div>
            <div className="relative flex items-center bg-white text-yellow-700 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-50 hover:text-yellow-600 transition-colors shadow-sm">
              <Plus className="w-6 h-6 mr-2" />
              Analisis Resep
            </div>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Stats & Tips */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-3xl p-6 border border-yellow-100/50 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <TrendingUp className="w-24 h-24" />
             </div>
             <h3 className="font-bold text-yellow-900 mb-2 flex items-center relative z-10">
               Pencapaian Nutrisi
             </h3>
             <p className="text-yellow-800/80 text-sm mb-6 relative z-10">Dalam seminggu terakhir, Anda berhasil memangkas:</p>
             <div className="flex gap-4 relative z-10">
               <div>
                 <p className="text-3xl font-black text-yellow-600">30%</p>
                 <p className="text-xs font-semibold text-yellow-800 uppercase tracking-wider mt-1">Garam</p>
               </div>
               <div>
                 <p className="text-3xl font-black text-orange-500">15%</p>
                 <p className="text-xs font-semibold text-orange-700 uppercase tracking-wider mt-1">Lemak</p>
               </div>
             </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="font-bold text-gray-900 mb-3">💡 Tips AI Hari Ini</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Gunakan kaldu jamur murni tanpa tambahan garam sebagai penyedap rasa pengganti MSG komersial. Rasanya sama umami!
            </p>
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6 px-2">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Koleksi Terakhir</h2>
            <Link to="/library" className="group flex items-center text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
              Lihat Semua 
              <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid gap-4">
            {recentRecipes.map((recipe, index) => (
              <Link 
                key={recipe.id} 
                to={`/recipe/${recipe.id}`} 
                className="group bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-yellow-200 transition-all flex items-center justify-between"
              >
                <div className="flex items-center">
                  <div className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-colors ${
                    index === 0 ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
                  }`}>
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div className="ml-5">
                    <p className="text-lg font-bold text-gray-900 group-hover:text-yellow-600 transition-colors">{recipe.name}</p>
                    <div className="flex items-center mt-1.5 space-x-3">
                      <span className="flex items-center text-xs font-medium text-gray-500">
                        <Clock className="w-3.5 h-3.5 mr-1" /> {recipe.time}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        recipe.status === 'Sehat' || recipe.status === 'Sangat Sehat' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {recipe.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="hidden sm:flex items-center bg-gray-50 group-hover:bg-yellow-50 px-4 py-2 rounded-xl transition-colors">
                  <span className="text-sm font-black text-gray-700 group-hover:text-yellow-800">{recipe.cal}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
