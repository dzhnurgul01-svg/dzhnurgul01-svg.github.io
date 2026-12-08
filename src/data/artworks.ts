import {
  Artwork,
  ArtworkCategory,
  ArtworkColorFamily,
  ArtworkSizeBucket,
} from '../types/artwork';

export const ARTWORKS: Artwork[] = [
  {
    id: 1,
    slug: 'tuman-nad-khrebtom',
    title: 'Туман над хребтом',
    artist: 'Elvit Atelier',
    category: ArtworkCategory.LANDSCAPES,
    price: 54000,
    widthCm: 70,
    heightCm: 52,
    dimensions: '70 × 52 см',
    sizeBucket: ArtworkSizeBucket.LARGE,
    colorFamily: ArtworkColorFamily.FOREST,
    paletteHex: ['#364432', '#6F776B', '#D8D4C9'],
    technique: 'Многослойное мокрое и сухое валяние',
    techniqueShort: 'Мокрое и сухое валяние',
    materials: 'Неокрашенный новозеландский меринос (18 мкм), волокна тутового шёлка, кардочёс',
    frame: 'Массив натурального дуба, музейное антибликовое стекло',
    year: 2026,
    edition: 'Единственный экземпляр · 1/1',
    curatedPick: true,
    shortDescription:
      'Горные склоны в утренней дымке из тончайших слоёв мериносовой шерсти с фактурными мхами у подножия.',
    fullDescription:
      'Многоплановый рельефный пейзаж, созданный вручную путём послойного наложения полупрозрачной шерстяной вуали и объёмных волокон флиса. Светло-серый туман плавно растворяется в глубоких оттенках хвои и сланца, формируя ощущение тишины высокогорья.',
    careNote:
      'Защищена от пыли музейным стеклом с УФ-фильтром. Не требует влажной чистки.',
    imageUrl: '/src/assets/images/felt_mountain_mist_1796199938021.jpg',
    baseLikes: 48,
    inStock: true,
    craftHours: 42,
  },
  {
    id: 2,
    slug: 'tishina-formy-4',
    title: 'Тишина формы № 4',
    artist: 'Elvit Atelier',
    category: ArtworkCategory.ABSTRACT,
    price: 68000,
    widthCm: 60,
    heightCm: 80,
    dimensions: '60 × 80 см',
    sizeBucket: ArtworkSizeBucket.LARGE,
    colorFamily: ArtworkColorFamily.NEUTRAL,
    paletteHex: ['#E5DFD3', '#9D968B', '#2E2D2B'],
    technique: 'Архитектурный 3D-рельеф из плотного войлока',
    techniqueShort: '3D-рельеф из войлока',
    materials: 'Небелёный экрю и графитовый меринос, плотный ручной войлок 14 мм',
    frame: 'Глубокий теневой профиль из чернёного ясеня',
    year: 2026,
    edition: 'Коллекционная серия · 1/1',
    curatedPick: true,
    shortDescription:
      'Скульптурные топографические складки из плотного ручного войлока в монохромной палитре.',
    fullDescription:
      'Архитектурное панно с глубоким тактильным рельефом. Плавные линии вручную отформованы методом горячей усадки шерсти, создавая мягкую акустику и живую игру теней в зависимости от угла дневного или вечернего освещения.',
    careNote:
      'Открытая фактура. Рекомендуется деликатная сухая чистка мягкой щёткой раз в полгода.',
    imageUrl: '/src/assets/images/felt_abstract_relief_1796199935786.jpg',
    baseLikes: 63,
    inStock: true,
    craftHours: 56,
  },
  {
    id: 3,
    slug: 'sukhie-travy-i-lunariya',
    title: 'Сухие травы и лунария',
    artist: 'Elvit Atelier',
    category: ArtworkCategory.BOTANICAL,
    price: 38000,
    widthCm: 50,
    heightCm: 65,
    dimensions: '50 × 65 см',
    sizeBucket: ArtworkSizeBucket.MEDIUM,
    colorFamily: ArtworkColorFamily.FOREST,
    paletteHex: ['#8E9883', '#E4E0D4', '#4B473E'],
    technique: 'Шерстяная акварель и объёмная выкладка шёлком',
    techniqueShort: 'Шерстяная акварель, шёлк',
    materials: 'Тонкий меринос 16 мкм, волокна вискозы и натурального шёлка малбери',
    frame: 'Светлый выбеленный ясень, хлопковое паспарту',
    year: 2026,
    edition: 'Авторский оригинал · 1/1',
    curatedPick: false,
    shortDescription:
      'Ботанический этюд с серебристыми дисками лунарии и полевыми соцветиями в оттенках шалфея.',
    fullDescription:
      'Тончайшая ботаническая композиция, в которой матовость шерсти контрастирует с деликатным жемчужным блеском волокон шёлка. Каждый стебель и лепесток выложен пинцетом без использования клея и красок.',
    careNote:
      'Закрытое галерейное оформление под стеклом. Беречь от прямого попадания влаги.',
    imageUrl: '/src/assets/images/felt_botanical_meadow_1796199935023.jpg',
    baseLikes: 39,
    inStock: true,
    craftHours: 34,
  },
  {
    id: 4,
    slug: 'dyuny-u-zaliva',
    title: 'Дюны у залива',
    artist: 'Elvit Atelier',
    category: ArtworkCategory.LANDSCAPES,
    price: 44000,
    widthCm: 65,
    heightCm: 50,
    dimensions: '65 × 50 см',
    sizeBucket: ArtworkSizeBucket.MEDIUM,
    colorFamily: ArtworkColorFamily.SLATE,
    paletteHex: ['#5F768E', '#C8B89E', '#D9E0E6'],
    technique: 'Классическая шерстяная живопись с проработкой иглой',
    techniqueShort: 'Шерстяная живопись',
    materials: 'Гребенная лента мериноса, волокна льна, непряденая овечья шерсть',
    frame: 'Натуральный клён ручной шлифовки',
    year: 2026,
    edition: 'Единственный экземпляр · 1/1',
    curatedPick: false,
    shortDescription:
      'Северное побережье, прохладная вода залива и ветреные песчаные дюны с прибрежной травой.',
    fullDescription:
      'Воздушные слои серо-голубого неба и тёплого песка переплетаются, передавая движение морского бриза. Стебли прибрежной осоки закреплены тонкой иглой поверх мягкой подложки, придавая переднему плану живую глубину.',
    careNote:
      'Установлено просветлённое защитное стекло. Готова к подвесу.',
    imageUrl: '/src/assets/images/felt_coastal_dunes_1796199935480.jpg',
    baseLikes: 42,
    inStock: true,
    craftHours: 38,
  },
  {
    id: 5,
    slug: 'lesnaya-tishina',
    title: 'Лесная тишина',
    artist: 'Elvit Atelier',
    category: ArtworkCategory.WILDLIFE,
    price: 62000,
    widthCm: 58,
    heightCm: 46,
    dimensions: '58 × 46 см',
    sizeBucket: ArtworkSizeBucket.MEDIUM,
    colorFamily: ArtworkColorFamily.OCHRE,
    paletteHex: ['#6E5D47', '#C9B79B', '#232C28'],
    technique: 'Детализированное сухое валяние и скульптурная фактура',
    techniqueShort: 'Сухое валяние иглой',
    materials: 'Меринос 18 мкм, альпака, шёлковые нити, фактурные кудри уэнслидейл',
    frame: 'Тёмный мореный дуб с широким музейным паспарту',
    year: 2026,
    edition: 'Коллекционный экземпляр · 1/1',
    curatedPick: true,
    shortDescription:
      'Портрет неясыти на мшистой ветви в сумеречном лесу с ювелирной проработкой оперения.',
    fullDescription:
      'Каждое пёрышко и лист вываляны вручную тонкими обратными иглами на протяжении почти двух недель работы. Сочетание волокон альпаки и мериноса даёт естественную глубину взгляда и бархатистость сумеречной листвы.',
    careNote:
      'Музейное багетное оформление со стеклом. Паспорт подлинности с подписью мастера в комплекте.',
    imageUrl: '/src/assets/images/felt_owl_portrait_1796199936032.jpg',
    baseLikes: 71,
    inStock: true,
    craftHours: 64,
  },
  {
    id: 6,
    slug: 'severnoe-solntse',
    title: 'Северное солнце',
    artist: 'Elvit Atelier',
    category: ArtworkCategory.ABSTRACT,
    price: 29000,
    widthCm: 45,
    heightCm: 35,
    dimensions: '45 × 35 см',
    sizeBucket: ArtworkSizeBucket.SMALL,
    colorFamily: ArtworkColorFamily.OCHRE,
    paletteHex: ['#C6923A', '#3D464E', '#DFDAD0'],
    technique: 'Мокрое валяние и ручная стежка шёлковой нитью',
    techniqueShort: 'Мокрое валяние, шёлк',
    materials: 'Шерсть кардочёс охристо-медового и графитового тонов, нить тутового шёлка',
    frame: 'Тонкий профиль из американского ореха',
    year: 2026,
    edition: 'Камерная серия · 1/1',
    curatedPick: false,
    shortDescription:
      'Минималистичный горизонт с тёплым диском солнца и графичными лучами из шёлковой стёжки.',
    fullDescription:
      'Лаконичная интерьерная работа, вдохновлённая скандинавским текстильным модернизмом. Контраст плотного сланцевого войлока и тёплого золотистого солнца дополнен ручными шёлковыми стежками, создающими мягкое сияние.',
    careNote:
      'Покрыта защитным составом от выгорания. Можно размещать без стекла для сохранения прямого тактильного контакта.',
    imageUrl: '/src/assets/images/felt_nordic_sun_1796199936232.jpg',
    baseLikes: 35,
    inStock: true,
    craftHours: 24,
  },
];

