import produkPke from '../assets/produk/produk-1.webp'
import produkBriket from '../assets/produk/produk-2.webp'
import produkCharcoal from '../assets/produk/produk-3.webp'
import produkAgarwood from '../assets/produk/produk-4.webp'
import produkGreenbeans from '../assets/produk/produk-5.webp'

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@zefakomoditi.com',
  password: 'zefa2026',
  displayName: 'Administrator PT ZEFA',
  role: 'Super Admin',
}

export const INITIAL_ADMIN_PRODUCTS = [
  {
    id: 'pke',
    name: 'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
    shortName: 'Palm Kernel Expeller (PKM)',
    categoryEn: 'Agricultural Feed Material',
    categoryId: 'Bahan Baku Pakan Ternak',
    summaryEn:
      'Coarse, granular brown meal derived from mechanically pressed palm kernels, valued for consistent fiber and protein content in livestock nutrition.',
    summaryId:
      'Bungkil inti sawit bertekstur kasar dan berbutir cokelat dari ekstraksi mekanis inti sawit, bernilai tinggi untuk formulasi pakan ternak.',
    detailsEn:
      'Hand-checked for uniform dark-brown granular texture and low foreign matter, prepared in export-ready woven sacks or bulk shipment formats.',
    detailsId:
      'Diperiksa secara menyeluruh untuk menjaga keseragaman butiran cokelat dan kebersihan material dalam karung ekspor maupun curah.',
    specFormEn: 'Coarse brown granular meal',
    specFormId: 'Butiran cokelat kasar (PKM)',
    specApplicationEn: 'Animal feed & livestock formulation',
    specApplicationId: 'Formulasi pakan ternak & nutrisi hewan',
    specHandlingEn: 'Export sacks & bulk container',
    specHandlingId: 'Karung ekspor & kontainer curah',
    image: produkPke,
    imageMode: 'cover',
    active: true,
    updatedAt: '14 Des 2026',
  },
  {
    id: 'greenbeans',
    name: 'Greenbeans',
    shortName: 'Greenbeans',
    categoryEn: 'Raw Specialty Coffee',
    categoryId: 'Biji Kopi Hijau Mentah',
    summaryEn:
      'Unroasted Indonesian green coffee beans selected for clean bean density, balanced moisture, and dependable roasting profiles.',
    summaryId:
      'Biji kopi hijau Indonesia belum disangrai yang diseleksi untuk kepadatan biji, kadar air seimbang, dan karakter sangrai yang konsisten.',
    detailsEn:
      'Carefully sorted and packed in breathable natural sacks to preserve aroma integrity throughout sea and air transit.',
    detailsId:
      'Disortir dengan cermat dan dikemas dalam karung goni berpori untuk menjaga kualitas aroma selama pengiriman laut maupun udara.',
    specFormEn: 'Raw unroasted green coffee beans',
    specFormId: 'Biji kopi hijau mentah pilihan',
    specApplicationEn: 'Commercial & specialty roasteries',
    specApplicationId: 'Roastery komersial & spesialti',
    specHandlingEn: 'Natural burlap export sacks',
    specHandlingId: 'Karung goni standar ekspor',
    image: produkGreenbeans,
    imageMode: 'contain',
    active: true,
    updatedAt: '14 Des 2026',
  },
  {
    id: 'agarwood',
    name: 'Agarwood',
    shortName: 'Agarwood',
    categoryEn: 'Aromatic Resinous Wood',
    categoryId: 'Kayu Gaharu Beresin',
    summaryEn:
      'Resin-rich dark brown Indonesian agarwood chunks prized for warm woody fragrance and natural resin veining.',
    summaryId:
      'Potongan kayu gaharu Indonesia berwarna cokelat gelap kaya resin alami dengan karakter aroma kayu hangat yang khas.',
    detailsEn:
      'Graded visually by resin saturation and heartwood character to serve perfumery, incense artisans, and high-value fragrance distillers.',
    detailsId:
      'Diklasifikasikan secara visual berdasarkan kepadatan resin untuk kebutuhan parfum, dupa premium, dan penyulingan oud.',
    specFormEn: 'Resinous dark heartwood chunks',
    specFormId: 'Potongan kayu gaharu gelap beresin',
    specApplicationEn: 'Oud distillation, incense & perfumery',
    specApplicationId: 'Penyulingan oud, dupa & wewangian',
    specHandlingEn: 'Graded moisture-controlled lots',
    specHandlingId: 'Lot terseleksi terkendali kelembapan',
    image: produkAgarwood,
    imageMode: 'contain',
    active: true,
    updatedAt: '14 Des 2026',
  },
  {
    id: 'charcoal',
    name: 'Coconut Shell Charcoal',
    shortName: 'Coconut Shell Charcoal',
    categoryEn: 'High-Carbon Biomass',
    categoryId: 'Biomassa Karbon Tinggi',
    summaryEn:
      'Dense, clean-burning charcoal carbonized from mature Indonesian coconut shells with high fixed carbon and low ash residue.',
    summaryId:
      'Arang tempurung kelapa tua Indonesia berdensitas tinggi dengan kadar karbon tinggi, pembakaran bersih, dan residu abu rendah.',
    detailsEn:
      'Screened to minimize fines and dust, engineered for industrial activated carbon feedstock, metallurgy, and high-heat culinary fuel.',
    detailsId:
      'Diayak untuk meminimalkan serpihan halus, ideal sebagai bahan baku karbon aktif industri, metalurgi, dan bahan bakar panas tinggi.',
    specFormEn: 'Dense black carbonized shell chunks',
    specFormId: 'Pecahan arang tempurung hitam padat',
    specApplicationEn: 'Activated carbon & industrial fuel',
    specApplicationId: 'Bahan karbon aktif & bahan bakar industri',
    specHandlingEn: 'Screened bulk & woven bags',
    specHandlingId: 'Curah terayak & karung ekspor',
    image: produkCharcoal,
    imageMode: 'contain',
    active: true,
    updatedAt: '14 Des 2026',
  },
  {
    id: 'briket',
    name: 'Briket',
    shortName: 'Briket',
    categoryEn: 'Precision Fuel Briquettes',
    categoryId: 'Briket Kubus Presisi',
    summaryEn:
      'Uniform square-cube coconut charcoal briquettes crafted for steady heat output, extended burn duration, and clean ash performance.',
    summaryId:
      'Briket kubus presisi berbahan arang tempurung kelapa yang dirancang untuk panas stabil, durasi nyala panjang, dan abu minimal.',
    detailsEn:
      'Pressed for structural consistency and low smoke emission, packaged to specification for shisha, hospitality, and retail export buyers.',
    detailsId:
      'Dicetak padat dengan emisi asap rendah, siap dikemas sesuai spesifikasi pembeli ekspor shisha, kuliner, maupun ritel.',
    specFormEn: 'Precision square cube briquettes',
    specFormId: 'Briket kubus padat seragam',
    specApplicationEn: 'Shisha, BBQ & clean-burn fuel',
    specApplicationId: 'Shisha, BBQ & bahan bakar bersih',
    specHandlingEn: 'Export cartons & private packing',
    specHandlingId: 'Karton ekspor & kemasan kustom',
    image: produkBriket,
    imageMode: 'contain',
    active: true,
    updatedAt: '14 Des 2026',
  },
]

