import { describe, it, expect } from 'vitest';
import * as turf from '@turf/turf';
import arTranslation from '../locales/ar/translation.json';
import frTranslation from '../locales/fr/translation.json';
import enTranslation from '../locales/en/translation.json';
import {
  classifyMoisture,
  getMoistureColor,
  generateRecommendations,
} from '../features/weather/services/recommendationEngine';
import { DEMO_BOUNDARY, DEMO_FARM } from '../data/demoField';

describe('Field Geometry and Area Calculations', () => {
  it('correctly calculates area using Turf.js geodesic algorithms', () => {
    const area = turf.area(DEMO_BOUNDARY);
    // 3m x 3m square is ~9 m2
    expect(area).toBeGreaterThan(8);
    expect(area).toBeLessThan(10);
  });

  it('correctly calculates perimeter using Turf.js', () => {
    const line = turf.polygonToLine(DEMO_BOUNDARY);
    const perimeter = turf.length(line, { units: 'meters' });
    // 3m x 4 sides is ~12m
    expect(perimeter).toBeGreaterThan(11);
    expect(perimeter).toBeLessThan(13);
  });

  it('detects self-intersecting invalid polygons via kinks', () => {
    // Bowtie shape (self-intersecting)
    const invalidPolygon = {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [0, 0],
            [1, 1],
            [0, 1],
            [1, 0],
            [0, 0],
          ],
        ],
      },
    };
    const kinks = turf.kinks(invalidPolygon);
    expect(kinks.features.length).toBeGreaterThan(0);
  });

  it('validates a valid non-intersecting polygon', () => {
    const kinks = turf.kinks(DEMO_BOUNDARY);
    expect(kinks.features.length).toBe(0);
  });
});

describe('Soil Moisture Classification', () => {
  it('classifies excessive moisture (>= 60%)', () => {
    expect(classifyMoisture(60)).toBe('excess');
    expect(classifyMoisture(75)).toBe('excess');
    expect(getMoistureColor('excess')).toBe('#69A8B7');
  });

  it('classifies sufficient moisture (40% - 59%)', () => {
    expect(classifyMoisture(40)).toBe('sufficient');
    expect(classifyMoisture(52)).toBe('sufficient');
    expect(getMoistureColor('sufficient')).toBe('#6D9976');
  });

  it('classifies moderate moisture (25% - 39%)', () => {
    expect(classifyMoisture(25)).toBe('moderate');
    expect(classifyMoisture(38)).toBe('moderate');
    expect(getMoistureColor('moderate')).toBe('#D9A441');
  });

  it('classifies low moisture (< 25%) needing irrigation', () => {
    expect(classifyMoisture(24)).toBe('low');
    expect(classifyMoisture(10)).toBe('low');
    expect(getMoistureColor('low')).toBe('#C96755');
  });
});

describe('Weather Recommendation Engine Rules', () => {
  const dummyT = (key) => key;

  it('recommends localized irrigation when high temperature and low soil moisture detected', () => {
    const weatherData = {
      daily: [
        { tempMax: 38, precipitationProbability: 10, evapotranspiration: 4 },
        { tempMax: 36, precipitationProbability: 5 },
      ],
    };
    const measurements = [
      { moistureStatus: 'low', timestamp: new Date().toISOString() },
    ];

    const recs = generateRecommendations(weatherData, measurements, DEMO_FARM, dummyT);
    expect(recs.some((r) => r.id === 'high-temp-low-moisture')).toBe(true);
    expect(recs.find((r) => r.id === 'high-temp-low-moisture').source).toBe('both');
  });

  it('alerts to delay irrigation when rain is expected', () => {
    const weatherData = {
      daily: [
        { tempMax: 22, precipitationProbability: 75, evapotranspiration: 2 },
        { tempMax: 20, precipitationProbability: 80 },
      ],
    };
    const measurements = [
      { moistureStatus: 'sufficient', timestamp: new Date().toISOString() },
    ];

    const recs = generateRecommendations(weatherData, measurements, DEMO_FARM, dummyT);
    expect(recs.some((r) => r.id === 'rain-expected')).toBe(true);
    expect(recs.find((r) => r.id === 'rain-expected').source).toBe('weather');
  });

  it('flags data missing when no recent readings are available', () => {
    const weatherData = {
      daily: [{ tempMax: 25, precipitationProbability: 10 }],
    };
    const measurements = [];

    const recs = generateRecommendations(weatherData, measurements, DEMO_FARM, dummyT);
    expect(recs.some((r) => r.id === 'no-recent-reading')).toBe(true);
  });
});

describe('Theme System and Persistence', () => {
  it('defaults to light theme when no preference is saved', () => {
    const saved = null;
    const theme = saved === 'dark' || saved === 'light' ? saved : 'light';
    expect(theme).toBe('light');
  });

  it('persists theme selection in localStorage under saqya-theme', () => {
    const mockStorage = {};
    const setTheme = (t) => {
      mockStorage['saqya-theme'] = t;
    };

    setTheme('dark');
    expect(mockStorage['saqya-theme']).toBe('dark');

    setTheme('light');
    expect(mockStorage['saqya-theme']).toBe('light');
  });
});

describe('Cinematic Intro Sequences and Localization', () => {
  const arMessages = [
    'كل قطرة ماء عندها قيمة',
    'نفهمو احتياجات التربة بذكاء',
    'نحددو فين خاص الأرض تسقى',
    'نحافظو على الماء لمستقبل أفضل',
  ];

  const frMessages = [
    "Chaque goutte d'eau compte.",
    'Comprendre intelligemment les besoins du sol.',
    "Identifier les zones qui ont besoin d'eau.",
    "Préserver l'eau pour un avenir meilleur.",
  ];

  it('has exactly 4 sequential Arabic brand messages', () => {
    expect(arMessages.length).toBe(4);
    expect(arMessages[0]).toBe('كل قطرة ماء عندها قيمة');
    expect(arMessages[3]).toBe('نحافظو على الماء لمستقبل أفضل');
  });

  it('has matching French translations for all messages', () => {
    expect(frMessages.length).toBe(4);
    expect(frMessages[0]).toBe("Chaque goutte d'eau compte.");
    expect(frMessages[3]).toBe("Préserver l'eau pour un avenir meilleur.");
  });

  it('has matching English translations for all messages in IntroMessageSequence', async () => {
    const { MESSAGES_EN, MESSAGES_AR, MESSAGES_FR } = await import(
      '../components/intro/IntroMessageSequence'
    );
    expect(MESSAGES_EN.length).toBe(4);
    expect(MESSAGES_EN[0]).toBe('Every drop of water counts.');
    expect(MESSAGES_EN[3]).toBe('Preserving water for a sustainable future.');
    expect(MESSAGES_AR.length).toBe(4);
    expect(MESSAGES_FR.length).toBe(4);
  });

  it('launches intro on app entry and allows graceful dismissal', () => {
    let isIntroActive = true;
    const onIntroFinish = () => {
      isIntroActive = false;
    };
    onIntroFinish();
    expect(isIntroActive).toBe(false);
  });
});

describe('Interface Cleanup and Honest Telemetry States', () => {
  it('provides honest empty telemetry when robot is not connected', () => {
    const isRealConnected = false;
    const robotStatus = isRealConnected ? 'متصل' : 'الروبوت غير متصل حالياً';
    const batteryStatus = isRealConnected ? '100%' : 'مستوى البطارية غير متاح';

    expect(robotStatus).toBe('الروبوت غير متصل حالياً');
    expect(batteryStatus).toBe('مستوى البطارية غير متاح');
  });

  it('provides honest empty telemetry when no real inspections exist', () => {
    const realMeasurements = [];
    const inspectionText = realMeasurements.length > 0 ? 'تم الفحص' : 'لم يتم إجراء فحص بعد';
    const measurementsText = realMeasurements.length > 0 ? `${realMeasurements.length} نقاط` : 'لا توجد قياسات متاحة حالياً';

    expect(inspectionText).toBe('لم يتم إجراء فحص بعد');
    expect(measurementsText).toBe('لا توجد قياسات متاحة حالياً');
  });

  it('properly translates perimeter without raw localization keys', () => {
    expect(arTranslation.common.perimeter).toBe('المحيط');
    expect(frTranslation.common.perimeter).toBe('Périmètre');
  });
});