export const CATEGORY_OPTIONS: ArtworkCategory[] = [
  ArtworkCategory.ALL,
  ArtworkCategory.LANDSCAPES,
  ArtworkCategory.ABSTRACT,
  ArtworkCategory.BOTANICAL,
  ArtworkCategory.WILDLIFE,
];

export const SIZE_OPTIONS: ArtworkSizeBucket[] = [
  ArtworkSizeBucket.ALL,
  ArtworkSizeBucket.SMALL,
  ArtworkSizeBucket.MEDIUM,
  ArtworkSizeBucket.LARGE,
];

export const COLOR_OPTIONS: {
  family: ArtworkColorFamily;
  swatch: string;
}[] = [
  { family: ArtworkColorFamily.ALL, swatch: 'linear-gradient(135deg, #E5DFD3 0%, #5F768E 50%, #364432 100%)' },
  { family: ArtworkColorFamily.NEUTRAL, swatch: '#DFD9CC' },
  { family: ArtworkColorFamily.FOREST, swatch: '#596B54' },
  { family: ArtworkColorFamily.SLATE, swatch: '#5E748B' },
  { family: ArtworkColorFamily.OCHRE, swatch: '#B88435' },
];

export const PRICE_MIN_LIMIT = 20000;
export const PRICE_MAX_LIMIT = 75000;
export const PRICE_STEP = 1000;