export const INITIAL_SITE_SETTINGS = {
  companyName: 'PT ZEFA KOMODITI NUSANTARA',
  phone: '+62895637479952',
  whatsapp: '+62895637479952',
  email: '',
  addressEn: 'Depok, West Java, Indonesia',
  addressId: 'Depok, Jawa Barat, Indonesia',
  tradeCurrency: 'USD',
  businessHours: 'Senin - Jumat, 08:30 - 17:00 WIB',
}

export const INITIAL_INQUIRIES = [
  {
    id: 'inq-101',
    name: 'Marcus Lindqvist',
    company: 'Nordic AgriFeed AB',
    email: 'm.lindqvist@nordicagrifeed.se',
    commodity: 'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
    volume: '2x40ft FCL — CIF Rotterdam',
    message:
      'Kami membutuhkan spesifikasi kadar protein dan kelembapan untuk pengiriman rutin bulanan Palm Kernel Meal (PKM) dalam kemasan curah atau karung 50kg.',
    date: '14 Des 2026, 10:20',
    status: 'new',
  },
  {
    id: 'inq-102',
    name: 'Tariq Al-Mansoor',
    company: 'Al-Noor Emirates Trading LLC',
    email: 'procurement@alnoortrading.ae',
    commodity: 'Briket',
    volume: '1x20ft FCL — CIF Jebel Ali',
    message:
      'Mohon penawaran harga FOB & CIF untuk briket kubus 25mm kadar abu rendah dengan opsi kemasan private label 1kg.',
    date: '13 Des 2026, 16:45',
    status: 'new',
  },
  {
    id: 'inq-103',
    name: 'Kenji Takahashi',
    company: 'Kobe Botanical Roast Co.',
    email: 'buying@kobebotanical.jp',
    commodity: 'Greenbeans',
    volume: '5 MT Trial Order — FOB Tanjung Priok',
    message:
      'Tertarik untuk sampel biji kopi hijau grade spesialti panen terbaru beserta dokumen phytosanitary dan Certificate of Origin.',
    date: '11 Des 2026, 09:15',
    status: 'replied',
  },
]
