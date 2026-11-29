/* ==========================================================================
   SERGİ VERİLERİ
   --------------------------------------------------------------------------
   Sitedeki tüm metinler ve eser bilgileri bu dosyadan yönetilir.
   Yeni bir eser eklemek için:
     1) Fotoğrafı works/ klasörüne koyun (ör. works/deniz.jpeg)
     2) python tools/prepare_images.py komutunu çalıştırın
     3) Aşağıdaki WORKS listesine yeni bir kayıt ekleyin (id = dosya adı)
   ========================================================================== */

window.CONFIG = {
  artist: "Meryem Gür",
  exhibition: "Göz Teması",
  // Satış talepleri bu adrese gelir. Kendi adresinizle değiştirin.
  email: "iletisim@meryemgur.com",
  // İsteğe bağlı: Formspree / Getform gibi bir servisin form adresi.
  // Boş bırakılırsa form, ziyaretçinin e-posta uygulamasını açar (mailto).
  // Örnek: "https://formspree.io/f/abcdwxyz"
  formEndpoint: "",
  instagram: "", // ör. "https://instagram.com/kullaniciadi" (boşsa gösterilmez)
};

window.WORKS = [
  {
    id: "kaplan",
    title: "Karanlıktan Bakan",
    technique: "Tuval üzerine akrilik",
    size: "",   // ör. "50 × 70 cm"
    year: "",   // ör. "2025"
    ratio: 0.726,
    forSale: true,
    perspective: "Kaplanın gözünden",
    teaser: "Yarısı gölgede bir yüz; bakışın tamamı sende.",
    story: [
      "Önce sen beni gördüğünü sandın. Oysa ben seni salonun kapısından girdiğin anda fark ettim; adımlarının ritmini, durup durmayacağına karar verişini.",
      "Yüzümün yarısını karanlığa bıraktım. Avcılar hep böyle yapar: görünmeyen kısım, görünenden daha çok şey anlatır. Ağzımı, dişlerimi, nefesimi senin hayal gücüne emanet ettim. Sen tamamla diye.",
      "Gözlerime bak. Yeşilin içinde küçük ışıltılar var; ressam onları tek tek, sabırla yerleştirdi. Çünkü biliyordu: bir kaplanı kaplan yapan çizgileri değil, bakışıdır.",
      "Şimdi bir adım geri çekilebilirsin. Ama bil ki bu salondan çıktığında da bakmaya devam edeceğim. Karanlık benim evim; sen yalnızca misafirsin.",
    ],
  },
  {
    id: "zebra",
    title: "Çizgilerin Arasında",
    technique: "Tuval üzerine akrilik",
    size: "",
    year: "",
    ratio: 0.679,
    forSale: true,
    perspective: "Siyahın gözünden",
    teaser: "Beyaz mı siyahı böler, siyah mı beyazı?",
    story: [
      "Bana boşluk derler. Tuvalin ilk katı, her şeyin altındaki sessizlik. Ressam fırçayı bana ilk dokundurduğunda belki bir zebra çizmeyi planlamıyordu; yalnızca beyazın bende nasıl yol alacağını merak ediyordu.",
      "Beyaz geldi, kıvrıldı, nefes aldı. Sol kenarda dağıldı; tüy oldu, rüzgâr oldu, kayboldu. Sağa doğru ise yoğunlaştı; bir göze, bir buruna, öne eğilmiş bir başa dönüştü. Hayvan benden çıktı ama benden hiç ayrılmadı.",
      "İnsanlar zebrayı siyah üzerine beyaz mı, beyaz üzerine siyah mı diye tartışır. Bu tuvalde cevap açık: önce ben vardım. Ama ben de onsuz yalnızca karanlıktım.",
      "Başını öne eğmiş; otluyor ya da düşünüyor. Sen hangisini görüyorsan, o.",
    ],
  },
  {
    id: "kahverengi",
    title: "Taç",
    technique: "Tuval üzerine akrilik",
    size: "",
    year: "",
    ratio: 0.674,
    forSale: true,
    perspective: "Geyiğin kendi sesiyle",
    teaser: "Boynuzlarını taç gibi taşıyan, kirpiklerini saklamayan bir zarafet.",
    story: [
      "Bana bakan herkes önce boynuzlarımı görür. Dallanan, göğe uzanan, ağır ve gururlu. “Ne heybetli,” derler. Sonra yüzüme inerler ve şaşırırlar: kirpiklerim var.",
      "Gücün ve inceliğin aynı başta taşınamayacağını kim söyledi? Ben ikisini birden taşıyorum. Taç başımda, yumuşaklık gözlerimde.",
      "Arkamdaki gri bir sis değil, bir sessizlik. Ressam beni ormandan çıkardı, gürültüden arındırdı ve tek başıma bıraktı ki bakışımı duyabilesin.",
      "Yaklaş. Korkmuyorum. Taç taşıyanlar ürkek olmaz; yalnızca dikkatlidir.",
    ],
  },
  {
    id: "kirmizi",
    title: "Fener Altında",
    technique: "Tuval üzerine akrilik",
    size: "",
    year: "",
    ratio: 0.723,
    forSale: true,
    perspective: "Sokak fenerinin gözünden",
    teaser: "Yüzü hiç görünmeyen bir kadın; her şeyi gören bir fener.",
    story: [
      "Kaç gecedir bu köşedeyim, hatırlamıyorum. Yağmuru, geç kalanları, aceleyle geçen paltoları gördüm. Sonra o geldi.",
      "Kırmızı bir şapka, kırmızı bir elbise, kırmızı topuklar. Bana yaslandı, bacak bacak üstüne attı; elbisesi rüzgârda bir bayrak gibi açıldı ve kenarlarından damla damla şehre karıştı. Işığımı ona tuttum. Bütün gece. Ama yüzünü hiç göremedim.",
      "Belki de mesele buydu. Bu sergideki herkes sana bakıyor; o bakmıyor. Bakışını saklıyor, şapkasının gölgesinde tutuyor. Bazen en güçlü göz teması, hiç kurulmayandır.",
      "Sabah olunca gidecek, biliyorum. Ben yine burada, sarı camlarımın ardında, kırmızının izlerini sayacağım.",
    ],
  },
  {
    id: "joker",
    title: "Boyalı Gülüş",
    technique: "Tuval üzerine akrilik",
    size: "",
    year: "",
    ratio: 0.715,
    forSale: false,
    perspective: "Makyaj aynasının gözünden",
    teaser: "Ağız gülüyor; gözler başka bir hikâye anlatıyor.",
    story: [
      "Onu boyasız da gördüm. Yorgun, sessiz, kimsenin dönüp bakmadığı bir yüz. Her akşam karşıma oturur, beyazı sürer, mavi üçgenleri çizer, en son kırmızıyı alır ve yanaklarına kadar uzanan bir gülüş çizerdi.",
      "Ressam bu tuvalde benim gördüğümü gördü: gülüş boyanabilir, ama göz boyanamaz. Ağız kocaman bir kahkahayken kaşlar aşağıda, bakış içeriye çekilmiş. Aynı yüzde iki yüz.",
      "Mor gömlek, turuncu kravat, gri bir fon. Kalabalığa karışmak için giyinmiş, ama hâlâ yalnız.",
      "Sana bakıyor ve soruyor: Sen bugün hangi yüzünü sürdün?",
    ],
  },
  {
    id: "kiz",
    title: "Renk Haritası",
    technique: "Tuval üzerine akrilik",
    size: "",
    year: "",
    ratio: 0.751,
    forSale: false,
    perspective: "Renklerin gözünden",
    teaser: "Bir yüz, bir harita: her çizgi bir anı, her renk bir duygu.",
    story: [
      "Biz onun yüzüne sonradan gelmedik; hep oradaydık. Yalnızca kimse bizi görmemişti.",
      "Turkuaz alnına yerleşti, sakin bir sabah gibi. Turuncu yanaklarına, bir kahkahanın sıcaklığıyla. Pembe dudaklarına, lila boynuna; sarı ise her yere, ışığın sızdığı aralıklara. Siyah çizgiler sınırlarımızı çizdi ama bizi hapsetmedi; her biri bir yol, bir kıvrım, bir anı.",
      "Gözleri yana kaymış, bir şey düşünüyor. Saçları bukle bukle dağılmış, tuvale sığmıyor. Bu sergide karanlıktan buraya kadar yürüdün; burada ışık parçalanıp renge dönüşüyor.",
      "O bize ait değil, biz ona aitiz. Ve şimdi, biraz da sana.",
    ],
  },
];
