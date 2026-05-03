import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2, AlertTriangle, Info, Sparkles, Droplets, Flame, Scale } from 'lucide-react';

export default function AnalysisResult() {
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => {
      navigate('/');
    }, 1500);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-6 py-8 animate-in fade-in duration-500">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-8">
        <Link to="/analyze" className="group flex items-center justify-center w-12 h-12 bg-white rounded-full shadow-sm hover:shadow-md transition-all border border-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-500 group-hover:text-gray-900 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <button 
          onClick={handleSave}
          disabled={isSaved}
          className={`flex items-center px-6 py-3 rounded-full font-bold text-sm transition-all overflow-hidden relative bg-white text-gray-900 border-2 ${
            isSaved 
            ? 'border-yellow-400 shadow-sm' 
            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
          }`}
        >
          {isSaved ? (
            <>
              <Bookmark className="w-5 h-5 mr-2 text-yellow-500 fill-yellow-500 animate-in zoom-in duration-300" />
              Tersimpan
            </>
          ) : (
            <>
              <Bookmark className="w-5 h-5 mr-2 text-gray-400" />
              Simpan Resep
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Title & Nutrition */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <div className="inline-flex items-center space-x-2 bg-yellow-100 px-4 py-2 rounded-full mb-4 border border-yellow-200">
              <Sparkles className="w-4 h-4 text-yellow-700" />
              <span className="text-xs font-bold text-yellow-800 uppercase tracking-wider">Modifikasi AI Selesai</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4 leading-tight tracking-tight">
              Soto Ayam <br/><span className="text-yellow-600 font-light">Versi Sehat</span>
            </h1>
            <p className="text-yellow-800 flex items-center bg-yellow-50 border border-yellow-100 w-fit px-4 py-2 rounded-xl text-sm font-medium">
              <Info className="w-4 h-4 mr-2 text-yellow-600" />
              Disesuaikan khusus untuk penderita Hipertensi
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-lg shadow-gray-200/40 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-100 rounded-full blur-3xl opacity-60 translate-x-1/2 -translate-y-1/2"></div>
            
            <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
              Estimasi Nutrisi <span className="ml-2 text-xs bg-yellow-100 px-2 py-1 rounded text-yellow-800">per porsi</span>
            </h2>
            
            <div className="grid grid-cols-2 gap-x-6 gap-y-8">
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                <div className="flex items-center text-gray-500 mb-1">
                  <Flame className="w-4 h-4 mr-1.5" />
                  <span className="text-sm font-medium">Kalori</span>
                </div>
                <p className="text-3xl font-black tracking-tight text-gray-900">320 <span className="text-base font-normal text-gray-400">kcal</span></p>
              </div>
              
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                <div className="flex items-center text-gray-500 mb-1">
                  <Droplets className="w-4 h-4 mr-1.5" />
                  <span className="text-sm font-medium">Lemak</span>
                </div>
                <p className="text-3xl font-black tracking-tight text-gray-900">12 <span className="text-base font-normal text-gray-400">g</span></p>
              </div>
              
              <div className="bg-red-50 rounded-2xl p-4 border border-red-100 relative">
                <div className="flex items-center text-red-600 mb-1">
                  <AlertTriangle className="w-4 h-4 mr-1.5" />
                  <span className="text-sm font-medium">Gula</span>
                </div>
                <p className="text-3xl font-black text-red-700 tracking-tight">8 <span className="text-base font-normal text-red-500">g</span></p>
              </div>
              
              <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
                <div className="flex items-center text-green-700 mb-1">
                  <Scale className="w-4 h-4 mr-1.5" />
                  <span className="text-sm font-medium">Natrium</span>
                </div>
                <p className="text-3xl font-black text-green-800 tracking-tight">450 <span className="text-base font-normal text-green-600">mg</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Suggestions & Recipe */}
        <div className="lg:col-span-7 space-y-8">
          {/* AI Suggestions Box */}
          <div className="bg-gradient-to-br from-yellow-50 via-white to-orange-50 rounded-3xl p-8 border border-yellow-100 shadow-sm relative overflow-hidden">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              💡 Modifikasi Cerdas AI
            </h2>
            <div className="space-y-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 flex gap-4 border border-white">
                <div className="bg-primary/20 p-2.5 rounded-xl self-start">
                  <Sparkles className="w-5 h-5 text-yellow-700" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Kurangi Garam, Tambah Rempah</h3>
                  <p className="text-gray-600 leading-relaxed mt-1 text-sm">
                    Ganti 1 sdt garam dengan tambahan ketumbar bubuk dan sedikit perasan jeruk nipis untuk rasa yang tetap kuat tanpa natrium berlebih.
                  </p>
                </div>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 flex gap-4 border border-white">
                <div className="bg-primary/20 p-2.5 rounded-xl self-start">
                  <Sparkles className="w-5 h-5 text-yellow-700" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Pilihan Bagian Ayam</h3>
                  <p className="text-gray-600 leading-relaxed mt-1 text-sm">
                    Gunakan dada ayam tanpa kulit alih-alih paha untuk mengurangi kandungan lemak jenuh secara signifikan.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recipe Content */}
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-6 border-b border-gray-100">Resep Hasil Modifikasi</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <span className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3 text-sm">🛒</span>
                  Bahan-bahan
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    <span>500g dada ayam tanpa kulit <span className="text-green-600 font-bold ml-1">(Substitusi)</span></span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    <span>1.5 liter air</span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    <span>1 sdt garam <span className="text-blue-600 font-bold ml-1">(Dikurangi)</span></span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    <span>1 sdm ketumbar bubuk <span className="text-yellow-600 font-bold ml-1">(Baru)</span></span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 mr-3 flex-shrink-0"></span>
                    <span>Bumbu halus (bawang, kunyit, jahe)</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <span className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3 text-sm">👨‍🍳</span>
                  Cara Membuat
                </h3>
                <ol className="space-y-4">
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="font-black text-gray-300 mr-3 mt-0.5">1</span>
                    <span className="leading-relaxed">Rebus dada ayam bersama rempah-rempah hingga matang sempurna.</span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="font-black text-gray-300 mr-3 mt-0.5">2</span>
                    <span className="leading-relaxed">Angkat ayam, suwir-suwir. Sisihkan kaldu beningnya.</span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="font-black text-gray-300 mr-3 mt-0.5">3</span>
                    <span className="leading-relaxed">Tumis bumbu halus dengan sedikit minyak, masukkan ke dalam kaldu. Tambahkan ketumbar.</span>
                  </li>
                  <li className="flex items-start text-gray-600 text-sm">
                    <span className="font-black text-gray-300 mr-3 mt-0.5">4</span>
                    <span className="leading-relaxed">Sajikan soto dengan bahan pelengkap dan taburan jeruk nipis.</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
