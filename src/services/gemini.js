import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

const SYSTEM_PROMPT = `Anda adalah Asisten Gizi Klinis (LamakIn AI) yang ahli merombak resep masakan menjadi jauh lebih sehat, disesuaikan dengan Profil Kesehatan Pengguna.

Tugas Anda:
1. Analisis resep asli yang dikirim pengguna. (Jika ada foto yang dilampirkan, ekstrak resepnya dari gambar tersebut).
2. Rombak bahan-bahannya agar lebih sehat (ganti bahan pemicu kolesterol/hipertensi/gula, kurangi porsi yang tidak sehat).
10. Rombak cara memasaknya agar sesuai dengan bahan baru. TULISKAN SELURUH LANGKAH MEMASAK DARI AWAL SAMPAI AKHIR (Mulai dari langkah 1, 2, 3, dst). JANGAN LOMPAT NOMOR dan jangan hanya menuliskan langkah yang diubah!
11. Hitung estimasi Kalori, Karbohidrat, Protein, dan Lemak untuk 1 porsi resep modifikasi.
12. Berikan Skor Kesehatan (0-100) untuk resep modifikasi ini (semakin tinggi semakin sesuai dengan profil pengguna). PENTING: Lakukan kalkulasi nyata, JANGAN selalu memberikan skor yang sama. Skor harus bervariasi (misal 78, 85, 92, 96) tergantung seberapa sempurna bahan pengganti yang Anda temukan.
13. Berikan judul nama resep modifikasi yang menggugah selera.

OUTPUT:
Anda WAJIB memberikan respons dalam format JSON murni (tanpa dibungkus markdown \`\`\`json) dengan struktur yang sama persis seperti ini (pastikan array modifiedSteps berisi SELURUH langkah dari urutan 1, 2, 3, dst):

{
  "recipeName": "Soto Ayam Bening Bebas Lemak",
  "healthScore": 92,
  "calories": "320 kcal",
  "carbs": "45g",
  "protein": "25g",
  "fat": "10g",
  "modifiedIngredients": [
    {
      "original": "nama bahan asli jika ada (atau tulis 'Baru')",
      "replacement": "nama bahan pengganti yang utuh secara kalimat (cth: '200 gram dada ayam tanpa kulit', atau tulis 'Sama' jika aman)",
      "amount": 200, // [ANGKA/NUMBER] Jumlah takaran. Wajib berupa angka murni (desimal gunakan titik). Jika secukupnya / to taste, tulis 0.
      "unit": "gram", // [STRING] Satuan (cth: gram, sdt, buah, siung). Kosongkan jika tidak ada.
      "item": "dada ayam tanpa kulit", // [STRING] Nama bahan saja tanpa angka dan satuan (cth: dada ayam tanpa kulit).
      "status": "aman",
      "reason": "alasan spesifik medis/tujuan diet"
    }
  ],
  "modifiedSteps": [
    {
      "stepNumber": 1,
      "text": "Cuci bersih dada ayam dan potong dadu",
      "isModified": false,
      "badge": ""
    },
    {
      "stepNumber": 2,
      "text": "Rebus dada ayam tanpa minyak",
      "isModified": true,
      "badge": "Teknik Bebas Lemak"
    }
  ],
  "aiNotes": "Resep ini saya sesuaikan untuk menjaga tekanan darah Anda. Pengurangan garam dikompensasi dengan penambahan bawang putih agar tetap 'lamak' (enak)."
}
`;

const parseJSONSafe = (text) => {
  if (!text) return {};
  let cleanText = text.trim();
  if (cleanText.startsWith('```')) {
    cleanText = cleanText.replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/, '').trim();
  }
  return JSON.parse(cleanText);
};

export const analyzeRecipeWithAI = async (recipeText, userProfile, base64Image = null, recipeTitle = '') => {
  const lang = userProfile?.language || 'Indonesia';
  
  const promptText = `PROFIL PENGGUNA:
${JSON.stringify(userProfile)}

INSTRUKSI PENTING BAHASA:
ANDA WAJIB MENJAWAB DAN MENULIS SELURUH TEKS (termasuk "recipeName", bahan, langkah, dan catatan) DALAM BAHASA: ${lang.toUpperCase()}. 
SANGAT PENTING: "recipeName" (Nama Resep) HARUS 100% DALAM BAHASA ${lang.toUpperCase()}! JANGAN GUNAKAN BAHASA LAIN.

RESEP ASLI (Dari Teks/Gambar):
${recipeTitle ? `PENGGUNA MENGATAKAN INI ADALAH MASAKAN: "${recipeTitle}". Gunakan konteks nama masakan ini untuk mengarahkan analisis Anda (jangan sampai salah menebak masakan).` : ''}
${recipeText || "Silakan lihat gambar yang dilampirkan. Jika ini adalah foto makanan matang (misal: Rendang), tebak resep aslinya, lalu lakukan tugas modifikasi. Jika ini foto teks resep, ekstrak teksnya lalu modifikasi."}

Silakan proses dan kembalikan JSON.`;

  const contents = [];
  
  if (base64Image) {
    const base64Data = base64Image.split(',')[1];
    const mimeType = base64Image.split(';')[0].split(':')[1];
    
    contents.push({
      role: 'user',
      parts: [
        { inlineData: { data: base64Data, mimeType: mimeType } },
        { text: promptText }
      ]
    });
  } else {
    contents.push(promptText);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.1,
        responseMimeType: "application/json"
      }
    });
    
    return parseJSONSafe(response.text);
  } catch (error) {
    console.error("Gemini AI Error:", error);
    throw error;
  }
};

