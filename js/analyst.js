/* ИИ-ассистент: онлайн-ответы, локальные рекомендации по принципам Джо Вейдера и офлайн-fallback */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  /* Бесплатные онлайн-провайдеры без API-ключей. Запрос уходит в волну 1 (AI Horde и GrexLabs
     параллельно); если оба не ответили — волна 2 (AI Horde Llama, GrexLabs Gemma и legacy Pollinations).
     Первый валидный ответ побеждает; при полном сбое показывается локальный ответ. */
  var ONLINE_PROVIDERS = [
    { id: 'horde-apertus', label: 'AI Horde', url: 'https://oai.aihorde.net/v1/chat/completions', model: 'koboldcpp/Apertus-v1.5-8B', wave: 1, timeout: 12000 },
    { id: 'grex-deepseek', label: 'GrexLabs', url: 'https://www.grexlabs.in/api/v1/chat/completions', model: 'deepseek/deepseek-v4:free', wave: 1, timeout: 12000 },
    { id: 'horde-llama', label: 'AI Horde', url: 'https://oai.aihorde.net/v1/chat/completions', model: 'koboldcpp/Llama-3.2-3B-Instruct', wave: 2, timeout: 10500 },
    { id: 'grex-gemma', label: 'GrexLabs', url: 'https://www.grexlabs.in/api/v1/chat/completions', model: 'google/gemma-4-31b-it:free', wave: 2, timeout: 10500 },
    { id: 'pollinations', label: 'Pollinations', url: 'https://text.pollinations.ai/openai', model: 'openai', wave: 2, timeout: 6000, legacy: true }
  ];
  var ONLINE_WAVE_TIMEOUT = [13000, 12000];
  var ONLINE_TIMEOUT = 13000;
  var ONLINE_MIN_LEN = 20;
  var OFFTOPIC_RE = /(?:^|[^а-я])(?:погод(?:а|ы|у|е|ой|ою|ные|ных|ная|ный|ное|ным|ными|ную|к)|политик[а-я]*|президент[а-я]*|новост(?:ь|и|ей|ям|ями|ях|ной|ные|ных|ная|ный|ное|ным|ными|ную)?|фильм[а-я]*|кино[а-я]*|сериал[а-я]*|музык[а-я]*|пес(?:н|ен)[а-я]*|видеоигр[а-я]*|компьютерн[а-я]* игр[а-я]*|автомобил[а-я]*|машин(?:а|ы|у|е|ой|ою|ами|ах|ку|ки|ок|ный|ные|ных|ная|ное|ную)?(?![а-я])|программирован[а-я]*|javascript|python|курс валют|выбор(?:ы|ов|ам|ами|ах)(?![а-я])|доллар[а-я]*|биткоин[а-я]*|криптовалют[а-я]*|путешеств[а-я]*|билет[а-я]*|отел(?:ь|я|ю|е|и|ей|ям|ями|ях|ьный|ьные|ьных|ьная|ьное|ьную)(?![а-я])|отношени[а-я]*|свидан[а-я]*|гороскоп[а-я]*|астролог[а-я]*|религи[а-я]*|анекдот[а-я]*|шут(?:к[а-я]*|и(?:ть|л|ла|ли|шь|те)|ят)(?![а-я]))/;
  var NUTRITION_RE = /(?:^|[^а-я])(?:калор[а-я]*|кбжу|бжу|белк[а-я]*|белок(?![а-я])|углевод[а-я]*|(?:не|обез)?жир[а-я]*|рацион[а-я]*|диет[а-я]*|питани[а-я]*|похуд[а-я]*|набор масс|набрать масс|сушк[а-я]*|протеин[а-я]*|креатин[а-я]*|добавк[а-я]*|витамин[а-я]*|минерал[а-я]*|(?:по)?завтрак[а-я]*|(?:по)?обед(?:а|у|ом|е|ы|ов|ать|ает|аем|ают|ал|ала|али)?(?![а-я])|(?:по)?ужин[а-я]*|перекус[а-я]*|съе(?:сть|ст|м|л|ла|ли|шь|дим|дите|дят)|пое(?:сть|ст|м|л|ла|ли|шь|дим|дите|дят)|ед(?:а|ы|е|ой|ою)(?![а-я])|(?:вкусн|полезн|люблю|обожаю|приготов|готовлю|хочу|можно|нельзя|какую|такую|эту|свою|мою|на|за|про|без|до|после)[а-я]* еду(?![а-я])|блюд[а-я]*|продукт(?:ы|ов|а|у|ом|е|ами|ах|ный|ные|ных|ная|ное|ную)?(?![а-я])|порци[а-я]*|аппетит[а-я]*|голод[а-я]*|метаболизм[а-я]*|калорийн[а-я]*|вод(?:а|ы|у|е|ой|ою)(?![а-я])|водн[а-я]*|водичк[а-я]*|(?:вы|по|про|за|до|пере|от|на|у)?пить(?![а-я])|питьев[а-я]*|напит(?:ок|ки|ков|ком|ке|ках|очек)(?![а-я])|жажд[а-я]*|омега[а-я]*|кальци(?:й|я|ю|ем|и)(?![а-я])|магни(?:й|я|ю|ем|и)(?![а-я])|цинк(?:а|у|ом|е)?(?![а-я])|прием пищи|приемы пищи|пищевар[а-я]*)/;
  var STRONG_NUTRITION_RE = /(?:^|[^а-я])(?:съе(?:сть|ст|м|л|ла|ли|шь|дим|дите|дят)|пое(?:сть|ст|м|л|ла|ли|шь|дим|дите|дят)|ед(?:а|ы|е|ой|ою)(?![а-я])|(?:вкусн|полезн|люблю|обожаю|приготов|готовлю|хочу|можно|нельзя|какую|такую|эту|свою|мою|на|за|про|без|до|после)[а-я]* еду(?![а-я])|блюд[а-я]*|продукт(?:ы|ов|а|у|ом|е|ами|ах|ный|ные|ных|ная|ное|ную)?(?![а-я])|порци[а-я]*|рацион[а-я]*|диет[а-я]*|питани[а-я]*|белк[а-я]*|белок(?![а-я])|калор[а-я]*|калорийн[а-я]*|кбжу|бжу|углевод[а-я]*|похуд[а-я]*|набрать масс|набор масс|сушк[а-я]*|протеин[а-я]*|креатин[а-я]*|добавк[а-я]*|витамин[а-я]*|минерал[а-я]*|(?:по)?завтрак[а-я]*|(?:по)?обед(?:а|у|ом|е|ы|ов|ать|ает|аем|ают|ал|ала|али)?(?![а-я])|(?:по)?ужин[а-я]*|перекус[а-я]*|вод(?:а|ы|у|е|ой|ою)(?![а-я])|(?:вы|по|про|за|до|пере|от|на|у)?пить(?![а-я])|питьев[а-я]*|напит(?:ок|ки|ков|ком|ке|ках|очек)(?![а-я])|жажд[а-я]*|аппетит[а-я]*|голод[а-я]*|метаболизм[а-я]*|омега[а-я]*|кальци(?:й|я|ю|ем|и)(?![а-я])|магни(?:й|я|ю|ем|и)(?![а-я])|цинк(?:а|у|ом|е)?(?![а-я])|прием пищи|приемы пищи|пищевар[а-я]*)/;
  var FITNESS_RE = /(?:спать|(?:^|[^а-я])(?:трениров[а-я]*|упражнен[а-я]*|(?:поднима|поднять|тягать|таскать)[а-я]* желез[а-я]*|качал[а-я]*|кач(?:ать|аю|аешь|ает|аем|аете|ают|ай|айте|ал|ала|али|ало|аться|аюсь|аешься|ается|аемся|аетесь|аются)(?![а-я])|фитнес[а-я]*|бодибилд[а-я]*|культуризм[а-я]*|спорт[а-я]*|мышц[а-я]*|мышечн[а-я]*|жим(?:а|у|ом|е|ы|ов|ам|ах)?(?![а-я])|присед[а-я]*|тяг[а-я]*|станов(?:ая|ую|ой|ые|ых|ым|ыми)|подтяг[а-я]*|подтян(?:уться|усь|улся|улась|улись|итесь|ись|ется|утся)(?![а-я])|отжиман[а-я]*|бицепс[а-я]*|трицепс[а-я]*|груд[а-я]*|спин[а-я]*|ног[а-я]*|плеч[а-я]*|дельт[а-я]*|пресс[а-я]*|корпус[а-я]*|ягодиц[а-я]*|квадрицепс[а-я]*|бедр[а-я]*|икр[а-я]*|подход[а-я]*|повтор[а-я]*|нагрузк[а-я]*|прогресс[а-я]*|отдых[а-я]*|отдохн[а-я]*|восстанов[а-я]*|разминк[а-я]*|растяжк[а-я]*|кардио[а-я]*|бег(?:а|у|ом|е|и|ать|аю|аешь|ает|аем|аете|ают|ал|ала|али|ав)?(?![а-я])|бегов[а-я]*|бежк[а-я]*|ходьб[а-я]*|шаг[а-я]*|сонн[а-я]*|сон(?![а-я])|крепатур[а-я]*|перетрен[а-я]*|бол(?:ь|и|ей|ит|ят|ьно|евой|евые|евых|ела|ел|ело|ели|еть|еет|еют)(?![а-я])|травм[а-я]*|сустав[а-я]*|поясниц[а-я]*|колен[а-я]*|вес(?:а|у|ом|е|ы|ов|ам|ами|ах)?(?![а-я])|весов[а-я]*|гантел[а-я]*|штанг[а-я]*|тренажер[а-я]*|планк(?:а|у|е|ой|и|ах)?(?![а-я])|выпад(?:ы|ов|а|у|ом|е|ами|ах)?(?![а-я])|зал(?:а|у|ом|е|ы|ов|ах)?(?![а-я])))/;

  function onlineEnabled() {
    var s = App.state && App.state.settings;
    return !s || s.onlineAssistant !== false;
  }

  function networkAvailable() {
    return typeof navigator === 'undefined' || navigator.onLine !== false;
  }

  function onlineStatus() {
    if (!onlineEnabled()) {
      return { label: 'локально', subtitle: 'Тренировки и восстановление · офлайн-база' };
    }
    if (!networkAvailable()) {
      return { label: 'офлайн', subtitle: 'Нет сети · отвечаю из локальной базы' };
    }
    return { label: 'онлайн', subtitle: 'Тренировки и восстановление · онлайн + офлайн-база' };
  }

  function isFitnessQuestion(text) {
    var qn = S.normalize(text);
    if (!qn) return false;
    if (OFFTOPIC_RE.test(qn) && !FITNESS_RE.test(qn)) return false;
    if (FITNESS_RE.test(qn)) return true;
    if (findExerciseInQuestion(text)) return true;
    if (groupForQuestion(qn)) return true;
    if (bestKB(text)) return true;
    var padded = ' ' + qn + ' ';
    return (S.CATALOG || []).some(function (cat) { return padded.indexOf(' ' + cat.norm + ' ') > -1; });
  }

  function wantsPersonalData(qn) {
    return /(мой|моя|мои|моего|прогресс|истори|динамик|результат|статистик|когда повыс|когда сниз|пора ли|сколько я|какой у меня|рабочий вес|в моем плане|в моём плане)/.test(qn);
  }

  function shouldAskOnline(text, local) {
    if (!onlineEnabled() || !networkAvailable()) return false;
    if (local && local.localOnly) return false;
    if (wantsPersonalData(S.normalize(text))) return false;
    return isFitnessQuestion(text);
  }

  var ORGANISM_RE = /(организм|самочувств|мой сон|как (у меня )?со сном|как я сплю|сколько я сплю|высыпаюсь|моя энерги|уровень моей энерги|моя крепатура|не восстанавливаюсь|не успеваю восстанавливаться|мо[её] восстановлен|восстановление организма|как (у меня )?с восстановлением|я перетренировал|вес тела|масса тела|мой вес|какой у меня вес|сколько я вешу|что с (моим )?весом|вес (стоит|не уходит|не меняется|растет|растёт|падает|снижается|уходит|прибавляется)|не уходит вес|мои взвешивания|взвешивания за|динамика веса|график веса|регресс|(отслежива|отслеживаешь|следишь|следите)[а-я ]*(организм|самочувств|сон|восстановлен|вес|прогресс|регресс|динамик))/;

  App.actions = App.actions || {};
  App.ui.analystChat = App.ui.analystChat || [];
  App.ui.analystCtx = App.ui.analystCtx || { topicId: null, exercise: null, lastQuestion: '' };
  App.ui.analystTyping = false;
  App.ui.mythOpen = App.ui.mythOpen || [];

  /* ------------------------------------------------------------------ */
  /* База знаний                                                         */
  /* ------------------------------------------------------------------ */

  var FALLBACK_KB = [
    {
      id: 'progress',
      title: 'Прогрессивная перегрузка',
      summary: 'Главный принцип роста: мышцы отвечают на постепенно растущую нагрузку.',
      keywords: ['прогресс', 'перегруз', 'увеличить вес', 'добавить вес', 'повышать вес', 'расти', 'рост', 'нагрузка', 'тяжелее'],
      featured: true,
      answer: [
        'Прогрессивная перегрузка — фундамент системы Джо Вейдера. Мышца не станет сильнее, если нагрузка не растёт: добавляй вес, повторения, подходы или улучшай технику и амплитуду.',
        'Практическое правило: работай в целевом диапазоне повторений с запасом 1–2 повтора. Когда во всех подходах стабильно попадаешь в верхнюю границу две тренировки подряд — добавляй вес. Для базовых упражнений шаг 2,5–5 кг, для изоляции и гантелей 1–2,5 кг.',
        'Не гонись за весом ценой техники. Лучше +2,5 кг и чистые повторы, чем +10 кг и рывки корпусом.'
      ]
    },
    {
      id: 'when-up',
      title: 'Когда повышать рабочий вес',
      summary: 'Вес повышается, когда верх диапазона освоен в двух тренировках подряд.',
      keywords: ['когда увеличивать вес', 'когда повышать вес', 'когда добавить вес', 'повысить вес', 'прибавить вес', 'верх диапазона', 'стало легко'],
      featured: true,
      answer: [
        'Повышай рабочий вес, если выполняются три условия: все подходы у верхней границы (например, 10 из диапазона 8–10), техника не ломается, и так повторяется 1–2 тренировки подряд.',
        'Шаг: базовые движения — +2,5–5 кг; гантели и изоляция — +1–2,5 кг. После прибавки повторы неизбежно упадут — это нормально. Вернись к нижней границе диапазона и снова расти.',
        'Если верхняя граница покорилась только в последнем подходе или с читингом, вес пока рано повышать.'
      ]
    },
    {
      id: 'when-down',
      title: 'Когда снижать рабочий вес',
      summary: 'Снижай вес, если два раза подряд не добираешь низ диапазона или теряешь технику.',
      keywords: ['когда снижать вес', 'когда уменьшить вес', 'снизить вес', 'уменьшить вес', 'не получается', 'слишком тяжело', 'недобор', 'упали повторы'],
      featured: true,
      answer: [
        'Снизить вес стоит, если две тренировки подряд в первом подходе не получается нижняя граница диапазона, если к концу упражнения повторы падают больше чем на 25–30 % или техника разваливается.',
        'Снижай на 5–10 % и работай в диапазоне, пока все подходы снова не станут уверенными. Это не откат, а перезапуск прогресса.',
        'Боль, головокружение и резкая слабость — не повод «дожать». Останови упражнение и разберись в причине.'
      ]
    },
    {
      id: 'reps',
      title: 'Сколько повторений делать',
      summary: 'База — 6–12, изоляция — 10–15, сила — 3–6 повторений.',
      keywords: ['сколько повторений', 'повторения', 'повторы', 'диапазон', 'сколько раз', '8 10', '10 12', '12 15'],
      featured: true,
      answer: [
        'Для гипертрофии Вейдер советовал работать в среднем диапазоне: базовые движения 6–12 повторений, изоляция 10–15, иногда 15–20 для мелких мышц.',
        'Оставляй 1–2 повтора в запасе в большинстве подходов. Отказные подходы — инструмент, а не ежедневная цель.',
        'Диапазон в плане — ориентир. Если вверху диапазона легко, добавь вес; если не дотягиваешь до низа, снизь.'
      ]
    },
    {
      id: 'sets',
      title: 'Сколько подходов делать',
      summary: '3–4 рабочих подхода на упражнение и 10–20 подходов на группу в неделю.',
      keywords: ['сколько подходов', 'подходы', 'подход', 'объем', 'сеты'],
      featured: false,
      answer: [
        'Обычно хватает 3–4 рабочих подходов на базовое упражнение и 2–3 на изоляцию. Начинающим — меньше, опытным — больше.',
        'Смотри не на количество, а на качество: последние 1–2 подхода должны быть близки к пределу, но без потери техники.',
        'Если прогресс встал, сначала проверь сон и восстановление, а уже потом добавляй подходы.'
      ]
    },
    {
      id: 'rest',
      title: 'Отдых между подходами',
      summary: 'База — 90–180 секунд, изоляция — 45–90, тяжёлые подходы — до 3–5 минут.',
      keywords: ['отдых', 'отдыхать', 'пауза', 'таймер', 'между подходами', 'сколько отдыхать'],
      featured: true,
      answer: [
        'Отдых — часть тренировки. В базовых многосуставных движениях отдыхай 90–180 секунд, в изоляции — 45–90. Тяжёлые подходы на 3–6 повторений могут требовать 3–5 минут.',
        'Ориентир: к следующему подходу дыхание восстановлено, а техника готова. Если пульс колотится и руки дрожат — отдыхай дольше.',
        'В приложении таймер запускается автоматически; при необходимости добавь 15 секунд.'
      ]
    },
    {
      id: 'pyramid',
      title: 'Принцип пирамиды',
      summary: 'Сначала разминка, затем постепенное повышение веса и снижение повторов.',
      keywords: ['пирамида', 'разминка', 'разминочный', 'наращивание веса', 'постепенный вес'],
      featured: true,
      answer: [
        'Принцип пирамиды — постепенное повышение веса от подхода к подходу. Сначала 1–2 разминочных подхода с 40–60 % рабочего веса, затем 3–4 рабочих.',
        'Пример: 50 % × 12, 70 % × 10, 85 % × 8, 100 % × 6. Так ты готовишь суставы и нервную систему и подходишь к тяжёлому весу безопаснее.',
        'Обратная пирамида (снижение веса) тоже работает, но требует опыта.'
      ]
    },
    {
      id: 'superset',
      title: 'Суперсеты и дроп-сеты',
      summary: 'Интенсивные приёмы экономят время, но не должны применяться каждый день.',
      keywords: ['суперсет', 'суперсеты', 'дроп', 'дропсет', 'комбо', 'интенсивность', 'без отдыха'],
      featured: false,
      answer: [
        'Суперсет — два упражнения подряд без отдыха. Лучше всего работают антагонисты: бицепс/трицепс, грудь/спина, квадрицепс/бицепс бедра.',
        'Дроп-сет — подход до отказа, затем сразу снижение веса на 20–30 % и ещё один подход. Это очень нагрузочный приём.',
        'Используй интенсивные методы 1–2 раза в неделю и не ставь их на каждую тренировку, иначе восстановление просядет.'
      ]
    },
    {
      id: 'forced',
      title: 'Форсированные повторения и негативы',
      summary: 'Продвинутые принципы — только с опытом, страховкой и не каждый день.',
      keywords: ['форсированные', 'форсирован', 'негативы', 'негатив', 'отказ', 'партнер', 'партнёр', 'помощь'],
      featured: false,
      answer: [
        'Форсированные повторения: партнёр помогает закончить 1–2 повтора после отказа. Негативы: медленное опускание веса 3–5 секунд, часто с помощью партнёра.',
        'Это продвинутые принципы Вейдера. Не применяй их в каждом подходе и не в каждом упражнении: 1–2 подхода в конце тренировки достаточно.',
        'Новичкам и людям с травмами — не нужно. Сначала прогрессивная перегрузка и техника.'
      ]
    },
    {
      id: 'pre-exhaust',
      title: 'Предварительное утомление',
      summary: 'Изоляция перед базой помогает целевой мышце работать больше.',
      keywords: ['предварительное утомление', 'изоляция', 'изолирующее', 'добить', 'отстающая мышца'],
      featured: false,
      answer: [
        'Сначала изолирующее упражнение, затем базовое — например, разведение гантелей лёжа перед жимом. Целевая мышца устаёт и в базовом движении получает больше стимула.',
        'Минус — рабочий вес в базе падает. Поэтому приём хорош точечно, когда отстаёт конкретная мышца, а не постоянно.',
        'Не путай с разминкой: это полноценный подход, после него нужен отдых.'
      ]
    },
    {
      id: 'split',
      title: 'Сплит, частота и восстановление',
      summary: 'Тренируй 3–4 раза в неделю и давай мышце 48 часов на восстановление.',
      keywords: ['сплит', 'частота', 'сколько раз в неделю', 'восстановление', 'перетрен', 'перетренированность', 'отдых между тренировками'],
      featured: false,
      answer: [
        'Новичку хватает 2–3 тренировок на всё тело. Опытному — сплит 3–4 дня: например, верх/низ или грудь-спина / ноги / плечи-руки.',
        'Одна и та же мышца обычно восстанавливается 48–72 часа. Если тренируешь группу чаще, снизь объём.',
        'Признаки перетренированности: падает сила, пропадает сон и аппетит, болит всё. В этом случае нужен разгрузочный день или неделя.'
      ]
    },
    {
      id: 'stagnation',
      title: 'Что делать при застое',
      summary: 'Застой — сигнал проверить восстановление, технику и разнообразие нагрузки.',
      keywords: ['застой', 'плато', 'не растет', 'не растёт', 'прогресс встал', 'нет прогресса', 'нет результата', 'застрял', 'стоит на месте'],
      featured: true,
      answer: [
        'Если вес и повторы не растут 2–3 недели, не спеши просто добавлять нагрузку. Проверь сон, стресс, технику и отдых между подходами.',
        'Сделай разгрузочную неделю: 40–60 % обычного объёма и веса. Затем вернись с новым диапазоном повторений, добавь 1 подход или поменяй упражнение.',
        'Вейдер советовал «шокировать» мышцы вариативностью: темп, угол, порядок упражнений. Но менять всё каждую неделю — тоже ошибка.'
      ]
    },
    {
      id: 'technique',
      title: 'Техника, разминка и безопасность',
      summary: 'Техника и разминка важнее добавки веса.',
      keywords: ['техника', 'разминка', 'травма', 'боль', 'безопасность', 'амплитуда', 'опускание'],
      featured: false,
      answer: [
        'Начинай с 5–10 минут разминки и 1–2 лёгких подходов в первом упражнении.',
        'Контролируй опускание 2–3 секунды, работай в полной амплитуде, не бросай вес. Лучше меньше вес и больше качества.',
        'Острая боль — стоп. Мышечная усталость и жжение — нормально, боль в суставе — нет.'
      ]
    },
    {
      id: 'about',
      title: 'Система Джо Вейдера',
      summary: 'Джо Вейдер собрал принципы, которые лежат в основе современного бодибилдинга.',
      keywords: ['вейдер', 'джо', 'система', 'принципы', 'кто такой'],
      featured: true,
      answer: [
        'Джо Вейдер собрал и популяризировал десятки принципов тренировок: прогрессивная перегрузка, сплит, пирамида, суперсеты, изоляция, предварительное утомление, форсированные повторения и другие.',
        'Главная идея системы — не один универсальный план, а управляемое изменение нагрузки и постоянный контроль реакции организма.',
        'В этом приложении аналитик использует принципы Вейдера как основу, но рекомендации носят тренировочный, а не медицинский характер.'
      ]
    },
    {
      id: 'recovery-basics',
      title: 'Восстановление и сон',
      summary: 'Сон 7–9 часов и разгрузка между тяжёлыми тренировками.',
      keywords: ['сон', 'восстановление', 'восстановиться', 'отдых', 'недосып', 'разгрузка'],
      featured: false,
      answer: [
        'Мышцы растут не на тренировке, а в восстановлении. Старайся спать 7–9 часов и не ставить тяжёлые тренировки одной группы мышц подряд.',
        'Если сила падает несколько тренировок подряд, а сон и отдых в порядке — сделай разгрузочную неделю с меньшим объёмом.',
        'Это общие рекомендации, а не медицинская консультация. При заболеваниях и ограничениях обратись к врачу.'
      ]
    },
    {
      id: 'week-plan',
      title: 'Как построить неделю',
      summary: 'Пример недели: 3 силовых дня и восстановление между ними.',
      keywords: ['как построить неделю', 'план на неделю', 'программа', 'составить план', 'неделя', 'сплит на неделю'],
      featured: false,
      answer: [
        'Пример для среднего уровня: понедельник — верх тела (жим, тяга, плечи), среда — низ (присед, тяга, выпады), пятница — верх/руки или всё тело. Между силовыми — день отдыха.',
        'В каждом упражнении 3–4 подхода по 6–12 повторений, последний подход близко к пределу. Каждую неделю пытайся добавить 1 повтор или немного веса.',
        'Главное — не идеальная схема, а регулярность и прогрессия. Подстраивай план под сон, работу и самочувствие.'
      ]
    }
  ];

  function normalizeKB(item) {
    var featured = item.featured;
    if (featured == null) {
      featured = ['progress', 'weight-up', 'reps', 'rest', 'plateau', 'about'].indexOf(item.id) > -1;
    }
    return {
      id: item.id,
      title: item.title,
      summary: item.summary,
      category: item.category || 'training',
      keywords: (item.keywords || []).slice(),
      featured: !!featured,
      answer: (item.answer || item.facts || []).slice(),
      tips: (item.tips || []).slice(),
      followups: (item.followups || []).slice()
    };
  }

  var KB = (window.AnalystKB && window.AnalystKB.length ? window.AnalystKB : FALLBACK_KB)
    .map(normalizeKB)
    .filter(function (item) { return item.category !== 'nutrition'; });

  var KB_BY_ID = {};
  KB.forEach(function (item) { KB_BY_ID[item.id] = item; });

  /* ------------------------------------------------------------------ */
  /* Расчёты                                                             */
  /* ------------------------------------------------------------------ */

  function numFromWeight(value) {
    var m = String(value == null ? '' : value).replace(',', '.').match(/\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  }

  function roundKg(n) {
    return Math.round((Number(n) || 0) * 10) / 10;
  }

  function fmtKg(n) {
    var v = roundKg(n);
    return (Math.abs(v - Math.round(v)) < 0.01 ? String(Math.round(v)) : v.toFixed(1).replace('.', ','));
  }

  function storeKg(n) {
    var v = roundKg(n);
    return Math.abs(v - Math.round(v)) < 0.01 ? String(Math.round(v)) : v.toFixed(1);
  }

  function incWeight(w) {
    w = Number(w) || 0;
    var step = w <= 0 ? 2.5 : w <= 10 ? 1 : w <= 20 ? 2 : w <= 60 ? 2.5 : 5;
    return roundKg(w + step);
  }

  function decWeight(w) {
    w = Number(w) || 0;
    if (w <= 0) return 0;
    var to = roundKg(w * 0.9);
    if (to >= w) to = roundKg(w - 2.5);
    if (to < 0) to = 0;
    if (to === 0 && w > 0) to = roundKg(Math.max(0, w - 1));
    return to;
  }

  function actionKinds(rec) {
    return rec && (rec.kind === 'up' || rec.kind === 'down' || rec.kind === 'add');
  }

  function isActionable(rec) {
    return actionKinds(rec) && !rec.applied;
  }

  function templateInfo(state, name) {
    var key = S.normalize(name);
    var items = [];
    (state.templates || []).forEach(function (t) {
      (t.exercises || []).forEach(function (ex) {
        if (S.normalize(ex.name) === key) items.push({ template: t, exercise: ex });
      });
    });
    var weights = items.map(function (x) { return numFromWeight(x.exercise.weight); }).filter(function (w) { return w > 0; });
    return {
      items: items,
      count: items.length,
      weight: weights.length ? Math.max.apply(null, weights) : 0,
      exercise: items.length ? items[0].exercise : null
    };
  }

  function exerciseSessions(state, name) {
    var key = S.normalize(name);
    if (!key) return [];
    var out = [];
    (state.history || []).forEach(function (h) {
      (h.exercises || []).forEach(function (ex) {
        if (S.normalize(ex.name) !== key) return;
        if (!(Number(ex.doneSets) > 0)) return;
        var results = S.setResults(ex);
        if (!results.length) return;
        var reps = results.map(function (r) { return r.reps; });
        var weights = results.map(function (r) { return r.weight; });
        var weight = weights.reduce(function (m, w) { return Math.max(m, w); }, 0);
        var top = results.filter(function (r) { return Math.abs(r.weight - weight) < 0.01; });
        var topReps = top.map(function (r) { return r.reps; });
        var best = topReps.length ? Math.max.apply(null, topReps) : null;
        var worst = topReps.length ? Math.min.apply(null, topReps) : null;
        var metric = results.reduce(function (m, r) { return Math.max(m, estimate1RM(r.weight, r.reps)); }, 0);
        out.push({
          date: h.date,
          finishedAt: Number(h.finishedAt) || 0,
          name: ex.name,
          reps: reps,
          weights: weights,
          topReps: topReps,
          best: best,
          worst: worst,
          weight: weight,
          metric: metric,
          plannedReps: ex.reps || '',
          totalSets: Number(ex.doneSets) || 0
        });
      });
    });
    return out.sort(function (a, b) { return a.finishedAt - b.finishedAt; });
  }

  function recommendationFor(state, name) {
    var sessions = exerciseSessions(state, name);
    var info = templateInfo(state, name);
    var planWeight = info.weight;
    var valid = sessions.filter(function (s) { return s.best != null; });
    var weighted = valid.filter(function (s) { return s.weight > 0; });
    var bodyweight = valid.filter(function (s) { return s.weight <= 0; });
    var last = sessions.length ? sessions[sessions.length - 1] : null;
    var lastValid = valid.length ? valid[valid.length - 1] : null;
    if (!lastValid) {
      return {
        name: name,
        kind: 'hold',
        sessions: sessions.length,
        target: S.targetReps(info.exercise ? info.exercise.reps : (last ? last.plannedReps : '10')),
        planWeight: planWeight,
        last: last,
        info: info
      };
    }
    var target = S.targetReps(info.exercise ? info.exercise.reps : lastValid.plannedReps || '10');
    var rec = {
      name: lastValid.name || name,
      kind: 'hold',
      sessions: valid.length,
      target: target,
      planWeight: planWeight,
      last: lastValid,
      info: info,
      applied: false,
      pending: false
    };

    if (weighted.length) {
      var currentWeight = weighted[weighted.length - 1].weight;
      var same = weighted.filter(function (s) { return Math.abs(s.weight - currentWeight) < 0.01; });
      var last1 = same[same.length - 1];
      var last2 = same.length > 1 ? same[same.length - 2] : null;
      rec.from = currentWeight;
      rec.last = last1;

      if (last2 && last1.best >= target.high && last2.best >= target.high) {
        rec.kind = 'up';
        rec.to = incWeight(currentWeight);
        rec.evidence = [last2.best, last1.best];
      } else if (last2 && last1.best < target.low && last2.best < target.low) {
        rec.kind = 'down';
        rec.to = decWeight(currentWeight);
        rec.evidence = [last2.best, last1.best];
      } else if (same.length >= 3) {
        var a = same[same.length - 3];
        var b = same[same.length - 2];
        var c = same[same.length - 1];
        if (a.best === b.best && b.best === c.best && c.best < target.high) {
          rec.kind = 'stagnant';
          rec.evidence = [a.best, b.best, c.best];
        }
      }

      if (rec.kind === 'up') {
        if (planWeight > currentWeight + 0.01) {
          rec.applied = true;
          rec.pending = true;
          rec.to = planWeight;
        } else if (planWeight > 0 && planWeight >= rec.to - 0.01) {
          rec.applied = true;
          rec.to = planWeight;
        }
      } else if (rec.kind === 'down') {
        if (planWeight > 0 && planWeight <= rec.to + 0.01) {
          rec.applied = true;
          rec.to = planWeight;
        }
      }
      if (rec.kind === 'hold' && planWeight > currentWeight + 0.01) {
        rec.applied = true;
        rec.pending = true;
        rec.to = planWeight;
      }
      return rec;
    }

    if (bodyweight.length >= 2) {
      var b1 = bodyweight[bodyweight.length - 1];
      var b2 = bodyweight[bodyweight.length - 2];
      rec.last = b1;
      rec.from = 0;
      if (b1.best >= target.high && b2.best >= target.high) {
        rec.kind = 'add';
        rec.to = 2.5;
        rec.evidence = [b2.best, b1.best];
        if (planWeight >= rec.to - 0.01) {
          rec.applied = true;
          rec.to = planWeight;
        }
      }
    }
    return rec;
  }

  function allRecommendations(state) {
    var names = {};
    (state.templates || []).forEach(function (t) {
      (t.exercises || []).forEach(function (ex) {
        var key = S.normalize(ex.name);
        if (key) names[key] = ex.name;
      });
    });
    (state.history || []).forEach(function (h) {
      (h.exercises || []).forEach(function (ex) {
        var key = S.normalize(ex.name);
        if (key) names[key] = ex.name;
      });
    });
    var list = Object.keys(names).map(function (key) {
      return recommendationFor(state, names[key]);
    });
    list.sort(function (a, b) {
      var order = { up: 0, add: 1, down: 2, stagnant: 3, hold: 4 };
      var oa = order[a.kind] == null ? 9 : order[a.kind];
      var ob = order[b.kind] == null ? 9 : order[b.kind];
      if (oa !== ob) return oa - ob;
      return a.name.localeCompare(b.name, 'ru');
    });
    return list;
  }

  function recText(rec) {
    var target = rec.target;
    var evidence = rec.evidence || [];
    if (rec.kind === 'up') {
      if (rec.pending) {
        return 'В плане уже поднят вес до ' + fmtKg(rec.to) + ' кг. Отработай его чисто 1–2 тренировки в диапазоне ' + target.label + ', прежде чем идти выше.';
      }
      if (rec.applied) {
        return 'В плане уже стоит ' + fmtKg(rec.to) + ' кг. Закрепи новый вес: 1–2 тренировки в диапазоне ' + target.label + ', затем следующий шаг.';
      }
      return 'Две тренировки подряд: ' + evidence.join(' и ') + ' повторов при ' + fmtKg(rec.from) + ' кг — это верх диапазона ' + target.label + '. По Вейдеру пора добавить нагрузку: ' + fmtKg(rec.to) + ' кг.';
    }
    if (rec.kind === 'down') {
      if (rec.applied) {
        return 'В плане уже ' + fmtKg(rec.to) + ' кг. Работай в диапазоне ' + target.label + ', пока все подходы снова не станут уверенными.';
      }
      return 'Две тренировки подряд не добираешь нижнюю границу ' + target.label + ' (' + evidence.join(' и ') + ' повторов на ' + fmtKg(rec.from) + ' кг). Снизь до ' + fmtKg(rec.to) + ' кг и восстанови технику и повторы.';
    }
    if (rec.kind === 'add') {
      if (rec.applied) {
        return 'В плане уже добавлен вес ' + fmtKg(rec.to) + ' кг. Вернись к диапазону ' + target.label + ' и закрепи его.';
      }
      return 'Со своим весом ты уже делаешь ' + evidence.join(' и ') + ' повторов — это верх диапазона ' + target.label + '. Добавь ' + fmtKg(rec.to) + ' кг (пояс или жилет) и вернись к нижней границе.';
    }
    if (rec.kind === 'stagnant') {
      return 'Вес и повторы стоят на месте уже несколько тренировок. Не добавляй нагрузку — сделай разгрузочную неделю или поменяй диапазон повторений и порядок упражнений.';
    }
    return 'Пока наблюдаю. Нужно ещё 1–2 тренировки с записанными повторами, чтобы дать точную рекомендацию по весу.';
  }

  function recShort(rec) {
    if (!rec) return '';
    if (rec.kind === 'up') return rec.pending ? 'закрепи ' + fmtKg(rec.to) + ' кг' : 'пора +' + fmtKg((rec.to || 0) - (rec.from || 0)) + ' кг';
    if (rec.kind === 'down') return 'снизь до ' + fmtKg(rec.to) + ' кг';
    if (rec.kind === 'add') return 'добавь ' + fmtKg(rec.to) + ' кг';
    if (rec.kind === 'stagnant') return 'нужна разгрузка';
    return '';
  }

  function estimate1RM(weight, reps) {
    if (!(weight > 0) || !(reps > 0)) return Number(reps) || 0;
    return roundKg(weight * (1 + reps / 30));
  }

  function buildTrends(state) {
    var map = {};
    (state.history || []).forEach(function (h) {
      (h.exercises || []).forEach(function (ex) {
        var key = S.normalize(ex.name);
        if (!key) return;
        var results = S.setResults(ex);
        if (!results.length) return;
        var reps = results.map(function (r) { return r.reps; });
        var weights = results.map(function (r) { return r.weight; });
        var w = weights.reduce(function (m, v) { return Math.max(m, v); }, 0);
        var top = results.filter(function (r) { return Math.abs(r.weight - w) < 0.01; });
        var topReps = top.map(function (r) { return r.reps; });
        var best = topReps.length ? Math.max.apply(null, topReps) : null;
        var metric = results.reduce(function (m, r) { return Math.max(m, estimate1RM(r.weight, r.reps)); }, 0);
        if (!map[key]) map[key] = { name: ex.name, sessions: [] };
        map[key].sessions.push({
          date: h.date,
          finishedAt: Number(h.finishedAt) || 0,
          best: best,
          topReps: topReps,
          reps: reps,
          weights: weights,
          weight: w,
          metric: metric
        });
      });
    });
    var list = Object.keys(map).map(function (key) {
      var item = map[key];
      item.sessions.sort(function (a, b) { return a.finishedAt - b.finishedAt; });
      var shown = item.sessions.slice(-8);
      if (shown.length < 2) return null;
      var first = shown[0].metric;
      var last = shown[shown.length - 1].metric;
      var pct = first > 0 ? Math.round((last - first) / first * 100) : 0;
      return {
        name: item.name,
        sessions: item.sessions.length,
        shown: shown,
        values: shown.map(function (s) { return s.metric; }),
        last: shown[shown.length - 1],
        pct: pct
      };
    }).filter(Boolean);
    list.sort(function (a, b) { return b.last.finishedAt - a.last.finishedAt; });
    return list.slice(0, 8);
  }

  function sparkline(values) {
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var range = max - min || 1;
    return '<span class="spark" aria-hidden="true">' + values.map(function (v) {
      var pct = 22 + ((v - min) / range) * 78;
      return '<i style="height:' + Math.round(pct) + '%"></i>';
    }).join('') + '</span>';
  }

  /* ------------------------------------------------------------------ */
  /* Организм: вес тела, самочувствие и силовая динамика                 */
  /* ------------------------------------------------------------------ */

  var GOAL_LABELS = { lose: 'похудение', gain: 'набор массы', maintain: 'поддержание' };

  function fmt1(n) {
    return (Math.round((Number(n) || 0) * 10) / 10).toFixed(1).replace('.', ',');
  }

  function fmtSigned(n, digits) {
    var pow = Math.pow(10, digits == null ? 1 : digits);
    var v = Math.round((Number(n) || 0) * pow) / pow;
    if (Math.abs(v) < 0.05) return '0,0';
    return (v > 0 ? '+' : '−') + fmt1(Math.abs(v));
  }

  function daysBetween(a, b) {
    return Math.round((S.parseKey(a) - S.parseKey(b)) / 86400000);
  }

  function avgOf(list, key) {
    if (!list || !list.length) return null;
    var sum = list.reduce(function (acc, item) { return acc + (Number(item[key]) || 0); }, 0);
    return sum / list.length;
  }

  function bodyWeights(state) {
    var raw = (state.nutrition && state.nutrition.weights) || [];
    var byDate = {};
    raw.forEach(function (w) {
      var date = String(w && w.date || '');
      var weight = Number(w && w.weight) || 0;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || weight <= 0) return;
      byDate[date] = { date: date, weight: weight };
    });
    return Object.keys(byDate).sort().map(function (d) { return byDate[d]; });
  }

  function weightAnalysis(state, todayKey) {
    var list = bodyWeights(state);
    var prof = (state.nutrition && state.nutrition.profile) || {};
    var out = {
      list: list, count: list.length, latest: list.length ? list[list.length - 1] : null,
      goal: prof.goal === 'lose' || prof.goal === 'gain' ? prof.goal : 'maintain',
      configured: !!prof.configured,
      rate: null, rough: false, change28: null, recentAvg: null, prevAvg: null,
      weekly: [], trend: 'none', ageDays: null
    };
    if (!list.length) return out;
    var latest = out.latest;
    out.ageDays = Math.max(0, daysBetween(todayKey, latest.date));
    var cutoff28 = S.dateKey(S.addDays(S.parseKey(latest.date), -27));
    var in28 = list.filter(function (w) { return w.date >= cutoff28 && w.date <= latest.date; });
    if (in28.length >= 2) out.change28 = latest.weight - in28[0].weight;

    var recentFrom = S.dateKey(S.addDays(S.parseKey(latest.date), -6));
    var prevFrom = S.dateKey(S.addDays(S.parseKey(latest.date), -27));
    var prevTo = S.dateKey(S.addDays(S.parseKey(latest.date), -7));
    var recent = in28.filter(function (w) { return w.date >= recentFrom; });
    var prev = in28.filter(function (w) { return w.date >= prevFrom && w.date <= prevTo; });
    out.recentAvg = recent.length ? avgOf(recent, 'weight') : null;
    out.prevAvg = prev.length ? avgOf(prev, 'weight') : null;
    if (recent.length >= 2 && prev.length >= 1) {
      out.rate = out.recentAvg - out.prevAvg;
    } else if (in28.length >= 2) {
      var span = daysBetween(in28[in28.length - 1].date, in28[0].date);
      if (span >= 3) {
        out.rate = (in28[in28.length - 1].weight - in28[0].weight) / (span / 7);
        out.rough = true;
      }
    }
    if (out.rate == null) out.trend = 'insufficient';
    else if (out.rate <= -0.15) out.trend = 'down';
    else if (out.rate >= 0.15) out.trend = 'up';
    else out.trend = 'flat';

    var monday = S.startOfWeek(S.parseKey(todayKey));
    for (var i = 5; i >= 0; i--) {
      var ws = S.addDays(monday, -7 * i);
      var we = S.addDays(ws, 6);
      var fromKey = S.dateKey(ws);
      var toKey = S.dateKey(we);
      var items = list.filter(function (w) { return w.date >= fromKey && w.date <= toKey; });
      out.weekly.push({
        label: ws.getDate() + '.' + (ws.getMonth() + 1),
        avg: items.length ? avgOf(items, 'weight') : null,
        n: items.length
      });
    }
    return out;
  }

  function weightRateText(w) {
    if (w.rate == null) return '';
    return (w.rough ? '≈' : '') + fmtSigned(w.rate, 1) + ' кг/нед';
  }

  function weightSignal(w) {
    if (!w.count) {
      return { kind: 'info', icon: 'scale', text: 'Взвешиваний пока нет. Добавьте вес в «Питании» или в дневнике — я включу его в оценку организма.' };
    }
    if (w.rate == null) {
      return { kind: 'info', icon: 'scale', text: w.count === 1 ? 'Для оценки динамики веса нужно ещё хотя бы одно взвешивание.' : 'Пока мало данных о весе: добавьте взвешивания с интервалом от 3 дней.' };
    }
    var rate = w.rate;
    var abs = fmt1(Math.abs(rate));
    var dir = rate < 0 ? '−' : '+';
    var goal = w.configured ? w.goal : '';
    if (goal === 'lose') {
      if (rate <= -1.0) return { kind: 'bad', icon: 'scale', text: 'Вес уходит быстрее 1 кг в неделю (' + dir + abs + ' кг/нед). Такой темп грозит потерей мышц и сил — не урезайте калории сильнее и следите за восстановлением.' };
      if (rate <= -0.15) return { kind: 'good', icon: 'scale', text: 'Вес снижается в устойчивом темпе: ' + abs + ' кг в неделю. Для похудения это хороший ориентир.' };
      if (rate < 0.15) return { kind: 'info', icon: 'scale', text: 'Средний вес за неделю почти не изменился. Недельное плато — норма; смотрите на динамику за 2–3 недели.' };
      return { kind: 'bad', icon: 'scale', text: 'Средний вес растёт (' + dir + abs + ' кг/нед), хотя цель — похудение. Это сигнал регресса: проверьте повседневную активность и восстановление.' };
    }
    if (goal === 'gain') {
      if (rate >= 0.9) return { kind: 'bad', icon: 'scale', text: 'Вес растёт быстрее 0,9 кг в неделю (+' + abs + '). Слишком быстрый набор часто означает лишний жир — сбавьте темп.' };
      if (rate >= 0.1) return { kind: 'good', icon: 'scale', text: 'Вес растёт в хорошем темпе: +' + abs + ' кг в неделю. Для набора массы это оптимально.' };
      if (rate > -0.1) return { kind: 'info', icon: 'scale', text: 'Средний вес стоит на месте. Для набора массы нужен небольшой профицит калорий — подробнее во вкладке «Питание».' };
      return { kind: 'bad', icon: 'scale', text: 'Вес снижается (' + dir + abs + ' кг/нед), хотя цель — набор массы. Это сигнал, что энергии не хватает: не увеличивайте нагрузку и проверьте рацион во вкладке «Питание».' };
    }
    if (goal === 'maintain') {
      if (Math.abs(rate) <= 0.4) return { kind: 'good', icon: 'scale', text: 'Вес стабилен (' + fmtSigned(rate, 1) + ' кг/нед) — для поддержания это нормально.' };
      return { kind: 'warn', icon: 'scale', text: 'Вес изменился на ' + fmtSigned(rate, 1) + ' кг за неделю — для поддержания стоит присмотреться к динамике.' };
    }
    if (w.trend === 'down') return { kind: 'info', icon: 'scale', text: 'Вес тела снижается: ' + dir + abs + ' кг в неделю. Цель по весу не указана — задайте её в профиле «Питания», чтобы я точнее оценивал прогресс.' };
    if (w.trend === 'up') return { kind: 'info', icon: 'scale', text: 'Вес тела растёт: ' + dir + abs + ' кг в неделю. Цель по весу не указана — задайте её в профиле «Питания», чтобы я точнее оценивал прогресс.' };
    return { kind: 'info', icon: 'scale', text: 'Вес тела стабилен. Цель по весу не указана — задайте её в профиле «Питания», чтобы я точнее оценивал прогресс.' };
  }

  function wellbeingAnalysis(state, todayKey) {
    var byDate = {};
    (state.wellbeing || []).forEach(function (w) {
      if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(String(w.date || ''))) return;
      if (String(w.date) > todayKey) return;
      byDate[w.date] = {
        date: w.date,
        sleep: Number(w.sleep) || 0,
        energy: Number(w.energy) || 0,
        soreness: Number(w.soreness) || 0
      };
    });
    var list = Object.keys(byDate).sort().map(function (d) { return byDate[d]; });
    var fromRecent = S.dateKey(S.addDays(S.parseKey(todayKey), -6));
    var fromPrev = S.dateKey(S.addDays(S.parseKey(todayKey), -13));
    var prevTo = S.dateKey(S.addDays(S.parseKey(todayKey), -7));
    var recent = list.filter(function (w) { return w.date >= fromRecent && w.date <= todayKey; });
    var prev = list.filter(function (w) { return w.date >= fromPrev && w.date <= prevTo; });
    var last = list.length ? list[list.length - 1] : null;
    return {
      list: list, count: list.length, today: byDate[todayKey] || null, recent: recent, prev: prev,
      sleep: avgOf(recent, 'sleep'), energy: avgOf(recent, 'energy'), soreness: avgOf(recent, 'soreness'),
      prevSleep: avgOf(prev, 'sleep'), prevEnergy: avgOf(prev, 'energy'), prevSoreness: avgOf(prev, 'soreness'),
      ageDays: last ? Math.max(0, daysBetween(todayKey, last.date)) : null
    };
  }

  function wellbeingSignals(w) {
    var out = [];
    if (!w.recent.length) {
      if (!w.count) out.push({ kind: 'info', icon: 'heart', text: 'Отметок самочувствия пока нет. Нажмите «Отметить самочувствие», чтобы я следил за сном, энергией и крепатурой.' });
      else out.push({ kind: 'info', icon: 'heart', text: 'Последняя отметка самочувствия была ' + w.ageDays + ' дн. назад. Отметьте сегодняшнее состояние, чтобы динамика была точной.' });
      return out;
    }
    var s = w.sleep, e = w.energy, so = w.soreness;
    if (s != null) {
      if (s < 6.5) out.push({ kind: 'warn', icon: 'moon', text: 'Сон в среднем ' + fmt1(s) + ' ч за 7 дней — меньше 6,5 ч. Недосып бьёт по силе и восстановлению.' });
      else if (s < 7) out.push({ kind: 'info', icon: 'moon', text: 'Сон в среднем ' + fmt1(s) + ' ч — чуть ниже 7–9 ч. Постарайтесь добавить 30–60 минут.' });
      else out.push({ kind: 'good', icon: 'moon', text: 'Сон в среднем ' + fmt1(s) + ' ч за 7 дней — хорошая база для восстановления.' });
    }
    if (e != null) {
      if (e <= 2.4) out.push({ kind: 'warn', icon: 'bolt', text: 'Энергия низкая: ' + fmt1(e) + ' из 5. Если так несколько дней, снизьте нагрузку или сделайте разгрузочный день.' });
      else if (e >= 4) out.push({ kind: 'good', icon: 'bolt', text: 'Энергии достаточно: ' + fmt1(e) + ' из 5.' });
    }
    if (so != null) {
      if (so >= 3.6) out.push({ kind: 'warn', icon: 'activity', text: 'Крепатура высокая: ' + fmt1(so) + ' из 5. Не нагружайте те же мышцы тяжело, пока они не восстановятся.' });
      else if (so <= 2.2) out.push({ kind: 'good', icon: 'activity', text: 'Крепатура умеренная: ' + fmt1(so) + ' из 5 — мышцы готовы к нагрузке.' });
    }
    if (w.prev.length >= 2 && w.recent.length >= 2) {
      var drops = [];
      if (w.sleep != null && w.prevSleep != null && w.sleep - w.prevSleep <= -0.8) drops.push('сон ' + fmtSigned(w.sleep - w.prevSleep, 1) + ' ч');
      if (w.energy != null && w.prevEnergy != null && w.energy - w.prevEnergy <= -0.8) drops.push('энергия ' + fmtSigned(w.energy - w.prevEnergy, 1));
      if (w.soreness != null && w.prevSoreness != null && w.soreness - w.prevSoreness >= 0.8) drops.push('крепатура +' + fmt1(w.soreness - w.prevSoreness));
      if (drops.length) out.push({ kind: 'warn', icon: 'refresh', text: 'Восстановление проседает по сравнению с прошлой неделей: ' + drops.join(', ') + '.' });
    }
    return out;
  }

  function strengthAnalysis(trends) {
    var list = (trends || []).slice();
    var up = list.filter(function (t) { return t.pct > 0; }).length;
    var down = list.filter(function (t) { return t.pct < 0; }).length;
    var flat = list.length - up - down;
    var byPct = list.slice().sort(function (a, b) { return b.pct - a.pct; });
    return { list: list, total: list.length, up: up, down: down, flat: flat, best: byPct[0] || null, worst: byPct[byPct.length - 1] || null };
  }

  function strengthSignal(st) {
    if (!st.total) {
      return { kind: 'info', icon: 'dumbbell', text: 'Силовая динамика появится после двух тренировок с записанными повторами.' };
    }
    if (st.down > 0 && st.down >= st.up) {
      return { kind: 'bad', icon: 'arrow-down', text: 'Силовые снижаются: в ' + st.down + ' ' + S.plural(st.down, 'упражнении', 'упражнениях', 'упражнениях') + ' результат ниже, чем в начале. Это сигнал регресса — проверьте сон, восстановление и сделайте разгрузку.' };
    }
    if (st.up > 0 && st.down === 0) {
      return { kind: 'good', icon: 'trending-up', text: 'Силовые растут: ' + st.up + ' ' + S.plural(st.up, 'упражнение', 'упражнения', 'упражнений') + ' с положительной динамикой' + (st.best ? ', лучший — «' + st.best.name + '» (+' + st.best.pct + '%)' : '') + '.' };
    }
    if (st.up > st.down) {
      return { kind: 'good', icon: 'trending-up', text: 'Силовые в целом растут: ' + st.up + ' ' + S.plural(st.up, 'упражнение', 'упражнения', 'упражнений') + ' в плюсе, ' + st.down + ' — в минусе. Следите за отстающими.' };
    }
    return { kind: 'info', icon: 'dumbbell', text: 'Силовые показатели пока стабильны без заметного роста.' };
  }

  function buildOrganism(state) {
    state = state || App.state || {};
    var todayKey = S.todayKey();
    var trends = buildTrends(state);
    var weight = weightAnalysis(state, todayKey);
    var well = wellbeingAnalysis(state, todayKey);
    var strength = strengthAnalysis(trends);
    var signals = [];
    var wsig = weightSignal(weight);
    if (wsig) signals.push(wsig);
    Array.prototype.push.apply(signals, wellbeingSignals(well));
    var ssig = strengthSignal(strength);
    if (ssig) signals.push(ssig);
    if (weight.ageDays != null && weight.ageDays > 10) {
      signals.push({ kind: 'info', icon: 'scale', text: 'Последнее взвешивание было ' + weight.ageDays + ' дн. назад — данные о весе могут быть неактуальными.' });
    }
    var bad = signals.filter(function (s) { return s.kind === 'bad'; }).length;
    var warn = signals.filter(function (s) { return s.kind === 'warn'; }).length;
    var good = signals.filter(function (s) { return s.kind === 'good'; }).length;
    var hasData = weight.count > 0 || well.count > 0 || strength.total > 0;
    var status;
    if (!hasData) {
      status = { key: 'empty', tone: 'info', icon: 'activity', label: 'Мало данных', text: 'Пока не за чем следить: проведите тренировку с повторами, запишите вес и отметку самочувствия — и я покажу динамику организма.' };
    } else if (bad > 0 && (bad >= good || warn > 0)) {
      status = { key: 'regress', tone: 'bad', icon: 'alert', label: 'Регресс', text: 'Организм подаёт сигналы, что не успевает восстанавливаться. Снизьте нагрузку или сделайте разгрузочный день.' };
    } else if (bad > 0 || warn > 0) {
      status = { key: 'strain', tone: 'warn', icon: 'activity', label: 'Нагрузка', text: 'Есть поводы для внимания: восстановление или динамика веса далеки от идеала. Присмотритесь к сну и нагрузке.' };
    } else if (good > 0) {
      status = { key: 'progress', tone: 'good', icon: 'trending-up', label: 'Прогресс', text: 'Организм отвечает на нагрузку положительно: восстановление и динамика в норме.' };
    } else {
      status = { key: 'balance', tone: 'info', icon: 'activity', label: 'Стабильно', text: 'Явных отклонений нет. Продолжайте записывать тренировки и самочувствие, чтобы я точнее видел динамику.' };
    }
    return { todayKey: todayKey, weight: weight, wellbeing: well, strength: strength, signals: signals, status: status, hasData: hasData };
  }

  function organismPanel(org, full) {
    var w = org.weight;
    var wb = org.wellbeing;
    var st = org.status;
    var toneClass = st.tone === 'good' ? ' is-good' : st.tone === 'warn' ? ' is-warn' : st.tone === 'bad' ? ' is-bad' : ' is-info';
    var weightSmall = w.count && w.rate != null
      ? (w.rough ? '≈' : '') + fmtSigned(w.rate, 1) + ' кг/нед'
      : w.count && w.change28 != null ? 'за 28 дн. ' + fmtSigned(w.change28, 1) + ' кг'
        : w.count ? 'мало данных' : 'нет взвешиваний';
    var weightValue = w.latest ? fmt1(w.latest.weight) + ' кг' : '—';
    var sleepValue = wb.sleep != null ? fmt1(wb.sleep) + ' ч' : '—';
    var sleepSmall = wb.recent.length ? 'среднее за 7 дн.' : 'нет отметок';
    var energyValue = wb.energy != null ? fmt1(wb.energy) + '<em> / 5</em>' : '—';
    var energySmall = wb.recent.length ? 'за 7 дн. · отм. ' + wb.recent.length : 'нет отметок';
    var soreValue = wb.soreness != null ? fmt1(wb.soreness) + '<em> / 5</em>' : '—';
    var soreSmall = wb.recent.length ? (wb.soreness >= 3.6 ? 'высокая' : wb.soreness <= 2.2 ? 'умеренная' : 'средняя') + ' · за 7 дн.' : 'нет отметок';

    var html = '<section class="org-card' + toneClass + '">' +
      '<header class="org-card__head">' +
      '<span class="org-card__icon">' + U.icon(st.icon, 19) + '</span>' +
      '<span class="org-card__title"><small>Организм</small><strong>' + esc(st.label) + '</strong></span>' +
      '<span class="org-card__badge">' + (wb.today ? 'сегодня отмечено' : 'за 7 дней') + '</span>' +
      '</header>' +
      '<p class="org-card__lead">' + esc(st.text) + '</p>' +
      '<div class="org-metrics">' +
      '<div class="org-metric"><span>Вес</span><strong>' + esc(weightValue) + '</strong><small>' + esc(weightSmall) + '</small></div>' +
      '<div class="org-metric"><span>Сон</span><strong>' + esc(sleepValue) + '</strong><small>' + esc(sleepSmall) + '</small></div>' +
      '<div class="org-metric"><span>Энергия</span><strong>' + energyValue + '</strong><small>' + esc(energySmall) + '</small></div>' +
      '<div class="org-metric"><span>Крепатура</span><strong>' + soreValue + '</strong><small>' + esc(soreSmall) + '</small></div>' +
      '</div>';

    if (full && w.count >= 1) {
      var withData = w.weekly.filter(function (x) { return x.avg != null; });
      var avgs = withData.map(function (x) { return x.avg; });
      var min = avgs.length ? Math.min.apply(null, avgs) : 0;
      var max = avgs.length ? Math.max.apply(null, avgs) : 0;
      var span = max - min || 1;
      var bars = w.weekly.map(function (x) {
        if (x.avg == null) {
          return '<div class="org-weight__col is-empty" title="Нет взвешиваний"><span class="org-weight__bar" style="height:6%"></span><small>' + esc(x.label) + '</small></div>';
        }
        var h = Math.round(24 + ((x.avg - min) / span) * 70);
        return '<div class="org-weight__col" title="' + fmt1(x.avg) + ' кг · ' + x.n + ' взвеш."><span class="org-weight__bar" style="height:' + h + '%"></span><small>' + esc(x.label) + '</small></div>';
      }).join('');
      html += '<div class="org-weight">' +
        '<div class="org-weight__head"><strong>Средний вес по неделям</strong><span>' +
        (w.latest ? 'сейчас ' + fmt1(w.latest.weight) + ' кг' : '') +
        (w.configured ? ' · цель: ' + esc(GOAL_LABELS[w.goal] || '') : '') +
        '</span></div>' +
        '<div class="org-weight__bars">' + bars + '</div>' +
        '</div>';
    }

    var list = full ? org.signals : org.signals.slice(0, 2);
    if (list.length) {
      html += '<div class="org-signals">' + list.map(function (sig) {
        var icon = sig.kind === 'good' ? 'check-circle' : sig.kind === 'warn' ? (sig.icon || 'alert') : sig.kind === 'bad' ? (sig.icon || 'alert') : (sig.icon || 'info');
        return '<div class="org-signal is-' + sig.kind + '">' + U.icon(icon, 14) + '<span>' + esc(sig.text) + '</span></div>';
      }).join('') + '</div>';
    }

    html += '<div class="org-card__actions">' +
      '<button type="button" class="btn btn--soft btn--small" data-action="wellbeing-add">' + U.icon(wb.today ? 'pencil' : 'heart', 15) + ' ' + (wb.today ? 'Изменить отметку' : 'Отметить самочувствие') + '</button>' +
      (full ? '' : '<button type="button" class="text-btn" data-action="analyst-tab" data-tab="trends">Подробнее ' + U.icon('chevron-right', 12) + '</button>') +
      '</div>' +
      '</section>';
    return html;
  }

  function openWellbeingSheet() {
    var todayKey = S.todayKey();
    var list = (App.state.wellbeing || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var existing = list.filter(function (w) { return w && w.date === todayKey; })[0] || null;
    var last = list.length ? list[list.length - 1] : null;
    var draft = {
      sleep: existing ? Number(existing.sleep) : (last ? Number(last.sleep) : 7),
      energy: existing ? Number(existing.energy) : 3,
      soreness: existing ? Number(existing.soreness) : 2
    };
    if (!isFinite(draft.sleep)) draft.sleep = 7;
    if (!isFinite(draft.energy)) draft.energy = 3;
    if (!isFinite(draft.soreness)) draft.soreness = 2;

    function scaleBlock(key, icon, title, hintLeft, hintRight) {
      var buttons = '';
      for (var i = 1; i <= 5; i++) {
        var active = Number(draft[key]) === i;
        buttons += '<button type="button" class="well-scale__btn' + (active ? ' is-active' : '') + '" data-well="' + key + '" data-value="' + i + '" aria-pressed="' + (active ? 'true' : 'false') + '" aria-label="' + title + ': ' + i + ' из 5">' + i + '</button>';
      }
      return '<div class="well-block">' +
        '<div class="well-block__head"><span class="well-block__title">' + U.icon(icon, 15) + ' ' + esc(title) + '</span><span class="well-block__value" id="well-' + key + '-value">' + Number(draft[key]) + ' из 5</span></div>' +
        '<div class="well-scale" role="group" aria-label="' + esc(title) + '">' + buttons + '</div>' +
        '<div class="well-scale__hint"><span>' + esc(hintLeft) + '</span><span>' + esc(hintRight) + '</span></div>' +
        '</div>';
    }

    function formHtml() {
      return '<div class="well-form">' +
        '<p class="field-hint well-intro">Отметьте, как прошли сутки. Я сравниваю средние за 7 дней с предыдущей неделей и смотрю на динамику веса и силовых.</p>' +
        '<div class="well-block">' +
        '<div class="well-block__head"><span class="well-block__title">' + U.icon('moon', 15) + ' Сон</span><span class="well-block__value" id="well-sleep-value">' + fmt1(draft.sleep) + ' ч</span></div>' +
        '<div class="stepper well-stepper">' +
        '<button type="button" class="stepper__btn" data-well="sleep-dec" aria-label="Меньше сна">' + U.icon('minus', 16) + '</button>' +
        '<span class="stepper__value">' + fmt1(draft.sleep) + ' ч</span>' +
        '<button type="button" class="stepper__btn" data-well="sleep-inc" aria-label="Больше сна">' + U.icon('plus', 16) + '</button>' +
        '</div>' +
        '<div class="well-scale__hint"><span>0 ч</span><span>норма 7–9 ч</span><span>14 ч</span></div>' +
        '</div>' +
        scaleBlock('energy', 'bolt', 'Энергия', '1 — разбит(а)', '5 — полон сил') +
        scaleBlock('soreness', 'activity', 'Крепатура', '1 — не беспокоит', '5 — сильная боль') +
        '<p class="field-hint">Отметка за сегодня — ' + esc(S.fullDateLabel(todayKey).toLowerCase()) + '. Хранится только на этом устройстве.</p>' +
        '</div>';
    }

    function footerHtml() {
      return '<div class="well-foot">' +
        '<button type="button" class="btn btn--primary btn--wide" data-well-save>' + U.icon('save', 17) + ' Сохранить отметку</button>' +
        (existing ? '<button type="button" class="btn btn--ghost btn--wide well-delete" data-well-delete>' + U.icon('trash', 15) + ' Удалить отметку</button>' : '') +
        '</div>';
    }

    var saved = false;
    var layer = U.openSheet({
      className: 'sheet--wellbeing',
      kicker: existing ? 'Самочувствие' : 'Новая отметка',
      title: 'Как вы сегодня?',
      subtitle: existing ? 'Отметка за сегодня уже есть — можно изменить' : 'Сон, энергия и крепатура за сегодня',
      content: formHtml(),
      footer: footerHtml()
    });

    function paint() {
      U.setSheet(layer, {
        kicker: existing ? 'Самочувствие' : 'Новая отметка',
        subtitle: existing ? 'Отметка за сегодня уже есть — можно изменить' : 'Сон, энергия и крепатура за сегодня',
        content: formHtml()
      });
    }

    layer.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-well]');
      if (btn) {
        var act = btn.getAttribute('data-well');
        if (act === 'sleep-dec' || act === 'sleep-inc') {
          var delta = act === 'sleep-inc' ? 0.5 : -0.5;
          draft.sleep = Math.round(Math.max(0, Math.min(14, draft.sleep + delta)) * 10) / 10;
          paint();
        } else if (act === 'energy' || act === 'soreness') {
          draft[act] = Math.max(1, Math.min(5, Number(btn.getAttribute('data-value')) || 3));
          paint();
        }
        return;
      }
      var saveBtn = ev.target.closest('[data-well-save]');
      if (saveBtn) {
        var sleep = Math.round(Math.max(0, Math.min(14, Number(draft.sleep) || 0)) * 10) / 10;
        var energy = Math.round(Math.max(1, Math.min(5, Number(draft.energy) || 3)));
        var soreness = Math.round(Math.max(1, Math.min(5, Number(draft.soreness) || 2)));
        var now = Date.now();
        var entry = {
          id: existing ? existing.id : S.uid('well'),
          date: todayKey,
          sleep: sleep,
          energy: energy,
          soreness: soreness,
          createdAt: now
        };
        var rest = (App.state.wellbeing || []).filter(function (w) { return w && w.date !== todayKey && w.id !== entry.id; });
        rest.push(entry);
        rest.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
        App.state.wellbeing = rest.slice(-400);
        saved = true;
        App.persist(true);
        U.closeSheet(layer, { force: true });
        var org = buildOrganism(App.state);
        U.toast('Отметка сохранена · организм: ' + org.status.label.toLowerCase(), 'success', 'heart');
        return;
      }
      if (ev.target.closest('[data-well-delete]')) {
        U.confirm({
          kicker: 'Самочувствие',
          title: 'Удалить отметку?',
          message: 'Запись за сегодня будет удалена из дневника самочувствия.',
          confirmText: 'Удалить',
          cancelText: 'Оставить',
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          App.state.wellbeing = (App.state.wellbeing || []).filter(function (w) { return w && w.date !== todayKey; });
          saved = true;
          App.persist(true);
          U.closeSheet(layer, { force: true });
          U.toast('Отметка удалена', 'success', 'trash');
        });
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Подсказки в плане                                                   */
  /* ------------------------------------------------------------------ */

  App.analystTip = function (template) {
    if (!template || !template.exercises) return '';
    var state = App.state;
    if (!state) return '';
    var best = null;
    template.exercises.forEach(function (ex) {
      var rec = recommendationFor(state, ex.name);
      if (!best && (isActionable(rec) || (rec && rec.kind === 'up' && rec.pending))) best = rec;
    });
    if (!best) return '';
    return '<button type="button" class="hero-analyst" data-action="go-analyst">' +
      '<span class="hero-analyst__icon">' + U.icon('sparkles', 16) + '</span>' +
      '<span class="hero-analyst__text"><strong>Аналитик: ' + esc(best.name) + '</strong><span>' + esc(recShort(best)) + '</span></span>' +
      U.icon('chevron-right', 15) +
      '</button>';
  };

  App.analystPlanBanner = function () {
    var state = App.state;
    if (!state) return '';
    var list = allRecommendations(state).filter(isActionable);
    if (!list.length) return '';
    var first = list[0];
    return '<button type="button" class="analyst-banner" data-action="go-analyst">' +
      '<span class="analyst-banner__icon">' + U.icon('sparkles', 19) + '</span>' +
      '<span class="analyst-banner__text"><small>ИИ-аналитик · ' + list.length + ' ' + S.plural(list.length, 'рекомендация', 'рекомендации', 'рекомендаций') + '</small>' +
      '<strong>' + esc(first.name) + ' — ' + esc(recShort(first)) + '</strong></span>' +
      '<span class="analyst-banner__go">' + U.icon('chevron-right', 16) + '</span>' +
      '</button>';
  };

  /* ------------------------------------------------------------------ */
  /* Экран аналитика                                                     */
  /* ------------------------------------------------------------------ */

  function recCard(rec) {
    var kind = rec.kind;
    var cls = kind === 'down' ? ' is-down' : kind === 'add' ? ' is-add' : kind === 'stagnant' ? ' is-stagnant' : ' is-up';
    var icon = kind === 'down' ? 'arrow-down' : kind === 'add' ? 'plus' : kind === 'stagnant' ? 'refresh' : 'arrow-up';
    var delta = Math.abs((rec.to || 0) - (rec.from || 0));
    var pill;
    if (rec.applied) {
      pill = '<span class="rec-pill is-applied">в плане ' + fmtKg(rec.to) + ' кг</span>';
    } else if (kind === 'stagnant') {
      pill = '<span class="rec-pill is-stagnant">застой</span>';
    } else {
      pill = '<span class="rec-pill' + cls + '">' + (kind === 'down' ? '−' : '+') + fmtKg(delta) + ' кг</span>';
    }
    var shownReps = rec.last && rec.last.topReps && rec.last.topReps.length ? rec.last.topReps : (rec.last && rec.last.reps ? rec.last.reps : []);
    var repsLabel = shownReps.length ? shownReps.join(' · ') + ' повт.' : 'нет данных';
    var weightLabel = rec.last && rec.last.weight > 0 ? fmtKg(rec.last.weight) + ' кг' : 'свой вес';
    var apply = rec.applied || kind === 'stagnant' ? '' :
      '<button type="button" class="btn btn--tiny btn--soft" data-action="apply-rec" data-name="' + esc(rec.name) + '">' + U.icon('check', 14) + ' Применить в план</button>';
    var targetLabel = kind === 'stagnant'
      ? 'Смени стимул: диапазон, темп или разгрузка'
      : 'Цель: ' + fmtKg(rec.to) + ' кг × ' + rec.target.label;
    return '<article class="rec-card' + cls + (rec.applied ? ' is-applied' : '') + '">' +
      '<div class="rec-card__top">' +
      '<span class="rec-card__icon">' + U.icon(icon, 18) + '</span>' +
      '<span class="rec-card__title"><strong>' + esc(rec.name) + '</strong><small>' + esc(weightLabel + ' · ' + repsLabel) + '</small></span>' +
      pill +
      '</div>' +
      '<p>' + esc(recText(rec)) + '</p>' +
      '<div class="rec-card__foot">' +
      '<span class="rec-card__target">' + esc(targetLabel) + '</span>' +
      apply +
      '</div>' +
      '</article>';
  }

  function chatBubble(msg, isLast) {
    if (msg.role === 'user') {
      return '<div class="chat-msg is-user"><div class="chat-msg__bubble">' + esc(msg.text) + '</div></div>';
    }
    if (msg.role === 'typing') {
      return '<div class="chat-msg is-analyst">' +
        '<span class="chat-msg__avatar">' + U.icon('sparkles', 14) + '</span>' +
        '<div class="chat-msg__bubble chat-msg__bubble--typing"><i></i><i></i><i></i></div>' +
        '</div>';
    }
    var chips = isLast && msg.chips && msg.chips.length
      ? msg.chips.slice(0, 3).map(function (q) {
        return '<button type="button" class="chip chip--tiny" data-action="analyst-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('')
      : '';
    var link = isLast && msg.link && msg.link.tab
      ? '<button type="button" class="chip chip--tiny chip--link" data-action="analyst-go" data-tab="' + esc(msg.link.tab) + '">' + esc(msg.link.label || 'Открыть') + U.icon('chevron-right', 12) + '</button>'
      : '';
    var followups = chips || link
      ? '<div class="chat-followups">' + chips + link + '</div>'
      : '';
    return '<div class="chat-msg is-analyst">' +
      '<span class="chat-msg__avatar">' + U.icon('sparkles', 14) + '</span>' +
      '<div class="chat-msg__body"><div class="chat-msg__bubble">' + esc(msg.text).replace(/\n/g, '<br>') + '</div>' + followups + '</div>' +
      '</div>';
  }

  function trendRow(item) {
    var last = item.last;
    var value = last.weight > 0 ? '≈1ПМ ' + fmtKg(last.metric) + ' кг' : 'лучший ' + last.best + ' повт.';
    var cls = item.pct > 0 ? ' is-up' : item.pct < 0 ? ' is-down' : '';
    var delta = item.pct > 0 ? '+' + item.pct + '%' : item.pct < 0 ? item.pct + '%' : '0%';
    return '<article class="trend-row">' +
      '<div class="trend-row__head"><strong>' + esc(item.name) + '</strong><span class="trend-delta' + cls + '">' + delta + '</span></div>' +
      '<div class="trend-row__body">' + sparkline(item.values) +
      '<span class="trend-row__last">' + esc(value) + '<small>' + item.sessions + ' ' + S.plural(item.sessions, 'тренировка', 'тренировки', 'тренировок') + '</small></span></div>' +
      '</article>';
  }

  function moodState(org) {
    var wb = org && org.wellbeing;
    var key = org && org.status ? org.status.key : 'empty';
    var metrics = [];
    if (wb && wb.recent && wb.recent.length) {
      if (wb.sleep != null) metrics.push('сон ' + fmt1(wb.sleep) + ' ч');
      if (wb.energy != null) metrics.push('энергия ' + fmt1(wb.energy) + '/5');
    }
    var sub = metrics.join(' · ');
    if (!org || !org.hasData) {
      return { emoji: '🙂', label: 'Нет данных', sub: 'отметьте самочувствие', title: 'Состояние: пока нет данных' };
    }
    if (key === 'regress') {
      return { emoji: '🥴', label: 'Перегруз', sub: sub || 'нужен отдых', title: 'Состояние: перегруз, нужен отдых' };
    }
    if (key === 'strain') {
      if (wb && wb.soreness != null && wb.soreness >= 3.6) {
        return { emoji: '😣', label: 'Крепатура', sub: sub || 'мышцам нужен отдых', title: 'Состояние: высокая крепатура, мышцам нужен отдых' };
      }
      if (wb && wb.energy != null && wb.energy <= 2.4) {
        return { emoji: '😴', label: 'Устал', sub: sub || 'мало энергии', title: 'Состояние: усталость, мало энергии' };
      }
      return { emoji: '😐', label: 'Нагрузка', sub: sub || 'следите за сном', title: 'Состояние: нагрузка, следите за восстановлением' };
    }
    if (key === 'progress') {
      return { emoji: '😃', label: 'Бодрый', sub: sub || 'восстановление в норме', title: 'Состояние: бодрое, восстановление в норме' };
    }
    return { emoji: '🙂', label: 'В норме', sub: sub || 'без отклонений', title: 'Состояние: ровное, без отклонений' };
  }

  function analystStats(stats, tracked, org) {
    var mood = moodState(org);
    return '<div class="stats-grid analyst-stats">' +
      '<div class="stat-card stat-card--violet"><span class="stat-card__icon">' + U.icon('layers', 17) + '</span><strong>' + stats.workouts + '</strong><span>' + S.plural(stats.workouts, 'тренировка', 'тренировки', 'тренировок') + '</span></div>' +
      '<div class="stat-card stat-card--coral stat-card--mood" title="' + esc(mood.title) + '"><span class="stat-card__icon">' + U.icon('heart', 17) + '</span><strong class="stat-card__emoji" role="img" aria-label="' + esc(mood.title) + '">' + mood.emoji + '</strong><span>' + esc(mood.label) + ' · ' + esc(mood.sub) + '</span></div>' +
      '<div class="stat-card stat-card--cyan"><span class="stat-card__icon">' + U.icon('trophy', 17) + '</span><strong>' + stats.prs + '</strong><span>' + S.plural(stats.prs, 'личный рекорд', 'личных рекорда', 'личных рекордов') + '</span></div>' +
      '<div class="stat-card stat-card--amber"><span class="stat-card__icon">' + U.icon('dumbbell', 17) + '</span><strong>' + tracked + '</strong><span>упражнений в анализе</span></div>' +
      '</div>';
  }

  function analystTabs(tab, actionCount, trendsCount, chatCount) {
    function item(id, tone, icon, label, badge) {
      return '<button type="button" class="seg-tab seg-tab--' + tone + (tab === id ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === id) + '" data-action="analyst-tab" data-tab="' + id + '">' +
        U.icon(icon, 15) + '<span>' + label + '</span>' + (badge ? '<b>' + badge + '</b>' : '') +
        '</button>';
    }
    return '<div class="seg-tabs seg-tabs--four" role="tablist" aria-label="Разделы ассистента">' +
      item('overview', 'violet', 'sparkles', 'Сводка', '') +
      item('weights', 'coral', 'dumbbell', 'Веса', actionCount || '') +
      item('trends', 'cyan', 'chart', 'Динамика', trendsCount || '') +
      item('chat', 'pink', 'message', 'Чат', chatCount || '') +
      '</div>';
  }

  function recListHtml(shownRecs, actionList) {
    if (!shownRecs.length) {
      return '<div class="analyst-empty">' +
        '<span class="analyst-empty__art">' + U.icon('sparkles', 28) + '</span>' +
        '<h3>' + (S.overallStats(App.state).workouts ? 'Пока нечего менять' : 'Начнём с первой тренировки') + '</h3>' +
        '<p>' + (S.overallStats(App.state).workouts
          ? 'Записывайте повторы в каждом подходе. После 1–2 тренировок с одинаковым весом я покажу, когда его повысить или снизить.'
          : 'Проведите тренировку и укажите фактическое число повторов в каждом подходе. Я разберу прогресс и подскажу рабочий вес.') + '</p>' +
        '<button type="button" class="btn btn--soft btn--small" data-action="go-week">' + U.icon('play', 15) + ' К тренировке</button>' +
        '</div>';
    }
    var callout = actionList.length
      ? '<div class="analyst-callout">' + U.icon('sparkles', 16) + '<span><strong>' + actionList.length + ' ' + S.plural(actionList.length, 'шаг', 'шага', 'шагов') + ' на ближайшую тренировку</strong>На основе повторов, которые вы записали.</span></div>'
      : '<div class="analyst-callout is-calm">' + U.icon('check-circle', 16) + '<span><strong>Вес уже обновлён в плане</strong>Отработайте новые веса 1–2 тренировки.</span></div>';
    return callout + '<div class="rec-list">' + shownRecs.map(recCard).join('') + '</div>';
  }

  function principlesHtml() {
    return KB.filter(function (x) { return x.featured; }).slice(0, 5).map(function (item, i) {
      return '<button type="button" class="principle-row" data-action="analyst-principle" data-id="' + item.id + '">' +
        '<span class="principle-row__num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="principle-row__text"><strong>' + esc(item.title) + '</strong><small>' + esc(item.summary) + '</small></span>' +
        U.icon('chevron-right', 16) +
        '</button>';
    }).join('');
  }

  var MYTHS = [
    { id: 'muscle-during', claim: 'Мышцы растут прямо во время тренировки', fact: 'Рост запускается после нагрузки, а строится в покое — во сне и в дни отдыха. Поэтому восстановление — часть плана, а не пауза между тренировками.' },
    { id: 'soreness', claim: 'Без крепатуры тренировка не считается', fact: 'Крепатура — признак непривычной нагрузки, а не её качества. Прогресс показывают вес, повторы и техника, даже если мышцы почти не болят.' },
    { id: 'fat-muscle', claim: 'Жир можно превратить в мышцы', fact: 'Это разные ткани: жировая не становится мышечной. Силовые тренировки сохраняют и строят мышцы, а жир уходит при дефиците энергии.' },
    { id: 'carbs-evening', claim: 'Углеводы после 18:00 превращаются в жир', fact: 'Важен общий баланс калорий и БЖУ за день, а не время приёма пищи. Вечерняя еда не откладывается в жир автоматически.' },
    { id: 'more-protein', claim: 'Чем больше белка, тем больше мышц', fact: 'Белок — строительный материал, но без тренировочного стимула и общей калорийности он не превращается в мышцы. Излишек сверх нормы бонуса не даёт.' }
  ];

  function mythsHtml() {
    var open = App.ui.mythOpen || [];
    return MYTHS.map(function (m) {
      var isOpen = open.indexOf(m.id) > -1;
      return '<article class="myth-item' + (isOpen ? ' is-open' : '') + '">' +
        '<button type="button" class="myth-item__btn" data-action="analyst-myth" data-id="' + m.id + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
        '<span class="myth-item__badge">Миф</span>' +
        '<span class="myth-item__claim">' + esc(m.claim) + '</span>' +
        U.icon('chevron-down', 16, 'myth-item__chevron') +
        '</button>' +
        (isOpen ? '<div class="myth-item__fact"><div class="myth-item__fact-box"><b>На самом деле</b>' + esc(m.fact) + '</div></div>' : '') +
        '</article>';
    }).join('');
  }

  function insightCards(state, stats, trends) {
    var ws = S.weekStats(state, S.startOfWeek(new Date()));
    var best = trends.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    var pct = ws.planned ? Math.round(ws.doneDays / ws.planned * 100) : 0;
    var cards = [];
    cards.push('<article class="insight-card insight-card--cyan">' +
      '<span class="insight-card__icon">' + U.icon('calendar', 16) + '</span>' +
      '<strong>' + ws.doneDays + ' из ' + ws.planned + '</strong>' +
      '<span>тренировок на этой неделе</span>' +
      '<div class="insight-card__bar"><i style="width:' + Math.min(100, pct) + '%"></i></div>' +
      '</article>');
    if (best && best.pct > 0) {
      cards.push('<article class="insight-card insight-card--pink">' +
        '<span class="insight-card__icon">' + U.icon('trending-up', 16) + '</span>' +
        '<strong>+' + best.pct + '%</strong>' +
        '<span>' + esc(best.name) + '</span>' +
        '<button type="button" class="insight-card__link" data-action="analyst-tab" data-tab="trends">Смотреть динамику ' + U.icon('chevron-right', 13) + '</button>' +
        '</article>');
    } else {
      var balance = S.groupBalance(state, 28);
      if (balance.top) {
        cards.push('<article class="insight-card insight-card--pink">' +
          '<span class="insight-card__icon">' + U.icon('dumbbell', 16) + '</span>' +
          '<strong>' + esc(balance.top.group) + ' ' + balance.top.pct + '%</strong>' +
          '<span>самая нагруженная группа за 4 недели</span>' +
          '<button type="button" class="insight-card__link" data-action="analyst-tab" data-tab="trends">Баланс групп ' + U.icon('chevron-right', 13) + '</button>' +
          '</article>');
      } else {
        cards.push('<article class="insight-card insight-card--pink">' +
          '<span class="insight-card__icon">' + U.icon('clock', 16) + '</span>' +
          '<strong>' + stats.avgMinutes + ' мин</strong>' +
          '<span>средняя длительность тренировки</span>' +
          '<button type="button" class="insight-card__link" data-action="analyst-tab" data-tab="trends">Динамика ' + U.icon('chevron-right', 13) + '</button>' +
          '</article>');
      }
    }
    cards.push('<article class="insight-card insight-card--amber">' +
      '<span class="insight-card__icon">' + U.icon('heart', 16) + '</span>' +
      '<strong>' + stats.streak + '</strong>' +
      '<span>' + S.plural(stats.streak, 'неделя подряд', 'недели подряд', 'недель подряд') + '</span>' +
      '<button type="button" class="insight-card__link" data-action="analyst-ask" data-q="Как восстановиться после тренировки?">Спросить о восстановлении ' + U.icon('chevron-right', 13) + '</button>' +
      '</article>');
    return '<div class="insight-grid">' + cards.join('') + '</div>';
  }

  function balancePanel(balance) {
    if (!balance || !balance.total) return '';
    var max = 1;
    balance.items.forEach(function (i) { if (i.sets > max) max = i.sets; });
    var active = balance.items.filter(function (i) { return i.sets > 0; }).length;
    var hint = active >= 5
      ? 'Все основные группы получают нагрузку — хороший баланс.'
      : active >= 3
        ? 'В работе ' + active + ' из 6 групп. Добавьте движение на отстающую группу.'
        : 'Пока задействовано мало групп. Вернитесь к базовым движениям на грудь, спину и ноги.';
    return '<div class="section-label"><span>Баланс групп</span><span>4 недели · ' + balance.total + ' подх.</span></div>' +
      '<div class="balance-list">' + balance.items.map(function (i) {
        var width = Math.round(i.sets / max * 100);
        return '<div class="balance-row' + (i.sets ? '' : ' is-empty') + '">' +
          '<span class="balance-row__name">' + esc(i.group) + '</span>' +
          '<span class="balance-row__bar"><i style="width:' + width + '%"></i></span>' +
          '<b>' + i.sets + '<small>' + i.pct + '%</small></b>' +
          '</div>';
      }).join('') + '</div>' +
      '<p class="balance-hint">' + U.icon('info', 13) + ' ' + esc(hint) + '</p>';
  }

  function chatPanel(chat) {
    var status = onlineStatus();
    var quick = [
      'Что ты умеешь?',
      'Когда повышать вес?',
      'Сколько подходов делать?',
      'Как моё восстановление?',
      'Как построить неделю?'
    ];
    var lastAssistant = -1;
    chat.forEach(function (m, i) { if (m.role === 'analyst') lastAssistant = i; });
    var chatHtml = chat.length
      ? chat.map(function (m, i) { return chatBubble(m, i === lastAssistant); }).join('')
      : '<div class="chat-msg is-analyst"><span class="chat-msg__avatar">' + U.icon('sparkles', 14) + '</span>' +
        '<div class="chat-msg__body"><div class="chat-msg__bubble">Привет! Я ИИ-ассистент по тренировкам и восстановлению. Слежу за вашими повторами и весами, а также за организмом: весом тела, сном, энергией и крепатурой. Опираюсь на принципы Джо Вейдера; когда есть сеть, ищу ответ онлайн, если её нет — отвечаю из локальной базы. Спросите про упражнение, рабочий вес, отдых, технику, план недели или про состояние организма — например, «Как моё восстановление?». Вопросы по питанию — во вкладке «Питание».</div></div></div>';

    return '<section class="panel analyst-chat analyst-chat--page">' +
      '<header class="panel-head"><div><h3>Спросите ассистента</h3><p>' + esc(status.subtitle) + '</p></div><span class="analyst-badge">' + U.icon('sparkles', 13) + ' ' + esc(status.label) + '</span></header>' +
      '<div class="analyst-chat__log" id="analystChatLog">' + chatHtml + '</div>' +
      '<div class="analyst-chat__chips">' + quick.map(function (q) {
        return '<button type="button" class="chip" data-action="analyst-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('') + '</div>' +
      '<form class="analyst-chat__form" data-analyst-form>' +
      '<input class="input" name="question" placeholder="Например: когда добавить вес в жиме?" maxlength="300" autocomplete="off">' +
      '<button type="submit" class="btn btn--primary btn--icon" aria-label="Спросить">' + U.icon('arrow-up', 19) + '</button>' +
      '</form>' +
      '<p class="analyst-chat__scope">' + U.icon('info', 13) + ' Ассистент отвечает только на вопросы о тренировках и восстановлении; питание — в отдельной вкладке. В онлайн-режиме запрос и обезличенная статистика тренировок отправляются в один из сервисов (AI Horde, GrexLabs или Pollinations); если онлайн-ответ не получен, отвечает локальная база. Это не медицинская консультация.</p>' +
      '</section>';
  }

  App.renderAnalyst = function () {
    var screen = document.getElementById('screen-analyst');
    if (!screen) return;
    var state = App.state;
    if (!state) return;
    var recs = allRecommendations(state);
    var actionList = recs.filter(isActionable);
    var shownRecs = recs.filter(function (r) { return actionKinds(r) || r.kind === 'stagnant'; });
    var trends = buildTrends(state);
    var org = buildOrganism(state);
    var stats = S.overallStats(state);
    var tracked = recs.filter(function (r) { return r.sessions > 0; }).length;
    var chat = App.ui.analystChat || [];
    var tab = ['overview', 'weights', 'trends', 'chat'].indexOf(App.ui.analystTab) > -1 ? App.ui.analystTab : 'overview';
    var name = String(state.profile && state.profile.name || '').trim();
    var hello = name ? 'Привет, ' + name + '!' : 'Привет!';
    var heroText = actionList.length
      ? 'Нашёл ' + actionList.length + ' ' + S.plural(actionList.length, 'подсказку', 'подсказки', 'подсказок') + ' по весам. Первая — «' + actionList[0].name + '»: ' + recShort(actionList[0]) + '.'
      : stats.workouts
        ? 'Слежу за ' + tracked + ' ' + S.plural(tracked, 'упражнением', 'упражнениями', 'упражнениями') + '. Пока вес менять рано — записывайте повторы в каждом подходе.'
        : 'Начните с первой тренировки: запишите повторы, и я покажу, когда повышать или снижать вес.';

    var head = '<div class="page-head">' +
      '<div><span class="eyebrow">ИИ-ассистент</span><h2>Твой прогресс</h2><p class="page-head__sub">Разбор тренировок и восстановления</p></div>' +
      '<span class="analyst-badge">' + U.icon('sparkles', 13) + ' ' + esc(onlineStatus().label) + '</span>' +
      '</div>';

    var hero = '<section class="analyst-hero">' +
      '<span class="analyst-hero__glow" aria-hidden="true"></span>' +
      '<span class="analyst-hero__kicker">' + U.icon('sparkles', 13) + ' персональный разбор</span>' +
      '<h3>' + esc(hello) + '</h3>' +
      '<p>' + esc(heroText) + '</p>' +
      '<div class="analyst-hero__actions">' +
      '<button type="button" class="analyst-hero__btn" data-action="analyst-tab" data-tab="chat">' + U.icon('message', 15) + ' Спросить ассистента</button>' +
      (actionList.length ? '<button type="button" class="analyst-hero__btn is-ghost" data-action="analyst-tab" data-tab="weights">К весам ' + U.icon('arrow-right', 14) + '</button>' : '') +
      '</div>' +
      '</section>';

    var tabs = analystTabs(tab, actionList.length, trends.length, chat.length);
    var body = '';

    if (tab === 'overview') {
      body = analystStats(stats, tracked, org) +
        insightCards(state, stats, trends) +
        '<div class="section-label"><span>Организм</span><button type="button" class="text-btn" data-action="analyst-tab" data-tab="trends">Вся динамика</button></div>' +
        organismPanel(org, false) +
        '<div class="section-label"><span>Рекомендации по весам</span><button type="button" class="text-btn" data-action="analyst-tab" data-tab="weights">Все</button></div>' +
        recListHtml(shownRecs.slice(0, 2), actionList);
      if (shownRecs.length > 2) {
        body += '<button type="button" class="btn btn--ghost btn--wide analyst-more" data-action="analyst-tab" data-tab="weights">Ещё ' + (shownRecs.length - 2) + ' ' + S.plural(shownRecs.length - 2, 'рекомендация', 'рекомендации', 'рекомендаций') + '</button>';
      }
      body += '<div class="section-label"><span>Быстрые темы</span><span>Вейдер</span></div>' +
        '<div class="principle-list">' + principlesHtml() + '</div>' +
        '<div class="section-label"><span>Мифы и факты</span></div>' +
        '<div class="myth-list">' + mythsHtml() + '</div>' +
        '<div class="source-note source-note--quiet">' + U.icon('book', 15) + '<span>База знаний: принципы тренировок Джо Вейдера и восстановление. Рекомендации по весам и оценка организма считаются локально по вашей истории; чат при наличии сети отвечает онлайн, при сбое — из локальной базы.</span></div>';
    } else if (tab === 'weights') {
      body = recListHtml(shownRecs, actionList) +
        '<div class="analyst-howto">' +
        '<span class="analyst-howto__icon">' + U.icon('grip', 18) + '</span>' +
        '<div><strong>Как я считаю вес</strong><p>Беру самый тяжёлый рабочий вес из подходов тренировки и повторы на нём. Сравниваю две последние тренировки с одинаковым весом и целевым диапазоном плана. Верх диапазона два раза подряд — повышаю. Ниже нижней границы два раза подряд — снижаю. Три одинаковых результата — предлагаю разгрузку.</p></div>' +
        '</div>' +
        '<div class="source-note source-note--quiet">' + U.icon('info', 15) + '<span>Рекомендации носят тренировочный характер. При боли, травме или заболевании обратитесь к врачу.</span></div>';
    } else if (tab === 'trends') {
      var best = trends.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
      var balance = S.groupBalance(state, 28);
      body = '<div class="trend-summary">' +
        '<div class="trend-summary__card"><small>Личных рекордов</small><strong>' + stats.prs + '</strong></div>' +
        '<div class="trend-summary__card"><small>Упражнений</small><strong>' + tracked + '</strong></div>' +
        '<div class="trend-summary__card"><small>Лучший рост</small><strong>' + (best && best.pct > 0 ? '+' + best.pct + '%' : '—') + '</strong></div>' +
        '</div>' +
        '<div class="section-label"><span>Организм</span><span>сон, вес, восстановление</span></div>' +
        organismPanel(org, true) +
        '<div class="section-label"><span>Силовая динамика</span><span>' + trends.length + '</span></div>' +
        (trends.length
          ? '<div class="trend-list">' + trends.map(trendRow).join('') + '</div>'
          : '<div class="analyst-empty"><span class="analyst-empty__art">' + U.icon('chart', 28) + '</span><h3>Нужно ещё немного данных</h3><p>Динамика появится после двух тренировок с записанными повторами. Пока можно разобрать технику или план недели в чате.</p><button type="button" class="btn btn--soft btn--small" data-action="analyst-tab" data-tab="chat">' + U.icon('message', 15) + ' Открыть чат</button></div>') +
        balancePanel(balance) +
        '<div class="source-note source-note--quiet">' + U.icon('chart', 15) + '<span>1ПМ — расчётный максимум по формуле Эпли. Он нужен для сравнения тренировок с разным весом и числом повторов. Баланс считается по рабочим подходам за последние 4 недели. Вес, сон, энергия и крепатура — по вашим записям; это тренировочные ориентиры, а не медицинские показатели.</span></div>';
    } else {
      body = chatPanel(chat);
    }

    screen.innerHTML = head + hero + tabs + body;
    var log = screen.querySelector('#analystChatLog');
    if (log) log.scrollTop = log.scrollHeight;
  };

  /* ------------------------------------------------------------------ */
  /* Вопросы и ответы                                                    */
  /* ------------------------------------------------------------------ */

  function findExerciseInQuestion(question) {
    var qn = ' ' + S.normalize(question) + ' ';
    var candidates = {};
    (App.state.templates || []).forEach(function (t) {
      (t.exercises || []).forEach(function (ex) { if (ex.name) candidates[S.normalize(ex.name)] = ex.name; });
    });
    (App.state.history || []).forEach(function (h) {
      (h.exercises || []).forEach(function (ex) { if (ex.name) candidates[S.normalize(ex.name)] = ex.name; });
    });
    var tokens = qn.trim().split(/\s+/).filter(function (t) { return t.length >= 3; });
    var best = null;
    var bestScore = 0;
    Object.keys(candidates).forEach(function (key) {
      var score = 0;
      if (qn.indexOf(' ' + key + ' ') > -1) {
        score = 100;
      } else {
        var parts = key.split(' ').filter(function (p) { return p.length >= 3; });
        if (!parts.length) return;
        var hits = parts.filter(function (p) {
          return tokens.some(function (t) { return t.indexOf(p) > -1 || p.indexOf(t) > -1; });
        }).length;
        score = hits / parts.length;
      }
      if (score > bestScore) {
        bestScore = score;
        best = candidates[key];
      }
    });
    if (bestScore >= 0.5) return best;
    var aliases = {
      'жим': 'жим', 'присед': 'присед', 'становая': 'становая', 'тяга': 'тяга',
      'бицепс': 'бицепс', 'трицепс': 'трицепс', 'пресс': 'пресс', 'подтягивания': 'подтягивания',
      'отжимания': 'отжимания'
    };
    var aliasHit = null;
    Object.keys(aliases).forEach(function (alias) {
      if (qn.indexOf(' ' + alias + ' ') > -1 && candidates[alias] == null) aliasHit = alias;
    });
    if (aliasHit) {
      var keys = Object.keys(candidates).filter(function (key) { return key.indexOf(aliasHit) === 0 || key.indexOf(' ' + aliasHit) > -1; });
      if (keys.length) return candidates[keys[0]];
    }
    return null;
  }

  function bestKB(question) {
    var qn = S.normalize(question);
    var best = null;
    var bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      item.keywords.forEach(function (kw) {
        var nk = S.normalize(kw);
        if (!nk) return;
        if (qn.indexOf(nk) > -1) {
          score += 4 + Math.min(4, nk.length / 8);
        } else if (nk.indexOf(' ') < 0 && qn.split(' ').some(function (w) {
          return w.length >= 4 && (w.indexOf(nk) === 0 || nk.indexOf(w) === 0);
        })) {
          score += 2;
        }
      });
      var titleWords = S.normalize(item.title).split(' ');
      titleWords.forEach(function (w) {
        if (w.length >= 4 && qn.indexOf(w) > -1) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return bestScore >= 3 ? best : null;
  }

  function kbAnswer(item, detail) {
    var facts = item.answer.slice(0, detail ? 3 : 2);
    var text = facts.join('\n\n');
    if (!detail && item.tips && item.tips.length) text += '\n\nСовет: ' + item.tips[0];
    return {
      text: text,
      chips: (item.followups || []).slice(0, 3),
      topicId: item.id,
      exerciseName: null
    };
  }

  function summaryAnswer() {
    var state = App.state;
    var stats = S.overallStats(state);
    var recs = allRecommendations(state);
    var action = recs.filter(isActionable);
    var trends = buildTrends(state);
    var best = trends.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    var ws = S.weekStats(state, S.startOfWeek(new Date()));
    var lines = [
      'Твой срез: ' + stats.workouts + ' ' + S.plural(stats.workouts, 'тренировка', 'тренировки', 'тренировок') + ', ' + stats.totalSets + ' ' + S.plural(stats.totalSets, 'подход', 'подхода', 'подходов') + ' и ' + stats.prs + ' ' + S.plural(stats.prs, 'личный рекорд', 'личных рекорда', 'личных рекордов') + '.'
    ];
    lines.push('Средняя тренировка длится ' + stats.avgMinutes + ' мин. На этой неделе — ' + ws.doneDays + ' из ' + ws.planned + ' запланированных ' + S.plural(ws.planned, 'дня', 'дней', 'дней') + '. Серия — ' + stats.streak + ' ' + S.plural(stats.streak, 'неделя', 'недели', 'недель') + ' подряд.');
    if (action.length) {
      lines.push('Есть ' + action.length + ' ' + S.plural(action.length, 'рекомендация', 'рекомендации', 'рекомендаций') + ' по весам. Первая: «' + action[0].name + '» — ' + recShort(action[0]) + '.');
    } else if (stats.workouts) {
      lines.push('Пока нет поводов менять вес: записывайте повторы в каждом подходе. После двух одинаковых тренировок я дам точную рекомендацию.');
    } else {
      lines.push('Проведите первую тренировку и укажите повторы — тогда я смогу разобрать прогресс.');
    }
    if (best && best.pct > 0) {
      lines.push('Лучший рост — «' + best.name + '»: +' + best.pct + '% к расчётному максимуму.');
    }
    var org = buildOrganism(state);
    if (org.hasData) {
      var badSignals = org.signals.filter(function (s) { return s.kind === 'bad'; });
      var warnSignals = org.signals.filter(function (s) { return s.kind === 'warn'; });
      var goodSignals = org.signals.filter(function (s) { return s.kind === 'good'; });
      var keySig = (org.status.key === 'regress' ? (badSignals[0] || warnSignals[0]) : org.status.key === 'strain' ? (warnSignals[0] || badSignals[0]) : goodSignals[0]) || org.signals[0];
      lines.push('Организм: ' + org.status.label + (keySig ? ' — ' + keySig.text : '.'));
    } else {
      lines.push('Организм: пока нет взвешиваний и отметок самочувствия. Добавьте их — и я буду отслеживать прогресс или регресс.');
    }
    return {
      text: lines.join('\n\n'),
      chips: ['Какие веса повысить?', 'Как моё восстановление?', 'Что с моим весом?'],
      topicId: null,
      exerciseName: null,
      localOnly: true
    };
  }

  function exerciseAnswer(name, question) {
    var state = App.state;
    var rec = recommendationFor(state, name);
    var sessions = exerciseSessions(state, name);
    var qn = S.normalize(question);
    var lines = [];
    if (rec && (actionKinds(rec) || rec.kind === 'stagnant')) {
      lines.push(recText(rec));
      if (rec.kind === 'up' || rec.kind === 'add') {
        lines.push('Основание — «Принцип прогрессивной перегрузки» Джо Вейдера: нагрузка должна расти небольшими шагами, пока техника остаётся чистой.');
      } else if (rec.kind === 'down') {
        lines.push('Это не откат, а перезапуск: сначала возвращаем качество повторений, затем снова идём вверх.');
      } else {
        lines.push('При застое Вейдер советовал менять стимул, а не просто добавлять вес: диапазон повторений, темп, порядок упражнений или разгрузочная неделя.');
      }
    } else if (sessions.length && rec && rec.last) {
      var last = rec.last;
      var prev = sessions.length > 1 ? sessions[sessions.length - 2] : null;
      var weight = last.weight > 0 ? fmtKg(last.weight) + ' кг' : 'свой вес';
      var lastReps = last.topReps && last.topReps.length ? last.topReps : (last.reps || []);
      lines.push('Последняя запись по «' + name + '»: ' + weight + ' × ' + (lastReps.length ? lastReps.join(' · ') : last.best) + ' повт. Цель плана — ' + rec.target.label + '.');
      if (prev && prev.weight === last.weight && prev.best != null && last.best != null) {
        lines.push('По сравнению с предыдущей тренировкой: ' + (last.best > prev.best ? '+' : '') + (last.best - prev.best) + ' повтор в лучшем подходе. ' +
          (last.best > prev.best ? 'Прогресс есть — продолжай в том же духе.' : 'Пока без роста. Проверь сон, еду и отдых между подходами.'));
      } else {
        lines.push('Пока не вижу устойчивой картины для смены веса. Нужно ещё 1–2 тренировки с одинаковым весом и записанными повторами.');
      }
    } else {
      var cat = S.catalogByName(name);
      var group = cat ? cat.group : '';
      var ranges = { 'Грудь': '6–12', 'Спина': '6–12', 'Ноги': '8–12', 'Руки': '10–15', 'Плечи': '10–15', 'Пресс': '12–20' };
      lines.push('В истории пока нет «' + name + '». Добавьте упражнение в план и запишите повторы по подходам — после этого я смогу следить за прогрессом.');
      if (group) {
        lines.push('Для группы «' + group + '» ориентир Вейдера — 3–4 подхода по ' + (ranges[group] || '8–12') + ' повторений с запасом 1–2 повтора. Начните с комфортного веса и повышайте его только после уверенного верхнего диапазона.');
      }
    }
    var techMap = { 'присед': 'squat', 'жим': 'bench', 'становая': 'deadlift', 'подтяг': 'pullups', 'плеч': 'shoulders', 'бицепс': 'arms', 'трицепс': 'arms', 'пресс': 'abs' };
    var techId = null;
    Object.keys(techMap).forEach(function (k) { if (!techId && qn.indexOf(k) > -1) techId = techMap[k]; });
    if (techId && KB_BY_ID[techId] && /(техник|как делать|боль|болит|колен|поясниц|плеч|сустав|безопас)/.test(qn)) {
      var tech = KB_BY_ID[techId];
      if (tech) lines.push(tech.answer[0]);
    }
    if (/(техник|боль|травм)/.test(qn)) {
      lines.push('Техника важнее веса: контролируемое опускание, полная амплитуда и отсутствие острой боли. При боли в суставе упражнение лучше заменить.');
    } else if (/(отдых|пауза|перерыв)/.test(qn)) {
      lines.push('Отдых в базе — 90–180 секунд, в изоляции — 45–90. Следующий подход начинай, когда дыхание восстановлено.');
    }
    return {
      text: lines.join('\n\n'),
      chips: [
        'Когда повышать вес в ' + name + '?',
        'Почему нет прогресса в ' + name + '?'
      ],
      topicId: null,
      exerciseName: name
    };
  }

  function groupForQuestion(qn) {
    if (/(груд|жим лежа|жим лёжа)/.test(qn)) return 'Грудь';
    if (/(спин|широчайш|тяга верх|подтяг)/.test(qn)) return 'Спина';
    if (/(?:^|[^а-я])ног|квадрицепс|бицепс бедра|ягодиц|присед|выпад/.test(qn)) return 'Ноги';
    if (/(?:^|[^а-я])рук|бицепс[^ ]*$|трицепс/.test(qn)) return 'Руки';
    if (/(плеч|дельт|махи)/.test(qn)) return 'Плечи';
    if (/(пресс|корпус|живот|скручиван)/.test(qn)) return 'Пресс';
    return null;
  }

  function groupAnswer(group) {
    var planNames = [];
    (App.state.templates || []).forEach(function (t) {
      (t.exercises || []).forEach(function (ex) {
        var cat = S.catalogByName(ex.name);
        if (cat && cat.group === group && planNames.indexOf(ex.name) < 0) planNames.push(ex.name);
      });
    });
    var catalog = S.searchCatalog('', group).slice(0, 6).map(function (e) { return e.name; });
    var names = planNames.concat(catalog.filter(function (n) { return planNames.indexOf(n) < 0; })).slice(0, 6);
    var ranges = { 'Грудь': '6–12', 'Спина': '6–12', 'Ноги': '8–12', 'Руки': '10–15', 'Плечи': '10–15', 'Пресс': '12–20' };
    var lines = ['На группу «' + group + '» можно собрать тренировку из этих движений:'];
    names.forEach(function (n) { lines.push('• ' + n + ' — 3–4 × ' + (ranges[group] || '8–12')); });
    lines.push('Начни с базового многосуставного движения, изоляцию оставь на конец. Каждую неделю добавляй повтор или небольшой вес, а между тренировками одной группы давай 48–72 часа на восстановление.');
    return {
      text: lines.join('\n'),
      chips: ['Когда повышать вес?', 'Сколько подходов делать?', 'Как построить неделю?'],
      topicId: 'week-plan',
      exerciseName: null,
      localOnly: true
    };
  }

  function nutritionRedirectAnswer() {
    return {
      text: 'Вопросы о питании, калориях, КБЖУ и продуктах теперь разбирает отдельная вкладка «Питание». Там есть калькулятор нормы, дневник еды и рекомендации по набору массы или похудению.\n\nА здесь я помогаю только с тренировками и восстановлением: упражнения, техника, рабочий вес, подходы, отдых, сон и разгрузка.',
      chips: ['Когда повышать вес?', 'Сколько отдыхать между подходами?', 'Как восстановиться после тренировки?'],
      topicId: null,
      exerciseName: null,
      localOnly: true,
      link: { tab: 'nutrition', label: 'Открыть вкладку «Питание»' }
    };
  }

  function weightsAnswer() {
    var recs = allRecommendations(App.state);
    var action = recs.filter(isActionable);
    var tracked = recs.filter(function (r) { return r.sessions > 0; });
    var lines = [];
    if (action.length) {
      var bulletLines = [];
      action.slice(0, 5).forEach(function (r) { bulletLines.push('• ' + r.name + ' — ' + recShort(r)); });
      lines.push('На ближайшую тренировку вес стоит изменить в ' + action.length + ' ' + S.plural(action.length, 'упражнении', 'упражнениях', 'упражнениях') + ':');
      lines.push(bulletLines.join('\n'));
      lines.push('Нажмите «Применить» в карточке — новые веса попадут в план. Отработайте их 1–2 тренировки и снова запишите повторы, дальше посчитаю следующий шаг.');
    } else if (tracked.length) {
      lines.push('Сейчас менять вес не нужно: по ' + tracked.length + ' ' + S.plural(tracked.length, 'упражнению', 'упражнениям', 'упражнениям') + ' картина стабильная или пока мало данных.');
      lines.push('Правило: два раза подряд верх диапазона с чистым выполнением — повышаю вес. Два раза ниже нижней границы — снижаю. Записывайте повторы в каждом подходе, и я поймаю момент.');
    } else {
      lines.push('Чтобы советовать вес, нужна история. Проведите тренировку и укажите фактическое число повторов в каждом подходе.');
      lines.push('После 1–2 записей с одинаковым весом я покажу, когда повышать или снижать нагрузку.');
    }
    return {
      text: lines.join('\n\n'),
      chips: ['Мой прогресс', 'Покажи динамику', 'Почему нет прогресса?'],
      topicId: 'progressive-overload',
      exerciseName: null,
      localOnly: true
    };
  }

  function trendsAnswer() {
    var trends = buildTrends(App.state);
    var stats = S.overallStats(App.state);
    if (!trends.length) {
      return {
        text: 'Динамика появится после двух тренировок с записанными повторами по подходам. Пока в дневнике ' + stats.workouts + ' ' + S.plural(stats.workouts, 'тренировка', 'тренировки', 'тренировок') + ' и ' + stats.prs + ' ' + S.plural(stats.prs, 'личный рекорд', 'личных рекорда', 'личных рекордов') + ' — этого мало для сравнения.\n\nПроведите ещё одну тренировку и запишите повторы, затем спросите «покажи динамику».',
        chips: ['Мой прогресс', 'Когда повышать вес?', 'Как построить неделю?'],
        topicId: null,
        exerciseName: null,
        localOnly: true
      };
    }
    var best = trends.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    var lines = ['Динамика по вашим тренировкам:'];
    trends.slice(0, 6).forEach(function (t) {
      var metric = t.last.weight > 0 ? '≈1ПМ ' + fmtKg(t.last.metric) + ' кг' : 'лучший ' + t.last.best + ' повт.';
      lines.push('• ' + t.name + ' — ' + (t.pct > 0 ? '+' : '') + t.pct + '%, ' + metric + ' (' + t.sessions + ' ' + S.plural(t.sessions, 'тренировка', 'тренировки', 'тренировок') + ')');
    });
    if (best && best.pct > 0) {
      lines.push('Лучший рост — «' + best.name + '»: +' + best.pct + '% к расчётному максимуму. Всего личных рекордов: ' + stats.prs + '.');
    } else {
      lines.push('Яркого роста пока нет. Это нормально на коротком отрезке: проверьте сон, отдых и стресс. Если застой держится 2–3 недели, стоит сделать разгрузку.');
    }
    return {
      text: lines.join('\n'),
      chips: ['Какие веса повысить?', 'Почему нет прогресса?', 'Сколько отдыхать между подходами?'],
      topicId: null,
      exerciseName: null,
      localOnly: true
    };
  }

  function organismAnswer() {
    var org = buildOrganism(App.state);
    var lines = [];
    if (!org.hasData) {
      lines.push('Пока мне не за чем следить: нет тренировок с повторами, взвешиваний и отметок самочувствия.');
      lines.push('Что сделать: проведите тренировку и запишите повторы, добавьте вес в «Питании» или в «Дневнике», а в «Аналитике» нажмите «Отметить самочувствие» — сон, энергию и крепатуру. После этого я покажу, есть ли прогресс или регресс организма, и подскажу, что скорректировать.');
      return {
        text: lines.join('\n\n'),
        chips: ['Что ты умеешь?', 'Как построить неделю?', 'Мой прогресс'],
        topicId: null,
        exerciseName: null,
        localOnly: true
      };
    }
    lines.push('Статус организма: ' + org.status.label + '. ' + org.status.text);
    var notable = org.signals.filter(function (s) { return s.kind !== 'info'; });
    var shown = (notable.length ? notable : org.signals).slice(0, 4);
    if (shown.length) lines.push('Что вижу:\n' + shown.map(function (s) { return '• ' + s.text; }).join('\n'));

    var w = org.weight;
    if (w.count >= 1) {
      var wline = 'Вес: последнее взвешивание ' + fmt1(w.latest.weight) + ' кг (' + S.dayDateLabel(w.latest.date) + ')';
      if (w.change28 != null) wline += ', за 28 дней ' + fmtSigned(w.change28, 1) + ' кг';
      if (w.rate != null) wline += ', темп ' + weightRateText(w);
      if (w.configured) wline += ', цель — ' + GOAL_LABELS[w.goal];
      lines.push(wline + '.');
    } else {
      lines.push('Вес тела: взвешиваний пока нет. Добавьте вес в профиле «Питания» или в дневнике — и я включу его в оценку.');
    }

    var wb = org.wellbeing;
    if (wb.recent.length) {
      lines.push('Самочувствие за 7 дней (отметок: ' + wb.recent.length + '): сон ' + fmt1(wb.sleep) + ' ч, энергия ' + fmt1(wb.energy) + ' из 5, крепатура ' + fmt1(wb.soreness) + ' из 5.');
      if (!wb.today) lines.push('Сегодняшнюю отметку ещё не делали — это займёт полминуты: кнопка «Отметить самочувствие» в «Аналитике».');
    } else {
      lines.push('Самочувствие: отметок за последние 7 дней нет. Нажмите «Отметить самочувствие» в «Аналитике» — сон, энергия и крепатура помогут отличить нормальную нагрузку от перетренированности.');
    }

    if (org.strength.total) {
      var strLine = 'Силовые (по расчётному 1ПМ): растут — ' + org.strength.up + ', без изменений — ' + org.strength.flat + ', снижаются — ' + org.strength.down + '.';
      if (org.strength.best && org.strength.best.pct > 0) strLine += ' Лучший рост — «' + org.strength.best.name + '» (+' + org.strength.best.pct + '%).';
      lines.push(strLine);
    } else {
      lines.push('Силовые: для динамики нужно минимум две тренировки с записанными повторами.');
    }

    if (org.status.key === 'regress' || org.status.key === 'strain') {
      lines.push('Что делать: ближайшие 2–3 дня не увеличивайте вес и объём. При плохом сне или высокой крепатуре сделайте разгрузочную тренировку или день отдыха, цель — 7–9 часов сна. Если самочувствие не улучшается — обратитесь к врачу.');
    } else if (org.status.key === 'progress') {
      lines.push('Что делать: продолжайте в том же темпе, но не форсируйте прибавку веса — организм пока справляется. Записывайте повторы и самочувствие, чтобы я вовремя заметил разворот.');
    } else {
      lines.push('Что делать: записывайте повторы, вес и самочувствие регулярно — через 1–2 недели динамика станет информативнее, и я точнее скажу, прогресс это или регресс.');
    }
    return {
      text: lines.join('\n\n'),
      chips: ['Что с моим весом?', 'Как моё восстановление?', 'Мой прогресс'],
      topicId: null,
      exerciseName: null,
      localOnly: true
    };
  }

  function capabilitiesAnswer() {
    var name = String(App.state.profile && App.state.profile.name || '').trim();
    var mode = onlineEnabled() ? 'Когда есть интернет, я ищу ответ через онлайн-сервисы (AI Horde, GrexLabs, Pollinations), а при сбое или без сети отвечаю из локальной базы.' : 'Сейчас включён локальный режим: отвечаю из встроенной базы без интернета.';
    return {
      text: 'Я ИИ-ассистент по тренировкам и восстановлению' + (name ? ', ' + name : '') + '. ' + mode + '\n\nПомогаю по двум темам:\n\n• Тренировки — упражнения, техника, подходы, повторы, отдых, сплит, прогрессия, суперсеты и разбор ваших весов.\n• Восстановление и организм — сон, энергия, крепатура, перетренированность, разгрузка; слежу за силовой динамикой, весом тела и самочувствием, показываю прогресс или регресс.\n\nМогу разобрать конкретное упражнение по вашей истории, подсказать, когда повысить вес, или оценить, как организм переносит нагрузку. Спросите, например: «Когда повышать вес в приседаниях?» или «Как моё восстановление?». Вопросы о калориях, БЖУ и продуктах — во вкладке «Питание».',
      chips: ['Когда повышать вес?', 'Сколько подходов делать?', 'Как построить неделю?'],
      topicId: 'about',
      exerciseName: null,
      localOnly: true
    };
  }

  function greetingAnswer() {
    var stats = S.overallStats(App.state);
    var name = String(App.state.profile && App.state.profile.name || '').trim();
    return {
      text: 'Привет' + (name ? ', ' + name : '') + '! Я помогу разобраться с тренировками и восстановлением. Вопросы по питанию — во вкладке «Питание».\n\n' +
        (stats.workouts
          ? 'Вижу ' + stats.workouts + ' ' + S.plural(stats.workouts, 'тренировку', 'тренировки', 'тренировок') + ' в дневнике. Можем разобрать веса, технику или план на неделю.'
          : 'Начнём с первой тренировки или с плана на неделю — спрашивайте.'),
      chips: ['Что ты умеешь?', 'Когда повышать вес?', 'Как построить неделю?'],
      topicId: 'about',
      exerciseName: null,
      localOnly: true
    };
  }

  function offTopicAnswer() {
    return {
      text: 'Это вне моей темы: я консультирую только по тренировкам и восстановлению. Вопросы о еде, калориях и БЖУ разбирает вкладка «Питание».\n\nМогу помочь с упражнениями и техникой, рабочим весом и повторами, планом недели, сном и разгрузкой. Спросите что-нибудь из этого — отвечу по делу.',
      chips: ['Что ты умеешь?', 'Когда повышать вес?', 'Как восстановиться?'],
      topicId: 'about',
      exerciseName: null,
      localOnly: true
    };
  }

  function fallbackAnswer() {
    return {
      text: 'Я ассистент по тренировкам и восстановлению. Уточните тему — например, назовите упражнение («жим лёжа», «приседания»), спросите про рабочий вес, повторы, отдых, технику, суперсеты или план недели.\n\nЕсли нужен общий разбор, напишите: «мой прогресс». Вопросы о питании — во вкладке «Питание».',
      chips: ['Мой прогресс', 'Когда повышать вес?', 'Как восстановиться?'],
      topicId: null,
      exerciseName: null
    };
  }

  function answerQuestion(question) {
    var qn = S.normalize(question);
    var words = qn.split(' ').filter(Boolean);
    var ctx = App.ui.analystCtx || {};
    var exercise = findExerciseInQuestion(question);
    var kb = bestKB(question);
    var followup = words.length <= 6 && /^(а|и|еще|ещё|подробнее|поподробнее|почему|зачем|тогда|и что|а если|а можно|а как|а почему|а что|что дальше|и дальше)(\s|$)/.test(qn);
    var detail = false;
    var offTopic = OFFTOPIC_RE.test(qn);

    if (/(что ты умеешь|кто ты|как ты работаешь|что можешь|твои возможности|помощь)/.test(qn)) return capabilitiesAnswer();
    if (/^(привет|здравствуй|здравствуйте|хай|добрый день|добрый вечер|доброе утро|ку)(\s|$)/.test(qn) && words.length <= 6) return greetingAnswer();
    if (/^(спасибо|благодарю|класс|супер|отлично|понял|поняла|ок|окей|хорошо)(\s|$)/.test(qn) && words.length <= 6) {
      return {
        text: 'Рад помочь! Если нужно, разберём ещё одно упражнение, рабочий вес или восстановление.',
        chips: ['Когда повышать вес?', 'Покажи динамику', 'Как восстановиться после тренировки?'],
        topicId: ctx.topicId || null,
        exerciseName: ctx.exercise || null,
        localOnly: true
      };
    }
    if (offTopic && !exercise) return offTopicAnswer();
    var trainingQuestion = /(упражнен|техник|подход|повтор|программ|сплит|разминк|отдых|восстанов|(?:^|[^а-я])сон(?![а-я])|спать|крепатур|перетрен|травм|сустав)/.test(qn);
    if (STRONG_NUTRITION_RE.test(qn) || (NUTRITION_RE.test(qn) && !exercise && !trainingQuestion)) return nutritionRedirectAnswer();
    if (ORGANISM_RE.test(qn)) return organismAnswer();

    if (!offTopic && !exercise && !kb && followup && ctx.exercise) exercise = ctx.exercise;
    if (!offTopic && !exercise && !kb && followup && ctx.topicId && KB_BY_ID[ctx.topicId]) {
      kb = KB_BY_ID[ctx.topicId];
      detail = true;
    }

    var summaryIntent = /(мой|моя|мои|общий|общая|итог|результат|статистик)/.test(qn) &&
      !/(как|что|почему|когда|сколько|принцип)/.test(qn);
    if (summaryIntent) return summaryAnswer();

    if (/(какие|что|где).*(вес|веса)|(вес|веса).*(повыс|сниз|менять|поднять|пора|хватит)/.test(qn)) return weightsAnswer();
    if (/(покажи|посмотри|открой|какая|какой|есть ли).*(динамик|тренд|прогресс)|^(динамика|тренды|график)/.test(qn)) return trendsAnswer();

    if (/(упражнен|трениров|качать|прокач|накач|программ)/.test(qn)) {
      var group = groupForQuestion(qn);
      if (group) return groupAnswer(group);
    }

    if (exercise) return exerciseAnswer(exercise, question);
    if (kb) return kbAnswer(kb, detail);
    return fallbackAnswer();
  }

  var ONLINE_CONTEXT_MAX = 3600;
  var ONLINE_RESPONSE_MAX = 64 * 1024;

  function ctxClip(value, max) {
    var text = String(value == null ? '' : value)
      .replace(/[\u0000-\u001F\u007F]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text.length > max) text = text.slice(0, max - 1).trim() + '…';
    return text;
  }

  /* Обезличенный контекст: только цифры, группы, названия упражнений и оценка организма.
     Имя профиля и любые поля анкеты сюда не попадают; длины строк ограничены. */
  function buildOnlineContext() {
    var state = App.state || {};
    var stats = S.overallStats(state);
    var parts = [];
    parts.push('Всего тренировок: ' + stats.workouts + '; подходов: ' + stats.totalSets + '; серия: ' + stats.streak + ' нед.; средняя длительность: ' + stats.avgMinutes + ' мин; личных рекордов: ' + stats.prs + '.');
    var ws = S.weekStats(state, S.startOfWeek(new Date()));
    parts.push('На этой неделе выполнено ' + ws.doneDays + ' из ' + ws.planned + ' запланированных дней.');
    var recent = (state.history || []).slice().sort(function (a, b) {
      return a.date === b.date ? (Number(a.finishedAt) || 0) - (Number(b.finishedAt) || 0) : String(a.date || '').localeCompare(String(b.date || ''));
    }).slice(-3).reverse();
    if (recent.length) {
      var rows = recent.map(function (h) {
        var exercises = (h.exercises || []).filter(function (e) { return Number(e.doneSets) > 0; }).slice(0, 5).map(function (e) {
          var results = S.setResults(e);
          if (!results.length) return ctxClip(e.name, 60) + ' ' + (Number(e.doneSets) || 0) + ' подх.';
          var parts = results.slice(0, 8).map(function (r) {
            var w = r.weight > 0 ? String(Math.round(r.weight * 100) / 100).replace('.', ',') + 'кг×' : '';
            return w + r.reps;
          });
          return ctxClip(e.name, 60) + ' ' + ctxClip(parts.join('/'), 50);
        });
        return ctxClip(h.date, 10) + ' «' + ctxClip(h.name, 60) + '»: ' + exercises.join('; ');
      });
      parts.push('Последние тренировки: ' + rows.join(' | '));
    }
    var balance = S.groupBalance(state, 28);
    if (balance.top) {
      parts.push('Баланс групп за 4 недели: ' + balance.items.filter(function (i) { return i.sets > 0; }).map(function (i) {
        return ctxClip(i.group, 30) + ' ' + i.pct + '%';
      }).join(', ') + '.');
    }
    var org = buildOrganism(state);
    if (org.weight.count) {
      var wline = 'Вес тела: последнее взвешивание ' + fmt1(org.weight.latest.weight) + ' кг';
      if (org.weight.change28 != null) wline += '; за 28 дней ' + fmtSigned(org.weight.change28, 1) + ' кг';
      if (org.weight.rate != null) wline += '; темп ' + weightRateText(org.weight);
      wline += '; цель: ' + ctxClip(org.weight.configured ? GOAL_LABELS[org.weight.goal] : 'не указана', 40) + '.';
      parts.push(wline);
    }
    if (org.wellbeing.recent.length) {
      parts.push('Самочувствие за 7 дней (отметок ' + org.wellbeing.recent.length + '): сон ' + fmt1(org.wellbeing.sleep) + ' ч, энергия ' + fmt1(org.wellbeing.energy) + ' из 5, крепатура ' + fmt1(org.wellbeing.soreness) + ' из 5.');
    }
    if (org.strength.total) {
      parts.push('Силовая динамика по расчётному 1ПМ: растут ' + org.strength.up + ', стабильны ' + org.strength.flat + ', снижаются ' + org.strength.down + ' упражнений.');
    }
    if (org.hasData) {
      parts.push('Оценка организма: ' + ctxClip(org.status.label, 40) + '. ' + org.signals.filter(function (s) { return s.kind !== 'info'; }).slice(0, 3).map(function (s) { return ctxClip(s.text, 140); }).join(' '));
    }
    var out = parts.map(function (p) { return ctxClip(p, 900); }).join('\n');
    if (out.length > ONLINE_CONTEXT_MAX) out = out.slice(0, ONLINE_CONTEXT_MAX - 1).trim() + '…';
    return out;
  }

  function cleanAiText(value) {
    var text = String(value || '')
      .replace(/\r/g, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/^\s*[-*•]\s+/gm, '• ')
      .replace(/^\s*\d+[.)]\s+/gm, '• ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (text.length > 2200) text = text.slice(0, 2190).replace(/\s+\S*$/, '') + '…';
    return text;
  }

  function readLimitedResponse(res) {
    var len = Number(res.headers && res.headers.get ? res.headers.get('content-length') : NaN);
    if (isFinite(len) && len > ONLINE_RESPONSE_MAX) return Promise.reject(new Error('response too large'));
    if (res.body && typeof res.body.getReader === 'function' && typeof TextDecoder !== 'undefined') {
      var reader = res.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var total = 0;
      var text = '';
      function pump() {
        return reader.read().then(function (step) {
          if (step.done) return text + decoder.decode();
          total += step.value ? step.value.byteLength : 0;
          if (total > ONLINE_RESPONSE_MAX) {
            try { reader.cancel(); } catch (e) { /* ignore */ }
            throw new Error('response too large');
          }
          text += decoder.decode(step.value, { stream: true });
          return pump();
        });
      }
      return pump();
    }
    return res.text().then(function (t) {
      if (t.length > ONLINE_RESPONSE_MAX) throw new Error('response too large');
      return t;
    });
  }

  function onlineErrorNote(err) {
    var parts = (err && err.parts) || [err];
    var allTimeout = parts.length > 0 && parts.every(function (e) { return e && (e.kind === 'timeout' || e.message === 'timeout'); });
    if (allTimeout) return 'Онлайн-ассистент не ответил вовремя — показываю ответ из локальной базы. Попробуйте спросить ещё раз через минуту.';
    var limited = parts.some(function (e) { return e && (e.status === 402 || e.status === 429 || e.kind === 'rate'); });
    if (limited) return 'Онлайн-ассистент временно ограничил частоту запросов — показываю ответ из локальной базы. Попробуйте ещё раз чуть позже.';
    return 'Онлайн-ассистент сейчас недоступен, поэтому отвечаю из локальной базы. Попробуйте ещё раз чуть позже — соединение и ваши данные в порядке.';
  }

  var ONLINE_REFUSAL_RE = /^(?:извините[,.!\s]*)?(?:я\s+)?(?:отвечаю только на вопросы о тренировках и восстановлении|могу (?:помочь|ответить) только (?:с|по) (?:вопросам|тренировк)|не могу (?:помочь|ответить)[^.]{0,50}тренировк)/i;
  var ONLINE_NUTRITION_RE = /^вопросы о питании разбирает вкладка/i;

  function stripTrailingRefusal(value) {
    var t = String(value || '').trim();
    var patterns = [
      /\s+Я отвечаю только на во[а-яё]*…?\.?$/i,
      /\s+Я отвечаю только на вопросы о тренировках и восстановлении\.?$/i
    ];
    patterns.forEach(function (re) {
      var m = t.match(re);
      if (m && t.length - m[0].length >= 40) t = t.slice(0, t.length - m[0].length).trim();
    });
    return t;
  }

  function normalizeProviderAnswer(raw) {
    var text = String(raw || '')
      .replace(/[\s\S]*?<\/think>/gi, ' ')
      .replace(/^\s*(?:Ответ|Answer)\s*:\s*/i, '');
    text = stripTrailingRefusal(text);
    text = cleanAiText(text);
    return stripTrailingRefusal(text);
  }

  function isUsableAnswer(text) {
    if (!text || text.length < ONLINE_MIN_LEN) return false;
    if (ONLINE_REFUSAL_RE.test(text) || ONLINE_NUTRITION_RE.test(text)) return false;
    return (text.match(/[A-Za-zА-Яа-яЁё0-9]/g) || []).length >= 12;
  }

  function extractProviderContent(data) {
    var choice = data && data.choices && data.choices[0];
    var content = choice && ((choice.message && choice.message.content) || choice.text);
    if (Array.isArray(content)) {
      content = content.slice(0, 20).map(function (part) {
        if (part && typeof part.text === 'string') return part.text;
        return part && typeof part.content === 'string' ? part.content : '';
      }).join(' ');
    }
    return typeof content === 'string' ? content : '';
  }

  function providerPayload(provider, messages) {
    var payload = { model: provider.model, messages: messages, temperature: 0.4, max_tokens: 420 };
    if (provider.legacy) payload.private = true;
    return payload;
  }

  function buildOnlineMessages(question) {
    var system = 'Ты — фитнес-ассистент приложения «Мой фитнес». Отвечай ТОЛЬКО на вопросы о силовых тренировках, упражнениях, программах, технике, суперсетах, восстановлении, сне и реакции организма на нагрузку (вес тела, сон, энергия, крепатура, силовая динамика). Питание, калории, БЖУ и продукты — вне твоей темы: на такой вопрос верни ровно одну фразу: «Вопросы о питании разбирает вкладка «Питание» — там калькулятор КБЖУ и дневник еды.» Если вопрос вне тренировок и восстановления, верни ровно одну фразу: «Я отвечаю только на вопросы о тренировках и восстановлении.» Не ставь медицинских диагнозов, при острой боли советуй обратиться к врачу. Пиши по-русски, кратко: 2–6 предложений или 3–5 пунктов. Без markdown-таблиц. Не выдумывай данные о пользователе. Учитывай только переданный обезличенный контекст тренировок и организма: если в нём есть вес, сон, энергия, крепатура или силовая динамика, оцени, что говорит о прогрессе, а что о регрессе. Не упоминай, что ты языковая модель, и не давай советов по лекарствам. На вопросы о тренировках и восстановлении всегда давай полезный ответ, не отказывайся от них.\n\nОбезличенный контекст тренировок и организма:\n' + buildOnlineContext();
    return [
      { role: 'system', content: system },
      { role: 'user', content: ctxClip(question, 300) }
    ];
  }

  function startProviderRequest(provider, messages) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = null;
    var finished = false;
    function abort() {
      clearTimeout(timer);
      if (controller) { try { controller.abort(); } catch (e) { /* ignore */ } }
    }
    var promise = new Promise(function (resolve, reject) {
      function finish(err, text) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        if (err) reject(err); else resolve(text);
      }
      timer = setTimeout(function () {
        var e = new Error('timeout');
        e.kind = 'timeout';
        e.provider = provider.id;
        abort();
        finish(e);
      }, provider.timeout);
      var request;
      try {
        request = fetch(provider.url, {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          cache: 'no-store',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(providerPayload(provider, messages)),
          signal: controller ? controller.signal : undefined
        });
      } catch (e) {
        finish(e);
        return;
      }
      Promise.resolve(request).then(function (res) {
        if (!res.ok) {
          var httpErr = new Error('HTTP ' + res.status + ' (' + provider.id + ')');
          httpErr.status = res.status;
          httpErr.provider = provider.id;
          throw httpErr;
        }
        if (res.type && res.type !== 'cors' && res.type !== 'basic') throw new Error('bad response type');
        var ct = String((res.headers && res.headers.get ? res.headers.get('content-type') : '') || '').toLowerCase();
        if (ct.indexOf('application/json') !== 0) throw new Error('bad content-type');
        return readLimitedResponse(res);
      }).then(function (raw) {
        var data;
        try { data = JSON.parse(raw); } catch (e) { throw new Error('bad json'); }
        var text = normalizeProviderAnswer(extractProviderContent(data));
        if (!isUsableAnswer(text)) {
          var emptyErr = new Error('empty answer');
          emptyErr.kind = 'empty';
          emptyErr.provider = provider.id;
          throw emptyErr;
        }
        finish(null, text);
      }).catch(function (err) {
        if (err && !err.kind && (err.name === 'AbortError' || err.code === 20)) err.kind = 'abort';
        finish(err || new Error('request failed'));
      });
    });
    return { promise: promise, abort: abort, provider: provider };
  }

  function makeAggregateError(parts) {
    var err = new Error('online unavailable');
    err.parts = parts || [];
    var kinds = err.parts.map(function (e) { return e && (e.kind || ''); });
    err.kind = kinds.length && kinds.every(function (k) { return k === 'timeout'; }) ? 'timeout' : 'unavailable';
    return err;
  }

  function runOnlineWave(providers, messages, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var tasks = providers.map(function (p) { return startProviderRequest(p, messages); });
      var pending = tasks.length;
      var errors = [];
      var settled = false;
      var timer = null;
      function cleanup() {
        clearTimeout(timer);
        tasks.forEach(function (t) { t.abort(); });
      }
      function fail(err) {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      }
      timer = setTimeout(function () {
        var e = new Error('timeout');
        e.kind = 'timeout';
        errors.push(e);
        fail(makeAggregateError(errors));
      }, timeoutMs);
      tasks.forEach(function (task) {
        task.promise.then(function (text) {
          if (settled) return;
          settled = true;
          cleanup();
          resolve({ text: text, provider: task.provider.id, label: task.provider.label });
        }, function (err) {
          if (settled) return;
          errors.push(err || new Error('request failed'));
          pending -= 1;
          if (pending <= 0) fail(makeAggregateError(errors));
        });
      });
    });
  }

  function requestOnlineAnswer(question) {
    var messages = buildOnlineMessages(question);
    var waves = [1, 2].map(function (n) {
      return ONLINE_PROVIDERS.filter(function (p) { return p.wave === n; });
    });
    var allErrors = [];
    function runWave(i) {
      if (i >= waves.length) return Promise.reject(makeAggregateError(allErrors));
      return runOnlineWave(waves[i], messages, ONLINE_WAVE_TIMEOUT[i] || 12000).catch(function (err) {
        if (err && err.parts) allErrors = allErrors.concat(err.parts);
        else allErrors.push(err || new Error('request failed'));
        return runWave(i + 1);
      });
    }
    return runWave(0).then(function (result) { return result.text; });
  }

  function finishAnswer(result, extraText) {
    storeContext(result);
    App.ui.analystChat = (App.ui.analystChat || []).filter(function (m) { return m.role !== 'typing'; });
    App.ui.analystChat.push({
      role: 'analyst',
      text: result.text + (extraText ? '\n\n' + extraText : ''),
      chips: result.chips || [],
      link: result.link || null
    });
    if (App.ui.analystChat.length > 44) App.ui.analystChat = App.ui.analystChat.slice(-44);
    App.ui.analystTyping = false;
    App.renderAnalyst();
  }

  function storeContext(result) {
    var ctx = App.ui.analystCtx = App.ui.analystCtx || {};
    ctx.lastQuestion = '';
    if (result.exerciseName) {
      ctx.exercise = result.exerciseName;
      ctx.topicId = null;
    } else if (result.topicId) {
      ctx.topicId = result.topicId;
      ctx.exercise = null;
    }
  }

  function askAnalyst(text) {
    text = String(text || '').trim();
    if (!text || App.ui.analystTyping) return;
    App.ui.analystTyping = true;
    App.ui.analystTab = 'chat';
    App.ui.analystChat.push({ role: 'user', text: text });
    App.ui.analystChat.push({ role: 'typing' });
    if (App.ui.analystChat.length > 44) App.ui.analystChat = App.ui.analystChat.slice(-44);
    App.renderAnalyst();
    setTimeout(function () {
      var local = answerQuestion(text);
      if (!shouldAskOnline(text, local)) {
        finishAnswer(local);
        return;
      }
      requestOnlineAnswer(text).then(function (answer) {
        finishAnswer({ text: answer, chips: local.chips, topicId: local.topicId, exerciseName: local.exerciseName });
      }).catch(function (err) {
        finishAnswer(local, onlineErrorNote(err));
      });
    }, 430);
  }

  /* ------------------------------------------------------------------ */
  /* Действия                                                            */
  /* ------------------------------------------------------------------ */

  App.actions['go-analyst'] = function () { App.goTab('analyst'); };

  App.actions['analyst-tab'] = function (el) {
    var tab = el.getAttribute('data-tab');
    if (['overview', 'weights', 'trends', 'chat'].indexOf(tab) < 0) return;
    App.ui.analystTab = tab;
    App.renderAnalyst();
    if (tab === 'chat') {
      var input = document.querySelector('#screen-analyst [name="question"]');
      if (input && !App.ui.analystTyping) {
        try { input.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }
  };

  App.actions['analyst-ask'] = function (el) {
    App.ui.analystTab = 'chat';
    askAnalyst(el.getAttribute('data-q') || '');
  };

  App.actions['analyst-chip'] = function (el) {
    askAnalyst(el.getAttribute('data-q'));
  };

  App.actions['analyst-go'] = function (el) {
    var tab = el.getAttribute('data-tab');
    if (tab) App.goTab(tab);
  };

  App.actions['apply-rec'] = function (el) {
    var name = el.getAttribute('data-name');
    if (!name) return;
    var rec = allRecommendations(App.state).filter(function (r) {
      return S.normalize(r.name) === S.normalize(name);
    })[0];
    if (!rec || !isActionable(rec)) return;
    var target = storeKg(rec.to);
    var updated = 0;
    App.state.templates.forEach(function (t) {
      t.exercises.forEach(function (ex) {
        if (S.normalize(ex.name) !== S.normalize(name)) return;
        ex.weight = target;
        updated++;
      });
    });
    if (!updated) {
      U.toast('Этого упражнения нет в шаблонах плана', 'error');
      return;
    }
    App.persist();
    U.toast('Вес обновлён: ' + fmtKg(rec.to) + ' кг · ' + updated + ' ' + S.plural(updated, 'упражнение', 'упражнения', 'упражнений'), 'success', 'check-circle');
  };

  App.actions['analyst-principle'] = function (el) {
    openPrinciple(el.getAttribute('data-id'));
  };

  App.actions['wellbeing-add'] = function () {
    openWellbeingSheet();
  };

  App.actions['analyst-myth'] = function (el) {
    var id = el.getAttribute('data-id');
    var myth = MYTHS.filter(function (m) { return m.id === id; })[0];
    if (!myth) return;
    var open = App.ui.mythOpen || (App.ui.mythOpen = []);
    var i = open.indexOf(id);
    if (i > -1) open.splice(i, 1); else open.push(id);
    var isOpen = open.indexOf(id) > -1;
    var card = el.closest('.myth-item');
    if (!card) {
      App.renderAnalyst();
      return;
    }
    card.classList.toggle('is-open', isOpen);
    el.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    var fact = card.querySelector('.myth-item__fact');
    if (isOpen && !fact) {
      fact = document.createElement('div');
      fact.className = 'myth-item__fact';
      fact.innerHTML = '<div class="myth-item__fact-box"><b>На самом деле</b>' + esc(myth.fact) + '</div>';
      card.appendChild(fact);
    } else if (!isOpen && fact) {
      fact.parentNode.removeChild(fact);
    }
  };

  App.actions['analyst-knowledge'] = function () {
    U.openSheet({
      full: true,
      className: 'sheet--knowledge',
      kicker: 'База знаний',
      title: 'Тренировки и восстановление',
      subtitle: KB.length + ' тем: техника, прогрессия, суперсеты и восстановление',
      content: '<div class="principle-list is-sheet">' + KB.map(function (item, i) {
        return '<button type="button" class="principle-row" data-action="analyst-principle" data-id="' + item.id + '">' +
          '<span class="principle-row__num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="principle-row__text"><strong>' + esc(item.title) + '</strong><small>' + esc(item.summary) + '</small></span>' +
          U.icon('chevron-right', 16) +
          '</button>';
      }).join('') + '</div>',
      footer: '<button type="button" class="btn btn--ghost btn--wide" data-sheet-close>Закрыть</button>'
    });
  };

  function openPrinciple(id) {
    var item = KB_BY_ID[id];
    if (!item) return;
    var category = item.category === 'nutrition' ? 'Питание' : item.category === 'recovery' ? 'Восстановление' : item.category === 'safety' ? 'Безопасность' : 'Тренировки';
    var tips = item.tips && item.tips.length
      ? '<div class="kb-tips">' + item.tips.map(function (t) { return '<div class="kb-tip">' + U.icon('check-circle', 14) + '<span>' + esc(t) + '</span></div>'; }).join('') + '</div>'
      : '';
    U.openSheet({
      className: 'sheet--principle',
      kicker: category,
      title: item.title,
      subtitle: item.summary,
      content: '<div class="kb-text">' + item.answer.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' + tips +
        '<div class="source-note source-note--quiet">' + U.icon('info', 15) + '<span>Материал носит справочный характер. При травмах и ограничениях проконсультируйтесь с врачом.</span></div>',
      footer: '<button type="button" class="btn btn--ghost btn--wide" data-sheet-close>Понятно</button>'
    });
  }

  window.addEventListener('online', function () {
    if (App.ui && App.ui.tab === 'analyst' && !App.ui.analystTyping) App.renderAnalyst();
  });
  window.addEventListener('offline', function () {
    if (App.ui && App.ui.tab === 'analyst' && !App.ui.analystTyping) App.renderAnalyst();
  });

  document.addEventListener('submit', function (ev) {
    var form = ev.target && ev.target.closest ? ev.target.closest('[data-analyst-form]') : null;
    if (!form) return;
    ev.preventDefault();
    var input = form.querySelector('[name="question"]');
    var value = input ? input.value : '';
    if (input) input.value = '';
    askAnalyst(value);
  });
})();
