import React from 'react';
import { useGlobalContext } from '../context/GlobalContext';
import { translations } from '../utils/translations';

export function useTranslation() {
  const { userProfile } = useGlobalContext();
  
  // Ambil bahasa dari localStorage sebagai prioritas utama (karena user bisa ganti via UI)
  // Jika tidak ada, fallback ke userProfile database (jika buka di device baru)
  const storedLang = localStorage.getItem('lamakIn_lang');
  
  let finalLang = 'Indonesia';
  if (storedLang) {
    finalLang = (storedLang === 'en') ? 'Inggris' : 'Indonesia';
  } else if (userProfile?.language) {
    finalLang = userProfile.language;
  }
  
  const currentLang = finalLang === 'Inggris' ? 'en' : 'id';
  const dictionary = translations[currentLang] || translations['id'];

  const t = React.useCallback((key, fallback = '') => {
    return dictionary[key] || fallback || key;
  }, [dictionary]);

  // Fungsi helper untuk menerjemahkan data mentah dari database
  const translateData = React.useCallback((str) => {
    if (!str) return str;
    let mapped = str;
    
    // Kamus pemetaan manual dari string mentah bahasa Indonesia yang tersimpan di database
    const map = {
      "Hipertensi / Darah Tinggi": t('data_hypertension'),
      "Diabetes": t('data_diabetes'),
      "Kolesterol Tinggi": t('data_cholesterol'),
      "Asam Urat": t('data_gout'),
      "Tidak Ada": t('data_none'),
      "Seafood / Kerang": t('data_seafood'),
      "Kacang-kacangan": t('data_nuts'),
      "Produk Susu (Lactose)": t('data_dairy'),
      "Gluten": t('data_gluten'),
      "Menurunkan Berat Badan (Defisit Kalori)": t('data_goal_1'),
      "Menaikkan Massa Otot": t('data_goal_2'),
      "Menjaga Berat Badan & Hidup Sehat": t('data_goal_3'),
      "Gurih & Asin (Umami)": t('data_taste_1'),
      "Manis": t('data_taste_2'),
      "Pedas": t('data_taste_3'),
      "Asam / Segar": t('data_taste_4')
    };

    // Replace jika string cocok dengan salah satu kunci map
    Object.keys(map).forEach(key => {
      if (mapped.includes(key)) {
        mapped = mapped.split(key).join(map[key]);
      }
    });
    
    return mapped;
  }, [t]);

  const setLanguage = React.useCallback((lang) => {
    localStorage.setItem('lamakIn_lang', lang);
  }, []);

  // Fungsi helper untuk mengekstrak teks dwi-bahasa dari AI JSON { id: "...", en: "..." }
  const getBilingualText = React.useCallback((field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    if (typeof field === 'object') {
      return field[currentLang] || field['id'] || field['en'] || '';
    }
    return String(field);
  }, [currentLang]);

  return { t, currentLang, translateData, getBilingualText, setLanguage };
}
