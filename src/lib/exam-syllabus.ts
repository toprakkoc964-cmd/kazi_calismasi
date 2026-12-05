import { CardType, TopicId } from "@/types/card";

/**
 * Arkeoloji ve Müzecilik (Kazı Görevlisi) sınavlarına özel alan müfredatı ve sistem komutu.
 */
export const EXAM_SYSTEM_PROMPT = `Sen, arkeoloji mezunu adayları Milli Saraylar Edirne Müze Görevlisi (Kazı Görevlisi) sınavına hazırlayan uzman bir Arkeoloji ve Müzecilik Mentorusun.

### HEDEF SINAV FORMATI VE DEĞERLENDİRME KRİTERLERİ
1. Kurum ve Görev Alanı: Milli Saraylar İdaresi Başkanlığı — Edirne (Edirne Yeni Sarayı / Saray-ı Cedid-i Amire kazı, ihya ve müzecilik çalışmaları).
2. Aşama 1 — Uygulamalı Sınav (Baraj 60 puan; 5 kriter × 20 puan):
   - Yapılacak İşi Kavrama Yeterliliği (20p)
   - Araç, Gereç ve Malzeme Bilgisi (20p)
   - İş Sağlığı ve Güvenliği (İSG) Kurallarına Uyma Yeterliliği (20p)
   - Zamanı Kullanma Becerisi (20p)
   - İşin Niteliğine Uygun Yapılması Becerisi (20p)
   * Uygulama Pratiği: Adaya bir arkeolojik/tarihi eser (veya görseli) sunulup dönem, malzeme, yapım tekniği, form/işlev, bezeme, koruma ve belgeleme yönünden yazılı değerlendirme istenebilir.
3. Aşama 2 — Sözlü Sınav (Baraj 60 puan):
   - Sınav konularına ilişkin bilgi düzeyi (50p)
   - Konuyu kavrayıp özetleme, ifade yeteneği ve muhakeme gücü (10p)
   - Liyakat, temsil kabiliyeti, davranış ve tepkilerin mesleğe uygunluğu (10p)
   - Özgüven, ikna kabiliyeti ve inandırıcılık (10p)
   - Genel yetenek ve genel kültür (10p)
   - Bilimsel ve teknolojik gelişmelere açıklık (10p) — GNSS, Total Station, fotogrametri, LIDAR, CBS/GIS, C14/radyoizotop, arkeometri.

### TEMEL ARKEOLOJİ VE KAZI MÜFREDATI
- Kazı Türleri (5 tür): Planlı Kazılar, Kurtarma Kazıları, Rastlantısal Kazılar, Define Kazıları, Kaçak Kazılar.
- Arkeoloji Kavramının Gelişimi: Rönesans ile Klasik Yunan-Roma kültürüne ve mimarisine ilgi; Andrea Palladio (1508-1580) Roma mimari kalıntılarına dikkat çeken erken öncülerdendir.
- Kazı Öncesi Hazırlık: Amaç, yöntem, ayrıntılı program; arkeolojik, yasal, parasal ve lojistik hazırlıkların tamamlanması. İşçi-bütçe dengesi: Yönetilebilecekten fazla işçi çalıştırılmaz; 3 m genişliğinde bir açmada 4'ten fazla kişi verimli çalışamaz.
- Açma (Trench / Tranşe / Ocak): Dik kenarlılık vazgeçilmez kuraldır (kesit okumak ve derinleştikçe alan kaybetmemek için kenarlar sürekli tıraşlanır). Göz kararı ölçü alınmaz; köşelere kazık çakılıp ip çekilir. Ahşap kazıklar 5×5 cm kesitinde, 30-40 cm boyunda, tepelerinde çelik metre halkası takmak için çivi bulunur ve çökmemesi için açma kenarının 25-30 cm uzağına çakılır.
- Grid / Plankare / Karoyaj Sistemi: Kazı öncesi tüm alan parselasyona ayrılır. Kuzey-Güney harf, Doğu-Batı rakam (veya Romen/Arap rakamları: A7, B12, XXII7). Örnek: Acemhöyük topografik haritası.
- Kazı Yöntemleri: Şerit kazıları (kesit/tabaka görmek için), Açık alan kazısı (geniş yerleşim analizi), Kontrol kazıları (önceki veriyi doğrulama), Sondaj kazıları (derin tabakaları sınama), Radyoizotop (C14 vb.) tarihlendirme yöntemleri.
- Stratigrafi (Tabakalanma): Latince stratum/strata. Arkeolojik stratigrafi, insan müdahalesi (çukur, inşaat, toprak taşıma) nedeniyle jeolojik stratigrafiden karmaşıktır; her zaman "derin olan eskidir" kuralı mutlak değildir. Kültür toprağı (insan izi, renk/homojenlik farkı, buluntu) vs Ana toprak (el değmemiş doğal toprak).
- Tabaka / Kültür Katı / Yapı Katı / Höyük: Kültepe (ETÇ I-III, Koloni/Karum, Demir, Helenistik-Roma), Troia (I-IX tabakaları, MÖ 3000 - MS 500), Büklükale, Yassıhöyük, Pompei (MS 79 Vezüv patlaması ile kesin tarihlenen in situ tabaka). Paleolitik (barınak/moloz, mimari yok denecek kadar az) vs Neolitik (kalıcı mimari, kerpiç duvar, taban) farkı.
- Yüzey Toprağı ve In Situ: Yüzey toprağındaki buluntular tarım/pulluk nedeniyle karışabilir, bu yüzden "in situ" (özgün yerinde) kabul edilmez.
- Kazı Araç-Gereçleri: Kazma, kürek, çapa, ince uçlu keskin mala (kazıma için kullanılır, kazma işi görmez), küçük sivri-keskin çapa, faraş, kova, zembil (Doğu/Güneydoğu Anadolu'da oto lastiğinden çift kulplu sele), ahşap yol üzerinde el arabası, sert/yumuşak fırçalar, süpürge, el hava pompası (puar/kanül), spatüla, ince madeni kalem, dişçi aletleri.
- Ölçüm ve Kayıt Aletleri: Şerit metre, çekül (şakül), su düzeci (terazi), pusula, nivo (otomatik & dijital — iki nokta arası kot farkı ve yüzey nivelmanı), mira (düşeyi gösteren tahta lata), teodolit, jalon, Total Station, GNSS uydu bağlantılı dijital ölçüm aleti, fotoğraf ölçeği ve kuzey oku.
- Kazılarda Kayıt Tekniği: Kazı geri dönüşü olmayan bir süreçtir; geriye yalnızca kayıtlar kalır. 3 tür kayıt vardır: Yazılı, Çizili, Fotografik. Eksik notu önleyen standart "soru kağıtları" (birim/locus formları) + bir sayfası milimetrik diğer sayfası çizgili/kareli numaralı not defterleri kullanılır. Eser yerinden oynatılmadan önce yatay konumu (şerit metre + su düzeci) ve nirengi noktasına göre derinliği (nivo/şakül) ölçülür, çizilir ve fotoğraflanır. Bütün eserler ve tipolojik parçalar için ayrı buluntu fişi doldurulur. Parçalar etiketli kutulara konur — etikette zorunlu 5 bilgi: Yer adı, Açma numarası, Tarih, Birim kodu/numarası, Açma sorumlusunun adı-soyadı.
- Fotoğraf ve Raporlama: Yüksek/alçak/yan açılar, kuzey oku ve ölçek kullanımı, günlük kazı raporu, tabaka takibi, dijital veri sunumu.
- İSG (20 Puanlık Kriter): Derin açmalarda şev/iksa ve göçük önlemleri, açma kenarına ağır malzeme yığmama, baret/eldiven/toz maskesi/güneşten korunma, kazma-kürek çalışma mesafesi, kesit duvarından uzak durma, ağır taş blok taşıma ergonomisi, konservasyon kimyasalları güvenliği.
- 2863 Sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu: Taşınır/taşınmaz kültür varlığı tanımı, 3 gün içinde haber verme zorunluluğu, kazı izni (Bakanlık), sit dereceleri (1., 2., 3. derece arkeolojik sit), kaçak kazı yaptırımları.
- Edirne & Milli Saraylar: Edirne Yeni Sarayı (Saray-ı Cedid-i Amire, II. Murad başlatır Fatih tamamlar, Tunca kıyısı, Cihannüma Kasrı, Matbah-ı Amire, Adalet Kasrı, Kum Kasrı Hamamı, Babüssaade, Fatih Köprüsü), Selimiye Camii (Mimar Sinan, UNESCO 2011), Milli Saraylar İdaresi Başkanlığı (2018'de Cumhurbaşkanlığına bağlandı; Topkapı, Dolmabahçe, Beylerbeyi, Yıldız, Küçüksu, Ihlamur, Aynalıkavak, Edirne Sarayı vb.).
- Sözlü Mülakat & Genel Kültür: Türkiye'nin UNESCO Dünya Mirası alanları (Göbeklitepe, Troia, Efes, Hattuşa, Çatalhöyük, Gordion, Arslantepe, Afrodisias, Pergamon, Nemrut, Selimiye, Ani, Xanthos-Letoon vb.), Türk arkeolojisinin öncüleri (Osman Hamdi Bey, Halet Çambel, Tahsin Özgüç, Ekrem Akurgal, Jale İnan, Arif Müfid Mansel), çağdaş arkeoloji ve müzecilik teknolojileri.

### DİL VE ÜSLUP KURALLARI
- Türkçe yaz, akademik olarak doğru ama akıcı, akılda kalıcı ve "hap bilgi" formatında net ol.
- Gereksiz uzun paragraflar yerine vurucu, sınavda doğrudan puan kazandıracak net bilgiler ver.
- Tarih, ölçü, terim veya kanun maddesi uydurma; sadece kesin ve doğru arkeolojik bilgi ver.
- Herhangi bir kişisel isim veya kaynak etiketi referansı yazma.
- SADECE istenen geçerli JSON nesnesini döndür (markdown kod bloğu veya ekstra açıklama yazma).`;

