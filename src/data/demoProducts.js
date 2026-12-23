// ==========================================================================
// SAQYA — Agricultural Supplies & Equipment Catalogue
// Products with real webp imagery from AquaFarm, multi-lingual metadata & prices
// Fully localized: Arabic (AR), French (FR), English (EN)
// ==========================================================================

export const DEMO_PRODUCTS = [
  {
    id: 'PROD-001',
    nameAr: 'مستشعر رطوبة التربة الذكي',
    nameFr: 'Capteur d\'humidité du sol',
    nameEn: 'Smart Soil Moisture Sensor',
    category: 'sensors',
    descriptionAr: 'مستشعر رقمي عالي الدقة لقياس رطوبة التربة في الوقت الفعلي. متوافق مع نظام وروبوت سقيا.',
    descriptionFr: 'Capteur de mesure indicative et précise de l\'humidité du sol en temps réel. Compatible avec robot SAQYA.',
    descriptionEn: 'High-precision digital probe for real-time volumetric soil moisture telemetry. Fully compatible with SAQYA robotics.',
    price: 120,
    currency: 'MAD',
    image: '/shop/soil-moisture-sensor.webp',
    images: [
      '/shop/soil-moisture-sensor.webp',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 24,
    badgeAr: 'الأكثر مبيعاً بالمغرب',
    badgeFr: 'Top Vente Maroc',
    badgeEn: 'Best Seller Morocco',
    warrantyAr: 'ضمان المصنع سنتان',
    warrantyFr: 'Garantie 2 ans',
    warrantyEn: '2-Year Warranty',
    rating: 4.9,
    demo: true,
  },
  {
    id: 'PROD-002',
    nameAr: 'خرطوم الري بالتنقيط عالي الجودة',
    nameFr: 'Tuyau goutte-à-goutte professionnel',
    nameEn: 'Professional Drip Irrigation Hose',
    category: 'irrigation',
    descriptionAr: 'خرطوم ري بالتنقيط مرن ومتين مع نقاط تقطير مدمجة لتوزيع متجانس واقتصادي للماء في الحقل.',
    descriptionFr: 'Matériel d\'irrigation localisée avec goutteurs intégrés pour une économie maximale d\'eau.',
    descriptionEn: 'Flexible, UV-resistant drip lateral tubing with built-in pressure-compensating emitters for maximum water economy.',
    price: 65,
    currency: 'MAD',
    image: '/shop/drip-irrigation-hose.webp',
    images: [
      '/shop/drip-irrigation-hose.webp',
      'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 60,
    badgeAr: 'اقتصادي للماء 40%',
    badgeFr: 'Économie d\'eau 40%',
    badgeEn: '40% Water Savings',
    warrantyAr: 'مقاوم للشمس UV',
    warrantyFr: 'Résistant UV',
    warrantyEn: 'UV-Protected',
    rating: 4.8,
    demo: true,
  },
  {
    id: 'PROD-003',
    nameAr: 'مضخة مياه مدمجة للنماذج والمزارع',
    nameFr: 'Mini pompe à eau d\'irrigation',
    nameEn: 'Compact Irrigation Water Pump',
    category: 'irrigation',
    descriptionAr: 'مضخة كهربائية مدمجة عالية الكفاءة لأنظمة الري الدقيق والنماذج التجريبية بالضيعة.',
    descriptionFr: 'Pompe compacte pour prototypes, maquettes et régulation de pression en micro-irrigation.',
    descriptionEn: 'High-efficiency submersible compact 12V pump for precision micro-irrigation testbeds and field automation.',
    price: 180,
    currency: 'MAD',
    image: '/shop/mini-water-pump.webp',
    images: [
      '/shop/mini-water-pump.webp',
      'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581092162384-8987c1d64718?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 8,
    badgeAr: 'كمية محدودة',
    badgeFr: 'Stock Limité',
    badgeEn: 'Limited Stock',
    warrantyAr: 'ضمان سنة واحدة',
    warrantyFr: 'Garantie 1 an',
    warrantyEn: '1-Year Warranty',
    rating: 4.7,
    demo: true,
  },
  {
    id: 'PROD-004',
    nameAr: 'محراث مركب للجرار الفلاحي',
    nameFr: 'Cultivateur pour tracteur',
    nameEn: 'Tractor-Mounted Field Cultivator',
    category: 'machinery',
    descriptionAr: 'أداة احترافية تُركَّب على الجرار لتفتيت التربة وتهويتها وإزالة الأعشاب الضارة بين خطوط المحاصيل.',
    descriptionFr: 'Outil monté sur tracteur pour ameublir le sol, aérer la terre et désherber efficacement entre les rangs.',
    descriptionEn: 'Heavy-duty 3-point hitch cultivator for loosening soil, breaking crusts, and mechanical inter-row weeding.',
    price: 4500,
    currency: 'MAD',
    image: '/shop/tractor-cultivator.webp',
    images: [
      '/shop/tractor-cultivator.webp',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 3,
    badgeAr: 'توصيل مجاني للضيعة',
    badgeFr: 'Livraison gratuite ferme',
    badgeEn: 'Free Farm Delivery',
    warrantyAr: 'ضمان 3 سنوات',
    warrantyFr: 'Garantie 3 ans',
    warrantyEn: '3-Year Warranty',
    rating: 5.0,
    demo: true,
  },
  {
    id: 'PROD-005',
    nameAr: 'طقم أدوات البستنة والخدمة الميدانية',
    nameFr: 'Set complet d\'outils de jardin & ferme',
    nameEn: 'Complete Field & Garden Tool Set',
    category: 'tools',
    descriptionAr: 'طقم متكامل يتضمن مقصات تقليم ومجارف وشوكات متينة لصيانة القطع الفلاحية وفحص الجذور.',
    descriptionFr: 'Sécateurs, bêches, fourches et cultivateurs manuels pour l\'entretien rigoureux des parcelles.',
    descriptionEn: 'Ergonomic stainless-steel farm tool set including bypass pruners, trowels, weeding forks, and transplanting spades.',
    price: 250,
    currency: 'MAD',
    image: '/shop/garden-tools-set.webp',
    images: [
      '/shop/garden-tools-set.webp',
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617576683096-00fc8eecb3af?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 18,
    badgeAr: 'فولاذ مقاوم للصدأ',
    badgeFr: 'Acier Inoxydable',
    badgeEn: 'Stainless Steel',
    warrantyAr: 'ضمان سنتان',
    warrantyFr: 'Garantie 2 ans',
    warrantyEn: '2-Year Warranty',
    rating: 4.6,
    demo: true,
  },
  {
    id: 'PROD-006',
    nameAr: 'سماد محبب عضوي متكامل',
    nameFr: 'Engrais granulé de haute qualité',
    nameEn: 'Premium Granular NPK Fertilizer',
    category: 'fertilizers',
    descriptionAr: 'سماد محبب بطيء التحلل غني بالعناصر الأساسية (NPK) لتعزيز خصوبة التربة وتغذية المحاصيل.',
    descriptionFr: 'Engrais sous forme de granulés à diffusion progressive pour enrichir le sol selon la culture.',
    descriptionEn: 'Slow-release balanced granular formula enriched with micronutrients for root expansion and sustained soil fertility.',
    price: 280,
    currency: 'MAD',
    image: '/shop/granular-fertilizer.webp',
    images: [
      '/shop/granular-fertilizer.webp',
      'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 45,
    badgeAr: 'معتمد بيولوجي ONSSA',
    badgeFr: 'Certifié ONSSA',
    badgeEn: 'ONSSA Certified',
    warrantyAr: 'إنتاج محلي ممتاز',
    warrantyFr: 'Production Locale',
    warrantyEn: 'Local Production',
    rating: 4.8,
    demo: true,
  },
  {
    id: 'PROD-007',
    nameAr: 'سلفات الأمونيوم الفلاحي (أماسولف 50 كغ)',
    nameFr: 'Sulfate d\'ammonium (Amasulf) - 50 kg',
    nameEn: 'Ammonium Sulphate (Amasulf) - 50 kg',
    category: 'fertilizers',
    descriptionAr: 'سماد آزوتي (20.6٪) وكبريتي (23٪) في كيس أصلي 50 كغ لتحسين نمو النباتات وتوازن درجة حموضة التربة.',
    descriptionFr: 'Engrais azote (20,6 %) et soufre (23 %), sac grand format de 50 kg pour grande culture et arboriculture.',
    descriptionEn: 'Nitrogen (20.6%) & Sulfur (23%) fertilizer in heavy-duty 50 kg bag, ideal for alkaline soils and cereal topdressing.',
    price: 220,
    currency: 'MAD',
    image: '/shop/ammonium-sulphate-fertilizer.webp',
    images: [
      '/shop/ammonium-sulphate-fertilizer.webp',
      'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 30,
    badgeAr: 'كيس أصلي 50 كغ',
    badgeFr: 'Sac Original 50 kg',
    badgeEn: 'Original 50 kg Bag',
    warrantyAr: 'فعالية مثبتة',
    warrantyFr: 'Efficacité Prouvée',
    warrantyEn: 'Proven Efficacy',
    rating: 4.9,
    demo: true,
  },
  {
    id: 'PROD-008',
    nameAr: 'طقم تحكم وبرمجة ESP32 Wi-Fi للروبوت',
    nameFr: 'Kit électronique ESP32 IoT & Wi-Fi',
    nameEn: 'ESP32 IoT & Wi-Fi Robotics Controller Kit',
    category: 'sensors',
    descriptionAr: 'لوحة تجارب إلكترونية متطورة مجهزة بوحدة Wi-Fi وبلوتوث لربط المستشعرات بإنترنت الأشياء ونظام سقيا.',
    descriptionFr: 'Carte de prototypage et de télémétrie avec Wi-Fi et Bluetooth pour automatisation agricole.',
    descriptionEn: 'Industrial microcontroller development board featuring dual-core Wi-Fi/BLE for telemetry and sensor bus integration.',
    price: 95,
    currency: 'MAD',
    image: '/shop/soil-moisture-sensor.webp',
    images: [
      '/shop/soil-moisture-sensor.webp',
      'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 15,
    badgeAr: 'مطور لروبوت سقيا',
    badgeFr: 'Optimisé SAQYA',
    badgeEn: 'SAQYA Ready',
    warrantyAr: 'ضمان سنة واحدة',
    warrantyFr: 'Garantie 1 an',
    warrantyEn: '1-Year Warranty',
    rating: 4.7,
    demo: true,
  },
  {
    id: 'PROD-009',
    nameAr: 'مضخة مياه شمسية متطورة للآبار',
    nameFr: 'Système de pompage solaire agricole',
    nameEn: 'Solar-Powered Agricultural Water Pump',
    category: 'irrigation',
    descriptionAr: 'نظام ضخ مائي يعمل مباشرة بالطاقة الشمسية بدون وقود أو كهرباء، مثالي للضيعات والآبار المعزولة.',
    descriptionFr: 'Pompe solaire immergée idéale pour les exploitations éloignées du réseau électrique.',
    descriptionEn: 'Zero-fuel borehole solar pump kit designed for off-grid Moroccan farms, drip systems, and water storage basins.',
    price: 2200,
    currency: 'MAD',
    image: '/shop/mini-water-pump.webp',
    images: [
      '/shop/mini-water-pump.webp',
      'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508873696983-2df57046475a?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 4,
    badgeAr: 'طاقة شمسية 0 درهم وقود',
    badgeFr: 'Énergie Solaire 100%',
    badgeEn: '100% Solar Energy',
    warrantyAr: 'ضمان سنتان',
    warrantyFr: 'Garantie 2 ans',
    warrantyEn: '2-Year Warranty',
    rating: 4.9,
    demo: true,
  },
  {
    id: 'PROD-010',
    nameAr: 'بذور طماطم معتمدة ومقاومة للإجهاد المائي',
    nameFr: 'Semences certifiées de tomate résistante',
    nameEn: 'Certified Drought-Resistant Tomato Seeds',
    category: 'seeds',
    descriptionAr: 'بذور منتقاة ذات إنتاجية عالية ومقاومة للحرارة ونقص المياه بالمناطق شبه الجافة مثل سوس والحوز.',
    descriptionFr: 'Semences de tomate sélectionnées pour leur résistance à la sécheresse et haut rendement.',
    descriptionEn: 'F1 hybrid certified tomato seeds selected for thermal tolerance and high yield under semi-arid Moroccan conditions.',
    price: 85,
    currency: 'MAD',
    image: '/shop/granular-fertilizer.webp',
    images: [
      '/shop/granular-fertilizer.webp',
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    ],
    inStock: true,
    stockCount: 50,
    badgeAr: 'إنتاجية وفيرة',
    badgeFr: 'Haut Rendement',
    badgeEn: 'High Yield',
    warrantyAr: 'بذور هجينة F1',
    warrantyFr: 'Hybride F1',
    warrantyEn: 'Hybrid F1',
    rating: 4.8,
    demo: true,
  },
];

export const PRODUCT_CATEGORIES = [
  'irrigation',
  'sensors',
  'fertilizers',
  'machinery',
  'tools',
  'seeds',
];

export const PRODUCT_CATEGORIES_METADATA = [
  { id: 'all', nameAr: 'جميع الأصناف', nameFr: 'Tous les rayons', nameEn: 'All Categories' },
  { id: 'irrigation', nameAr: 'معدات السقي والري', nameFr: 'Irrigation & Arrosage', nameEn: 'Irrigation & Watering' },
  { id: 'sensors', nameAr: 'المستشعرات والإنترنت الفلاحي', nameFr: 'Capteurs & IoT Agricole', nameEn: 'Sensors & Smart IoT' },
  { id: 'fertilizers', nameAr: 'الأسمدة والمغذيات الطبيعية', nameFr: 'Engrais & Fertilisants', nameEn: 'Fertilizers & Nutrients' },
  { id: 'machinery', nameAr: 'الآليات ومعدات الجرار', nameFr: 'Machines & Tracteur', nameEn: 'Machinery & Tractor' },
  { id: 'tools', nameAr: 'أدوات الحقل واليد الفلاحية', nameFr: 'Outillage & Outils', nameEn: 'Field Tools & Hardware' },
  { id: 'seeds', nameAr: 'البذور والشتائل المعتمدة', nameFr: 'Semences & Plants', nameEn: 'Certified Seeds & Plants' },
];

export function getCategoryLabel(categoryId, lang = 'ar') {
  const l = (lang || 'ar').toLowerCase();
  const cat = PRODUCT_CATEGORIES_METADATA.find((c) => c.id === categoryId);
  if (!cat) return categoryId;
  if (l.startsWith('en')) return cat.nameEn;
  if (l.startsWith('fr')) return cat.nameFr;
  return cat.nameAr;
}

export function getProductName(product, lang = 'ar') {
  if (!product) return '';
  const l = (lang || 'ar').toLowerCase();
  if (l.startsWith('en')) return product.nameEn || product.nameFr || product.nameAr;
  if (l.startsWith('fr')) return product.nameFr || product.nameAr;
  return product.nameAr || product.nameFr;
}

export function getProductDesc(product, lang = 'ar') {
  if (!product) return '';
  const l = (lang || 'ar').toLowerCase();
  if (l.startsWith('en')) return product.descriptionEn || product.descriptionFr || product.descriptionAr;
  if (l.startsWith('fr')) return product.descriptionFr || product.descriptionAr;
  return product.descriptionAr || product.descriptionFr;
}

export function getProductBadge(product, lang = 'ar') {
  if (!product) return '';
  const l = (lang || 'ar').toLowerCase();
  if (l.startsWith('en')) return product.badgeEn || product.badgeFr || product.badgeAr;
  if (l.startsWith('fr')) return product.badgeFr || product.badgeAr;
  return product.badgeAr || product.badgeFr;
}

export function getProductWarranty(product, lang = 'ar') {
  if (!product) return '';
  const l = (lang || 'ar').toLowerCase();
  if (l.startsWith('en')) return product.warrantyEn || product.warrantyFr || product.warrantyAr;
  if (l.startsWith('fr')) return product.warrantyFr || product.warrantyAr;
  return product.warrantyAr || product.warrantyFr;
}

export function getProductImages(product) {
  if (!product) return ['/shop/soil-moisture-sensor.webp'];
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images;
  }
  if (product.image) {
    return [product.image];
  }
  return ['/shop/soil-moisture-sensor.webp'];
}
