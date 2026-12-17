/* База питания: продукты, ориентиры, источники и идеи приёмов пищи.
   Значения КБЖУ — средние справочные на 100 г съедобной части. */
(function () {
  'use strict';

  var SOURCES = [
    {
      id: 'usda',
      title: 'Dietary Guidelines for Americans, 2020–2025',
      publisher: 'USDA / HHS',
      year: 2020,
      url: 'https://www.dietaryguidelines.gov/',
      note: 'Ориентиры по калориям, белку, клетчатке, насыщенным жирам и натрию для взрослых.'
    },
    {
      id: 'issn-protein',
      title: 'International Society of Sports Nutrition Position Stand: protein and exercise',
      publisher: 'JISSN',
      year: 2017,
      url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8',
      note: 'Белок 1,4–2,0 г/кг в сутки для тренирующихся; распределение на 3–4 приёма.'
    },
    {
      id: 'issn-diet',
      title: 'International Society of Sports Nutrition Position Stand: diets and body composition',
      publisher: 'JISSN',
      year: 2017,
      url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0189-4',
      note: 'Дефицит/профицит калорий, темп изменения веса, сохранение мышц при снижении.'
    },
    {
      id: 'issn-creatine',
      title: 'International Society of Sports Nutrition Position Stand: creatine supplementation and exercise',
      publisher: 'JISSN',
      year: 2017,
      url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0178-7',
      note: 'Креатин моногидрат 3–5 г в сутки — изученная добавка для силы и массы.'
    },
    {
      id: 'mifflin',
      title: 'A new predictive equation for resting energy expenditure in healthy individuals',
      publisher: 'Am J Clin Nutr',
      year: 1990,
      url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
      note: 'Формула Миффлина–Сан Жеора для базового обмена веществ.'
    },
    {
      id: 'helms',
      title: 'Evidence-based recommendations for natural bodybuilding contest preparation',
      publisher: 'JISSN',
      year: 2014,
      url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4033492/',
      note: 'Практика снижения жира у тренирующихся: умеренный дефицит, высокий белок, силовые.'
    },
    {
      id: 'acsm',
      title: 'Nutrition and Athletic Performance',
      publisher: 'ACSM / AND / DC',
      year: 2016,
      url: 'https://pubmed.ncbi.nlm.nih.gov/26891166/',
      note: 'Углеводы до и после тренировки, гидратация, белок для восстановления.'
    }
  ];

  var FOODS = [
    { id: 'chicken-breast', name: 'Куриная грудка', group: 'Белок', kcal: 165, protein: 31, fat: 3.6, carbs: 0, fiber: 0, portion: 150, portionLabel: 'порция' },
    { id: 'turkey', name: 'Индейка, филе', group: 'Белок', kcal: 135, protein: 29, fat: 1.6, carbs: 0, fiber: 0, portion: 150, portionLabel: 'порция' },
    { id: 'beef', name: 'Говядина, нежирная', group: 'Белок', kcal: 187, protein: 26, fat: 9, carbs: 0, fiber: 0, portion: 150, portionLabel: 'порция' },
    { id: 'pork', name: 'Свинина, карбонад', group: 'Белок', kcal: 210, protein: 24, fat: 12, carbs: 0, fiber: 0, portion: 140, portionLabel: 'порция' },
    { id: 'salmon', name: 'Лосось', group: 'Белок', kcal: 208, protein: 20, fat: 13, carbs: 0, fiber: 0, portion: 150, portionLabel: 'порция' },
    { id: 'cod', name: 'Треска', group: 'Белок', kcal: 82, protein: 18, fat: 0.7, carbs: 0, fiber: 0, portion: 180, portionLabel: 'порция' },
    { id: 'tuna-can', name: 'Тунец в собственном соку', group: 'Белок', kcal: 116, protein: 26, fat: 1, carbs: 0, fiber: 0, portion: 120, portionLabel: 'банка' },
    { id: 'egg', name: 'Яйцо куриное', group: 'Белок', kcal: 143, protein: 13, fat: 10, carbs: 1.1, fiber: 0, portion: 55, portionLabel: 'шт.' },
    { id: 'egg-white', name: 'Яичный белок', group: 'Белок', kcal: 52, protein: 11, fat: 0.2, carbs: 0.7, fiber: 0, portion: 33, portionLabel: 'шт.' },
    { id: 'cottage', name: 'Творог 5%', group: 'Молочное', kcal: 121, protein: 17, fat: 5, carbs: 3, fiber: 0, portion: 150, portionLabel: 'порция' },
    { id: 'greek-yogurt', name: 'Греческий йогурт 2%', group: 'Молочное', kcal: 73, protein: 10, fat: 2, carbs: 4, fiber: 0, portion: 170, portionLabel: 'стакан' },
    { id: 'kefir', name: 'Кефир 2,5%', group: 'Молочное', kcal: 52, protein: 3, fat: 2.5, carbs: 4, fiber: 0, portion: 250, portionLabel: 'стакан' },
    { id: 'milk', name: 'Молоко 2,5%', group: 'Молочное', kcal: 52, protein: 3, fat: 2.5, carbs: 4.7, fiber: 0, portion: 250, portionLabel: 'стакан' },
    { id: 'cheese', name: 'Сыр твёрдый', group: 'Жиры', kcal: 364, protein: 25, fat: 29, carbs: 2, fiber: 0, portion: 30, portionLabel: 'ломтик' },
    { id: 'tofu', name: 'Тофу', group: 'Белок', kcal: 76, protein: 8, fat: 4.8, carbs: 1.9, fiber: 0.3, portion: 150, portionLabel: 'порция' },
    { id: 'whey', name: 'Сывороточный протеин', group: 'Белок', kcal: 380, protein: 78, fat: 5, carbs: 8, fiber: 0, portion: 30, portionLabel: 'порция' },
    { id: 'lentils', name: 'Чечевица, варёная', group: 'Белок', kcal: 116, protein: 9, fat: 0.4, carbs: 20, fiber: 8, portion: 200, portionLabel: 'порция' },
    { id: 'chickpeas', name: 'Нут, варёный', group: 'Белок', kcal: 164, protein: 9, fat: 2.6, carbs: 27, fiber: 8, portion: 180, portionLabel: 'порция' },
    { id: 'beans', name: 'Фасоль, варёная', group: 'Белок', kcal: 127, protein: 8.7, fat: 0.5, carbs: 23, fiber: 6, portion: 180, portionLabel: 'порция' },
    { id: 'buckwheat-dry', name: 'Гречка, сухая', group: 'Крупы', kcal: 343, protein: 13, fat: 3.4, carbs: 72, fiber: 10, portion: 80, portionLabel: 'порция' },
    { id: 'buckwheat', name: 'Гречка, варёная', group: 'Гарниры', kcal: 110, protein: 4, fat: 1, carbs: 21, fiber: 2.7, portion: 200, portionLabel: 'порция' },
    { id: 'rice-dry', name: 'Рис, сухой', group: 'Крупы', kcal: 360, protein: 7, fat: 0.7, carbs: 79, fiber: 1.3, portion: 80, portionLabel: 'порция' },
    { id: 'rice', name: 'Рис, варёный', group: 'Гарниры', kcal: 130, protein: 2.7, fat: 0.3, carbs: 28, fiber: 0.4, portion: 200, portionLabel: 'порция' },
    { id: 'oats', name: 'Овсяные хлопья', group: 'Крупы', kcal: 366, protein: 12, fat: 6, carbs: 62, fiber: 10, portion: 60, portionLabel: 'порция' },
    { id: 'oatmeal', name: 'Овсянка на воде, готовая', group: 'Гарниры', kcal: 88, protein: 3, fat: 1.5, carbs: 15, fiber: 2.5, portion: 250, portionLabel: 'порция' },
    { id: 'pasta-dry', name: 'Макароны, сухие', group: 'Крупы', kcal: 350, protein: 12, fat: 1.5, carbs: 70, fiber: 3, portion: 80, portionLabel: 'порция' },
    { id: 'pasta', name: 'Макароны, варёные', group: 'Гарниры', kcal: 131, protein: 5, fat: 1.1, carbs: 25, fiber: 1.8, portion: 220, portionLabel: 'порция' },
    { id: 'potato', name: 'Картофель, варёный', group: 'Гарниры', kcal: 82, protein: 2, fat: 0.4, carbs: 17, fiber: 2, portion: 200, portionLabel: 'порция' },
    { id: 'sweet-potato', name: 'Батат, запечённый', group: 'Гарниры', kcal: 90, protein: 2, fat: 0.2, carbs: 21, fiber: 3.3, portion: 200, portionLabel: 'порция' },
    { id: 'quinoa', name: 'Киноа, варёная', group: 'Гарниры', kcal: 120, protein: 4.4, fat: 1.9, carbs: 21, fiber: 2.8, portion: 200, portionLabel: 'порция' },
    { id: 'bulgur', name: 'Булгур, варёный', group: 'Гарниры', kcal: 83, protein: 3, fat: 0.2, carbs: 19, fiber: 4.5, portion: 200, portionLabel: 'порция' },
    { id: 'bread', name: 'Хлеб цельнозерновой', group: 'Углеводы', kcal: 247, protein: 13, fat: 3.4, carbs: 41, fiber: 7, portion: 35, portionLabel: 'ломтик' },
    { id: 'lavash', name: 'Лаваш тонкий', group: 'Углеводы', kcal: 275, protein: 9, fat: 1, carbs: 57, fiber: 2, portion: 60, portionLabel: 'лист' },
    { id: 'corn', name: 'Кукуруза, варёная', group: 'Гарниры', kcal: 96, protein: 3.4, fat: 1.5, carbs: 21, fiber: 2.4, portion: 150, portionLabel: 'порция' },
    { id: 'peas', name: 'Зелёный горошек', group: 'Овощи', kcal: 81, protein: 5, fat: 0.4, carbs: 14, fiber: 5, portion: 150, portionLabel: 'порция' },
    { id: 'olive-oil', name: 'Оливковое масло', group: 'Жиры', kcal: 884, protein: 0, fat: 100, carbs: 0, fiber: 0, portion: 10, portionLabel: 'ст. л.' },
    { id: 'butter', name: 'Сливочное масло', group: 'Жиры', kcal: 717, protein: 0.9, fat: 81, carbs: 0.1, fiber: 0, portion: 10, portionLabel: 'ч. л.' },
    { id: 'avocado', name: 'Авокадо', group: 'Жиры', kcal: 160, protein: 2, fat: 15, carbs: 9, fiber: 7, portion: 100, portionLabel: 'половина' },
    { id: 'almonds', name: 'Миндаль', group: 'Жиры', kcal: 579, protein: 21, fat: 50, carbs: 22, fiber: 12, portion: 30, portionLabel: 'горсть' },
    { id: 'walnuts', name: 'Грецкий орех', group: 'Жиры', kcal: 654, protein: 15, fat: 65, carbs: 14, fiber: 7, portion: 30, portionLabel: 'горсть' },
    { id: 'peanut-butter', name: 'Арахисовая паста', group: 'Жиры', kcal: 588, protein: 25, fat: 50, carbs: 20, fiber: 6, portion: 20, portionLabel: 'ст. л.' },
    { id: 'sunflower', name: 'Семечки подсолнечника', group: 'Жиры', kcal: 584, protein: 21, fat: 51, carbs: 20, fiber: 8.6, portion: 25, portionLabel: 'горсть' },
    { id: 'sour-cream', name: 'Сметана 15%', group: 'Молочное', kcal: 158, protein: 2.6, fat: 15, carbs: 3, fiber: 0, portion: 30, portionLabel: 'ст. л.' },
    { id: 'cucumber', name: 'Огурец', group: 'Овощи', kcal: 15, protein: 0.7, fat: 0.1, carbs: 3.6, fiber: 0.5, portion: 150, portionLabel: 'порция' },
    { id: 'tomato', name: 'Помидор', group: 'Овощи', kcal: 18, protein: 0.9, fat: 0.2, carbs: 3.9, fiber: 1.2, portion: 150, portionLabel: 'порция' },
    { id: 'broccoli', name: 'Брокколи', group: 'Овощи', kcal: 34, protein: 2.8, fat: 0.4, carbs: 7, fiber: 2.6, portion: 200, portionLabel: 'порция' },
    { id: 'spinach', name: 'Шпинат', group: 'Овощи', kcal: 23, protein: 2.9, fat: 0.4, carbs: 3.6, fiber: 2.2, portion: 100, portionLabel: 'порция' },
    { id: 'pepper', name: 'Перец болгарский', group: 'Овощи', kcal: 31, protein: 1, fat: 0.3, carbs: 6, fiber: 2.1, portion: 150, portionLabel: 'порция' },
    { id: 'cabbage', name: 'Капуста белокочанная', group: 'Овощи', kcal: 25, protein: 1.3, fat: 0.1, carbs: 5.8, fiber: 2.5, portion: 200, portionLabel: 'порция' },
    { id: 'carrot', name: 'Морковь', group: 'Овощи', kcal: 41, protein: 0.9, fat: 0.2, carbs: 9.6, fiber: 2.8, portion: 120, portionLabel: 'шт.' },
    { id: 'zucchini', name: 'Кабачок', group: 'Овощи', kcal: 17, protein: 1.2, fat: 0.3, carbs: 3.1, fiber: 1, portion: 200, portionLabel: 'порция' },
    { id: 'onion', name: 'Лук', group: 'Овощи', kcal: 40, protein: 1.1, fat: 0.1, carbs: 9.3, fiber: 1.7, portion: 80, portionLabel: 'шт.' },
    { id: 'mushrooms', name: 'Шампиньоны', group: 'Овощи', kcal: 22, protein: 3.1, fat: 0.3, carbs: 3.3, fiber: 1, portion: 150, portionLabel: 'порция' },
    { id: 'apple', name: 'Яблоко', group: 'Фрукты', kcal: 52, protein: 0.3, fat: 0.2, carbs: 14, fiber: 2.4, portion: 180, portionLabel: 'шт.' },
    { id: 'banana', name: 'Банан', group: 'Фрукты', kcal: 89, protein: 1.1, fat: 0.3, carbs: 23, fiber: 2.6, portion: 120, portionLabel: 'шт.' },
    { id: 'orange', name: 'Апельсин', group: 'Фрукты', kcal: 47, protein: 0.9, fat: 0.1, carbs: 12, fiber: 2.4, portion: 180, portionLabel: 'шт.' },
    { id: 'berries', name: 'Ягоды', group: 'Фрукты', kcal: 45, protein: 0.8, fat: 0.3, carbs: 10, fiber: 3, portion: 150, portionLabel: 'порция' },
    { id: 'pear', name: 'Груша', group: 'Фрукты', kcal: 57, protein: 0.4, fat: 0.1, carbs: 15, fiber: 3.1, portion: 170, portionLabel: 'шт.' },
    { id: 'kiwi', name: 'Киви', group: 'Фрукты', kcal: 61, protein: 1.1, fat: 0.5, carbs: 15, fiber: 3, portion: 100, portionLabel: 'шт.' },
    { id: 'dried-apricots', name: 'Курага', group: 'Фрукты', kcal: 241, protein: 3.4, fat: 0.5, carbs: 63, fiber: 7.3, portion: 30, portionLabel: 'горсть' },
    { id: 'honey', name: 'Мёд', group: 'Углеводы', kcal: 304, protein: 0.3, fat: 0, carbs: 82, fiber: 0, portion: 20, portionLabel: 'ч. л.' },
    { id: 'dark-chocolate', name: 'Тёмный шоколад 70%', group: 'Углеводы', kcal: 598, protein: 7.8, fat: 43, carbs: 46, fiber: 11, portion: 20, portionLabel: 'квадратик' }
  ];

  var GUIDES = [
    {
      id: 'calorie-balance',
      category: 'general',
      title: 'Калории решают направление',
      summary: 'Вес тела меняется от среднего баланса калорий, а не от одного продукта или времени еды.',
      facts: [
        'Дефицит калорий снижает вес, профицит повышает, примерное равенство удерживает. Разница в 300–500 ккал в день уже даёт заметный темп за месяц.',
        'Организм тратит энергию на базовый обмен, бытовую активность, тренировки и переваривание еды. Формула Миффлина–Сан Жеора даёт стартовую оценку, которую нужно проверить на практике за 2–3 недели.',
        'Резкое урезание калорий повышает риск потери мышц, срывов и ухудшения восстановления. Умеренный дефицит 10–20% обычно переносится лучше.'
      ],
      tips: [
        'Сравнивайте средний вес за неделю, а не цифру за один день.',
        'Если вес не меняется 2–3 недели, корректируйте калории на 5–10%, а не сразу на 500.'
      ],
      sourceIds: ['mifflin', 'issn-diet', 'usda']
    },
    {
      id: 'protein',
      category: 'general',
      title: 'Белок для мышц',
      summary: 'Тренирующимся ориентир 1,6–2,0 г белка на кг веса в сутки.',
      facts: [
        'Белок нужен для восстановления и роста мышц. Для большинства тренирующихся достаточно 1,6–2,0 г/кг в сутки; при снижении веса ближе к 2,0–2,4 г/кг помогает сохранять мышцы.',
        'Распределяйте белок на 3–4 приёма по 20–40 г: так организму проще использовать его в течение дня.',
        'Полноценные источники: яйца, мясо, рыба, молочные продукты, соя. Растительные сочетайте: бобовые + крупы.'
      ],
      tips: [
        'Начните с белка в каждом приёме пищи, затем добавьте овощи и углеводы.',
        'Протеиновый коктейль — удобный способ добрать 20–30 г белка, но не обязательный.'
      ],
      sourceIds: ['issn-protein', 'acsm']
    },
    {
      id: 'fats',
      category: 'general',
      title: 'Жиры и гормоны',
      summary: 'Жиры не ниже 0,8 г/кг: они нужны для гормонов, витаминов и сытости.',
      facts: [
        'Слишком низкий процент жиров в рационе может ухудшать самочувствие и восстановление. Ориентир — 20–30% калорий или не менее 0,8 г/кг.',
        'Старайтесь, чтобы большая часть жиров была ненасыщенной: рыба, орехи, авокадо, оливковое масло.',
        'Насыщенные жиры (сыр, сливочное масло, жирное мясо) не запрещены, но их лучше держать ниже 10% калорий.'
      ],
      tips: ['Добавляйте 1–2 порции жирной рыбы в неделю.', 'Орехи удобны, но калорийны: 30 г — уже 180–200 ккал.'],
      sourceIds: ['usda', 'acsm']
    },
    {
      id: 'carbs-fiber',
      category: 'general',
      title: 'Углеводы и клетчатка',
      summary: 'Углеводы — топливо для тренировок; клетчатка — для сытости и пищеварения.',
      facts: [
        'Углеводы поддерживают интенсивные тренировки и восстановление гликогена. Чем больше объём тренировок, тем выше потребность.',
        'Ориентир по клетчатке — около 14 г на 1000 ккал. Овощи, фрукты, бобовые и цельные крупы дают её вместе с витаминами.',
        'Простые углеводы уместны вокруг тренировки, но основу рациона лучше собирать из сложных источников.'
      ],
      tips: ['Половина тарелки — овощи и фрукты.', 'Перед тренировкой за 1–2 часа выберите крупу или хлеб + белок.'],
      sourceIds: ['usda', 'acsm']
    },
    {
      id: 'water',
      category: 'general',
      title: 'Вода и гидратация',
      summary: 'Ориентир 30–35 мл на кг веса, больше при потоотделении.',
      facts: [
        'Вода участвует в терморегуляции и работе мышц. Потеря даже 2% массы тела с потом может снизить работоспособность.',
        'Проверяйте цвет мочи и жажду. В жару и при длинных тренировках добавляйте электролиты.',
        'Кофе и чай в умеренных количествах учитываются в общей жидкости.'
      ],
      tips: ['Поставьте бутылку воды на видное место.', 'После тренировки добавьте 400–600 мл на каждый потерянный килограмм веса.'],
      sourceIds: ['acsm', 'usda']
    },
    {
      id: 'lose',
      category: 'lose',
      title: 'Похудение без потери мышц',
      summary: 'Умеренный дефицит, высокий белок и силовые тренировки сохраняют мышцы.',
      facts: [
        'Оптимальный темп — 0,5–1% массы тела в неделю. Более быстрый дефицит чаще приводит к потере мышц и срывам.',
        'Белок 2,0–2,4 г/кг, силовые тренировки и достаточный сон помогают сохранить мышцы.',
        'Не нужно исключать углеводы или жиры: важнее общий дефицит и качество рациона.'
      ],
      tips: [
        'Сначала добавьте объём еды с низкой калорийностью: овощи, белок, супы.',
        'Один запланированный приём любимой еды в неделю помогает придерживаться плана.'
      ],
      sourceIds: ['issn-diet', 'helms', 'issn-protein']
    },
    {
      id: 'gain',
      category: 'gain',
      title: 'Набор массы без лишнего жира',
      summary: 'Небольшой профицит 5–15% и силовой прогресс дают больше мышц, чем жира.',
      facts: [
        'Для роста мышц нужен профицит калорий и постепенное увеличение нагрузки. Слишком большой профицит ускоряет набор жира.',
        'Ориентир по прибавке — 0,25–0,5% массы тела в неделю. Новички могут расти быстрее, опытные — медленнее.',
        'Белок 1,6–2,2 г/кг, достаточно углеводов для тренировок и 7–9 часов сна.'
      ],
      tips: [
        'Добавьте 1–2 перекуса с белком и углеводами: йогурт с бананом, творог с мёдом, протеин с овсянкой.',
        'Если вес не растёт 2 недели, добавьте 100–200 ккал в день.'
      ],
      sourceIds: ['issn-diet', 'issn-protein', 'acsm']
    },
    {
      id: 'maintain',
      category: 'maintain',
      title: 'Удержание формы',
      summary: 'Стабильный вес, достаточный белок и регулярные тренировки.',
      facts: [
        'Поддержание — это не диета, а привычный рацион в пределах ±5% от расчётных калорий.',
        'Следите за белком, клетчаткой и разнообразием продуктов, а не за идеальной цифрой каждый день.',
        'Взвешивайтесь 2–3 раза в неделю и реагируйте на тренд, а не на колебания воды.'
      ],
      tips: ['Держите 2–3 базовых блюда, которые легко готовить.', 'Раз в неделю проверяйте, не смещается ли вес больше чем на 1 кг.'],
      sourceIds: ['usda', 'issn-protein']
    },
    {
      id: 'timing',
      category: 'general',
      title: 'Режим приёмов пищи',
      summary: '3–4 приёма пищи с белком и углеводами вокруг тренировки — удобная база.',
      facts: [
        'До тренировки за 1–2 часа: углеводы + умеренный белок, мало жира. Это даёт энергию без тяжести.',
        'После тренировки в течение пары часов: 20–40 г белка + углеводы. Общий дневной белок важнее точного тайминга.',
        'Поздний приём пищи сам по себе не «откладывается в жир»: важен суточный баланс. Но плотная еда перед сном может мешать сну.'
      ],
      tips: ['Если тренируетесь рано, лёгкий перекус за 30–60 минут лучше плотного завтрака.', 'Не тренируйтесь на голодный желудок, если от этого падает сила.'],
      sourceIds: ['acsm', 'issn-protein']
    },
    {
      id: 'creatine',
      category: 'general',
      title: 'Креатин: что известно',
      summary: 'Креатин моногидрат 3–5 г в сутки — изученная добавка для силы и массы.',
      facts: [
        'Креатин повышает работоспособность в коротких интенсивных усилиях и может увеличить прирост силы и массы в сочетании с тренировками.',
        'Обычная доза — 3–5 г моногидрата в сутки, время приёма не критично. Фаза загрузки не обязательна.',
        'Добавка может увеличить вес за счёт воды в мышцах. При болезнях почек проконсультируйтесь с врачом.'
      ],
      tips: ['Выбирайте простой креатин моногидрат без лишних компонентов.', 'Пейте достаточно воды.'],
      sourceIds: ['issn-creatine']
    },
    {
      id: 'tracking',
      category: 'general',
      title: 'Как вести дневник питания',
      summary: 'Записывайте 3–7 дней, чтобы увидеть реальную картину, а не идеальную.',
      facts: [
        'Точность до грамма не нужна. Оценивайте порции и основные источники калорий.',
        'Взвешивайтесь утром после туалета и до еды, затем сравнивайте среднее за неделю.',
        'Если день не получился, просто вернитесь к плану на следующий. Один день не решает исход.'
      ],
      tips: ['Начните с завтрака и перекусов — там чаще всего скрытые калории.', 'Используйте одинаковую посуду, чтобы проще оценивать порции.'],
      sourceIds: ['usda', 'issn-diet']
    }
  ];

  var MEAL_IDEAS = [
    {
      goal: 'lose',
      meals: [
        { meal: 'breakfast', title: 'Омлет с овощами', items: [{ food: 'egg', grams: 110 }, { food: 'egg-white', grams: 66 }, { food: 'tomato', grams: 120 }, { food: 'spinach', grams: 60 }, { food: 'bread', grams: 35 }] },
        { meal: 'lunch', title: 'Курица, гречка и салат', items: [{ food: 'chicken-breast', grams: 150 }, { food: 'buckwheat', grams: 180 }, { food: 'cucumber', grams: 150 }, { food: 'olive-oil', grams: 8 }] },
        { meal: 'dinner', title: 'Треска с овощами', items: [{ food: 'cod', grams: 180 }, { food: 'broccoli', grams: 200 }, { food: 'pepper', grams: 100 }, { food: 'olive-oil', grams: 8 }] },
        { meal: 'snack', title: 'Йогурт с ягодами', items: [{ food: 'greek-yogurt', grams: 170 }, { food: 'berries', grams: 120 }] }
      ]
    },
    {
      goal: 'gain',
      meals: [
        { meal: 'breakfast', title: 'Овсянка с бананом и орехами', items: [{ food: 'oats', grams: 70 }, { food: 'milk', grams: 250 }, { food: 'banana', grams: 120 }, { food: 'peanut-butter', grams: 20 }] },
        { meal: 'lunch', title: 'Говядина, рис и овощи', items: [{ food: 'beef', grams: 160 }, { food: 'rice', grams: 250 }, { food: 'broccoli', grams: 150 }, { food: 'olive-oil', grams: 10 }] },
        { meal: 'dinner', title: 'Лосось, картофель и салат', items: [{ food: 'salmon', grams: 150 }, { food: 'potato', grams: 250 }, { food: 'cabbage', grams: 150 }, { food: 'sour-cream', grams: 20 }] },
        { meal: 'snack', title: 'Творог с мёдом и курагой', items: [{ food: 'cottage', grams: 180 }, { food: 'honey', grams: 15 }, { food: 'dried-apricots', grams: 25 }] }
      ]
    },
    {
      goal: 'maintain',
      meals: [
        { meal: 'breakfast', title: 'Творог, ягоды и хлеб', items: [{ food: 'cottage', grams: 180 }, { food: 'berries', grams: 120 }, { food: 'bread', grams: 35 }] },
        { meal: 'lunch', title: 'Индейка с киноа', items: [{ food: 'turkey', grams: 150 }, { food: 'quinoa', grams: 200 }, { food: 'cucumber', grams: 150 }, { food: 'olive-oil', grams: 8 }] },
        { meal: 'dinner', title: 'Яичница с овощами', items: [{ food: 'egg', grams: 110 }, { food: 'tomato', grams: 150 }, { food: 'pepper', grams: 100 }, { food: 'cheese', grams: 25 }, { food: 'bread', grams: 35 }] },
        { meal: 'snack', title: 'Яблоко и миндаль', items: [{ food: 'apple', grams: 180 }, { food: 'almonds', grams: 25 }] }
      ]
    }
  ];

  window.NutritionData = {
    SOURCES: SOURCES,
    FOODS: FOODS,
    GUIDES: GUIDES,
    MEAL_IDEAS: MEAL_IDEAS,
    DISCLAIMER: 'Материалы носят справочный характер и не заменяют консультацию врача или диетолога. При заболеваниях, беременности, расстройствах пищевого поведения и приёме лекарств обсудите рацион со специалистом.'
  };
})();
