// ==========================================================================
// SAQYA — Agricultural Crops Catalogue & Agronomic Water Constants
// Tailored for Moroccan agriculture: Souss-Massa, Gharb, Saïss, Haouz, Berkane
// Fully localized: Arabic (AR), French (FR), English (EN)
// ==========================================================================

export const CROPS_CATALOGUE = {
  tomato: {
    id: 'tomato',
    nameAr: 'مطيشة (طماطم)',
    nameFr: 'Tomates',
    nameEn: 'Tomatoes',
    icon: '🍅',
    kc: 1.15, // Crop coefficient (FAO-56)
    minMoisture: 55, // Critical threshold (%)
    maxMoisture: 72, // Field capacity (%)
    rootDepthCm: 35,
    color: '#EF4444',
    bgLight: 'rgba(239, 68, 68, 0.12)',
    descAr: 'خضار ثمرية حساسة لنقص الماء، تحتاج رياً بالتنقيط منتظماً لتفادي تشقق الثمار وعفن الطرف الزهري.',
    descFr: 'Culture fruitière sensible au stress hydrique, nécessite une irrigation régulière au goutte-à-goutte.',
    descEn: 'Fruiting crop sensitive to water stress; requires uniform drip irrigation to prevent blossom-end rot and fruit cracking.',
  },
  cucumber: {
    id: 'cucumber',
    nameAr: 'خيار',
    nameFr: 'Concombres',
    nameEn: 'Cucumbers',
    icon: '🥒',
    kc: 1.05,
    minMoisture: 60,
    maxMoisture: 75,
    rootDepthCm: 25,
    color: '#10B981',
    bgLight: 'rgba(16, 185, 129, 0.12)',
    descAr: 'جذور سطحية تتأثر بسرعة بالجفاف؛ تتطلب رطوبة مستمرة ومتجانسة لضمان ثمار مستقيمة وطرية.',
    descFr: 'Système racinaire superficiel nécessitant une humidité constante pour éviter l\'amertume des fruits.',
    descEn: 'Shallow root system highly vulnerable to dry spells; needs constant, uniform soil moisture to avoid bitterness.',
  },
  pepper: {
    id: 'pepper',
    nameAr: 'فلفل حلو وحار',
    nameFr: 'Poivrons',
    nameEn: 'Peppers',
    icon: '🫑',
    kc: 0.95,
    minMoisture: 50,
    maxMoisture: 65,
    rootDepthCm: 30,
    color: '#F59E0B',
    bgLight: 'rgba(245, 158, 11, 0.12)',
    descAr: 'محصول حساس لفرط الرطوبة واختناق الجذور؛ يتطلب رياً خفيفاً ودقيقاً لتجنب الأمراض الفطرية.',
    descFr: 'Sensible à l\'asphyxie racinaire, nécessite un arrosage mesuré sans saturation prolongée.',
    descEn: 'Vulnerable to root suffocation; requires precise, measured irrigation cycles to prevent fungal diseases.',
  },
  potato: {
    id: 'potato',
    nameAr: 'بطاطس',
    nameFr: 'Pommes de terre',
    nameEn: 'Potatoes',
    icon: '🥔',
    kc: 1.05,
    minMoisture: 50,
    maxMoisture: 68,
    rootDepthCm: 40,
    color: '#D97706',
    bgLight: 'rgba(217, 119, 6, 0.12)',
    descAr: 'تتطلب رطوبة متوازنة خصوصاً في مرحلة تشكل الدرنات، وتوقف الري قبل أسبوع من الجني.',
    descFr: 'Besoin hydrique critique lors de la tubérisation, arrêt avant la récolte pour durcir la peau.',
    descEn: 'Requires balanced moisture especially during tuber initiation; irrigation stops one week prior to harvest.',
  },
  onion: {
    id: 'onion',
    nameAr: 'بصل',
    nameFr: 'Oignons',
    nameEn: 'Onions',
    icon: '🧅',
    kc: 0.85,
    minMoisture: 45,
    maxMoisture: 60,
    rootDepthCm: 20,
    color: '#8B5CF6',
    bgLight: 'rgba(139, 92, 246, 0.12)',
    descAr: 'احتياج مائي متوسط وجذور قصيرة، يتم إيقاف الري تماماً قبل الحصاد بـ 15 يوماً للتجفيف.',
    descFr: 'Racines courtes et besoins modérés, arrêt total de l\'irrigation 15 jours avant la récolte.',
    descEn: 'Moderate water requirement with shallow roots; water is completely stopped 15 days before curing and harvest.',
  },
  carrot: {
    id: 'carrot',
    nameAr: 'جزر',
    nameFr: 'Carottes',
    nameEn: 'Carrots',
    icon: '🥕',
    kc: 0.90,
    minMoisture: 50,
    maxMoisture: 65,
    rootDepthCm: 30,
    color: '#F97316',
    bgLight: 'rgba(249, 115, 22, 0.12)',
    descAr: 'يحتاج تربة رطبة بتجانس لتفادي تشعب الجذور وظهور الطعم المر.',
    descFr: 'Exige une humidité régulière pour prévenir les déformations des racines.',
    descEn: 'Demands consistent soil moisture to prevent root splitting, forking, and bitter flavor.',
  },
  mint: {
    id: 'mint',
    nameAr: 'نعناع بلدي',
    nameFr: 'Menthe',
    nameEn: 'Spearmint (Nana)',
    icon: '🌿',
    kc: 1.15,
    minMoisture: 65,
    maxMoisture: 80,
    rootDepthCm: 20,
    color: '#059669',
    bgLight: 'rgba(5, 150, 105, 0.12)',
    descAr: 'عشبي محب للرطوبة، يعطي إنتاجاً غنياً بالزيوت العطرية ونمواً خضرياً سريعاً مع الري الوافر.',
    descFr: 'Plante aromatique exigeante en humidité pour un feuillage tendre et abondant.',
    descEn: 'Moisture-loving aromatic herb requiring frequent irrigation for tender leaves and high essential oil content.',
  },
  olive: {
    id: 'olive',
    nameAr: 'أشجار الزيتون',
    nameFr: 'Oliviers',
    nameEn: 'Olive Trees',
    icon: '🫒',
    kc: 0.65,
    minMoisture: 35,
    maxMoisture: 50,
    rootDepthCm: 70,
    color: '#4D7C0F',
    bgLight: 'rgba(77, 124, 15, 0.12)',
    descAr: 'شجرة متوسطية مقاومة للجفاف، تستفيد من الري بالتنقيط التكميلي لزيادة حجم الثمار ومحتوى الزيت.',
    descFr: 'Arbre résistant à la sécheresse, valorise très bien les apports d\'eau en goutte-à-goutte.',
    descEn: 'Drought-tolerant Mediterranean tree that benefits greatly from deficit drip irrigation for superior oil yield.',
  },
  corn: {
    id: 'corn',
    nameAr: 'ذرة فلاحية',
    nameFr: 'Maïs',
    nameEn: 'Corn / Maize',
    icon: '🌽',
    kc: 1.10,
    minMoisture: 52,
    maxMoisture: 70,
    rootDepthCm: 60,
    color: '#EAB308',
    bgLight: 'rgba(234, 179, 8, 0.12)',
    descAr: 'نمو خضري كثيف واحتياج مائي مرتفع خصوصاً في مرحلة الإزهار وظهور العرانيس.',
    descFr: 'Forte consommation hydrique durant la phase de floraison et formation des épis.',
    descEn: 'Heavy vegetative growth requiring elevated water supply, particularly during tasseling and silking stages.',
  },
  strawberry: {
    id: 'strawberry',
    nameAr: 'فراولة (توت أرضي)',
    nameFr: 'Fraises',
    nameEn: 'Strawberries',
    icon: '🍓',
    kc: 0.85,
    minMoisture: 60,
    maxMoisture: 75,
    rootDepthCm: 20,
    color: '#E11D48',
    bgLight: 'rgba(225, 29, 72, 0.12)',
    descAr: 'فاكهة حساسة تتطلب رياً منتظماً بالتنقيط تحت النشارة البلاستيكية لتفادي جفاف الجذور وتعفن الثمار.',
    descFr: 'Culture fruitière exigeant un arrosage régulier et précis sous paillage.',
    descEn: 'Delicate berries requiring precise drip irrigation under plastic mulch to prevent both drought stress and rot.',
  },
  watermelon: {
    id: 'watermelon',
    nameAr: 'دلاح (بطيخ أحمر)',
    nameFr: 'Pastèque',
    nameEn: 'Watermelon',
    icon: '🍉',
    kc: 1.00,
    minMoisture: 55,
    maxMoisture: 70,
    rootDepthCm: 50,
    color: '#16A34A',
    bgLight: 'rgba(22, 163, 74, 0.12)',
    descAr: 'فاكهة صيفية شعبية تتطلب رياً كافياً أثناء نمو الثمار، ثم خفض الري تدريجياً لتركيز الحلاوة.',
    descFr: 'Fruit estival exigeant une bonne gestion de l\'eau pour concentrer les sucres.',
    descEn: 'Popular summer melon needing adequate water during fruit sizing, tapered off before harvest to concentrate sugars.',
  },
  melon: {
    id: 'melon',
    nameAr: 'بطيخ أصفر (سويحلة)',
    nameFr: 'Melon',
    nameEn: 'Cantaloupe / Sweet Melon',
    icon: '🍈',
    kc: 0.95,
    minMoisture: 55,
    maxMoisture: 70,
    rootDepthCm: 45,
    color: '#CA8A04',
    bgLight: 'rgba(202, 138, 4, 0.12)',
    descAr: 'يحتاج رياً مدروساً ومتوازناً لتفادي انفلاق القشرة وضمان حلاوة ممتازة.',
    descFr: 'Arrosage équilibré pour éviter l\'éclatement et optimiser la teneur en sucre.',
    descEn: 'Requires calibrated irrigation to avoid rind splitting and achieve optimal Brix sweetness levels.',
  },
  citrus: {
    id: 'citrus',
    nameAr: 'حوامض وبرتقال',
    nameFr: 'Agrumes & Oranges',
    nameEn: 'Citrus & Oranges',
    icon: '🍊',
    kc: 0.75,
    minMoisture: 45,
    maxMoisture: 65,
    rootDepthCm: 60,
    color: '#EA580C',
    bgLight: 'rgba(234, 88, 12, 0.12)',
    descAr: 'أشجار مثمرة مميزة لمنطقة سوس والبركان والغرب، تتطلب رياً بالتنقيط لإنتاج ثمار وافرة العصير.',
    descFr: 'Arbres fruitiers emblématiques du Souss et du Gharb, valorisant la micro-irrigation.',
    descEn: 'Key commercial crop across Souss, Berkane, and Gharb, requiring drip irrigation for juicy, export-grade fruit.',
  },
  zucchini: {
    id: 'zucchini',
    nameAr: 'قرع أخضر (كورجيت)',
    nameFr: 'Courgettes',
    nameEn: 'Zucchini / Courgettes',
    icon: '🥒',
    kc: 0.95,
    minMoisture: 55,
    maxMoisture: 70,
    rootDepthCm: 30,
    color: '#047857',
    bgLight: 'rgba(4, 120, 87, 0.12)',
    descAr: 'خضار سريعة النمو والإنتاجية، تحتاج رطوبة مستقرة لتفادي ذبول الأزهار وتشوه القرون.',
    descFr: 'Croissance rapide nécessitant un apport d\'eau constant pour éviter les déformations.',
    descEn: 'Fast-growing vegetable requiring stable soil moisture to protect blossoms and avoid crooked fruits.',
  },
};

