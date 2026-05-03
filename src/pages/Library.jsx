import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Clock, ChevronRight, Filter, Bookmark } from 'lucide-react';

export default function Library() {
  const [activeTab, setActiveTab] = useState('tersimpan');

  const savedRecipes = [
    { id: 1, name: 'Soto Ayam Kuah Bening', time: '2 jam yang lalu', cal: '320 kcal', status: 'Sehat', category: 'Berkuah' },
    { id: 2, name: 'Rendang Daging Sapi', time: 'Kemarin', cal: '450 kcal', status: 'Modifikasi', category: 'Daging' },
    { id: 3, name: 'Sayur Sop Bening', time: '2 hari yang lalu', cal: '150 kcal', status: 'Sangat Sehat', category: 'Sayuran' },
    { id: 4, name: 'Nasi Goreng Shirataki', time: '1 minggu lalu', cal: '210 kcal', status: 'Diet', category: 'Nasi' },
  ];

  const catalogRecipes = [
    { id: 5, name: 'Ayam Bakar Madu (Oven)', cal: '280 kcal', status: 'Terverifikasi Sehat', author: 'LamakIn AI' },
    { id: 6, name: 'Gado-gado Bumbu Mete', cal: '310 kcal', status: 'Rendah Lemak Jenuh', author: 'LamakIn AI' },
    { id: 7, name: 'Sate Taichan Dada Ayam', cal: '200 kcal', status: 'Tinggi Protein', author: 'LamakIn AI' },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-6 py-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Koleksi Resep</h1>
          <p className="text-gray-500">Simpan, kelola, dan temukan inspirasi resep masakan sehat Anda.</p>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full md:w-80 pl-10 pr-3 py-3 border border-gray-200 rounded-2xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary focus:border-primary transition-all sm:text-sm shadow-sm"
            placeholder="Cari resep..."
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1.5 space-x-2 bg-gray-50/80 backdrop-blur-sm rounded-2xl mb-8 max-w-sm border border-gray-100">
        <button
          onClick={() => setActiveTab('tersimpan')}
          className={`flex-1 flex items-center justify-center py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
            activeTab === 'tersimpan' 
            ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50' 
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Bookmark className="w-4 h-4 mr-2" />
          Resep Tersimpan
        </button>
        <button
          onClick={() => setActiveTab('katalog')}
          className={`flex-1 flex items-center justify-center py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
            activeTab === 'katalog' 
            ? 'bg-white text-gray-900 shadow-sm border border-gray-200/50' 
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
          }`}
        >
          <BookOpen className="w-4 h-4 mr-2" />
          Katalog Umum
        </button>
      </div>

      {/* Content */}
      <div className="transition-all duration-500">
        {activeTab === 'tersimpan' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
            {savedRecipes.map((recipe) => (
              <div key={recipe.id} className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-yellow-200 transition-all overflow-hidden flex flex-col">
                <div className="p-6 flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-yellow-50 text-yellow-700 text-xs font-bold px-3 py-1 rounded-lg">
                      {recipe.category}
                    </div>
                    <button className="text-gray-300 hover:text-yellow-500 transition-colors">
                      <Bookmark className="w-5 h-5 fill-current" />
                    </button>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-yellow-600 transition-colors line-clamp-2">
                    {recipe.name}
                  </h3>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <Clock className="w-4 h-4 mr-1.5" />
                    {recipe.time}
                  </div>
                </div>
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-50 flex items-center justify-between group-hover:bg-yellow-50/30 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 font-medium">Kalori</span>
                    <span className="font-black text-gray-800">{recipe.cal}</span>
                  </div>
                  <Link to="/result" className="flex items-center text-sm font-bold text-primary hover:text-yellow-600 transition-colors">
                    Lihat Resep <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
            {catalogRecipes.map((recipe) => (
              <div key={recipe.id} className="group bg-gradient-to-br from-white to-gray-50 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary transition-all overflow-hidden flex flex-col relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="p-6 flex-grow relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-lg flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {recipe.status}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {recipe.name}
                  </h3>
                  <p className="text-sm text-gray-500 font-medium">Oleh: <span className="text-gray-700">{recipe.author}</span></p>
                </div>
                <div className="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-between relative z-10">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 font-medium">Kalori</span>
                    <span className="font-black text-gray-800">{recipe.cal}</span>
                  </div>
                  <button className="flex items-center justify-center p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-primary hover:text-white transition-colors">
                    <Bookmark className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
