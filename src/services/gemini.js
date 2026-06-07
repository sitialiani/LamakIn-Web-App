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
Anda WAJIB memberikan respons dalam format JSON murni (tanpa dibungkus markdown \`\`\`json) dengan struktur yang sama persis seperti ini.
PENTING:
- recommendedMealType WAJIB diisi SALAH SATU: "breakfast", "lunch", "dinner", "snack"
- original: Jika bahan baru tambahan, tulis "Baru" dan "New"
- replacement: Jika tidak diubah, tulis bahan aslinya. Jika dihapus, tulis "Dihilangkan" dan "Omitted"
- amount: [ANGKA/NUMBER] Jumlah takaran akhir. Wajib berupa angka murni. Jika secukupnya / to taste / dihilangkan, tulis 0
- unit: Satuan akhir (cth: gram, sdt, buah). Kosongkan jika tidak ada
- item: Nama bahan akhir saja tanpa angka
- status: WAJIB ISI HANYA DENGAN KATA INI TEPAT SEPERTI INI: "aman", "diganti", "dikurangi", "ditambah", "dihapus", "baru"
- reason: Alasan spesifik medis diet jika statusnya bukan aman

{
  "recipeName": { "id": "Soto Ayam Bening Bebas Lemak", "en": "Fat-Free Clear Chicken Soup" },
  "healthScore": 92,
  "calories": "320 kcal",
  "carbs": "45g",
  "protein": "25g",
  "fat": "10g",
  "recommendedMealType": "lunch",
  "mealTypeReason": { "id": "Resep ini kaya protein dan serat, sangat cocok untuk makan siang agar kenyang lebih lama.", "en": "This recipe is rich in protein and fiber, perfect for lunch to keep you full longer." },
  "modifiedIngredients": [
    {
      "original": { "id": "1/4 sdt garam", "en": "1/4 tsp salt" },
      "replacement": { "id": "Sedikit perasan jeruk nipis", "en": "A squeeze of lime juice" },
      "amount": 200,
      "unit": { "id": "gram", "en": "gram" },
      "item": { "id": "dada ayam tanpa kulit", "en": "skinless chicken breast" },
      "status": "aman",
      "reason": { "id": "", "en": "" }
    }
  ],
  "modifiedSteps": [
    {
      "stepNumber": 1,
      "text": { "id": "Cuci bersih dada ayam dan potong dadu", "en": "Wash chicken breast and dice it" },
      "isModified": false,
      "badge": { "id": "", "en": "" }
    },
    {
      "stepNumber": 2,
      "text": { "id": "Rebus dada ayam tanpa minyak", "en": "Boil the chicken without oil" },
      "isModified": true,
      "badge": { "id": "Teknik Bebas Lemak", "en": "Fat-Free Technique" }
    }
  ],
  "aiNotes": {
    "id": "Resep ini saya sesuaikan untuk menjaga tekanan darah Anda. Pengurangan garam dikompensasi dengan penambahan bawang putih agar tetap 'lamak' (enak).",
    "en": "I adjusted this recipe to maintain your blood pressure. The reduction in salt is compensated by adding garlic so it remains tasty."
  }
}
`;

const parseJSONSafe = (text) => {
  if (!text) return {};
  try {
    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/, '').trim();
    }
    return JSON.parse(cleanText);
  } catch (e) {
    // Jika parse gagal (mungkin ada teks tambahan), coba ekstrak objek JSON menggunakan regex
    try {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        return JSON.parse(match[0]);
      }
    } catch (e2) {
      throw new Error("Failed to parse AI response as JSON: " + text.substring(0, 100) + "...");
    }
    throw e;
  }
};

// Mekanisme Fallback Model AI (Daftar Model Tersedia di 2026)
const fallbackModels = ['gemini-2.5-flash', 'gemini-3.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];

const generateWithFallback = async (contents, config) => {
  let lastError;
  for (const model of fallbackModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config
      });
      return response;
    } catch (error) {
      console.warn(`Model ${model} gagal memproses (Mencoba model cadangan...):`, error?.message || error);
      lastError = error;
    }
  }
  throw lastError;
};

export const analyzeRecipeWithAI = async (recipeText, userProfile, base64Image = null, recipeTitle = '') => {
  const promptText = `PROFIL PENGGUNA:
${JSON.stringify(userProfile)}

INSTRUKSI PENTING BILINGUAL:
Anda WAJIB memberikan seluruh output teks berbentuk objek { "id": "teks bahasa indonesia", "en": "english text" } seperti pada contoh format JSON. Jangan lupakan satupun properti "en" atau "id".
Untuk properti "status" pada bahan, WAJIB isikan SATU STRING ("aman", "diganti", "dikurangi", "ditambah", "dihapus", "baru") bukan objek bilingual.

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
    const response = await generateWithFallback(contents, {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.1,
      responseMimeType: "application/json"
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

INSTRUKSI PENTING BILINGUAL:
Anda WAJIB memberikan seluruh output teks berbentuk objek { "id": "teks bahasa indonesia", "en": "english text" } seperti pada contoh format JSON. Jangan lupakan satupun properti "en" atau "id".
Untuk properti "status" pada bahan, WAJIB isikan SATU STRING ("aman", "diganti", "dikurangi", "ditambah", "dihapus", "baru") bukan objek bilingual.

Tugas Anda adalah bertindak sebagai Ahli Gizi Klinis dan Koki Eksekutif.
Analisis resep mentah tersebut, dan modifikasi BUMBU serta BAHANNYA agar aman untuk kondisi medis dan alergi pengguna di atas. Sesuaikan juga bahan agar sejalan dengan Tujuan Diet (misal, kurangi kalori jika tujuan defisit kalori, tambah protein jika ingin naik massa otot). Pastikan rasa akhirnya mendekati Preferensi Rasa pengguna.`;

  try {
    const response = await generateWithFallback(promptText, {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.4,
      responseMimeType: "application/json"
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

INSTRUKSI PENTING BILINGUAL:
Anda WAJIB memberikan seluruh output teks berbentuk objek { "id": "teks bahasa indonesia", "en": "english text" } seperti pada contoh format JSON. Jangan lupakan satupun properti "en" atau "id".
Untuk properti "status" pada bahan, WAJIB isikan SATU STRING ("aman", "diganti", "dikurangi", "ditambah", "dihapus", "baru") bukan objek bilingual.

Tugas Anda adalah bertindak sebagai Koki Kreatif. Rancang 1 mahakarya resep baru yang "Lamak" (Enak) HANYA MENGGUNAKAN bahan-bahan sisa di atas. Anda boleh menambahkan asumsi bahwa pengguna memiliki bumbu dapur dasar (seperti garam, gula, bawang merah, bawang putih, merica, minyak/mentega). 

${healthInstruction}

Silakan kembalikan output DALAM STRUKTUR JSON YANG SAMA PERSIS dengan standar output Anda (ada recipeName, healthScore, modifiedIngredients, modifiedSteps, dll). Pada bagian 'modifiedIngredients', isi dengan bahan sisa yang dipakai dan bumbu tambahan.`;

  try {
    const response = await generateWithFallback(promptText, {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.6, // Agak kreatif untuk ngarang resep
      responseMimeType: "application/json"
    });
    
    return parseJSONSafe(response.text);
  } catch (error) {
    console.error("Gemini Fridge AI Error:", error);
    throw error;
  }
};
