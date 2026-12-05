import { StudyCard } from "@/types/card";

/**
 * Arkeoloji, kazı teknikleri, eser değerlendirme, İSG ve müzecilik başlangıç kartları.
 */
export const SEED_CARDS: StudyCard[] = [
  {
    id: "seed-1",
    type: "hap_bilgi",
    topic: "kazi_teknikleri",
    topicLabel: "Kazı & Stratigrafi",
    title: "Açma (Trench) ve Köşe Kazığı Kuralları",
    subtitle: "Dik kenarlılık ve 25–30 cm pay kuralı",
    summary:
      "Arkeolojik açmalar (tranşe/ocak) zorlayıcı bir durum olmadıkça daima dik kenarlı açılır. Dik kenarlılık hem düşey kesitin doğru okunmasını sağlar hem de derinleştikçe alan kaybını önler; bu nedenle açma kenarları sürekli tıraşlanır.",
    keyPoints: [
      "Köşe kazıkları 5×5 cm kesitinde ve 30–40 cm yüksekliğinde ahşap olmalıdır.",
      "Kazık tepesine ucu biraz dışarıda kalacak şekilde çivi çakılır (çelik metre halkası takılır).",
      "Kazıklar açmanın tam köşesine değil, çökmemesi için kenardan 25–30 cm uzağa çakılır.",
      "Göz kararı ölçü asla alınmaz; kazıklar arasına ip çekilerek sınır belirlenir.",
    ],
    examTip:
      "Sınavda 'kazık neden tam köşeye çakılmaz?' sorusu gelebilir: Kazı derinleştikçe kenar çöker ve kazık yerinden oynar — bu yüzden 25–30 cm geri çekilir.",
    imageQuery: "Kültepe excavation",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 1,
  },
  {
    id: "seed-2",
    type: "eser_inceleme",
    topic: "eser_inceleme",
    topicLabel: "Uygulamalı · Eser İnceleme",
    title: "İznik Sıraltı Dekorlu Osmanlı Çini / Seramik Örneği",
    subtitle: "Uygulamalı sınavda eser okuma ve bilgi yazımı",
    artifactPrompt:
      "Uygulamalı sınavda önüne bir Osmanlı / İznik seramiği veya çinisi gelse; dönem, hamur/sır tekniği, bezeme üslubu ve kazı-belgeleme açısından kâğıda hangi temel bilgileri yazarsın?",
    evaluationCriteria: [
      {
        label: "Dönem & Üretim Merkezi",
        detail:
          "Osmanlı Dönemi (özellikle 16. yüzyıl klasik evre — İznik; Edirne Sarayı kazılarında sıkça karşılaşılan saray kalitesi çini/seramik grubu).",
      },
      {
        label: "Malzeme & Yapım Tekniği",
        detail:
          "Kuvars (frit) ağırlıklı beyaz sert hamur, beyaz astar üzerine sıraltı boyama (kobalt mavisi, turkuaz, mercan kırmızısı/kabarık domates kırmızısı) ve şeffaf kurşun-alkali sır.",
      },
      {
        label: "Bezeme & Tipoloji",
        detail:
          "Bitkisel natüralist üslup (lale, karanfil, gül, sümbül, hatayi ve saz yolu yaprakları) veya geometrik bordürler; mimari kaplama çinisi ya da tabak/kâse formu.",
      },
      {
        label: "Kazı, Koruma & Belgeleme",
        detail:
          "Buluntu yerinden oynatılmadan kot ve açma/birim kodu kaydedilir; sır çatlakları (krakle) ve tuzlanma açısından kuru/yumuşak fırça ile temizlenip buluntu fişi doldurulur.",
      },
    ],
    sampleWriteup:
      "Eser, 16. yüzyıl Osmanlı sanatının klasik evresine tarihlenen, beyaz kuvars hamurlu ve sıraltı teknikli bir İznik seramiği/çinisi örneğidir. Şeffaf sır altında kobalt mavisi, turkuaz ve mercan kırmızısı renklerle işlenmiş natüralist çiçek (lale, karanfil, saz yaprağı) kompozisyonu görülür. Envanter ve kazı kaydında form ölçüleri, hamur-sır durumu, sır dökülmeleri ve buluntu bağlamı (açma/tabaka/kot) ölçekli fotoğrafla belgelenmelidir.",
    keywords: [
      "Kuvars/Frit Hamur",
      "Sıraltı Tekniği",
      "Mercan Kırmızısı",
      "Saz Yolu / Hatayi",
      "Ölçekli Belgeleme",
    ],
    examTip:
      "Uygulamalı sınavda eser değerlendirirken her zaman 5 başlık sırası izle: 1) Tanım/Form 2) Dönem/Üslup 3) Malzeme/Teknik 4) Bezeme/İkonografi 5) Koruma & Belgeleme Notu.",
    imageQuery: "Iznik pottery dish",
    imageSource: "met",
    generatedBy: "seed",
    createdAt: 2,
  },
  {
    id: "seed-3",
    type: "soru",
    topic: "arac_kayit",
    topicLabel: "Araç-Gereç & Kayıt",
    title: "Parça Buluntu Kutu Etiketi Zorunlu Bilgileri",
    question:
      "Stratigrafik arkeolojik kayıt sistemine göre, her tabaka ve toprak birimi için ayrılan parça buluntu kutusunun etiketinde aşağıdakilerden hangisinin yer alması zorunludur?",
    options: [
      "Yer adı, açma numarası, tarih, birim kodu/numarası ve açma sorumlusunun adı-soyadı",
      "Sadece kazı başkanının adı, müze envanter numarası ve tahmini dönem",
      "Buluntunun ağırlığı, işçinin adı ve kazı bütçe kodu",
      "Yalnızca parsel harfi ve fotoğraf çekim saati",
    ],
    correctIndex: 0,
    explanation:
      "Stratigrafik bir kazıda parçalar halindeki buluntular her tabaka ve toprak birimi için ayrı kutulara konur. Etikette mutlaka şu 5 bilgi bulunmalıdır: Yer adı, açma numarası, tarih, birim kodu/numarası ve açma sorumlusunun adı-soyadı.",
    examTip:
      "Bütün haldeki eserler ve tipolojik bilgi veren parçalar için ise kutu etiketine ek olarak ayrı bir 'buluntu fişi' doldurulur.",
    imageQuery: "Pottery sherds",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 3,
  },
  {
    id: "seed-4",
    type: "hap_bilgi",
    topic: "edirne_saraylar",
    topicLabel: "Edirne & Milli Saraylar",
    title: "Edirne Yeni Sarayı (Saray-ı Cedid-i Amire)",
    subtitle: "Milli Saraylar kazı ve ihya alanı",
    summary:
      "Tunca Nehri kıyısında 1450'de II. Murad döneminde yapımına başlanıp Fatih Sultan Mehmed döneminde tamamlanan Edirne Sarayı, Topkapı Sarayı'ndan önce Osmanlı'nın ana saray yerleşkesidir ve bugün Milli Saraylar İdaresi Başkanlığı tarafından ihya edilmektedir.",
    keyPoints: [
      "En simgesel yapısı, Fatih Sultan Mehmed'in yaptırdığı 7 katlı Cihannüma Kasrı'dır.",
      "Matbah-ı Amire (Saray Mutfakları), Adalet Kasrı, Kum Kasrı Hamamı ve Babüssaade ana birimlerdir.",
      "1877–1878 Osmanlı-Rus Savaşı (93 Harbi) sırasında cephaneliğin patlatılmasıyla büyük yıkıma uğramıştır.",
      "Topkapı Sarayı'ndaki avlu düzeni ve Divan-ı Hümayun yerleşiminin öncüsü niteliğindedir.",
    ],
    examTip:
      "Sözlü sınavda 'Edirne Sarayı'nda hangi yapılar ayaktadır / ihya edilmektedir?' sorusu gelebilir: Adalet Kasrı, Fatih Köprüsü, Matbah-ı Amire, Kum Kasrı Hamamı ve Cihannüma Kasrı'nı mutlaka say.",
    imageQuery: "Edirne Sarayı",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 4,
  },
  {
    id: "seed-5",
    type: "soru",
    topic: "kazi_teknikleri",
    topicLabel: "Kazı & Stratigrafi",
    title: "Açma İşçi Sayısı & Kazı Yönetimi",
    question:
      "Bilimsel bir arkeolojik kazıda verimlilik ve denetim açısından 3 metre genişliğindeki bir açmada en fazla kaç kişinin etkili biçimde çalışabileceği kabul edilir?",
    options: ["En fazla 2 kişi", "En fazla 4 kişi", "En fazla 8 kişi", "En fazla 10 kişi"],
    correctIndex: 1,
    explanation:
      "Kazı alanında yönetilebilecekten fazla işçi bulundurulmaması değişmez bir kuraldır. Somut ölçü olarak 3 m genişliğindeki bir açmada 4'ten fazla insanın etkili ve güvenli biçimde çalışması olanak dışıdır.",
    examTip:
      "Bu kural aynı zamanda Uygulamalı Sınav'daki 'İş Sağlığı ve Güvenliği' ile 'Zamanı Kullanma / İşin Niteliği' kriterleriyle doğrudan bağlantılıdır.",
    imageQuery: "Archaeological excavation trench",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 5,
  },
  {
    id: "seed-6",
    type: "hap_bilgi",
    topic: "isg_mevzuat",
    topicLabel: "İSG & 2863 Mevzuat",
    title: "Kazı Alanında İş Sağlığı ve Güvenliği (20 Puan)",
    subtitle: "Uygulamalı sınavın 5 ana değerlendirme başlığından biri",
    summary:
      "Uygulamalı sınav değerlendirmesinde 'İş Sağlığı ve Güvenliği Kurallarına Uyma Yeterliliği' tek başına 20 puan değerindedir. Hem saha açma güvenliği hem de laboratuvar/eser temizliği güvenliği bilinmelidir.",
    keyPoints: [
      "Derinleşen açmalarda (özellikle 1,5 m sonrası) göçük riskine karşı basamaklama (şev) veya iksa yapılır.",
      "Çıkan toprak ve ağır taş bloklar açma kenarının hemen dibine yığılmaz (kesit çökmesi riski).",
      "Kazma-kürek kullanımında işçiler arası güvenli mesafe bırakılır; baret, iş ayakkabısı, eldiven, toz maskesi ve güneş koruması kullanılır.",
      "Açma içine güvenli merdiven/rampa ile inilir; kesit duvarına yaslanılmaz ve kenarda koşulmaz.",
    ],
    examTip:
      "Uygulama sırasında eline bir eser veya alet aldığında önce eldiven ve çalışma yüzeyi güvenliğine dikkat etmek komisyondan doğrudan İSG puanı kazandırır.",
    imageQuery: "Archaeology fieldwork excavation",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 6,
  },
  {
    id: "seed-7",
    type: "mulakat",
    topic: "sozlu_kultur",
    topicLabel: "Sözlü Mülakat",
    title: "Kazı Bir Yıkım mıdır? Kayıt Neden Hayati?",
    interviewQuestion:
      "Komisyon soruyor: 'Arkeolojik kazı bir bakıma geri dönüşü olmayan bir yıkımdır' sözünü nasıl açıklarsınız? Bu sorumluluğu sahada nasıl yönetirsiniz?",
    commissionExpects:
      "Alan bilgisi (50p) + Konuyu kavrayıp özetleme ve ifade gücü (10p) kriterlerini birlikte ölçer.",
    modelAnswer:
      "Her arkeolojik kazı, toprak altındaki tabakaları bir kez açtığı için fiziksel olarak geri döndürülemez bir işlemdir; kazı bittiğinde elimizde kalan tek kalıcı veri tuttuğumuz kayıtlardır. Bu yüzden sahaya inmeden önce plankare parselasyonu tamamlanmalı; kazı süresince yazılı (standart birim formları ve günlük), çizili (plan/kesit) ve fotografik (kuzey oku ve ölçekli) üçlü kayıt sistemi eşzamanlı ve eksiksiz yürütülmelidir.",
    keyPoints: [
      "Uygun kayıt ve yayın yapılmazsa kazı geri dönüşsüz bir tahribata dönüşür.",
      "3 temel kayıt türü: Yazılı, Çizili, Fotografik — birbirleriyle sürekli uyumlu olmalı.",
      "Eser yerinden oynatılmadan önce konum + nirengiye göre kot + çizim + fotoğraf alınır.",
    ],
    examTip:
      "Cevabını 30–40 saniyede, 'Öncelikle...', 'İkinci olarak...', 'Sonuç olarak...' yapısıyla toparlaman özgüven ve ifade puanını yükseltir.",
    imageQuery: "Archaeological stratigraphy",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 7,
  },
  {
    id: "seed-8",
    type: "hap_bilgi",
    topic: "arac_kayit",
    topicLabel: "Araç-Gereç & Kayıt",
    title: "Kazı Aletleri: Hangisi Ne İçin Kullanılır?",
    subtitle: "Uygulamalı sınavda 'Araç, Gereç ve Malzeme Bilgisi' (20 puan)",
    summary:
      "Modern arkeolojik kazılarda sürekli kazma-kürek kullanmak sakıncalıdır. Hassas tabakaları izlemek ve eserleri zedelemeden açığa çıkarmak için ince el aletleri ve doğru ölçüm cihazları seçilir.",
    keyPoints: [
      "Mala: İnce uçlu ve keskin kenarlıdır; kazma işi değil, kazıma ve kesit/taban temizliği içindir.",
      "Zembil: Özellikle Doğu/Güneydoğu Anadolu kazılarında oto lastiğinden yapılan çift kulplu toprak taşıma selesi.",
      "İnce temizlik: Çeşitli sertlikte fırçalar, el hava pompası (puar/kanül), spatüla, ince madeni kalem ve dişçi aletleri.",
      "Ölçüm aletleri: Şerit metre, şakül (çekül), su düzeci (terazi), nivo (otomatik/dijital — kot farkı), mira (tahta lata), teodolit, Total Station ve GNSS.",
    ],
    examTip:
      "Nivo ile Mira farkını karıştırma: Nivo kot farkı ölçen optik/dijital cihazdır; Mira ise arazi üzerinde dik tutulan, üzerinden okuma yapılan dereceli tahta/alüminyum latadır.",
    imageQuery: "Surveyor level",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 8,
  },
  {
    id: "seed-9",
    type: "soru",
    topic: "kazi_teknikleri",
    topicLabel: "Kazı & Stratigrafi",
    title: "Kültür Toprağı, Ana Toprak ve In Situ",
    question:
      "Tarım yapılan bir arazide pullukla sürülmüş en üst yüzey toprağı içinde bulunan bir seramik kap için aşağıdakilerden hangisi doğrudur?",
    options: [
      "In situ (özgün yerinde) buluntu kabul edilir ve kesin tarihleme verir.",
      "Ana toprak içinde bulunduğu için Paleolitik döneme aittir.",
      "Tarımsal karışım nedeniyle özgün bağlamını yitirmiştir; in situ kabul edilmez.",
      "Yüzey toprağı olduğu için kayda geçirilmesine gerek yoktur.",
    ],
    correctIndex: 2,
    explanation:
      "Yüzey toprağı yıkım tabakasının üzerinde doğanın oluşturduğu örtüdür; tarımsal pulluk sürümü yıkıntı tabakasındaki buluntuları buraya karıştırabilir. Bu nedenle yüzey toprağındaki buluntular 'in situ' (özgün kullanıldığı durumda) sayılmaz, ancak yine de belgelenir.",
    examTip:
      "Kültür toprağı = insan izi taşıyan toprak (renk, homojenlik, buluntu farklıdır). Ana toprak = insan eli değmemiş doğal zemin.",
    imageQuery: "Pompeii excavation",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 9,
  },
  {
    id: "seed-10",
    type: "hap_bilgi",
    topic: "kazi_teknikleri",
    topicLabel: "Kazı & Stratigrafi",
    title: "Kazı Türleri ve Uygulama Yöntemleri",
    subtitle: "Amaçlara göre 5 kazı türü ve sahada uygulanan temel yöntemler",
    summary:
      "Arkeolojik kazılar hem amaçlarına hem de uygulama yöntemlerine göre sınıflandırılır. Bilimsel bir kazıya amaç, yöntem, program ile yasal/parasal/lojistik hazırlık tamamlanmadan başlanmaz.",
    keyPoints: [
      "Amaçlarına göre 5 kazı türü: 1) Planlı Kazılar 2) Kurtarma Kazıları 3) Rastlantısal Kazılar 4) Define Kazıları 5) Kaçak Kazılar.",
      "Şerit Kazısı: Belirli bir şerit boyunca kazılarak yapıların veya tabakaların kesitini ortaya çıkarır.",
      "Açık Alan Kazısı: Geniş yerleşim alanlarının sistematik olarak açılıp analiz edilmesinde en yaygın yöntemdir.",
      "Kontrol Kazısı (önceki kazı verilerini doğrulama) ve Sondaj Kazısı (belirli derinlikte yer altı tabakalarını sınama).",
    ],
    examTip:
      "Tarihlendirme yöntemlerinde radyoizotop (C14 vb.) analizlerinin organik kalıntıların kesin yaşını belirlemede kullanıldığını unutma.",
    imageQuery: "Troy",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 10,
  },
  {
    id: "seed-11",
    type: "eser_inceleme",
    topic: "eser_inceleme",
    topicLabel: "Uygulamalı · Eser İnceleme",
    title: "Antik Yunan / Anadolu Kırmızı veya Siyah Figürlü Seramik",
    subtitle: "Klasik arkeoloji eser değerlendirme şablonu",
    artifactPrompt:
      "Uygulamalı sınavda önüne bir Antik Yunan/Anadolu boyalı seramik kabı (amfora, krater veya lekythos) konulduğunda hangi teknik ve tipolojik gözlemleri yazarsın?",
    evaluationCriteria: [
      {
        label: "Form & İşlev",
        detail:
          "Kulp, ağız, boyun, gövde ve kaide profili tanımlanır: Amfora (depolama/taşıma), Krater (şarap-su karıştırma), Lekythos (yağ/mezar sunusu), Kylix (içki kabı).",
      },
      {
        label: "Dönem & Teknik",
        detail:
          "MÖ 6. yy Siyah Figür (kırmızı zemin üzerine siyah siluet + kazıma çizgi detaylar) vs MÖ 5. yy Kırmızı Figür (siyah astar zemin içinde kırmızı figürler + ince fırça detayları).",
      },
      {
        label: "Kil, Astar & Pişirim",
        detail:
          "İnce elenmiş devetüyü/kırmızımsı kil, üç aşamalı oksidasyon-redüksiyon-oksidasyon fırınlama ile elde edilen parlak siyah astar (glazür değil, ince kil astarı).",
      },
      {
        label: "Durum & Konservasyon",
        detail:
          "Kırık/tümlenmiş alanlar, alçı tamamlama izleri, yüzey aşınması ve tuzlanma not edilir; profil çizimi (1:1 veya 1:2) ve ölçekli fotoğraf alınır.",
      },
    ],
    sampleWriteup:
      "Eser, Antik Yunan / Klasik Dönem geleneğinde çark yapımı, ince elenmiş kırmızımsı kilden üretilmiş boyalı bir seramik kaptır. Gövde üzerinde üç aşamalı pişirim tekniğiyle elde edilmiş parlak siyah astar ve figürlü bezeme görülür; ağız, omuz ve kaide bantlarında bitkisel/geometrik motifler yer alır. Envanter kaydında yükseklik, ağız-kaide çapı, hamur rengi (Munsell kataloğu), eksikler ve önceki onarım izleri ayrıntılı biçimde belgelenmelidir.",
    keywords: [
      "Çark Yapımı",
      "Üç Aşamalı Pişirim",
      "Munsell Renk Kataloğu",
      "Profil Çizimi",
      "Tipoloji",
    ],
    examTip:
      "Klasik seramiklerde 'sır' yerine 'parlak siyah astar (firnis)' terimini kullanman uzmanlık düzeyini anında gösterir.",
    imageQuery: "Attic amphora",
    imageSource: "met",
    generatedBy: "seed",
    createdAt: 11,
  },
  {
    id: "seed-12",
    type: "soru",
    topic: "isg_mevzuat",
    topicLabel: "İSG & 2863 Mevzuat",
    title: "2863 Sayılı Kanun — Kültür Varlığı Bildirimi",
    question:
      "2863 sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu'na göre, taşınır veya taşınmaz kültür varlığı bulan kişiler bu durumu en geç kaç gün içinde en yakın müze müdürlüğüne veya mülki idare amirliğine bildirmek zorundadır?",
    options: ["24 saat", "3 gün", "7 gün", "15 gün"],
    correctIndex: 1,
    explanation:
      "2863 sayılı Kanun'un 4. maddesine göre kültür ve tabiat varlıklarını bulanlar veya mülkiyetindeki arazide var olduğunu bilenler, bunu en geç 3 gün içinde en yakın müze müdürlüğüne veya köyde muhtara/diğer yerlerde mülki idare amirlerine haber vermek zorundadır.",
    examTip:
      "2863 sayılı Kanun'daki 3 temel rakamı aklında tut: Haber verme = 3 gün; Koruma dereceleri = 1., 2. ve 3. derece arkeolojik sit; Kazı izni = Kültür ve Turizm Bakanlığı.",
    imageQuery: "Istanbul Archaeology Museums",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 12,
  },
  {
    id: "seed-13",
    type: "hap_bilgi",
    topic: "kazi_teknikleri",
    topicLabel: "Kazı & Stratigrafi",
    title: "Grid (Plankare) Sistemi ve Stratigrafi",
    subtitle: "Acemhöyük, Kültepe, Troia I–IX ve Pompei İS 79 örnekleri",
    summary:
      "Kazı başlamadan önce ören yerinin tamamı haritacılıkta olduğu gibi plankarelere (grid/karoyaj) bölünür. Tüm yazılı, çizili ve fotografik belgeler bu parselasyona bağlanır.",
    keyPoints: [
      "Adlandırma: Kuzey-Güney yönüne harf, Doğu-Batı yönüne rakam (veya Romen/Arap rakamları: A7, B12, XXII7).",
      "Arkeolojik stratigrafi jeolojiden farklıdır: İnsan çukurları, temel kazıları ve toprak taşıma nedeniyle tabakalar her zaman yatay ve 'alttaki kesin daha eski' değildir.",
      "Troia (Hisarlık) Höyüğü 9 ana kültür katına (Troia I–IX, Erken Tunç'tan Roma'ya) sahip klasik bir höyük örneğidir.",
      "Pompei (MS 79 Vezüv patlaması): Kullanımdaki çanak çömleklerin felaket anında in situ kalmasıyla kesin tarihleme örneğidir.",
    ],
    examTip:
      "Paleolitik tabakalarda mimari iz neredeyse yokken (kaya sığınağı/moloz), kalıcı konut ve kerpiç duvar tabakaları Neolitik Çağ ile başlar.",
    imageQuery: "Acemhöyük",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 13,
  },
  {
    id: "seed-14",
    type: "mulakat",
    topic: "edirne_saraylar",
    topicLabel: "Sözlü Mülakat",
    title: "Milli Saraylar'da Kazı Görevlisinin Rolü ve Teknoloji",
    interviewQuestion:
      "Komisyon soruyor: Milli Saraylar bünyesinde Edirne'de görev yapacak bir kazı/müze görevlisi olarak çağdaş teknolojilerden (dijital belgeleme vb.) kazı sürecinde nasıl yararlanırsınız?",
    commissionExpects:
      "Sözlü sınavdaki 'Bilimsel ve teknolojik gelişmelere açıklık (10p)' + 'Kurumsal farkındalık' kriterini ölçer.",
    modelAnswer:
      "Sahada geleneksel ölçüm ve yazılı birim kayıtlarını modern dijital araçlarla bütünleştiririm. Açma köşe ve buluntu kotlarını GNSS ve Total Station ile milimetrik kaydeder, özellikle Edirne Sarayı gibi çok katmanlı mimari kalıntılarda fotogrametri ve drone ortofoto ile hızlı 3B belgeleme yaparım. Tüm verileri CBS (GIS) tabanlı bir envanter sistemine aktararak restorasyon ve müzecilik ekipleriyle ortak bir dijital hafıza oluştururum.",
    keyPoints: [
      "Modern saha ölçümü: GNSS uydu bağlantılı dijital ölçüm aleti ve Total Station.",
      "Fotogrametri & 3B tarama: Mimari ve kırılgan buluntuların temassız belgelenmesi.",
      "CBS (GIS) & Arkeometri: Verilerin kalıcı arşivlenmesi ve malzeme analizleri.",
    ],
    examTip:
      "Milli Saraylar'ın hem kazı hem de restorasyon/müzecilik yapan bir kurum olduğunu vurgulayarak disiplinlerarası (mimar, restoratör, sanat tarihçisi) çalışmaya açıklığını belirt.",
    imageQuery: "Selimiye Mosque Edirne",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 14,
  },
  {
    id: "seed-15",
    type: "soru",
    topic: "sozlu_kultur",
    topicLabel: "Sözlü & Genel Kültür",
    title: "Edirne'nin UNESCO Dünya Mirası ve Türk Arkeolojisi",
    question:
      "Edirne ilinde yer alan ve 2011 yılında UNESCO Dünya Mirası Listesi'ne giren anıtsal yapı ile bu yapının mimarı hangi seçenekte doğru verilmiştir?",
    options: [
      "Üç Şerefeli Camii — Mimar Hayreddin",
      "Selimiye Camii ve Külliyesi — Mimar Sinan",
      "Eski Camii — Mimar Kemaleddin",
      "II. Bayezid Külliyesi — Mimar Davud Ağa",
    ],
    correctIndex: 1,
    explanation:
      "Mimar Sinan'ın 'ustalık eserim' dediği Selimiye Camii ve Külliyesi, II. Selim döneminde (1568–1575) inşa edilmiş ve 2011 yılında UNESCO Dünya Mirası Listesi'ne alınmıştır. (II. Bayezid Külliyesi ise Mimar Hayreddin'in eseri olup UNESCO Geçici Listesi'ndedir.)",
    examTip:
      "Sözlü mülakatta Edirne genel kültürü sıkça sorulur: Kırkpınar (UNESCO Somut Olmayan Kültürel Miras), Meriç-Tunca-Arda nehirleri, II. Bayezid Sağlık Müzesi ve Edirne Sarayı'nı bil.",
    imageQuery: "Selimiye Camii Edirne",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 15,
  },
  {
    id: "seed-16",
    type: "hap_bilgi",
    topic: "arac_kayit",
    topicLabel: "Araç-Gereç & Kayıt",
    title: "Eser Kaldırılmadan Önceki 4 Altın Adım",
    subtitle: "Standart soru kağıtları ve milimetrik defter düzeni",
    summary:
      "Bir buluntu açığa çıktığında asla hemen yerinden alınmaz; çünkü her buluntu yalnızca ait olduğu toprak birimi ve bağlamıyla anlam taşır (örneğin bir tandır içindeki çömlek).",
    keyPoints: [
      "1. Yatay Konum: Şerit metre ve su düzeci (terazi) ile açma içi X–Y konumu ölçülür.",
      "2. Derinlik (Kot): Önceden belirlenmiş nirengi noktasına göre nivo veya şakül ile derinlik alınır.",
      "3. Görsel Belgeleme: Kuzey oku ve ölçek yerleştirilerek yüksek/yan/detay açılardan fotoğraf çekilir, gerekirse çizimi yapılır.",
      "4. Kayıt & Kaldırma: Standart soru kağıdına (birim formu) işlenir; bütün/tipolojik eserse buluntu fişi doldurulur.",
    ],
    examTip:
      "Kazı not defterlerinin bir sayfasının milimetrik (çizim için), diğer sayfasının çizgili veya kareli (yazılı gözlem için) ve sayfalarının numaralı olması gerekir.",
    imageQuery: "Archaeological drawing plan",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 16,
  },
  {
    id: "seed-17",
    type: "soru",
    topic: "edirne_saraylar",
    topicLabel: "Edirne & Milli Saraylar",
    title: "Milli Saraylar İdaresi Başkanlığı Kurumsal Yapı",
    question:
      "Milli Saraylar İdaresi Başkanlığı günümüzde hangi üst kuruma bağlıdır ve aşağıdaki yapılardan hangisi Milli Saraylar bünyesinde yer alır?",
    options: [
      "TBMM'ye bağlıdır — Efes Ören Yeri",
      "Cumhurbaşkanlığına bağlıdır — Dolmabahçe, Topkapı ve Edirne Sarayı",
      "Çevre ve Şehircilik Bakanlığına bağlıdır — Göbeklitepe",
      "Vakıflar Genel Müdürlüğüne bağlıdır — Nemrut Dağı",
    ],
    correctIndex: 1,
    explanation:
      "Milli Saraylar İdaresi Başkanlığı, 2018 yılında çıkarılan Cumhurbaşkanlığı Kararnamesi ile doğrudan Cumhurbaşkanlığına bağlanmıştır. Dolmabahçe, Topkapı, Beylerbeyi, Yıldız, Aynalıkavak, Ihlamur, Küçüksu, Beykoz Mecidiye Kasrı ve Edirne Sarayı gibi yapılar bünyesindedir.",
    examTip:
      "Milli Saraylar merkez adresi Dolmabahçe Sarayı (Beşiktaş/İstanbul)'dır; Topkapı Sarayı da 2019'da Milli Saraylar'a devredilmiştir.",
    imageQuery: "Dolmabahçe Palace",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 17,
  },
  {
    id: "seed-18",
    type: "hap_bilgi",
    topic: "sozlu_kultur",
    topicLabel: "Sözlü & Genel Kültür",
    title: "Türk Arkeolojisinin Öncü İsimleri",
    subtitle: "Sözlü sınavda genel kültür ve meslek tarihi soruları",
    summary:
      "Sözlü mülakatta mesleğe aidiyet ve alan genel kültürü ölçülürken Türk müzeciliği ve arkeolojisinin kurucu isimleri sıkça sorulur.",
    keyPoints: [
      "Osman Hamdi Bey: İlk Türk arkeolog, Müze-i Hümayun (İstanbul Arkeoloji Müzeleri) kurucusu, Nemrut & Sayda kazıları, 1884 Asar-ı Atika Nizamnamesi.",
      "Halet Çambel: Karatepe-Aslantaş kazısı ve Türkiye'nin ilk açık hava müzesinin kurucusu; Hitit hiyerogliflerinin çözümüne katkı.",
      "Tahsin Özgüç: Kültepe-Kaniş (Karum) kazılarıyla Anadolu Asur Ticaret Kolonileri Çağı'nı aydınlattı.",
      "Jale İnan (Türkiye'nin ilk kadın arkeoloğu — Perge/Side) & Ekrem Akurgal (Anadolu uygarlıkları, Bayraklı/Eski İzmir).",
    ],
    examTip:
      "Osman Hamdi Bey'in 1884 Asar-ı Atika Nizamnamesi ile eski eserlerin yurt dışına çıkarılmasını ilk kez kesin olarak yasakladığını mutlaka vurgula.",
    imageQuery: "Osman Hamdi Bey",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 18,
  },
  {
    id: "seed-19",
    type: "eser_inceleme",
    topic: "eser_inceleme",
    topicLabel: "Uygulamalı · Eser İnceleme",
    title: "Roma Dönemi Cam Şişe / Unguentarium",
    subtitle: "Kırılgan cam buluntunun analizi ve kazı-koruma yaklaşımı",
    artifactPrompt:
      "Uygulamalı sınavda önüne iridizasyonlu (gökkuşağı parlaklıklı) bir Roma cam şişesi (unguentarium) gelse nasıl tanımlar ve belgeleme/koruma açısından nelere dikkat edersin?",
    evaluationCriteria: [
      {
        label: "Form & İşlev",
        detail:
          "Unguentarium (koku/merhem/gözyaşı şişesi): Uzun ince boyun, dışa dönük ağız kenarı, ampul veya şamdan biçimli gövde; sıklıkla nekropol (mezar) buluntusudur.",
      },
      {
        label: "Dönem & Yapım Tekniği",
        detail:
          "Roma İmparatorluk Dönemi (MS 1.–3. yy); MÖ 1. yy'da icat edilen serbest üfleme (free-blown) cam tekniği ile seri ve ince cidarlı üretilmiştir.",
      },
      {
        label: "Yüzey Bozulması (İridizasyon)",
        detail:
          "Toprak altındaki nem ve alkali kaybı sonucu cam yüzeyde oluşan sedefimsi/gökkuşağı pul pul tabakaya 'iridizasyon' denir; kesinlikle kazınmaz veya sert yıkanmaz.",
      },
      {
        label: "Koruma & Belgeleme",
        detail:
          "İki elle desteklenerek taşınır, doğrudan suya sokulmaz; kontrollü nemde saklanır, ışık yansımasını azaltan difüz ışıkla ölçekli fotoğrafı ve kesit çizimi alınır.",
      },
    ],
    sampleWriteup:
      "Eser, Roma İmparatorluk Dönemine (MS 1.–3. yy) tarihlenen, serbest üfleme tekniğiyle üretilmiş yarı saydam yeşilimsi camdan bir unguentariumdur (koku/merhem şişesi). Uzun silindirik boynu ve genişleyen gövdesiyle tipik mezar buluntusu karakteri taşır; yüzeyde toprak altı bozulmasına bağlı iridizasyon tabakası gözlenmektedir. Kırılgan yapısı nedeniyle mekanik temizlikten kaçınılmalı, konservatör gözetiminde kuru ve stabil ortamda muhafaza edilmelidir.",
    keywords: [
      "Unguentarium",
      "Serbest Üfleme",
      "İridizasyon",
      "Nekropol Buluntusu",
      "Pasif Konservasyon",
    ],
    examTip:
      "Cam buluntuda 'iridizasyon tabakasını temizlerim' demek yanlıştır; doğru yaklaşım 'iridizasyon kırılgan bozulma tabakasıdır, mekanik veya ıslak müdahale edilmez' demektir.",
    imageQuery: "Unguentarium",
    imageSource: "met",
    generatedBy: "seed",
    createdAt: 19,
  },
  {
    id: "seed-20",
    type: "soru",
    topic: "kazi_teknikleri",
    topicLabel: "Kazı & Stratigrafi",
    title: "Rönesans ve Arkeoloji Kavramının Öncüsü",
    question:
      "Rönesans döneminde Roma kentinde keşfettiği mimarlık kalıntılarına dikkat çekerek arkeoloji kavramının erken öncülerinden biri olarak anılan isim kimdir?",
    options: [
      "Andrea Palladio (1508–1580)",
      "Heinrich Schliemann (1822–1890)",
      "Howard Carter (1874–1939)",
      "Arthur Evans (1851–1941)",
    ],
    correctIndex: 0,
    explanation:
      "Bir kavram olarak arkeoloji Rönesans ile başlatılabilir; Klasik Yunan ve Roma'ya duyulan ilgi edebiyatla sınırlı kalmayıp mimariye de yönelmiş, Andrea Palladio (1508–1580) Roma'daki mimarlık kalıntılarına dikkat çeken ilk öncülerden biri olmuştur.",
    examTip:
      "Arkeoloji tarihindeki temel öncü isimleri karıştırma: Andrea Palladio (Rönesans Roma mimarisi), Bedřich Hrozný (1915, Hititçenin çözümü), Osman Hamdi Bey (Türk müzeciliği).",
    imageQuery: "Andrea Palladio Roman architecture",
    imageSource: "wikimedia",
    generatedBy: "seed",
    createdAt: 20,
  },
];