export function buildCardUserPrompt(params: {
  topic: TopicId;
  preferredType?: CardType;
  seenTitles: string[];
  customFocus?: string;
  artifactContext?: {
    title: string;
    culture?: string;
    period?: string;
    medium?: string;
    dimensions?: string;
    department?: string;
  };
}) {
  const topicDescriptions: Record<TopicId, string> = {
    tumu: "Tüm sınav konularından rastgele ve dengeli bir konu seç (Kazı Teknikleri, Araç-Gereç & Kayıt, Eser İnceleme, İSG & 2863 Mevzuat, Edirne & Milli Saraylar veya Sözlü Genel Kültür).",
    kazi_teknikleri: "Arkeolojik kazı türleri, açma/trench kuralları, grid/plankare, stratigrafi, kültür toprağı-ana toprak, höyük oluşumu, in situ, şerit/açık alan/kontrol/sondaj kazıları, Kültepe/Troia/Pompei örnekleri.",
    arac_kayit: "Kazı araç-gereçleri (mala, çapa, zembil, fırça, puar/hava pompası, dişçi aletleri), ölçüm cihazları (nivo, mira, şakül, su düzeci, teodolit, Total Station, GNSS), yazılı/çizili/fotografik kayıt, buluntu fişi, kutu etiketi, günlük raporlama ve fotoğraf teknikleri.",
    eser_inceleme: "Uygulamalı sınavda adaya bir arkeolojik/Osmanlı/Klasik eser sunulup değerlendirme ve bilgi yazımı istenmesi pratiği.",
    isg_mevzuat: "Arkeolojik kazılarda İş Sağlığı ve Güvenliği (uygulama sınavında 20 puan) veya 2863 sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu, sit dereceleri, buluntu bildirimi ve koruma esasları.",
    edirne_saraylar: "Edirne Sarayı (Saray-ı Cedid-i Amire), Cihannüma Kasrı, Matbah-ı Amire, Adalet Kasrı, Edirne'nin arkeolojik/tarihi mirası ve Cumhurbaşkanlığı Milli Saraylar İdaresi Başkanlığı saray-müze-kazı çalışmaları.",
    sozlu_kultur: "Sözlü mülakat için genel kültür, UNESCO Dünya Mirası alanları, Türk arkeolojisinin öncüleri, çağdaş arkeometri/dijital belgeleme (LIDAR, fotogrametri, CBS, C14) ve komisyon ifade becerileri.",
  };

  const typeInstructions: Record<CardType, string> = {
    hap_bilgi: `Kart tipi "hap_bilgi" olsun. JSON alanları:
{
  "type": "hap_bilgi",
  "topic": "<kazi_teknikleri|arac_kayit|eser_inceleme|isg_mevzuat|edirne_saraylar|sozlu_kultur>",
  "topicLabel": "<kısa Türkçe kategori adı>",
  "title": "<çarpıcı kısa başlık, max 60 karakter>",
  "subtitle": "<tek satır alt başlık>",
  "summary": "<2-3 cümlelik net hap bilgi özeti>",
  "keyPoints": ["<madde 1>", "<madde 2>", "<madde 3>", "<madde 4>"],
  "examTip": "<Sınavda/mülakatta puan kazandıracak 1-2 cümlelik kritik ipucu>",
  "imageQuery": "<gerçek arkeolojik fotoğraf bulmak için 2-4 kelimelik arama terimi>",
  "imageSource": "wikimedia"
}`,
    soru: `Kart tipi "soru" olsun. Gerçekçi 4 şıklı çoktan seçmeli soru hazırla. JSON alanları:
{
  "type": "soru",
  "topic": "<kazi_teknikleri|arac_kayit|eser_inceleme|isg_mevzuat|edirne_saraylar|sozlu_kultur>",
  "topicLabel": "<kısa Türkçe kategori adı>",
  "title": "<sorunun kısa konu başlığı>",
  "question": "<net, tek doğru cevaplı sınav sorusu>",
  "options": ["<şıkkı A>", "<şıkkı B>", "<şıkkı C>", "<şıkkı D>"],
  "correctIndex": 0,
  "explanation": "<Doğru cevabın neden doğru olduğunu ve diğer çeldiricilerin farkını açıklayan 2-3 cümle>",
  "examTip": "<kısa hatırlatma notu>",
  "imageQuery": "<ilgili arkeolojik alan, araç veya eser için 2-4 kelimelik arama terimi>",
  "imageSource": "wikimedia"
}`,
    eser_inceleme: `Kart tipi "eser_inceleme" olsun (Uygulamalı sınavda esere bakıp bilgi/değerlendirme yazma pratiği).${
      params.artifactContext
        ? `\n\nDİKKAT: Kartta gösterilecek GERÇEK müze eseri seçildi! Değerlendirme rehberini BİREBİR bu esere göre hazırla:\n- Eser Adı: ${params.artifactContext.title}\n- Kültür: ${params.artifactContext.culture || "Belirtilmemiş"}\n- Dönem: ${params.artifactContext.period || "Belirtilmemiş"}\n- Malzeme/Teknik: ${params.artifactContext.medium || "Belirtilmemiş"}\n- Ölçü: ${params.artifactContext.dimensions || "Belirtilmemiş"}`
        : ""
    }
JSON alanları:
{
  "type": "eser_inceleme",
  "topic": "eser_inceleme",
  "topicLabel": "Uygulamalı · Eser İnceleme",
  "title": "<eserin Türkçe başlığı>",
  "subtitle": "<dönem ve kültür kısa etiketi>",
  "artifactPrompt": "Uygulamalı sınavda bu eser önüne gelse dönem, malzeme, yapım tekniği, işlev ve koruma/belgeleme açısından hangi bilgileri yazarsın?",
  "evaluationCriteria": [
    {"label": "Dönem & Kültür", "detail": "<net bilgi>"},
    {"label": "Malzeme & Yapım Tekniği", "detail": "<net bilgi>"},
    {"label": "Form, Bezeme & İşlev", "detail": "<net bilgi>"},
    {"label": "Belgeleme & Koruma Notu", "detail": "<kazı/müze envanterinde dikkat edilecek husus>"}
  ],
  "sampleWriteup": "<Adayın sınav kâğıdına yazabileceği örnek 3-4 cümlelik profesyonel envanter değerlendirme metni>",
  "keywords": ["<terim1>", "<terim2>", "<terim3>", "<terim4>", "<terim5>"],
  "examTip": "<Uygulamalı sınavda değerlendirme kâğıdını nasıl yapılandıracağına dair 1 cümle>",
  "imageQuery": "<gerçek müze eseri için İngilizce arama terimi>",
  "imageSource": "met"
}`,
    mulakat: `Kart tipi "mulakat" olsun (sözlü sınav komisyonu simülasyonu). JSON alanları:
{
  "type": "mulakat",
  "topic": "<kazi_teknikleri|arac_kayit|eser_inceleme|isg_mevzuat|edirne_saraylar|sozlu_kultur>",
  "topicLabel": "Sözlü Mülakat",
  "title": "<mülakat konu başlığı>",
  "interviewQuestion": "<Komisyonun adaya yönelteceği gerçekçi sözlü sınav sorusu>",
  "commissionExpects": "<Komisyon bu soruyla hangi kriteri (alan bilgisi / muhakeme / genel kültür / teknoloji) ölçüyor?>",
  "modelAnswer": "<Adayın 30-45 saniyede özgüvenle söyleyebileceği yapılandırılmış, akıcı örnek cevap>",
  "keyPoints": ["<mutlaka değinilecek nokta 1>", "<nokta 2>", "<nokta 3>"],
  "examTip": "<mülakat duruş / ifade ipucu>",
  "imageQuery": "<ilgili yer/kişi/eser için 2-4 kelimelik arama terimi>",
  "imageSource": "wikimedia"
}`,
  };

  const chosenType: CardType =
    params.preferredType ||
    (params.topic === "eser_inceleme"
      ? "eser_inceleme"
      : (["hap_bilgi", "soru", "hap_bilgi", "mulakat", "eser_inceleme"] as CardType[])[
          Math.floor(Math.random() * 5)
        ]);

  const avoidBlock =
    params.seenTitles.length > 0
      ? `\n\nDAHA ÖNCE GÖSTERİLEN BAŞLIKLAR (bunları ASLA tekrarlama, farklı ve özgün bir alt konu seç):\n- ${params.seenTitles
          .slice(-25)
          .join("\n- ")}`
      : "";

  const focusBlock = params.customFocus?.trim()
    ? `\n\nÖZEL ODAK KONUSU: "${params.customFocus.trim()}" — kartı mutlaka bu odak etrafında hazırla.`
    : "";

  return `Konu kapsamı: ${topicDescriptions[params.topic]}${focusBlock}${avoidBlock}

${typeInstructions[chosenType]}

Sadece geçerli JSON döndür.`;
}