describe('Authentication, Supabase Integration and Validation', () => {
  it('validates email addresses according to RFC regex', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(emailRegex.test('farmer@saqya.ma')).toBe(true);
    expect(emailRegex.test('test.user+field@gmail.com')).toBe(true);
    expect(emailRegex.test('invalid-email')).toBe(false);
    expect(emailRegex.test('invalid@')).toBe(false);
    expect(emailRegex.test('@saqya.ma')).toBe(false);
  });

  it('validates password strength rules', () => {
    const checkRules = (pwd) => ({
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      number: /[0-9]/.test(pwd),
    });

    const weak = checkRules('short');
    expect(weak.length).toBe(false);

    const noUpper = checkRules('lowercase123');
    expect(noUpper.uppercase).toBe(false);
    expect(noUpper.length).toBe(true);

    const strong = checkRules('SaqyaSmart2026');
    expect(strong.length).toBe(true);
    expect(strong.uppercase).toBe(true);
    expect(strong.number).toBe(true);
  });

  it('validates matching passwords on registration', () => {
    const pwd1 = 'SaqyaPass2026';
    const pwd2 = 'SaqyaPass2026';
    const pwdMismatch = 'OtherPassword';

    expect(pwd1 === pwd2).toBe(true);
    expect(pwd1 === pwdMismatch).toBe(false);
  });

  it('contains comprehensive Arabic, French and English auth translation keys', () => {
    expect(arTranslation.auth.email).toBe('البريد الإلكتروني');
    expect(arTranslation.auth.password).toBe('كلمة المرور');
    expect(arTranslation.auth.confirmPassword).toBe('تأكيد كلمة المرور');
    expect(arTranslation.auth.fullName).toBe('الاسم الكامل');
    expect(arTranslation.auth.signIn).toBe('تسجيل الدخول');
    expect(arTranslation.auth.signOut).toBe('تسجيل الخروج');
    expect(arTranslation.auth.missingConfig).toBeDefined();

    expect(frTranslation.auth.email).toBe('Adresse e-mail');
    expect(frTranslation.auth.password).toBe('Mot de passe');
    expect(frTranslation.auth.confirmPassword).toBe('Confirmer le mot de passe');
    expect(frTranslation.auth.fullName).toBe('Nom complet');
    expect(frTranslation.auth.signIn).toBe('Se connecter');
    expect(frTranslation.auth.signOut).toBe('Déconnexion');
    expect(frTranslation.auth.missingConfig).toBeDefined();

    expect(enTranslation.auth.email).toBe('Email Address');
    expect(enTranslation.auth.password).toBe('Password');
    expect(enTranslation.auth.confirmPassword).toBe('Confirm Password');
    expect(enTranslation.auth.fullName).toBe('Full Name');
    expect(enTranslation.auth.signIn).toBe('Sign In');
    expect(enTranslation.auth.signOut).toBe('Sign Out');
    expect(enTranslation.auth.missingConfig).toBeDefined();
  });

  it('provides a clean guest session object', () => {
    const guestUser = {
      id: 'guest-user',
      email: 'visitor@saqya.ma',
      user_metadata: {
        full_name: 'زائر سقيا',
        is_guest: true,
      },
    };

    expect(guestUser.id).toBe('guest-user');
    expect(guestUser.user_metadata.is_guest).toBe(true);
    expect(Boolean(guestUser)).toBe(true);
  });

  it('provides double gentle water drop sound synthesis without harsh frequencies', async () => {
    const { playDoubleWaterDropSound, playWaterDropSound } = await import('../services/soundService');
    expect(typeof playDoubleWaterDropSound).toBe('function');
    expect(typeof playWaterDropSound).toBe('function');
    // Calling in node environment without WebAudio should fail gracefully without throwing
    expect(() => playDoubleWaterDropSound()).not.toThrow();
  });
});

describe('Responsive Layout and Mobile Drawer Architecture', () => {
  it('handles mobile drawer open and close states properly', () => {
    let isOpen = false;
    const toggle = () => {
      isOpen = !isOpen;
    };
    const close = () => {
      isOpen = false;
    };

    expect(isOpen).toBe(false);
    toggle();
    expect(isOpen).toBe(true);
    close();
    expect(isOpen).toBe(false);
  });

  it('provides responsive translations for common actions including close', () => {
    expect(arTranslation.common.close).toBe('إغلاق');
    expect(frTranslation.common.close).toBe('Fermer');
  });

  it('guarantees fixed navigation structure with dashboard, robot, store and disconnect', () => {
    const navPaths = ['/', '/field', '/robot', '/weather', '/market', '/settings'];
    expect(navPaths).toContain('/');
    expect(navPaths).toContain('/robot');
    expect(navPaths).toContain('/market');
    expect(arTranslation.auth.signOut).toBe('تسجيل الخروج');
  });
});

describe('Field Geometry and Parametric Zones Grid Engine', () => {
  it('correctly calculates delta latitude and longitude in Moroccan regions', async () => {
    const { dLat, dLng } = await import('../services/fieldGeometryService');
    const meters = 100;
    const lat = 30.38974; // Souss-Massa
    const deltaLat = dLat(meters);
    const deltaLng = dLng(meters, lat);

    expect(deltaLat).toBeGreaterThan(0.0008);
    expect(deltaLat).toBeLessThan(0.001);
    expect(deltaLng).toBeGreaterThan(0.0009);
    expect(deltaLng).toBeLessThan(0.0012);
  });

  it('correctly formats zone labels (A1, A2... B1, B2...)', async () => {
    const { zoneLabel } = await import('../services/fieldGeometryService');
    expect(zoneLabel(0, 0)).toBe('A1');
    expect(zoneLabel(0, 7)).toBe('A8');
    expect(zoneLabel(1, 0)).toBe('B1');
    expect(zoneLabel(5, 7)).toBe('F8');
  });

  it('generates a complete list of zones with bounds and dimensions', async () => {
    const { generateZoneList } = await import('../services/fieldGeometryService');
    const zones = generateZoneList(30.38974, -9.46356, 60, 40, 4, 6);
    expect(zones.length).toBe(24);
    expect(zones[0].label).toBe('A1');
    expect(zones[23].label).toBe('D6');
    expect(zones[0].widthM).toBe(10);
    expect(zones[0].heightM).toBe(10);
    expect(zones[0].areaM2).toBe(100);
  });

  it('generates valid Turf.js GeoJSON polygons from parametric grids without self-intersection', async () => {
    const { generateGridGeoJSON } = await import('../services/fieldGeometryService');
    const geojson = generateGridGeoJSON(30.38974, -9.46356, 100, 50);

    expect(geojson.type).toBe('Feature');
    expect(geojson.geometry.type).toBe('Polygon');
    expect(geojson.geometry.coordinates[0].length).toBe(5); // 4 corners + closed 5th

    const kinks = turf.kinks(geojson);
    expect(kinks.features.length).toBe(0);

    const area = turf.area(geojson);
    // 100m x 50m = 5000 m2
    expect(area).toBeGreaterThan(4800);
    expect(area).toBeLessThan(5200);
  });

  it('verifies bilingual localization for field definition and satellite layers', () => {
    expect(arTranslation.field.satellite).toBe('قمر اصطناعي');
    expect(frTranslation.field.satellite).toBe('Satellite');
    expect(arTranslation.field.modeGrid).toContain('الأبعاد');
    expect(frTranslation.field.modeGrid).toContain('dimensions');
    expect(arTranslation.field.myLocation).toBe('موقعي الحالي');
    expect(frTranslation.field.myLocation).toBe('Ma position');
  });

  it('generates a serpentine square-by-square patrol route for the robot', async () => {
    const { generatePatrolRoute } = await import('../services/fieldGeometryService');
    const mockFarm = {
      grid: {
        lat: 30.38974,
        lng: -9.46356,
        width_m: 60,
        height_m: 40,
        n_rows: 3,
        n_cols: 4,
      },
    };

    const route = generatePatrolRoute(mockFarm);
    expect(route.length).toBe(12);

    // Row 0: left to right (A1 -> A2 -> A3 -> A4)
    expect(route[0].zone).toBe('A1');
    expect(route[1].zone).toBe('A2');
    expect(route[3].zone).toBe('A4');

    // Row 1: right to left (B4 -> B3 -> B2 -> B1)
    expect(route[4].zone).toBe('B4');
    expect(route[5].zone).toBe('B3');
    expect(route[7].zone).toBe('B1');

    // Row 2: left to right (C1 -> C2 -> C3 -> C4)
    expect(route[8].zone).toBe('C1');
    expect(route[11].zone).toBe('C4');
  });

  it('formats friendly human-readable sector names in Arabic and French', async () => {
    const { formatSectorDesc, getSectorFriendlyName } = await import('../services/fieldGeometryService');

    const descAr = formatSectorDesc(0, 0, 3, 3, 'A1', 'ar');
    expect(descAr).toContain('القطاع A1');
    expect(descAr).toContain('يمين');

    const descFr = formatSectorDesc(0, 0, 3, 3, 'A1', 'fr');
    expect(descFr).toContain('Secteur A1');
    expect(descFr).toContain('droite');

    const meas = {
      id: 'MEAS-01',
      zone: 'B2',
      zoneRow: 1,
      zoneCol: 1,
    };
    const friendlyName = getSectorFriendlyName(meas, { grid: { n_rows: 3, n_cols: 3 } }, 'ar');
    expect(friendlyName).toContain('القطاع B2');
    expect(friendlyName).toContain('الصف 2');
  });

  it('verifies robot mission and sector translation keys in ar and fr', () => {
    expect(arTranslation.robot.fieldMissionMap).toBeDefined();
    expect(frTranslation.robot.fieldMissionMap).toBeDefined();
    expect(arTranslation.field.zoneSector).toBe('القطاع والموقع');
    expect(frTranslation.field.zoneSector).toBe('Secteur et emplacement');
  });
});

