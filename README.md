# Kazı & Arkeoloji Çalışma Rehberi

Arkeoloji, kazı teknikleri, eser değerlendirme ve müzecilik sınavlarına hazırlık için tek sayfalık, mobil uyumlu (responsive) çalışma uygulaması.

## Özellikler
- **Kaydırma (Swipe) ile Çalışma:** Sola kaydırarak yeni kartlara, sağa kaydırarak önceki kartlara geçiş (masaüstünde ok tuşları ve butonlarla).
- **Görünür Çalışma Modları:** `Karışık`, `Test (Soru)`, `Hap Bilgi`, `Eser İnceleme` ve `Sözlü Mülakat`.
- **Canlı Doğru / Yanlış & Geçmiş Takibi:** Doğru bilinenler, yanlış bilinenler (tek tıkla tekrar çözme), favoriler ve konu bazlı ilerleme (`localStorage`).
- **Benzersiz AI Kart & Soru Üretimi:** Sunucu tarafında çalışan `/api/generate-batch` ile birbirinden benzersiz sorular ve eser inceleme değerlendirmeleri.
- **Gerçek Müze & Arkeoloji Görselleri:** Sunucu proxy'si üzerinden kırpılmadan tam çerçeve görsel gösterimi.
- **Gizli API Anahtarı:** `AI_API_KEY` yalnızca Next.js sunucu route'larında kullanılır, istemciye asla gönderilmez.

## Yerelde Çalıştırma
```bash
cp .env.example .env.local
# .env.local dosyasına AI_API_KEY, AI_BASE_URL ve AI_MODEL bilgilerini gir
npm install
npm run dev
```

## Vercel ile Yayınlama
1. Projeyi Vercel üzerinden GitHub reposundan içe aktar.
2. **Project Settings → Environment Variables** bölümüne şu değişkenleri ekle:
   - `AI_API_KEY`
   - `AI_BASE_URL` (ör. `https://api.deploy.com/api/v1`)
   - `AI_MODEL` (ör. `gpt-4o-mini`)
3. **Deploy** butonuna bas.