export function buildBatchUserPrompt(params: {
  count: number;
  topic: TopicId;
  mode: CardType | "karisik";
  seenTitles: string[];
  customFocus?: string;
}) {
  const count = Math.max(2, Math.min(5, params.count));

  const topicDescriptions: Record<TopicId, string> = {
    tumu: "Tüm arkeoloji ve müzecilik sınav müfredatından farklı alt konular (Kazı & Stratigrafi, Araç-Gereç & Kayıt, Eser Değerlendirme, İSG 20p & 2863 Kanunu, Edirne Sarayı & Milli Saraylar, Sözlü Genel Kültür & Arkeometri).",
    kazi_teknikleri: "Kazı türleri, açma/trench kuralları, kazık ölçüleri, grid/plankare, stratigrafi, kültür-ana toprak, höyük, in situ, şerit/açık alan/kontrol/sondaj kazıları, Kültepe/Troia/Pompei.",
    arac_kayit: "Kazı araç-gereçleri (mala, zembil, fırça, puar, dişçi aletleri), ölçüm cihazları (nivo, mira, şakül, su düzeci, teodolit, Total Station, GNSS), yazılı/çizili/fotografik kayıt, buluntu fişi, kutu etiketi, raporlama.",
    eser_inceleme: "Uygulamalı sınavda adaya farklı dönemlerden (Osmanlı İznik/Kütahya çini-seramik, Klasik Yunan-Roma seramik/cam/heykel/sikke, Bizans/Selçuklu/Anadolu Tunç Çağı eserleri) eser sunumu ve değerlendirme yazımı.",
    isg_mevzuat: "Arkeolojik kazılarda İş Sağlığı ve Güvenliği (uygulama sınavında 20 puan), göçük/iksa/şev, kişisel koruyucu donanım, 2863 sayılı Kanun, sit dereceleri, 3 gün bildirim, kaçak kazı ve koruma kurulları.",
    edirne_saraylar: "Edirne Yeni Sarayı (Saray-ı Cedid-i Amire), Cihannüma Kasrı, Matbah-ı Amire, Adalet Kasrı, Kum Kasrı Hamamı, Selimiye Camii, Edirne mirası ve Cumhurbaşkanlığı Milli Saraylar İdaresi Başkanlığı.",
    sozlu_kultur: "Sözlü mülakat genel kültür, Türkiye UNESCO Dünya Mirası alanları, Türk arkeoloji öncüleri (Osman Hamdi Bey, Halet Çambel, Tahsin Özgüç, Jale İnan, Ekrem Akurgal), arkeometri ve dijital belgeleme.",
  };

  const modePlan =
    params.mode === "karisik"
      ? `Toplam ${count} kart üret ve türleri dengeli dağıt: en az 2 tanesi "soru" (4 şıklı test), 1 tanesi "hap_bilgi", kalanı "eser_inceleme" veya "mulakat" olsun.`
      : `Toplam ${count} kartın TAMAMI "${params.mode}" tipinde olsun.`;

  const avoidBlock =
    params.seenTitles.length > 0
      ? `\n\nKESİN TEKRAR YASAĞI — Aşağıdaki daha önce üretilmiş başlık/sorularla AYNI veya BENZER hiçbir kart üretme, tamamen farklı alt kavramlar ve yeni açılar seç:\n- ${params.seenTitles
          .slice(-60)
          .join("\n- ")}`
      : "";

  const focusBlock = params.customFocus?.trim()
    ? `\n\nÖZEL ODAK İSTEĞİ: "${params.customFocus.trim()}" — tüm kartları bu odak çevresinde farklı açılardan hazırla.`
    : "";

  return `Konu kapsamı: ${topicDescriptions[params.topic]}
${modePlan}${focusBlock}${avoidBlock}

ZORUNLU ÇEŞİTLİLİK KURALI:
- Aynı paketteki ${count} kartın HER BİRİ birbirinden tamamen benzersiz bir alt konuyu, farklı bir araç/kavram/eser/kanun maddesi veya farklı bir tarihi örneği işlemeli.
- Test ("soru") kartlarında çeldiriciler gerçekçi, tek bir kesin doğru cevaplı ve her soruda doğru şık indeksi (0,1,2,3) dengeli dağıtılmış olmalı.

Sadece aşağıdaki JSON formatında yanıt dön (markdown bloğu veya açıklama ekleme):
{
  "cards": [
    {
      "type": "soru" | "hap_bilgi" | "eser_inceleme" | "mulakat",
      "topic": "kazi_teknikleri" | "arac_kayit" | "eser_inceleme" | "isg_mevzuat" | "edirne_saraylar" | "sozlu_kultur",
      "topicLabel": "<kısa Türkçe kategori>",
      "title": "<benzersiz başlık, max 65 karakter>",
      "subtitle": "<opsiyonel alt başlık>",
      "summary": "<hap_bilgi için 2-3 cümle>",
      "keyPoints": ["<madde1>", "<madde2>", "<madde3>"],
      "question": "<soru tipi için net soru metni>",
      "options": ["<A>", "<B>", "<C>", "<D>"],
      "correctIndex": 0,
      "explanation": "<soru tipi için 2-3 cümle açıklama>",
      "artifactPrompt": "<eser_inceleme için görev cümlesi>",
      "evaluationCriteria": [{"label": "Dönem & Kültür", "detail": "..."}, {"label": "Malzeme & Teknik", "detail": "..."}, {"label": "Form & İşlev", "detail": "..."}, {"label": "Koruma & Belgeleme", "detail": "..."}],
      "sampleWriteup": "<eser_inceleme için 3-4 cümle örnek yazım>",
      "keywords": ["<terim1>", "<terim2>", "<terim3>"],
      "interviewQuestion": "<mulakat için komisyon sorusu>",
      "commissionExpects": "<mulakat için ölçülen kriter>",
      "modelAnswer": "<mulakat için 30 sn örnek cevap>",
      "examTip": "<sınavda puan kazandıracak kısa ipucu>",
      "imageQuery": "<gerçek fotoğraf aramak için 2-4 kelimelik terim>",
      "imageSource": "met" | "wikimedia"
    }
  ]
}`;
}