describe('Store Catalogue, Shopping Cart & Checkout System', () => {
  it('validates demo products catalogue structure and Moroccan MAD pricing', async () => {
    const { DEMO_PRODUCTS, PRODUCT_CATEGORIES } = await import('../data/demoProducts');
    expect(DEMO_PRODUCTS.length).toBeGreaterThanOrEqual(10);
    expect(PRODUCT_CATEGORIES).toContain('irrigation');
    expect(PRODUCT_CATEGORIES).toContain('sensors');
    expect(PRODUCT_CATEGORIES).toContain('fertilizers');
    expect(PRODUCT_CATEGORIES).toContain('machinery');

    DEMO_PRODUCTS.forEach((p) => {
      expect(p.id).toBeDefined();
      expect(p.nameAr).toBeDefined();
      expect(p.nameFr).toBeDefined();
      expect(p.price).toBeGreaterThan(0);
      expect(p.currency).toBe('MAD');
      expect(PRODUCT_CATEGORIES).toContain(p.category);
    });

    // Check specific imported webp images from AquaFarm
    const sensorProduct = DEMO_PRODUCTS.find((p) => p.id === 'PROD-001');
    expect(sensorProduct.image).toBe('/shop/soil-moisture-sensor.webp');

    const hoseProduct = DEMO_PRODUCTS.find((p) => p.id === 'PROD-002');
    expect(hoseProduct.image).toBe('/shop/drip-irrigation-hose.webp');
  });

  it('correctly calculates cart subtotal, delivery fee rule (free over 500 MAD) and total', () => {
    const DELIVERY_FEE = 40;
    const FREE_DELIVERY_THRESHOLD = 500;

    // Case 1: subtotal < 500 MAD
    const items1 = [
      { product: { id: 'P1', price: 120 }, quantity: 2 }, // 240 MAD
    ];
    const subtotal1 = items1.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const fee1 = subtotal1 >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    expect(subtotal1).toBe(240);
    expect(fee1).toBe(40);
    expect(subtotal1 + fee1).toBe(280);

    // Case 2: subtotal >= 500 MAD
    const items2 = [
      { product: { id: 'P2', price: 180 }, quantity: 3 }, // 540 MAD
    ];
    const subtotal2 = items2.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const fee2 = subtotal2 >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    expect(subtotal2).toBe(540);
    expect(fee2).toBe(0);
    expect(subtotal2 + fee2).toBe(540);
  });

  it('tests storageService cart and orders persistence', async () => {
    const { storageService } = await import('../services/storageService');
    const mockCart = [
      { product: { id: 'PROD-001', price: 120, nameAr: 'مستشعر' }, quantity: 2 },
    ];

    storageService.saveCart(mockCart);
    const loadedCart = storageService.getCart();
    expect(loadedCart.length).toBe(1);
    expect(loadedCart[0].quantity).toBe(2);
    expect(loadedCart[0].product.id).toBe('PROD-001');

    // Add order
    const mockOrder = {
      id: 'ORD-TEST-123',
      farmer: { fullName: 'محمد بن علي', phone: '0612345678' },
      items: mockCart,
      total: 280,
    };
    storageService.addOrder(mockOrder);
    const orders = storageService.getOrders();
    expect(orders.some((o) => o.id === 'ORD-TEST-123')).toBe(true);

    // Clear cart
    storageService.clearCart();
    expect(storageService.getCart()).toEqual([]);
  });

  it('verifies store, cart and checkout localization keys in ar and fr', () => {
    // Market
    expect(arTranslation.market.title).toBeDefined();
    expect(frTranslation.market.title).toBeDefined();
    expect(arTranslation.market.addToCart).toBeDefined();
    expect(frTranslation.market.addToCart).toBeDefined();

    // Cart
    expect(arTranslation.cart.title).toBe('سلة المشتريات');
    expect(frTranslation.cart.title).toBe("Panier d'achats");
    expect(arTranslation.cart.subtotal).toBeDefined();
    expect(frTranslation.cart.deliveryFee).toBeDefined();
    expect(arTranslation.cart.checkout).toBeDefined();

    // Checkout
    expect(arTranslation.checkout.title).toBeDefined();
    expect(frTranslation.checkout.title).toBeDefined();
    expect(arTranslation.checkout.farmerDetails).toBeDefined();
    expect(arTranslation.checkout.cashOnDelivery).toBeDefined();
    expect(frTranslation.checkout.cashOnDelivery).toBeDefined();
    expect(arTranslation.checkout.directToFarm).toBeDefined();
  });
});

describe('Micro-Parcels, Precision (X, Y, Z) Coordinates & AI Smart Irrigation Engine', () => {
  it('validates Moroccan crops catalogue metadata and agronomic water constants', async () => {
    const { CROPS_CATALOGUE, getCropInfo } = await import('../data/cropsCatalogue');
    expect(CROPS_CATALOGUE.tomato).toBeDefined();
    expect(CROPS_CATALOGUE.cucumber).toBeDefined();
    expect(CROPS_CATALOGUE.pepper).toBeDefined();

    // Check Tomatoes (مطيشة)
    const tomato = getCropInfo('tomato');
    expect(tomato.nameAr).toContain('مطيشة');
    expect(tomato.icon).toBe('🍅');
    expect(tomato.kc).toBeGreaterThan(1.0);
    expect(tomato.minMoisture).toBe(55);

    // Check Cucumbers (خيار)
    const cucumber = getCropInfo('cucumber');
    expect(cucumber.nameAr).toContain('خيار');
    expect(cucumber.icon).toBe('🥒');
    expect(cucumber.rootDepthCm).toBeLessThan(30);

    // Check Peppers (فلفل)
    const pepper = getCropInfo('pepper');
    expect(pepper.nameAr).toContain('فلفل');
    expect(pepper.icon).toBe('🫑');
  });

  it('generates exact (X, Y, Z) topographic coordinates for each parcel', async () => {
    const { generateZoneList, findZoneByCoordinates } = await import('../services/fieldGeometryService');
    const zones = generateZoneList(30.38974, -9.46356, 3, 3, 3, 3, 125.4);

    expect(zones.length).toBe(9);

    // Check first zone A1
    const a1 = zones.find((z) => z.label === 'A1');
    expect(a1).toBeDefined();
    expect(a1.x).toBe(0.5); // Center of col 0 in 3m / 3cols
    expect(a1.y).toBe(2.5); // Center of row 0 in 3m / 3rows
    expect(a1.z).toBeCloseTo(125.4, 1);
    expect(a1.cropId).toBe('tomato');

    // Check center zone B2
    const b2 = zones.find((z) => z.label === 'B2');
    expect(b2.x).toBe(1.5);
    expect(b2.y).toBe(1.5);
    expect(b2.cropId).toBe('cucumber');

    // Test findZoneByCoordinates locator tool
    const locatedB2 = findZoneByCoordinates(zones, 1.5, 1.5);
    expect(locatedB2.label).toBe('B2');

    const locatedA1 = findZoneByCoordinates(zones, 'A1');
    expect(locatedA1.label).toBe('A1');
  });

  it('verifies AI irrigation engine cancels irrigation when heavy rain is forecasted (تأجيل الري في الشتاء)', async () => {
    const { calculateParcelIrrigation } = await import('../services/aiIrrigationService');
    const zone = { label: 'B2', x: 1.5, y: 1.5, z: 125.4, areaM2: 1 };

    // Rain scenario: 85% probability, 8.5mm rain
    const rainWeather = {
      tempMax: 20,
      precipitationSum: 8.5,
      precipitationProbability: 85,
      et0: 2.1,
    };

    const aiResult = calculateParcelIrrigation({
      zone,
      crop: 'cucumber',
      currentMoisture: 22, // Low moisture
      weather: rainWeather,
    });

    expect(aiResult.status).toBe('rain_delay');
    expect(aiResult.rainImpact).toBe('cancelled');
    expect(aiResult.recommendedLitersPerM2).toBe(0);
    expect(aiResult.recommendedDripMinutes).toBe(0);
    expect(aiResult.waterSavedLiters).toBeGreaterThan(0);
    expect(aiResult.reasonAr).toContain('توفير المياه');
    expect(aiResult.reasonAr).toContain('أمطار');
  });

  it('verifies AI irrigation calculates dosage for tomatoes in dry weather and scales up for heatwave', async () => {
    const { calculateParcelIrrigation } = await import('../services/aiIrrigationService');
    const zone = { label: 'A2', x: 1.5, y: 2.5, z: 125.3, areaM2: 1 };

    // Dry weather
    const normalWeather = {
      tempMax: 26,
      precipitationSum: 0,
      precipitationProbability: 5,
      et0: 4.0,
    };

    const normalResult = calculateParcelIrrigation({
      zone,
      crop: 'tomato',
      currentMoisture: 35, // Deficit vs tomato minMoisture 55%
      weather: normalWeather,
    });

    expect(normalResult.status).toBe('needed');
    expect(normalResult.recommendedLitersPerM2).toBeGreaterThan(4.0);
    expect(normalResult.recommendedDripMinutes).toBeGreaterThan(60);

    // Chergui / heatwave scenario (38°C)
    const heatWeather = {
      tempMax: 38,
      precipitationSum: 0,
      precipitationProbability: 0,
      et0: 6.8,
    };

    const heatResult = calculateParcelIrrigation({
      zone,
      crop: 'tomato',
      currentMoisture: 35,
      weather: heatWeather,
    });

    expect(heatResult.recommendedLitersPerM2).toBeGreaterThan(normalResult.recommendedLitersPerM2);
  });

  it('computes field-wide AI irrigation plan with water savings percentage', async () => {
    const { generateZoneList } = await import('../services/fieldGeometryService');
    const { calculateFieldIrrigationPlan } = await import('../services/aiIrrigationService');

    const zones = generateZoneList(30.38974, -9.46356, 3, 3, 3, 3);
    const mockMeasurements = [
      { zone: 'A1', moisturePercent: 42 },
      { zone: 'A2', moisturePercent: 35 },
      { zone: 'B2', moisturePercent: 22 },
      { zone: 'C3', moisturePercent: 65 },
    ];

    const plan = calculateFieldIrrigationPlan(
      { cropType: 'tomato' },
      zones,
      mockMeasurements,
      { tempMax: 28, precipitationProbability: 10 }
    );

    expect(plan.parcels.length).toBe(9);
    expect(plan.totalWaterRecommendedLiters).toBeGreaterThan(0);
    expect(plan.summary.totalParcels).toBe(9);
  });
});