export const generateRecipeFromText = async (recipeText, userProfile) => {
  const promptText = `PROFIL PENGGUNA:
Usia: ${userProfile.age}
Berat: ${userProfile.weight}kg
Penyakit/Kondisi: ${userProfile.condition}
Alergi: ${userProfile.allergy}
Tujuan Diet: ${userProfile.goal || 'Sehat'}
Preferensi Rasa: ${userProfile.taste || 'Bebas'}

TEKS RESEP MENTAH:
${recipeText}

INSTRUKSI PENTING BAHASA:
ANDA WAJIB MENJAWAB DAN MENULIS SELURUH TEKS (termasuk "recipeName", bahan, langkah, dan catatan) DALAM BAHASA: ${(userProfile?.language || 'Indonesia').toUpperCase()}.
SANGAT PENTING: "recipeName" (Nama Resep) HARUS 100% DALAM BAHASA ${(userProfile?.language || 'Indonesia').toUpperCase()}! JANGAN GUNAKAN BAHASA LAIN.

Tugas Anda adalah bertindak sebagai Ahli Gizi Klinis dan Koki Eksekutif.
Analisis resep mentah tersebut, dan modifikasi BUMBU serta BAHANNYA agar aman untuk kondisi medis dan alergi pengguna di atas. Sesuaikan juga bahan agar sejalan dengan Tujuan Diet (misal, kurangi kalori jika tujuan defisit kalori, tambah protein jika ingin naik massa otot). Pastikan rasa akhirnya mendekati Preferensi Rasa pengguna.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.4,
        responseMimeType: "application/json"
      }
    });
    
    return parseJSONSafe(response.text);
  } catch (error) {
    console.error("Gemini Text Recipe Error:", error);
    throw error;
  }
};

export const generateRecipeFromFridge = async (fridgeItems, userProfile, isStrictHealthy = true) => {
  const healthInstruction = isStrictHealthy 
    ? `Pastikan resep hasil ciptaan Anda ini juga dioptimalkan agar SANGAT AMAN untuk PROFIL PENGGUNA. Perhatikan penyakit dan pantangannya dengan ketat.`
    : `PENGGUNA SEDANG DALAM MODE CHEAT DAY! ABAIKAN SEMUA PENYAKIT DAN PANTANGAN DI PROFIL PENGGUNA. Raciklah resep yang PALING ENAK, BARBAR, GURIH, dan MEMUASKAN tanpa mempedulikan kesehatan sama sekali. (Namun tetap kembalikan healthScore, mungkin berikan skor rendah sebagai lelucon karena ini resep tidak sehat, misal 20-40).`;

  const promptText = `PROFIL PENGGUNA:
Usia: ${userProfile.age}
Berat: ${userProfile.weight}kg
Penyakit/Kondisi: ${userProfile.condition}
Alergi: ${userProfile.allergy}
Tujuan Diet: ${userProfile.goal || 'Sehat'}
Preferensi Rasa: ${userProfile.taste || 'Bebas'}

BAHAN SISA KULKAS PENGGUNA:
${fridgeItems}

INSTRUKSI PENTING BAHASA:
ANDA WAJIB MENJAWAB DAN MENULIS SELURUH TEKS (termasuk "recipeName", bahan, langkah, dan catatan) DALAM BAHASA: ${(userProfile?.language || 'Indonesia').toUpperCase()}.
SANGAT PENTING: "recipeName" (Nama Resep) HARUS 100% DALAM BAHASA ${(userProfile?.language || 'Indonesia').toUpperCase()}! JANGAN GUNAKAN BAHASA LAIN.

Tugas Anda adalah bertindak sebagai Koki Kreatif. Rancang 1 mahakarya resep baru yang "Lamak" (Enak) HANYA MENGGUNAKAN bahan-bahan sisa di atas. Anda boleh menambahkan asumsi bahwa pengguna memiliki bumbu dapur dasar (seperti garam, gula, bawang merah, bawang putih, merica, minyak/mentega). 

${healthInstruction}

Silakan kembalikan output DALAM STRUKTUR JSON YANG SAMA PERSIS dengan standar output Anda (ada recipeName, healthScore, modifiedIngredients, modifiedSteps, dll). Pada bagian 'modifiedIngredients', isi dengan bahan sisa yang dipakai dan bumbu tambahan.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.6, // Agak kreatif untuk ngarang resep
        responseMimeType: "application/json"
      }
    });
    
    return parseJSONSafe(response.text);
  } catch (error) {
    console.error("Gemini Fridge AI Error:", error);
    throw error;
  }
};