export const DEFAULT_CROPS_LIST = Object.values(CROPS_CATALOGUE);

/**
 * Returns crop configuration by id with fallback
 */
export function getCropInfo(cropId) {
  if (!cropId) return CROPS_CATALOGUE.tomato;
  return CROPS_CATALOGUE[cropId] || CROPS_CATALOGUE.tomato;
}

/**
 * Helper to get localized crop name
 */
export function getCropName(crop, lang = 'ar') {
  if (!crop) return '';
  if (lang === 'ar') return crop.nameAr || crop.nameFr || crop.nameEn;
  if (lang === 'en') return crop.nameEn || crop.nameFr || crop.nameAr;
  return crop.nameFr || crop.nameEn || crop.nameAr;
}

/**
 * Helper to get localized crop agronomic description
 */
export function getCropDesc(crop, lang = 'ar') {
  if (!crop) return '';
  if (lang === 'ar') return crop.descAr || crop.descFr || crop.descEn;
  if (lang === 'en') return crop.descEn || crop.descFr || crop.descAr;
  return crop.descFr || crop.descEn || crop.descAr;
}

/**
 * Helper to get localized parcel/sub-parcel display title
 * Dynamically converts parcel names (like 'حوض البطاطس') into English / French
 */
export function getParcelDisplayName(parcel, lang = 'ar') {
  if (!parcel) return '';
  if (lang === 'en' && parcel.nameEn) return parcel.nameEn;
  if (lang === 'fr' && parcel.nameFr) return parcel.nameFr;
  if (lang === 'ar' && parcel.nameAr) return parcel.nameAr;

  const crop = getCropInfo(parcel.cropId);
  const cropName = getCropName(crop, lang);

  const rawName = String(parcel.name || '').trim();

  // If name matches default patterns or includes Arabic crop name, translate dynamically
  const isDefaultOrArabicPattern =
    !rawName ||
    rawName.startsWith('حوض') ||
    rawName.startsWith('Parcelle') ||
    rawName.endsWith('Parcel') ||
    rawName.includes('المربعات') ||
    rawName.includes('البطاطس') ||
    rawName.includes('مطيشة') ||
    rawName.includes('طماطم') ||
    rawName.includes('خيار') ||
    rawName.includes('فلفل') ||
    rawName.includes('بصل') ||
    rawName.includes('جزر');

  if (isDefaultOrArabicPattern) {
    if (lang === 'en') return `${cropName} Parcel`;
    if (lang === 'fr') return `Parcelle de ${cropName.toLowerCase()}`;
    return `حوض ${crop.nameAr || cropName}`;
  }

  return rawName;
}

/**
 * Helper to get localized farm display name
 */
export function getFarmDisplayName(farm, lang = 'ar') {
  if (!farm) return '';
  if (farm.id === 'CMC-FIELD-01' || farm.name === 'أرض التجربة النموذجية (الشتوكة)') {
    if (lang === 'en') return 'CMC Demo Field (Chtouka)';
    if (lang === 'fr') return 'Champ de démonstration CMC (Chtouka)';
    return 'أرض التجربة النموذجية (الشتوكة)';
  }
  if (lang === 'en' && farm.nameEn) return farm.nameEn;
  if (lang === 'fr' && farm.nameFr) return farm.nameFr;
  if (lang === 'ar' && farm.nameAr) return farm.nameAr;
  return farm.name || '';
}