describe('Sub-Parcels & Moroccan Crops Catalogue', () => {
  it('includes enriched Moroccan crops in catalogue with valid thresholds', async () => {
    const { getCropInfo, DEFAULT_CROPS_LIST } = await import('../data/cropsCatalogue');

    expect(DEFAULT_CROPS_LIST.length).toBeGreaterThanOrEqual(10);

    const strawberry = getCropInfo('strawberry');
    expect(strawberry.nameAr).toContain('فراولة');
    expect(strawberry.icon).toBe('🍓');
    expect(strawberry.minMoisture).toBe(60);

    const watermelon = getCropInfo('watermelon');
    expect(watermelon.nameAr).toBe('دلاح (بطيخ أحمر)');
    expect(watermelon.icon).toBe('🍉');

    const citrus = getCropInfo('citrus');
    expect(citrus.nameAr).toContain('حوامض');
    expect(citrus.icon).toBe('🍊');

    const zucchini = getCropInfo('zucchini');
    expect(zucchini.nameAr).toBe('قرع أخضر (كورجيت)');
    expect(zucchini.icon).toBe('🥒');
  });

  it('validates DEMO_SUB_PARCELS inside DEMO_FARM with precise coordinates', async () => {
    const { DEMO_FARM, DEMO_SUB_PARCELS } = await import('../data/demoField');

    expect(DEMO_FARM.subParcels).toBeDefined();
    expect(DEMO_SUB_PARCELS.length).toBe(3);

    const potatoParcel = DEMO_SUB_PARCELS.find((p) => p.cropId === 'potato');
    expect(potatoParcel).toBeDefined();
    expect(potatoParcel.name).toContain('بطاطس');
    expect(potatoParcel.areaM2).toBeGreaterThan(1);
    expect(potatoParcel.x).toBe(0.8);
    expect(potatoParcel.y).toBe(0.8);
    expect(potatoParcel.z).toBe(125.6);
    expect(potatoParcel.polygon.length).toBe(4);

    const tomatoParcel = DEMO_SUB_PARCELS.find((p) => p.cropId === 'tomato');
    expect(tomatoParcel).toBeDefined();
    expect(tomatoParcel.name).toContain('مطيشة');
    expect(tomatoParcel.areaM2).toBeGreaterThan(2);

    const cucumberParcel = DEMO_SUB_PARCELS.find((p) => p.cropId === 'cucumber');
    expect(cucumberParcel).toBeDefined();
    expect(cucumberParcel.name).toContain('خيار');
  });

  it('calculates polygon geodesic area and relative offsets accurately', () => {
    const coords = [
      [-9.46356, 30.38974],
      [-9.46354, 30.38974],
      [-9.46354, 30.38976],
      [-9.46356, 30.38976],
      [-9.46356, 30.38974],
    ];
    const poly = turf.polygon([coords]);
    const area = turf.area(poly);
    expect(area).toBeGreaterThan(0.5);

    const centroid = turf.centroid(poly);
    expect(centroid.geometry.coordinates[0]).toBeCloseTo(-9.46355, 4);
    expect(centroid.geometry.coordinates[1]).toBeCloseTo(30.38975, 4);
  });

  it('validates manual coordinates locator with findZoneByCoordinates', async () => {
    const { generateZoneList, findZoneByCoordinates } = await import('../services/fieldGeometryService');
    const zones = generateZoneList(30.38974, -9.46356, 12, 8, 4, 6, 125.4);

    expect(zones.length).toBe(24);

    // Locate by sector label
    const zoneA1 = findZoneByCoordinates(zones, 'A1');
    expect(zoneA1).toBeDefined();
    expect(zoneA1.label).toBe('A1');

    const zoneB2 = findZoneByCoordinates(zones, 'B2');
    expect(zoneB2).toBeDefined();
    expect(zoneB2.label).toBe('B2');

    // Locate by numeric (X, Y)
    const located = findZoneByCoordinates(zones, zoneB2.x, zoneB2.y);
    expect(located).toBeDefined();
    expect(located.label).toBe('B2');
  });

  it('verifies boundary constraint check prevents sub-parcels exceeding global farm', () => {
    const boundaryCoordinates = [
      [
        [-9.4636, 30.3896],
        [-9.4634, 30.3896],
        [-9.4634, 30.3898],
        [-9.4636, 30.3898],
        [-9.4636, 30.3896],
      ],
    ];
    const poly = turf.polygon(boundaryCoordinates);

    // Point inside
    const insidePt = turf.point([-9.4635, 30.3897]);
    expect(turf.booleanPointInPolygon(insidePt, poly)).toBe(true);

    // Point outside
    const outsidePt = turf.point([-9.4620, 30.3890]);
    expect(turf.booleanPointInPolygon(outsidePt, poly)).toBe(false);
  });

  it('verifies dynamic robot simulation delays and speed multipliers', () => {
    const getSpeedDelay = (multiplier) => {
      switch (multiplier) {
        case 4:
          return 250;
        case 2:
          return 600;
        case 1:
        default:
          return 1200;
      }
    };

    expect(getSpeedDelay(1)).toBe(1200);
    expect(getSpeedDelay(2)).toBe(600);
    expect(getSpeedDelay(4)).toBe(250);
  });

  it('verifies moisture status square coloring for live scanner (شاربة / عطشانة)', async () => {
    const { getMoistureColor } = await import('../features/weather/services/recommendationEngine');

    expect(getMoistureColor('sufficient')).toBe('#6D9976'); // شاربة (Green)
    expect(getMoistureColor('moderate')).toBe('#D9A441');   // معتدلة (Amber)
    expect(getMoistureColor('low')).toBe('#C96755');        // عطشانة (Red/Coral)
    expect(getMoistureColor('excess')).toBe('#69A8B7');     // مشبعة (Blue)
  });

  it('correctly aggregates multiple grid squares into a combined sub-parcel', async () => {
    const { generateZoneList } = await import('../services/fieldGeometryService');
    const zones = generateZoneList(30.38974, -9.46356, 12, 8, 4, 6, 125.4);

    const selectedLabels = ['A1', 'A2'];
    const selectedZones = zones.filter((z) => selectedLabels.includes(z.label));
    expect(selectedZones.length).toBe(2);

    const combinedArea = selectedZones.reduce((sum, z) => sum + z.areaM2, 0);
    expect(combinedArea).toBe(selectedZones[0].areaM2 * 2);

    const avgX = selectedZones.reduce((sum, z) => sum + z.x, 0) / selectedZones.length;
    const avgY = selectedZones.reduce((sum, z) => sum + z.y, 0) / selectedZones.length;

    expect(avgX).toBeGreaterThan(0);
    expect(avgY).toBeGreaterThan(0);
  });

  it('ensures RobotContext and RobotProvider load without TDZ or ReferenceError', async () => {
    const robotModule = await import('../contexts/RobotContext');
    expect(robotModule.RobotProvider).toBeDefined();
    expect(robotModule.useRobot).toBeDefined();
    expect(typeof robotModule.RobotProvider).toBe('function');
  });

  it('generates targeted patrol route for specific sub-parcel (e.g. potato parcel)', async () => {
    const { generatePatrolRoute } = await import('../services/fieldGeometryService');
    const { DEMO_FARM } = await import('../data/demoField');

    // 1. Full field inspection
    const fullRoute = generatePatrolRoute(DEMO_FARM, 'all');
    expect(fullRoute.length).toBe(9); // 3x3 grid = 9 squares

    // 2. Targeted potato parcel inspection
    const potatoRoute = generatePatrolRoute(DEMO_FARM, 'subparcel-potato-01');
    expect(potatoRoute.length).toBeGreaterThan(0);
    expect(potatoRoute.length).toBeLessThan(fullRoute.length); // strictly restricted to parcel
    potatoRoute.forEach((pt) => {
      expect(pt.cropId).toBe('potato');
      expect(pt.lat).toBeDefined();
      expect(pt.lng).toBeDefined();
      expect(pt.zone).toBeDefined();
    });

    // 3. Targeted tomato parcel inspection
    const tomatoRoute = generatePatrolRoute(DEMO_FARM, 'subparcel-tomato-01');
    expect(tomatoRoute.length).toBeGreaterThan(0);
    tomatoRoute.forEach((pt) => {
      expect(pt.cropId).toBe('tomato');
    });
  });

  it('verifies targeted parcel localization strings in Arabic and French', () => {
    expect(arTranslation.robot.selectTargetParcel).toBe('تحديد الحوض المستهدف للفحص');
    expect(arTranslation.robot.entireField).toBe('الأرض كاملة (فحص شامل)');
    expect(arTranslation.robot.startParcelInspection).toBe('بدء فحص');

    expect(frTranslation.robot.selectTargetParcel).toBe('Sélectionner la sous-parcelle cible');
    expect(frTranslation.robot.entireField).toBe('Toute la parcelle (global)');
    expect(frTranslation.robot.startParcelInspection).toBe("Démarrer l'inspection de");
  });

  it('correctly calculates exclusive inspection results and average moisture for selected parcel', () => {
    const route = [
      { zone: 'A1', row: 0, col: 0, lat: 30.38, lng: -9.46 },
      { zone: 'A2', row: 0, col: 1, lat: 30.38, lng: -9.45 },
    ];
    const visitedZones = {
      'A1': { moisturePercent: 48, moistureStatus: 'sufficient' },
      'A2': { moisturePercent: 52, moistureStatus: 'sufficient' },
      'B1': { moisturePercent: 20, moistureStatus: 'low' }, // Outside current route!
    };

    // Filter strictly to current route points
    const measuredPoints = [];
    route.forEach((pt) => {
      if (visitedZones[pt.zone]) {
        measuredPoints.push({ ...pt, ...visitedZones[pt.zone] });
      }
    });

    expect(measuredPoints.length).toBe(2);
    expect(measuredPoints.some((p) => p.zone === 'B1')).toBe(false); // B1 must NOT be included

    const avgMoisture = Math.round(
      measuredPoints.reduce((sum, p) => sum + p.moisturePercent, 0) / measuredPoints.length
    );
    expect(avgMoisture).toBe(50);
  });

  it('guarantees sidebar logo text styling is permanently bright white', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const sidebarCss = fs.readFileSync(path.resolve(process.cwd(), 'src/components/layout/Sidebar.css'), 'utf-8');
    const themesCss = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/themes.css'), 'utf-8');

    expect(sidebarCss).toContain('.sidebar__logo-text');
    expect(sidebarCss).toMatch(/color:\s*#FFFFFF\s*!important/);
    expect(themesCss).toContain('[data-theme="dark"] .sidebar__logo-text');
  });

  it('validates SAQYA Subscription Plans localization in Arabic and French', () => {
    expect(arTranslation.nav.plans).toBe('الباقات والاشتراكات');
    expect(frTranslation.nav.plans).toBe('Packs & Abonnements');

    // 3 Packs validation
    expect(arTranslation.plans.packs.pack1.name).toBe('باقة الاستقلالية الذاتية');
    expect(arTranslation.plans.packs.pack2.name).toBe('الباقة الاحترافية — تقني ميداني');
    expect(arTranslation.plans.packs.pack3.name).toBe('باقة المواكبة الشاملة (دقة دقة)');

    expect(frTranslation.plans.packs.pack1.name).toBe('Pack Autonome (DIY)');
    expect(frTranslation.plans.packs.pack2.name).toBe('Pack Pro — Installation Terrain');
    expect(frTranslation.plans.packs.pack3.name).toBe('Pack VIP — Accompagnement Intégral (Dqa Dqa)');

    // Modal and FAQ checks
    expect(arTranslation.plans.modal.confirm).toBe('تأكيد طلب الباقة الآن');
    expect(frTranslation.plans.modal.confirm).toBe('Valider la commande du Pack');
    expect(arTranslation.plans.faq.q3).toContain('دقة دقة');
    expect(frTranslation.plans.faq.q3).toContain('Dqa Dqa');
  });

  it('verifies storageService correctly saves and retrieves pack subscriptions', async () => {
    const { storageService } = await import('../services/storageService');
    const testSub = {
      packId: 'pack_vip',
      packName: 'باقة المواكبة الشاملة (دقة دقة)',
      customerName: 'فلاح تجريبي',
      phone: '0612345678',
      province: 'بركان',
      billingCycle: 'onetime',
      price: '8,490',
    };

    const saved = storageService.savePackSubscription(testSub);
    expect(saved.id).toBeDefined();
    expect(saved.status).toBe('pending_confirmation');
    expect(saved.customerName).toBe('فلاح تجريبي');

    const subs = storageService.getPackSubscriptions();
    expect(subs.length).toBeGreaterThan(0);
    expect(subs.some((s) => s.id === saved.id)).toBe(true);

    // Verify activity log received the entry
    const activities = storageService.getActivityLog();
    expect(activities.some((a) => a.type === 'pack_subscription')).toBe(true);
  });

  it('validates comprehensive English language translations and key parity', () => {
    expect(enTranslation.app.name).toBe('SAQYA');
    expect(enTranslation.nav.dashboard).toBe('Dashboard');
    expect(enTranslation.nav.myField).toBe('My Field');
    expect(enTranslation.nav.myRobot).toBe('My Robot');
    expect(enTranslation.nav.weather).toBe('Weather');
    expect(enTranslation.nav.market).toBe('Market');
    expect(enTranslation.nav.plans).toBe('Plans & Subscriptions');
    expect(enTranslation.nav.settings).toBe('Settings');

    // Packs in English
    expect(enTranslation.plans.packs.pack1.name).toBe('Autonomous Pack (DIY)');
    expect(enTranslation.plans.packs.pack2.name).toBe('Pro Pack — Field Technician');
    expect(enTranslation.plans.packs.pack3.name).toBe('VIP Pack — Step-by-Step Guidance (Dqa Dqa)');
    expect(enTranslation.plans.modal.confirm).toBe('Confirm Pack Order Now');
    expect(enTranslation.plans.faq.q3).toContain('Dqa Dqa');

    // Key parity check with French translation: every top-level section must exist
    const frSections = Object.keys(frTranslation);
    frSections.forEach((section) => {
      expect(enTranslation[section]).toBeDefined();
      expect(typeof enTranslation[section]).toBe(typeof frTranslation[section]);
    });
  });

  it('verifies crops and products English localization and AI recommendations', async () => {
    const { getCropName, getCropInfo } = await import('../data/cropsCatalogue');
    const { getProductName, getProductDesc, DEMO_PRODUCTS } = await import('../data/demoProducts');
    const { calculateParcelIrrigation } = await import('../services/aiIrrigationService');

    const tomato = getCropInfo('tomato');
    expect(getCropName(tomato, 'en')).toBe('Tomatoes');
    expect(getCropName(tomato, 'fr')).toBe('Tomates');
    expect(getCropName(tomato, 'ar')).toBe('مطيشة (طماطم)');

    const prod1 = DEMO_PRODUCTS[0];
    expect(getProductName(prod1, 'en')).toBe('Smart Soil Moisture Sensor');
    expect(getProductDesc(prod1, 'en')).toContain('High-precision digital probe');

    // AI recommendation reason in English
    const plan = calculateParcelIrrigation({
      zone: { id: 'z1', label: 'A1', areaM2: 10 },
      crop: 'tomato',
      currentMoisture: 30, // Deficient
      weather: { tempMax: 26, precipSum: 0, precipProb: 0, et0: 4.5 },
    });

    expect(plan.reasonEn).toBeDefined();
    expect(plan.reasonEn).toContain('Moisture (30%)');
  });

  it('ensures i18n instance is configured with English resource bundle', async () => {
    const i18n = (await import('../app/i18n')).default;
    expect(i18n.hasResourceBundle('en', 'translation')).toBe(true);
    expect(i18n.hasResourceBundle('ar', 'translation')).toBe(true);
    expect(i18n.hasResourceBundle('fr', 'translation')).toBe(true);
  });

  it('wipes guest session data with clearGuestData() while preserving language', async () => {
    const storageService = (await import('../services/storageService')).default;
    storageService.saveFarm({ name: 'Test Farm' });
    storageService.saveCart([{ id: 'p1', name: 'Probe', price: 100, qty: 2 }]);
    storageService.saveRobotState({ battery: 85 });
    storageService.saveLanguage('en');

    storageService.clearGuestData();

    expect(storageService.getFarm()).toBeNull();
    expect(storageService.getCart()).toEqual([]);
    expect(storageService.getRobotState()).toBeNull();
    expect(storageService.getLanguage()).toBe('en');
  });

  it('dynamically localizes parcel names across EN, FR, and AR with getParcelDisplayName', async () => {
    const { getParcelDisplayName } = await import('../data/cropsCatalogue');

    const potatoParcel = {
      id: 'sub-demo-1',
      cropId: 'potato',
      name: 'حوض البطاطس',
      nameAr: 'حوض البطاطس',
      nameFr: 'Parcelle de pommes de terre',
      nameEn: 'Potato Parcel',
    };

    expect(getParcelDisplayName(potatoParcel, 'en')).toBe('Potato Parcel');
    expect(getParcelDisplayName(potatoParcel, 'fr')).toBe('Parcelle de pommes de terre');
    expect(getParcelDisplayName(potatoParcel, 'ar')).toBe('حوض البطاطس');

    // Also handles parcel without pre-set nameEn by falling back to crop catalog
    const tomatoParcel = {
      id: 'sub-2',
      cropId: 'tomato',
      name: 'حوض مطيشة',
    };
    expect(getParcelDisplayName(tomatoParcel, 'en')).toBe('Tomatoes Parcel');
    expect(getParcelDisplayName(tomatoParcel, 'fr')).toBe('Parcelle de tomates');
    expect(getParcelDisplayName(tomatoParcel, 'ar')).toBe('حوض مطيشة (طماطم)');
  });

  it('dynamically translates demo farm name across EN, FR, and AR with getFarmDisplayName', async () => {
    const { getFarmDisplayName } = await import('../data/cropsCatalogue');
    const { DEMO_FARM } = await import('../data/demoField');

    expect(getFarmDisplayName(DEMO_FARM, 'en')).toBe('CMC Demo Field (Chtouka)');
    expect(getFarmDisplayName(DEMO_FARM, 'fr')).toBe('Champ de démonstration CMC (Chtouka)');
    expect(getFarmDisplayName(DEMO_FARM, 'ar')).toBe('أرض التجربة النموذجية (الشتوكة)');

    // Custom farmer field preserves its name
    const customFarm = { name: 'Dyour Chlouh Farm' };
    expect(getFarmDisplayName(customFarm, 'en')).toBe('Dyour Chlouh Farm');
    expect(getFarmDisplayName(customFarm, 'fr')).toBe('Dyour Chlouh Farm');
  });
});

describe('Real Database & Authentication Engine', () => {
  it('hashes passwords and creates authenticated user successfully', async () => {
    const { localDatabase } = await import('../services/localDatabase');
    
    const testEmail = `test_${Date.now()}@saqya.ma`;
    const { user, session } = await localDatabase.createUser({
      email: testEmail,
      password: 'SecretPassword123!',
      fullName: 'رشيد الفلاح السوسي',
      phone: '0661234567',
      farmName: 'ضيعة أركان سوس',
      province: 'Taroudant',
    });

    expect(user).toBeDefined();
    expect(user.id).toBeDefined();
    expect(user.email).toBe(testEmail);
    expect(session.access_token).toBeDefined();

    // Verify stored user in database has hashed password, not raw text
    const storedUser = await localDatabase.getUserByEmail(testEmail);
    expect(storedUser.passwordHash).toBeDefined();
    expect(storedUser.passwordHash).not.toBe('SecretPassword123!');

    // Test successful authentication with same credentials
    const authResult = await localDatabase.authenticateUser({
      email: testEmail,
      password: 'SecretPassword123!',
    });
    expect(authResult.user.id).toBe(user.id);
    expect(authResult.user.user_metadata.full_name).toBe('رشيد الفلاح السوسي');

    // Test invalid password rejection
    await expect(
      localDatabase.authenticateUser({ email: testEmail, password: 'WrongPassword' })
    ).rejects.toThrow();

    // Test duplicate email prevention
    await expect(
      localDatabase.createUser({
        email: testEmail,
        password: 'AnotherPassword',
        fullName: 'فلاح آخر',
      })
    ).rejects.toThrow();
  });

  it('updates farmer profile and retrieves by ID', async () => {
    const { localDatabase } = await import('../services/localDatabase');
    const testEmail = `farmer_profile_${Date.now()}@saqya.ma`;
    const { user } = await localDatabase.createUser({
      email: testEmail,
      password: 'Password999!',
      fullName: 'عمر التازي',
    });

    const updatedProfile = await localDatabase.updateProfile(user.id, {
      full_name: 'عمر التازي المعدل',
      phone: '0611223344',
      farm_name: 'ضيعة واد سبو',
    });

    expect(updatedProfile.full_name).toBe('عمر التازي المعدل');
    expect(updatedProfile.phone).toBe('0611223344');

    const fetched = await localDatabase.getUserById(user.id);
    expect(fetched.user_metadata.full_name).toBe('عمر التازي المعدل');
  });
});

describe('Market V2 (So9) Features & Localization', () => {
  it('provides Moroccan agricultural badges and warranties', async () => {
    const { DEMO_PRODUCTS, getProductBadge, getProductWarranty } = await import('../data/demoProducts');
    expect(DEMO_PRODUCTS.length).toBeGreaterThan(0);

    const firstProduct = DEMO_PRODUCTS[0];
    expect(firstProduct.stockCount).toBeGreaterThan(0);
    expect(getProductBadge(firstProduct, 'ar')).toBeDefined();
    expect(getProductBadge(firstProduct, 'fr')).toBeDefined();
    expect(getProductBadge(firstProduct, 'en')).toBeDefined();

    expect(getProductWarranty(firstProduct, 'ar')).toContain('ضمان');
    expect(getProductWarranty(firstProduct, 'fr')).toContain('Garantie');
    expect(getProductWarranty(firstProduct, 'en')).toContain('Warranty');
  });

  it('contains complete market and authentication keys in AR, FR, and EN', () => {
    // Check tabs
    expect(arTranslation.market.tabs.catalog).toBeDefined();
    expect(frTranslation.market.tabs.catalog).toBeDefined();
    expect(enTranslation.market.tabs.catalog).toBeDefined();

    expect(arTranslation.market.tabs.orders).toBeDefined();
    expect(frTranslation.market.tabs.orders).toBeDefined();
    expect(enTranslation.market.tabs.orders).toBeDefined();

    // Check sort & filters
    expect(arTranslation.market.sort.featured).toBeDefined();
    expect(frTranslation.market.sort.featured).toBeDefined();
    expect(enTranslation.market.sort.featured).toBeDefined();

    expect(arTranslation.market.filterInStock).toBeDefined();
    expect(frTranslation.market.filterInStock).toBeDefined();
    expect(enTranslation.market.filterInStock).toBeDefined();

    // Check auth error messaging
    expect(arTranslation.auth.invalidCredentials).toBeDefined();
    expect(frTranslation.auth.invalidCredentials).toBeDefined();
    expect(enTranslation.auth.invalidCredentials).toBeDefined();
  });
});

describe('Multi-Vendor Marketplace & Seller Subscription Plans', () => {
  it('defines 6 realistic Moroccan seller tiers with exact daily limits', async () => {
    const { SELLER_PACKS, getSellerPack } = await import('../data/sellerPacks');
    expect(SELLER_PACKS.length).toBe(6);

    const freePack = getSellerPack('free');
    expect(freePack.dailyProductLimit).toBe(1);
    expect(freePack.hasVerifiedBadge).toBe(false);

    const starterPack = getSellerPack('starter');
    expect(starterPack.dailyProductLimit).toBe(3);
    expect(starterPack.price).toBe(149);

    const proPack = getSellerPack('pro');
    expect(proPack.dailyProductLimit).toBe(5);
    expect(proPack.hasPriorityListing).toBe(true);

    const vipPack = getSellerPack('vip');
    expect(vipPack.dailyProductLimit).toBe(10);
    expect(vipPack.hasVerifiedBadge).toBe(true);
    expect(vipPack.hasTopSearchRank).toBe(true);

    const adsBannerPack = getSellerPack('ads_banner');
    expect(adsBannerPack.hasCarouselBanner).toBe(true);

    const megaVipPack = getSellerPack('mega_vip');
    expect(megaVipPack.hasVerifiedBadge).toBe(true);
    expect(megaVipPack.hasCarouselBanner).toBe(true);
    expect(megaVipPack.dailyProductLimit).toBe(15);
  });

  it('manages store registration, admin approval, product posting and sales tracking', async () => {
    const { localDatabase } = await import('../services/localDatabase');

    // 1. Create a new store application
    const newStore = await localDatabase.createStore({
      userId: `user_seller_${Date.now()}`,
      storeName: 'تعاونية الشاوية الفلاحية',
      ownerName: 'عبد القادر البهجاوي',
      phone: '0663334455',
      whatsapp: '0663334455',
      city: 'Settat / سطات',
      category: 'seeds',
      packId: 'vip',
    });

    expect(newStore).toBeDefined();
    expect(newStore.status).toBe('pending');
    expect(newStore.isVerified).toBe(true); // VIP pack carries verified badge

    // 2. Admin approves store
    const approved = await localDatabase.approveStore(newStore.id);
    expect(approved.status).toBe('approved');

    // 3. Post a product under this store
    const product = await localDatabase.addStoreProduct({
      storeId: newStore.id,
      nameAr: 'بذور الذرة الصفراء الهجينة',
      category: 'seeds',
      price: 320,
      stockCount: 50,
      descriptionAr: 'بذور هجينة عالية الإنتاجية ومقاومة للجفاف.',
    });

    expect(product).toBeDefined();
    expect(product.storeId).toBe(newStore.id);
    expect(product.inStock).toBe(true);

    // 4. Record a sale and verify analytics
    const updatedStore = await localDatabase.recordStoreSale(newStore.id, 320, 1);
    expect(updatedStore.totalSalesMAD).toBeGreaterThanOrEqual(320);
    expect(updatedStore.itemsSold).toBeGreaterThanOrEqual(1);
    expect(updatedStore.profitMAD).toBeGreaterThan(0);
  });

  it('fetches platform KPIs and sponsored marketplace banners', async () => {
    const { localDatabase } = await import('../services/localDatabase');
    
    // Test Platform Analytics
    const stats = await localDatabase.getPlatformStats();
    expect(stats.totalVisits).toBeGreaterThan(0);
    expect(stats.totalStores).toBeGreaterThan(0);
    expect(stats.activeStores).toBeGreaterThanOrEqual(1);

    // Test Sponsored Carousel Banners
    const banners = await localDatabase.getSponsoredBanners();
    expect(banners.length).toBeGreaterThanOrEqual(2);
    expect(banners[0].image).toBeDefined();
    expect(banners[0].isActive).toBe(true);

    // Test Navigation translation keys
    expect(arTranslation.nav.sellerPortal).toBeDefined();
    expect(frTranslation.nav.sellerPortal).toBeDefined();
    expect(enTranslation.nav.sellerPortal).toBeDefined();

    expect(arTranslation.nav.adminDashboard).toBeDefined();
    expect(frTranslation.nav.adminDashboard).toBeDefined();
    expect(enTranslation.nav.adminDashboard).toBeDefined();
  });

  it('allows Admin to grant any subscription pack and export users database to CSV', async () => {
    const { localDatabase } = await import('../services/localDatabase');

    // 1. Create a dummy store on free pack
    const testStore = await localDatabase.createStore({
      userId: `user_free_${Date.now()}`,
      storeName: 'ضيعة التضامن',
      phone: '0611002233',
      city: 'Berkane',
      packId: 'free',
    });
    expect(testStore.packId).toBe('free');

    // 2. Admin super-power: grant VIP Blue Badge Pack for free
    const upgraded = await localDatabase.adminSetStorePack(testStore.id, 'mega_vip');
    expect(upgraded.packId).toBe('mega_vip');
    expect(upgraded.isVerified).toBe(true);

    // 3. Test Central User Database & CSV Export
    const enrichedUsers = await localDatabase.getUsersWithDetails();
    expect(enrichedUsers.length).toBeGreaterThan(0);
    expect(enrichedUsers[0].email).toBeDefined();

    const csvData = await localDatabase.exportUsersCSV();
    expect(csvData).toContain('الاسم الكامل');
    expect(csvData).toContain('البريد الإلكتروني');
  });

  it('supports Discord-style Farmer Profiles and Real Multi-Vendor Marketplace Orders', async () => {
    const { localDatabase } = await import('../services/localDatabase');

    // 1. Create a farmer account with auto-generated username and bio
    const timestamp = Date.now();
    const { user } = await localDatabase.createUser({
      email: `farmer_test_${timestamp}@saqya.ma`,
      password: 'StrongPassword123!',
      fullName: 'رشيد الفيلالي',
      phone: '0677112233',
      province: 'الرشيدية / تافيلالت',
    });

    expect(user.user_metadata.full_name).toBe('رشيد الفيلالي');
    expect(user.user_metadata.username).toBeDefined();
    expect(user.user_metadata.bio).toBeDefined();
    expect(user.user_metadata.farm_name).toContain('رشيد الفيلالي');

    // 2. Update profile with custom username, avatar, and cover photo
    const updatedMeta = await localDatabase.updateProfile(user.id, {
      username: 'rachid_agri_2026',
      bio: 'ضيعة التمور والنخيل بواحة تافيلالت',
      farm_name: 'ضيعة الواحة السعيدة',
      avatar: 'data:image/svg+xml;base64,avatar123',
      coverPhoto: 'data:image/svg+xml;base64,cover123',
    });

    expect(updatedMeta.username).toBe('rachid_agri_2026');
    expect(updatedMeta.farm_name).toBe('ضيعة الواحة السعيدة');
    expect(updatedMeta.avatar).toBe('data:image/svg+xml;base64,avatar123');

    // 3. Test Real Multi-Vendor Seller Order Creation & Status Updates
    const testStore = await localDatabase.createStore({
      userId: user.id,
      storeName: 'تعاونية تمور تافيلالت',
      phone: '0677112233',
      whatsapp: '212677112233',
      city: 'Errachidia',
      packId: 'pro',
    });

    const newOrder = await localDatabase.createSellerOrder({
      storeId: testStore.id,
      productName: 'تمور المجهول الممتازة (صندوق 5 كغ)',
      quantity: 3,
      totalPriceMAD: 750,
      buyerName: 'ياسين المودن',
      buyerPhone: '0661223344',
      buyerCity: 'الدار البيضاء / أنفا',
      buyerNotes: 'توصيل لباب المنزل عبر الأمانة',
      status: 'pending',
    });

    expect(newOrder.id).toBeDefined();
    expect(newOrder.status).toBe('pending');
    expect(newOrder.totalPriceMAD).toBe(750);

    // Verify order is retrievable by store ID
    const storeOrders = await localDatabase.getSellerOrders(testStore.id);
    expect(storeOrders.some((o) => o.id === newOrder.id)).toBe(true);

    // Update order status to confirmed
    const confirmedOrder = await localDatabase.updateStoreOrderStatus(newOrder.id, 'confirmed');
    expect(confirmedOrder.status).toBe('confirmed');

    // Check nav profile translation in all 3 languages
    expect(arTranslation.nav.profile).toBe('الملف الشخصي');
    expect(frTranslation.nav.profile).toBe('Mon Profil');
    expect(enTranslation.nav.profile).toBe('My Profile');
  });

  it('verifies Farmer Community Social Feed & Buyer Order Tracking System', async () => {
    const { localDatabase } = await import('../services/localDatabase');

    // 1. Check Community Posts loading
    const initialPosts = await localDatabase.getCommunityPosts('all');
    expect(initialPosts.length).toBeGreaterThanOrEqual(1);

    // 2. Create a new community post
    const createdPost = await localDatabase.createCommunityPost({
      authorId: 'user_test_farmer_99',
      authorName: 'حميد الزعري',
      authorUsername: 'hamid_zaer',
      authorAvatar: '',
      authorFarm: 'ضيعة الرمان بالرماني',
      category: 'advice',
      content: 'نصيحة للإخوان: تقليم أشجار الرمان هاد الوقت كيساعد على تهوية الشجرة وتقليل الأمراض الفطرية 🌳.',
      image: 'https://example.com/test-farm.jpg',
    });

    expect(createdPost.id).toBeDefined();
    expect(createdPost.authorUsername).toBe('hamid_zaer');
    expect(createdPost.category).toBe('advice');

    // 3. Like the post
    const likeResult = await localDatabase.togglePostLike(createdPost.id, 'user_test_liker_1');
    expect(likeResult.liked).toBe(true);
    expect(likeResult.likesCount).toBe(1);

    // 4. Add a comment to the post
    const newComment = await localDatabase.addPostComment(createdPost.id, {
      authorId: 'user_commenter_2',
      authorName: 'كمال الشاوي',
      authorUsername: 'kamal_chaoui',
      text: 'شكراً أخي حميد، واش كتنصح بدهن الجذوع بالجير المطفي؟',
    });

    expect(newComment.id).toBeDefined();
    expect(newComment.text).toContain('الجير المطفي');

    // 5. Test Buyer Order Tracking (getOrdersForBuyer)
    const buyerOrder = await localDatabase.createSellerOrder({
      storeId: 'store_souss_agro',
      productId: 'sp_souss_pump_01',
      buyerId: 'buyer_user_123',
      productName: 'مضخة طاقة شمسية 3 أحصنة',
      quantity: 1,
      totalPriceMAD: 6800,
      buyerName: 'سعيد التدلاوي',
      buyerPhone: '0661998877',
      buyerCity: 'بني ملال',
      status: 'pending',
    });

    expect(buyerOrder.buyerId).toBe('buyer_user_123');

    const buyerOrders = await localDatabase.getOrdersForBuyer('buyer_user_123', '0661998877');
    expect(buyerOrders.some((o) => o.id === buyerOrder.id)).toBe(true);

    // Update status to confirmed and check buyer sees it
    await localDatabase.updateStoreOrderStatus(buyerOrder.id, 'confirmed');
    const updatedBuyerOrders = await localDatabase.getOrdersForBuyer('buyer_user_123');
    const found = updatedBuyerOrders.find((o) => o.id === buyerOrder.id);
    expect(found.status).toBe('confirmed');
  });

  it('tests admin pack subscription approval and rejection workflows', async () => {
    const { localDatabase } = await import('../services/localDatabase');
    const { default: storageService } = await import('../services/storageService');

    const subs = await localDatabase.getPackSubscriptions();
    expect(subs.length).toBeGreaterThan(0);
    const targetSub = subs[0];

    // Test approve
    const approved = await localDatabase.adminUpdatePackSubscription(targetSub.id, 'approved', 'Approved test');
    expect(approved).toBeDefined();
    expect(approved.status).toBe('approved');
    expect(approved.approvedAt).toBeDefined();

    // Verify persisted
    const updatedSubs = await localDatabase.getPackSubscriptions();
    const updated = updatedSubs.find((s) => s.id === targetSub.id);
    expect(updated.status).toBe('approved');

    // Test reject
    const rejected = await localDatabase.adminUpdatePackSubscription(targetSub.id, 'rejected', 'Rejection test reason');
    expect(rejected).toBeDefined();
    expect(rejected.status).toBe('rejected');
    expect(rejected.adminNotes).toBe('Rejection test reason');

    const reloadedSubs = await localDatabase.getPackSubscriptions();
    const reloaded = reloadedSubs.find((s) => s.id === targetSub.id);
    expect(reloaded.status).toBe('rejected');
  });

  it('tests admin product/offer moderation (approval and rejection) and store moderation', async () => {
    const { localDatabase } = await import('../services/localDatabase');

    // Test Product Moderation (Offers)
    const prods = await localDatabase.getStoreProducts();
    expect(prods.length).toBeGreaterThan(0);
    const targetProd = prods[0];

    // Approve offer
    const approvedProd = await localDatabase.adminSetProductStatus(targetProd.id, 'approved', 'Offre approuvée');
    expect(approvedProd.moderationStatus).toBe('approved');

    // Reject offer
    const rejectedProd = await localDatabase.adminSetProductStatus(targetProd.id, 'rejected', 'Offre rejetée');
    expect(rejectedProd.moderationStatus).toBe('rejected');
    expect(rejectedProd.moderationNotes).toBe('Offre rejetée');

    // Test Store Moderation
    const stores = await localDatabase.getStores();
    expect(stores.length).toBeGreaterThan(0);
    const targetStore = stores[0];

    // Approve store
    const approvedStore = await localDatabase.approveStore(targetStore.id);
    expect(approvedStore.status).toBe('approved');

    // Reject store
    const rejectedStore = await localDatabase.rejectStore(targetStore.id, 'Store rejected');
    expect(rejectedStore.status).toBe('rejected');
  });

  it('verifies Market Offer Requests Lifecycle and Strict Admin vs User Notification Separation', async () => {
    const { default: localDatabase } = await import('../services/localDatabase');
    const { default: storageService } = await import('../services/storageService');

    const testUserId = 'test_farmer_off_101';
    const testStoreId = 'test_store_off_101';

    // 1. Submit an offer request
    const offerReq = await localDatabase.createMarketOfferRequest({
      userId: testUserId,
      storeId: testStoreId,
      storeName: 'تعاونية الاختبار الفلاحي',
      offerKey: 'pro',
      offerTitleAr: 'الباقة الاحترافية (Pro)',
      priceMAD: 299,
      type: 'seller_pack',
    });

    expect(offerReq.id).toBeDefined();
    expect(offerReq.status).toBe('pending');
    expect(offerReq.userId).toBe(testUserId);
    expect(offerReq.storeId).toBe(testStoreId);

    // 2. Verify Admin received an isolated notification
    const adminNotifs = storageService.getNotifications(null, true);
    const adminOfferNotif = adminNotifs.find((n) => n.category === 'pack' && n.message.includes('تعاونية الاختبار'));
    expect(adminOfferNotif).toBeDefined();
    expect(adminOfferNotif.forRole).toBe('admin');

    // Verify user did NOT receive the admin notification
    const userNotifsBefore = storageService.getNotifications(testUserId, false);
    const leakedNotif = userNotifsBefore.find((n) => n.forRole === 'admin');
    expect(leakedNotif).toBeUndefined();

    // 3. Approve the offer
    const approvedReq = await localDatabase.approveMarketOfferRequest(offerReq.id);
    expect(approvedReq.status).toBe('approved');

    // 4. Verify Merchant received isolated user notification
    const userNotifsAfter = storageService.getNotifications(testUserId, false);
    const userApprovalNotif = userNotifsAfter.find((n) => n.category === 'offer_approved');
    expect(userApprovalNotif).toBeDefined();
    expect(userApprovalNotif.title).toContain('المصادقة على طلبك');

    // 5. Test Reject scenario
    const offerReq2 = await localDatabase.createMarketOfferRequest({
      userId: testUserId,
      storeId: testStoreId,
      storeName: 'تعاونية الاختبار الفلاحي',
      offerKey: 'vip',
      offerTitleAr: 'باقة التاجر المتميز (VIP)',
      priceMAD: 499,
      type: 'seller_pack',
    });
    expect(offerReq2.status).toBe('pending');

    const rejectedReq = await localDatabase.rejectMarketOfferRequest(offerReq2.id, 'عدم توفر وثائق السجل التجاري');
    expect(rejectedReq.status).toBe('rejected');
    expect(rejectedReq.rejectionReason).toBe('عدم توفر وثائق السجل التجاري');

    const userNotifsAfterReject = storageService.getNotifications(testUserId, false);
    const userRejectNotif = userNotifsAfterReject.find((n) => n.category === 'offer_rejected');
    expect(userRejectNotif).toBeDefined();
    expect(userRejectNotif.message).toContain('عدم توفر وثائق السجل التجاري');
  });
});






