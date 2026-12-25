/* База упражнений и иллюстрации: Exercise data by RepDB (https://repdb.co); вариации — FitApp 2.4.1 */
(function (root) {
  root.EXERCISE_FAMILY_TITLES = {
  "abduction": "Отведение ног",
  "adduction": "Приведение ног",
  "barbell-row": "Тяги штанги в наклоне",
  "bench-press": "Жим лёжа и его варианты",
  "bicep-curl": "Сгибания рук на бицепс",
  "cable-row": "Горизонтальные тяги на блоке",
  "calf-raise": "Подъёмы на носки",
  "chest-press": "Жимы от груди",
  "concentration-curl": "Концентрированные сгибания",
  "crunch": "Скручивания",
  "db-row": "Тяги гантели и гири",
  "db-squat": "Приседания с гантелями и гирей",
  "deadlift": "Становая тяга",
  "dips": "Отжимания на брусьях",
  "dragon-flag": "«Драконий флаг»",
  "face-pull": "Тяга к лицу",
  "fly": "Разведения и сведения рук",
  "forearm": "Хват и предплечья",
  "front-raise": "Подъёмы перед собой",
  "glute-bridge": "Ягодичный мост",
  "good-morning": "Наклоны со штангой",
  "hammer-curl": "Молотковые сгибания",
  "handstand": "Стойка на руках и «уголок»",
  "hanging": "Вис и упор на локтях",
  "hip-thrust": "Хип-траст",
  "hyperextension": "Гиперэкстензия и разгибания спины",
  "incline-press": "Жим на наклонной скамье",
  "inverted-row": "Австралийские подтягивания и тяги на петлях",
  "kickback": "Отведение ноги назад",
  "landmine": "Жимы с упором в угол",
  "lat-pulldown": "Вертикальные тяги",
  "lateral-raise": "Махи в стороны",
  "leg-curl": "Сгибания ног",
  "leg-extension": "Разгибания ног",
  "leg-press": "Жим ногами",
  "leg-raise": "Подъёмы ног лёжа",
  "lunge": "Выпады",
  "medicine-ball": "Медбол",
  "mountain-climber": "«Альпинист»",
  "muscle-up": "Выходы силой",
  "nordic": "Нордические сгибания",
  "oblique-crunch": "Косые мышцы живота",
  "overhead-press": "Жимы над головой",
  "pallof": "Жим Паллофа",
  "pistol": "Приседания на одной ноге",
  "plank": "Планка и стабилизация",
  "plyo": "Прыжковые упражнения",
  "power-clean": "Взятие штанги на грудь",
  "preacher-curl": "Сгибания на скамье Скотта",
  "pull-through": "Тяга между ног",
  "pull-up": "Подтягивания",
  "pullover": "Пуловер",
  "push-press": "Швунги и трастеры",
  "push-up": "Отжимания",
  "rear-delt": "Задняя дельта",
  "reverse-curl": "Сгибания обратным хватом",
  "reverse-wrist-curl": "Разгибания запястий",
  "rollout": "Роллет",
  "romanian-deadlift": "Румынская тяга",
  "rotation": "Вращения плеча",
  "shrug": "Шраги",
  "side-bend": "Наклоны в сторону",
  "single-leg-rdl": "Румынская тяга на одной ноге",
  "spider-curl": "Сгибания «паук»",
  "split-squat": "Сплит-приседы",
  "squat": "Приседания со штангой",
  "step-up": "Вышагивания на платформу",
  "swing": "Махи гирей",
  "tibialis": "Тренировка передней поверхности голени",
  "triceps-extension": "Разгибания рук из-за головы и лёжа",
  "triceps-kickback": "Разгибания руки в наклоне",
  "triceps-pushdown": "Разгибания рук на блоке",
  "twist": "Скручивания корпуса",
  "upright-row": "Тяга к подбородку",
  "v-up": "Складки",
  "wrist-curl": "Сгибания запястий"
};
  root.EXERCISE_CATALOG = [
  {
    "name": "Жим штанги лёжа",
    "group": "Грудь",
    "image": "images/exercises/zhim-shtangi-ljozha-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Жим гантелей лежа",
    "group": "Грудь",
    "image": "images/exercises/zhim-gantelej-ljozha.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Пуловер",
    "group": "Грудь",
    "image": "images/exercises/pulover-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-pullover-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pullover"
  },
  {
    "name": "Сведение рук в кроссовере",
    "group": "Грудь",
    "image": "images/exercises/svedenie-v-krossovere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "fly"
  },
  {
    "name": "Сведения рук в тренажере бабочка",
    "group": "Грудь",
    "image": "images/exercises/svedenija-ruk-v-trenazhere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pec-deck-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "fly"
  },
  {
    "name": "Жим от груди в тренажере сидя",
    "group": "Грудь",
    "image": "images/exercises/zhim-ot-grudi-v-trenazhere-sidja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/chest-press-machine-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "chest-press"
  },
  {
    "name": "Разведение гантелей лежа",
    "group": "Грудь",
    "image": "images/exercises/razvedenie-gantelej-lezha-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "fly"
  },
  {
    "name": "Отжимания от пола",
    "group": "Грудь",
    "image": "images/exercises/otzhimanija-ot-pola-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/push-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Вертикальная тяга широким хватом",
    "group": "Спина",
    "image": "images/exercises/vertikalnaja-tjaga-shirokim-hvatom-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/lat-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lat-pulldown"
  },
  {
    "name": "Вертикальная тяга обратным хватом",
    "group": "Спина",
    "image": "images/exercises/vertikalnaja-tjaga-obratnym-hvatom-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/reverse-grip-lat-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lat-pulldown"
  },
  {
    "name": "Горизонтальная тяга в блочном тренажере",
    "group": "Спина",
    "image": "images/exercises/gorizontalnaja-tjaga-v-blochnom-trenazhere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-cable-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "cable-row"
  },
  {
    "name": "Подтягивания на перекладине",
    "group": "Спина",
    "image": "images/exercises/podtjagivanija-na-perekladine-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pull-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Гиперэкстензия (разгибание спины)",
    "group": "Спина",
    "image": "images/exercises/giperjekstenzija-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/back-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hyperextension"
  },
  {
    "name": "Тяга гантели одной рукой в наклоне",
    "group": "Спина",
    "image": "images/exercises/tjaga-ganteli-odnoj-rukoj-v-naklone-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-db-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-row"
  },
  {
    "name": "Пуловер в блочном тренажере стоя",
    "group": "Спина",
    "image": "images/exercises/pulover-v-blochnom-trenazhere-stoja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/straight-arm-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pullover"
  },
  {
    "name": "Тяга Т-штанги",
    "group": "Спина",
    "image": "images/exercises/tjaga-t-shtangi-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/t-bar-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Шраги со штангой",
    "group": "Спина",
    "image": "images/exercises/shragi-so-shtangoj-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/shrug-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "shrug"
  },
  {
    "name": "Тяга штанги в наклоне",
    "group": "Спина",
    "image": "images/exercises/tjaga-shtangi-v-naklone-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга штанги в наклоне обратным хватом",
    "group": "Спина",
    "image": "images/exercises/tjaga-shtangi-v-naklone-obratnym-hvatom-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/reverse-grip-bent-over-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Обратные разведения рук в тренажере",
    "group": "Спина",
    "image": "images/exercises/obratnye-razvedenija-ruk-v-trenazhere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-reverse-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rear-delt"
  },
  {
    "name": "Подъемы на носки в тренажере для жима ногами",
    "group": "Ноги",
    "image": "images/exercises/podemy-na-noski-v-trenazhere-dlja-zhima-nogami-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hack-squat-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъемы на носки сидя",
    "group": "Ноги",
    "image": "images/exercises/podemy-na-noski-sidja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъемы на носки стоя",
    "group": "Ноги",
    "image": "images/exercises/podemy-na-noski-stoja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/standing-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъём на носки",
    "group": "Ноги",
    "image": "images/exercises/podemy-noskov-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bodyweight-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Приседания в тренажере Смита",
    "group": "Ноги",
    "image": "images/exercises/prisedanija-v-trenazhere-smita-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания со штангой",
    "group": "Ноги",
    "image": "images/exercises/prisedanija-so-shtangoj-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания со штангой на груди в Смите",
    "group": "Ноги",
    "image": "images/exercises/prisedanija-so-shtangoj-na-grudi-v-smite-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-front-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Разгибания ног",
    "group": "Ноги",
    "image": "images/exercises/razgibanija-nog-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/leg-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-extension"
  },
  {
    "name": "Румынская тяга",
    "group": "Ноги",
    "image": "images/exercises/rumynskaja-tjaga-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/romanian-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "romanian-deadlift"
  },
  {
    "name": "Сгибание ног лежа",
    "group": "Ноги",
    "image": "images/exercises/sgibanie-nog-lezha-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/leg-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Сгибание ног сидя",
    "group": "Ноги",
    "image": "images/exercises/sgibanie-nog-sidja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-leg-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Сгибание ног стоя",
    "group": "Ноги",
    "image": "images/exercises/sgibanie-nog-stoja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-lying-leg-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Становая тяга на прямых ногах",
    "group": "Ноги",
    "image": "images/exercises/stanovaja-tjaga-na-prjamyh-nogah-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/stiff-leg-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "romanian-deadlift"
  },
  {
    "name": "Выпады с гантелями",
    "group": "Ноги",
    "image": "images/exercises/vypady-s-ganteljami-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Выпады со штангой",
    "group": "Ноги",
    "image": "images/exercises/vypady-so-shtangoj-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Вышагивания на платформу",
    "group": "Ноги",
    "image": "images/exercises/vyshagivanija-na-platformu-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/step-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "step-up"
  },
  {
    "name": "Гак-приседания",
    "group": "Ноги",
    "image": "images/exercises/gak-prisedanija-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hack-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Жим ногами",
    "group": "Ноги",
    "image": "images/exercises/zhim-nogami-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/leg-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-press"
  },
  {
    "name": "Наклоны со штангой на плечах",
    "group": "Ноги",
    "image": "images/exercises/naklony-so-shtangoj-na-plechah-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/good-morning-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "good-morning"
  },
  {
    "name": "Жим книзу в блочном тренажере",
    "group": "Руки",
    "image": "images/exercises/zhim-knizu-v-blochnom-trenazhere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/tricep-pushdown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-pushdown"
  },
  {
    "name": "Жим книзу одной рукой обратным хватом",
    "group": "Руки",
    "image": "images/exercises/zhim-knizu-odnoj-rukoj-obratnym-hvatom-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-tricep-pushdown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-pushdown"
  },
  {
    "name": "Концентрированный подъем на бицепс",
    "group": "Руки",
    "image": "images/exercises/koncentrirovannyj-podem-na-biceps-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/concentration-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "concentration-curl"
  },
  {
    "name": "Молоток",
    "group": "Руки",
    "image": "images/exercises/molotok-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hammer-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hammer-curl"
  },
  {
    "name": "Отжимания на брусьях",
    "group": "Руки",
    "image": "images/exercises/otzhimanija-na-brusjah-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dips-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "dips"
  },
  {
    "name": "Отжимания от скамьи",
    "group": "Руки",
    "image": "images/exercises/otzhimanija-ot-skami-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bench-dips-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "dips"
  },
  {
    "name": "Подъем гантелей на бицепс в скамье Скотта",
    "group": "Руки",
    "image": "images/exercises/podem-gantelej-na-biceps-v-skame-skotta-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-preacher-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "preacher-curl"
  },
  {
    "name": "Подъем гантелей на бицепс стоя",
    "group": "Руки",
    "image": "images/exercises/podem-gantelej-na-biceps-stoja.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bicep-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Подъем штанги на бицепс обратным хватом",
    "group": "Руки",
    "image": "images/exercises/podem-shtangi-na-biceps-obratnym-hvatom-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/reverse-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "reverse-curl"
  },
  {
    "name": "Подъем штанги на бицепс стоя",
    "group": "Руки",
    "image": "images/exercises/podem-shtangi-na-biceps-stoja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Разгибание руки с гантелью из-за головы",
    "group": "Руки",
    "image": "images/exercises/razgibanie-ruki-s-gantelju-iz-za-golovy-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-dumbbell-overhead-tricep-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Разгибания руки с гантелью в наклоне",
    "group": "Руки",
    "image": "images/exercises/razgibanija-ruki-s-gantelju-v-naklone-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/tricep-kickback-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-kickback"
  },
  {
    "name": "Сгибание рук в запястьях",
    "group": "Руки",
    "image": "images/exercises/sgibanie-ruk-v-zapjastjah-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-wrist-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "wrist-curl"
  },
  {
    "name": "Сгибание рук на бицепс в кроссовере",
    "group": "Руки",
    "image": "images/exercises/sgibanie-ruk-na-biceps-v-krossovere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Французский жим лежа",
    "group": "Руки",
    "image": "images/exercises/francuzskij-zhim-lezha-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/skull-crusher-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Французский жим сидя",
    "group": "Руки",
    "image": "images/exercises/francuzskij-zhim-sidja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-dumbbell-tricep-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Жим Арнольда",
    "group": "Плечи",
    "image": "images/exercises/zhim-arnolda-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/arnold-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Жим гантелей сидя",
    "group": "Плечи",
    "image": "images/exercises/zhim-gantelej-sidja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-db-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Жим штанги сидя",
    "group": "Плечи",
    "image": "images/exercises/zhim-shtangi-sidja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-barbell-overhead-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Жим штанги стоя",
    "group": "Плечи",
    "image": "images/exercises/zhim-shtangi-stoja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ohp-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Подъем гантелей над головой через стороны",
    "group": "Плечи",
    "image": "images/exercises/podem-gantelej-nad-golovoj-cherez-storony-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/lateral-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lateral-raise"
  },
  {
    "name": "Подъем гантелей перед собой",
    "group": "Плечи",
    "image": "images/exercises/podem-gantelej-pered-soboj-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-front-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "front-raise"
  },
  {
    "name": "Разведение гантелей стоя",
    "group": "Плечи",
    "image": "images/exercises/razvedenie-gantelej-stoja-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/lateral-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lateral-raise"
  },
  {
    "name": "Рывок штанги на грудь",
    "group": "Плечи",
    "image": "images/exercises/ryvok-shtangi-na-grud-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hang-power-clean-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "power-clean"
  },
  {
    "name": "Косые скручивания",
    "group": "Пресс",
    "image": "images/exercises/kosye-skruchivanija-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cross-body-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "oblique-crunch"
  },
  {
    "name": "Обратные скручивания",
    "group": "Пресс",
    "image": "images/exercises/obratnye-skruchivanija-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/reverse-crunches-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Скручивания",
    "group": "Пресс",
    "image": "images/exercises/skruchivanija-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/crunches-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Скручивания на коленях в блочном тренажере",
    "group": "Пресс",
    "image": "images/exercises/skruchivanija-na-kolenjah-v-blochnom-trenazhere-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Скручивания на римском стуле",
    "group": "Пресс",
    "image": "images/exercises/skruchivanija-na-rimskom-stule-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/decline-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Скручивания на скамье с наклоном вниз",
    "group": "Пресс",
    "image": "images/exercises/skruchivanija-na-skame-s-naklonom-vniz-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/decline-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Подъем ног в упоре на локтях",
    "group": "Пресс",
    "image": "images/exercises/podem-nog-v-upore-na-loktjah-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/captains-chair-leg-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hanging"
  },
  {
    "name": "Подъем ног в висе",
    "group": "Пресс",
    "image": "images/exercises/podem-nog-v-vise-foto.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hanging-leg-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hanging"
  },
  {
    "name": "Жим штанги на наклонной скамье",
    "group": "Грудь",
    "image": "images/exercises/zhim-shtangi-na-naklonnoj-skame.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/incline-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "incline-press"
  },
  {
    "name": "Жим гантелей на наклонной скамье",
    "group": "Грудь",
    "image": "images/exercises/zhim-gantelej-na-naklonnoj-skame.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/incline-db-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "incline-press"
  },
  {
    "name": "Разведение гантелей на наклонной скамье",
    "group": "Грудь",
    "image": "images/exercises/razvedenie-gantelej-na-naklonnoj-skame.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/incline-dumbbell-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "fly"
  },
  {
    "name": "Сведение рук в кроссовере с верхних блоков",
    "group": "Грудь",
    "image": "images/exercises/svedenie-ruk-v-krossovere-s-verhnih-blokov.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "fly"
  },
  {
    "name": "Жим в кроссовере стоя",
    "group": "Грудь",
    "image": "images/exercises/zhim-v-krossovere-stoja.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-chest-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "chest-press"
  },
  {
    "name": "Становая тяга",
    "group": "Спина",
    "image": "images/exercises/stanovaja-tjaga.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Тяга верхнего блока узким хватом",
    "group": "Спина",
    "image": "images/exercises/tjaga-verhnego-bloka-uzkim-hvatom.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/close-grip-lat-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lat-pulldown"
  },
  {
    "name": "Тяга в тренажёре с упором в грудь",
    "group": "Спина",
    "image": "images/exercises/tjaga-v-trenazhere-s-uporom-v-grud.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/chest-supported-machine-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга одной рукой на нижнем блоке",
    "group": "Спина",
    "image": "images/exercises/tjaga-odnoj-rukoj-na-nizhnem-bloke.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-seated-cable-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "cable-row"
  },
  {
    "name": "Шраги с гантелями",
    "group": "Спина",
    "image": "images/exercises/shragi-s-gantelyami.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-shrug-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "shrug"
  },
  {
    "name": "Болгарский сплит-присед",
    "group": "Ноги",
    "image": "images/exercises/bolgarskij-split-prised.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bulgarian-split-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "split-squat"
  },
  {
    "name": "Ягодичный мост со штангой",
    "group": "Ноги",
    "image": "images/exercises/jagodichnyj-most-so-shtangoj.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-glute-bridge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "glute-bridge"
  },
  {
    "name": "Разведение ног в тренажёре",
    "group": "Ноги",
    "image": "images/exercises/razvedenie-nog-v-trenazhere.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hip-abduction-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "abduction"
  },
  {
    "name": "Сведение ног в тренажёре",
    "group": "Ноги",
    "image": "images/exercises/svedenie-nog-v-trenazhere.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hip-adduction-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "adduction"
  },
  {
    "name": "Отведение ноги в кроссовере",
    "group": "Ноги",
    "image": "images/exercises/otvedenie-nogi-v-krossovere.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-kickback-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "kickback"
  },
  {
    "name": "Жим узким хватом",
    "group": "Руки",
    "image": "images/exercises/zhim-uzkim-hvatom.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/close-grip-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Разгибание рук на блоке",
    "group": "Руки",
    "image": "images/exercises/razgibanie-ruk-na-bloke.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/v-bar-tricep-pushdown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-pushdown"
  },
  {
    "name": "Разгибание одной руки на блоке",
    "group": "Руки",
    "image": "images/exercises/razgibanie-odnoj-ruki-na-bloke.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-tricep-pushdown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-pushdown"
  },
  {
    "name": "Подъём штанги на бицепс EZ-грифом",
    "group": "Руки",
    "image": "images/exercises/podem-shtangi-na-biceps-ez-grifom.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Подъём гантелей на бицепс на наклонной скамье",
    "group": "Руки",
    "image": "images/exercises/podem-gantelej-na-biceps-na-naklonnoj-skame.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/incline-db-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Жим в тренажёре на плечи",
    "group": "Плечи",
    "image": "images/exercises/zhim-v-trenazhere-na-plechi.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-shoulder-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Тяга к лицу на блоке",
    "group": "Плечи",
    "image": "images/exercises/tjaga-k-licu-na-bloke.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/face-pull-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "face-pull"
  },
  {
    "name": "Тяга штанги к подбородку",
    "group": "Плечи",
    "image": "images/exercises/tjaga-shtangi-k-podborodku.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/upright-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "upright-row"
  },
  {
    "name": "Обратная разводка в кроссовере",
    "group": "Плечи",
    "image": "images/exercises/obratnaya-razvodka-v-krossovere.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-reverse-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rear-delt"
  },
  {
    "name": "Махи гантелями в стороны сидя",
    "group": "Плечи",
    "image": "images/exercises/mahi-gantelyami-v-storony-sidya.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-dumbbell-lateral-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lateral-raise"
  },
  {
    "name": "Планка",
    "group": "Пресс",
    "image": "images/exercises/planka.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/plank-main.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "Боковая планка",
    "group": "Пресс",
    "image": "images/exercises/bokovaya-planka.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/side-plank-main.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "Скручивания на блоке",
    "group": "Пресс",
    "image": "images/exercises/skruchivaniya-na-bloke.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Велосипед",
    "group": "Пресс",
    "image": "images/exercises/velosiped.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bicycle-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "oblique-crunch"
  },
  {
    "name": "Роллет с колесом",
    "group": "Пресс",
    "image": "images/exercises/rollet-s-kolesom.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ab-wheel-rollout-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rollout"
  },
  {
    "name": "Жим штанги лёжа с паузой",
    "group": "Грудь",
    "image": "images/exercises/v-paused-bench-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/paused-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Жим штанги лёжа в тренажёре Смита",
    "group": "Грудь",
    "image": "images/exercises/v-smith-machine-bench-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Жим штанги на наклонной скамье в Смите",
    "group": "Грудь",
    "image": "images/exercises/v-smith-machine-incline-bench-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-incline-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "incline-press"
  },
  {
    "name": "Жим гантелей лёжа на полу",
    "group": "Грудь",
    "image": "images/exercises/v-dumbbell-floor-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-floor-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Отжимания с широкой постановкой рук",
    "group": "Грудь",
    "image": "images/exercises/v-wide-grip-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/wide-grip-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Отжимания с колен",
    "group": "Грудь",
    "image": "images/exercises/v-knee-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/knee-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Тяга на нижнем блоке двумя руками",
    "group": "Спина",
    "image": "images/exercises/v-seated-cable-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-cable-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "cable-row"
  },
  {
    "name": "Тяга на нижнем блоке широким хватом",
    "group": "Спина",
    "image": "images/exercises/v-wide-grip-seated-cable-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/wide-grip-seated-cable-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "cable-row"
  },
  {
    "name": "Тяга на нижнем блоке узким хватом",
    "group": "Спина",
    "image": "images/exercises/v-seated-cable-row-2.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-cable-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "cable-row"
  },
  {
    "name": "Тяга штанги в наклоне узким хватом",
    "group": "Спина",
    "image": "images/exercises/v-barbell-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга Т-штанги с упором в грудь",
    "group": "Спина",
    "image": "images/exercises/v-chest-supported-machine-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/chest-supported-machine-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга в тренажёре Смита в наклоне",
    "group": "Спина",
    "image": "images/exercises/v-smith-machine-bent-over-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-bent-over-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Вертикальная тяга V-образной рукоятью",
    "group": "Спина",
    "image": "images/exercises/v-v-bar-lat-pulldown.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/v-bar-lat-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lat-pulldown"
  },
  {
    "name": "Вертикальная тяга одной рукой",
    "group": "Спина",
    "image": "images/exercises/v-one-arm-lat-pulldown.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-lat-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lat-pulldown"
  },
  {
    "name": "Подтягивания обратным хватом",
    "group": "Спина",
    "image": "images/exercises/v-chin-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/chin-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания нейтральным хватом",
    "group": "Спина",
    "image": "images/exercises/v-neutral-grip-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/neutral-grip-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Австралийские подтягивания",
    "group": "Спина",
    "image": "images/exercises/v-inverted-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/inverted-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "inverted-row"
  },
  {
    "name": "Шраги в тренажёре Смита",
    "group": "Спина",
    "image": "images/exercises/v-smith-machine-shrug.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-shrug-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "shrug"
  },
  {
    "name": "Тяга к лицу с гантелями",
    "group": "Спина",
    "image": "images/exercises/v-dumbbell-face-pull.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-face-pull-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "face-pull"
  },
  {
    "name": "Становая тяга сумо",
    "group": "Спина",
    "image": "images/exercises/v-sumo-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/sumo-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Становая тяга с трэп-грифом",
    "group": "Спина",
    "image": "images/exercises/v-hex-bar-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hex-bar-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Румынская тяга с гантелями",
    "group": "Ноги",
    "image": "images/exercises/v-dumbbell-romanian-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-romanian-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "romanian-deadlift"
  },
  {
    "name": "Наклоны со штангой в Смите",
    "group": "Ноги",
    "image": "images/exercises/v-smith-machine-good-morning.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-good-morning-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "good-morning"
  },
  {
    "name": "Приседания со штангой с паузой",
    "group": "Ноги",
    "image": "images/exercises/v-pause-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pause-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания со штангой на груди",
    "group": "Ноги",
    "image": "images/exercises/v-front-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/front-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания сумо",
    "group": "Ноги",
    "image": "images/exercises/v-sumo-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/sumo-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-squat"
  },
  {
    "name": "Жим ногами узкой постановкой",
    "group": "Ноги",
    "image": "images/exercises/v-close-stance-leg-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/close-stance-leg-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-press"
  },
  {
    "name": "Жим ногами широкой постановкой",
    "group": "Ноги",
    "image": "images/exercises/v-wide-stance-leg-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/wide-stance-leg-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-press"
  },
  {
    "name": "Жим ногами одной ногой",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-press"
  },
  {
    "name": "Разгибание ног одной ногой",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-extension"
  },
  {
    "name": "Сгибание ног лёжа одной ногой",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-lying-leg-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-lying-leg-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Подъём на носки в тренажёре Смита",
    "group": "Ноги",
    "image": "images/exercises/v-smith-machine-calf-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъём на носки на одной ноге",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-calf-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Выпады назад с гантелями",
    "group": "Ноги",
    "image": "images/exercises/v-reverse-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/reverse-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Выпады в ходьбе",
    "group": "Ноги",
    "image": "images/exercises/v-walking-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/walking-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Ягодичный мост одной ногой",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-glute-bridge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-glute-bridge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "glute-bridge"
  },
  {
    "name": "Ягодичный мост в Смите",
    "group": "Ноги",
    "image": "images/exercises/v-smith-machine-hip-thrust.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-hip-thrust-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Отведение ноги назад",
    "group": "Ноги",
    "image": "images/exercises/v-glute-kickback.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/glute-kickback-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "kickback"
  },
  {
    "name": "Становая тяга на одной ноге",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-romanian-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-romanian-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "single-leg-rdl"
  },
  {
    "name": "Гоблет-присед",
    "group": "Ноги",
    "image": "images/exercises/v-goblet-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/goblet-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-squat"
  },
  {
    "name": "Подъём гантелей на бицепс сидя",
    "group": "Руки",
    "image": "images/exercises/v-seated-dumbbell-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/seated-dumbbell-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Подъём гантелей на бицепс обратным хватом",
    "group": "Руки",
    "image": "images/exercises/v-db-reverse-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-reverse-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "reverse-curl"
  },
  {
    "name": "Подъём штанги на бицепс узким хватом",
    "group": "Руки",
    "image": "images/exercises/v-close-grip-barbell-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/close-grip-barbell-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Разгибание рук на блоке V-рукоятью",
    "group": "Руки",
    "image": "images/exercises/v-v-bar-tricep-pushdown.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/v-bar-tricep-pushdown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-pushdown"
  },
  {
    "name": "Разгибание рук из-за головы на блоке",
    "group": "Руки",
    "image": "images/exercises/v-cable-overhead-tricep-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-overhead-tricep-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Французский жим с гантелями лёжа",
    "group": "Руки",
    "image": "images/exercises/v-lying-tricep-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/lying-tricep-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Разгибание запястий с гантелями",
    "group": "Руки",
    "image": "images/exercises/v-db-reverse-wrist-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-reverse-wrist-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "reverse-wrist-curl"
  },
  {
    "name": "Отжимания узким хватом",
    "group": "Руки",
    "image": "images/exercises/v-diamond-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/diamond-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Подъём штанги на бицепс в скамье Скотта",
    "group": "Руки",
    "image": "images/exercises/v-barbell-preacher-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-preacher-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "preacher-curl"
  },
  {
    "name": "Жим гантелей стоя",
    "group": "Плечи",
    "image": "images/exercises/v-dumbbell-shoulder-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-shoulder-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Жим в тренажёре Смита на плечи",
    "group": "Плечи",
    "image": "images/exercises/v-smith-machine-shoulder-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-shoulder-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Жим одной рукой в тренажёре",
    "group": "Плечи",
    "image": "images/exercises/v-single-arm-machine-shoulder-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-machine-shoulder-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Махи гантелями в стороны в наклоне",
    "group": "Плечи",
    "image": "images/exercises/v-rear-delt-fly.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/rear-delt-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rear-delt"
  },
  {
    "name": "Подъём штанги перед собой",
    "group": "Плечи",
    "image": "images/exercises/v-barbell-front-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-front-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "front-raise"
  },
  {
    "name": "Махи в кроссовере",
    "group": "Плечи",
    "image": "images/exercises/v-cable-lateral-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-lateral-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lateral-raise"
  },
  {
    "name": "Жим штанги из-за головы",
    "group": "Плечи",
    "image": "images/exercises/v-behind-the-neck-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/behind-the-neck-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Вращение плеча в кроссовере",
    "group": "Плечи",
    "image": "images/exercises/v-cable-external-rotation.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-external-rotation-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rotation"
  },
  {
    "name": "Подъём ног лёжа",
    "group": "Пресс",
    "image": "images/exercises/v-lying-leg-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/lying-leg-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-raise"
  },
  {
    "name": "Подъём коленей в висе",
    "group": "Пресс",
    "image": "images/exercises/v-hanging-knee-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hanging-knee-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hanging"
  },
  {
    "name": "Русский твист",
    "group": "Пресс",
    "image": "images/exercises/v-russian-twist.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/russian-twist-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "twist"
  },
  {
    "name": "Боковая планка с подъёмом ноги",
    "group": "Пресс",
    "image": "images/exercises/v-side-plank-leg-lift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/side-plank-leg-lift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "«Мёртвый жук»",
    "group": "Пресс",
    "image": "images/exercises/v-dead-bug.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dead-bug-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "«Альпинист»",
    "group": "Пресс",
    "image": "images/exercises/v-mountain-climbers.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/mountain-climbers-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "mountain-climber"
  },
  {
    "name": "Скручивания на тренажёре",
    "group": "Пресс",
    "image": "images/exercises/v-machine-seated-crunch.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-seated-crunch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "Подъём коленей в упоре на локтях",
    "group": "Пресс",
    "image": "images/exercises/v-captains-chair-knee-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/captains-chair-knee-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hanging"
  },
  {
    "name": "V-складка",
    "group": "Пресс",
    "image": "images/exercises/v-v-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/v-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "v-up"
  },
  {
    "name": "Жим штанги на скамье с наклоном вниз",
    "group": "Грудь",
    "image": "images/exercises/v-decline-bench-press-barbell.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/decline-bench-press-barbell-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Разведение гантелей на скамье с наклоном вниз",
    "group": "Грудь",
    "image": "images/exercises/v-decline-db-fly.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/decline-db-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "fly"
  },
  {
    "name": "Отжимания с ногами на возвышении",
    "group": "Грудь",
    "image": "images/exercises/v-decline-push-up.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/decline-push-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Отжимания от возвышения",
    "group": "Грудь",
    "image": "images/exercises/v-incline-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/incline-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Плиометрические отжимания",
    "group": "Грудь",
    "image": "images/exercises/v-plyo-push-up.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/plyo-push-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Отжимания с дефицитом",
    "group": "Грудь",
    "image": "images/exercises/v-deficit-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/deficit-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Отжимания лучника",
    "group": "Грудь",
    "image": "images/exercises/v-archer-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/archer-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Отжимания с хлопком",
    "group": "Грудь",
    "image": "images/exercises/v-clap-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/clap-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Жим штанги лёжа на полу",
    "group": "Грудь",
    "image": "images/exercises/v-floor-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/floor-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Жим гири лёжа на полу",
    "group": "Грудь",
    "image": "images/exercises/v-kettlebell-floor-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-floor-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Жим гантели одной рукой лёжа",
    "group": "Грудь",
    "image": "images/exercises/v-single-arm-dumbbell-bench-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-dumbbell-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Отжимания на брусьях с весом",
    "group": "Грудь",
    "image": "images/exercises/v-weighted-dips.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/weighted-dips-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "dips"
  },
  {
    "name": "Жим Свенда с блином",
    "group": "Грудь",
    "image": "images/exercises/v-svend-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/svend-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "chest-press"
  },
  {
    "name": "Жим штанги на наклонной скамье с паузой",
    "group": "Грудь",
    "image": "images/exercises/v-paused-incline-bench-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/paused-incline-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "incline-press"
  },
  {
    "name": "Жим штанги лёжа широким хватом",
    "group": "Грудь",
    "image": "images/exercises/v-wide-grip-bench-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/wide-grip-bench-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Отжимания на кольцах",
    "group": "Грудь",
    "image": "images/exercises/v-ring-push-up.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ring-push-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-up"
  },
  {
    "name": "Жим Спотто",
    "group": "Грудь",
    "image": "images/exercises/v-spoto-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/spoto-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bench-press"
  },
  {
    "name": "Подтягивания лучника",
    "group": "Спина",
    "image": "images/exercises/v-archer-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/archer-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания в гравитроне",
    "group": "Спина",
    "image": "images/exercises/v-assisted-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/assisted-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания с резиновой петлёй",
    "group": "Спина",
    "image": "images/exercises/v-band-assisted-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/band-assisted-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания за голову",
    "group": "Спина",
    "image": "images/exercises/v-behind-the-neck-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/behind-the-neck-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Вертикальная тяга из-за головы",
    "group": "Спина",
    "image": "images/exercises/v-behind-the-neck-lat-pulldown.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/behind-the-neck-lat-pulldown-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lat-pulldown"
  },
  {
    "name": "Узкие подтягивания",
    "group": "Спина",
    "image": "images/exercises/v-close-grip-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/close-grip-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Широкие подтягивания",
    "group": "Спина",
    "image": "images/exercises/v-wide-grip-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/wide-grip-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Негативные подтягивания",
    "group": "Спина",
    "image": "images/exercises/v-negative-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/negative-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания с паузой",
    "group": "Спина",
    "image": "images/exercises/v-pause-pull-up.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pause-pull-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания с дополнительным весом",
    "group": "Спина",
    "image": "images/exercises/v-weighted-pull-up.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/weighted-pull-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Подтягивания лопаток",
    "group": "Спина",
    "image": "images/exercises/v-scapular-pull-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/scapular-pull-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-up"
  },
  {
    "name": "Выходы силой на перекладине",
    "group": "Спина",
    "image": "images/exercises/v-muscle-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/muscle-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "muscle-up"
  },
  {
    "name": "Пуловер со штангой лёжа",
    "group": "Спина",
    "image": "images/exercises/v-barbell-pullover.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-pullover-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pullover"
  },
  {
    "name": "Тяга EZ-штанги обратным хватом",
    "group": "Спина",
    "image": "images/exercises/v-ez-bar-reverse-grip-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-reverse-grip-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга штанги в наклоне обратным хватом в Смите",
    "group": "Спина",
    "image": "images/exercises/v-smith-machine-reverse-grip-bent-over-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-reverse-grip-bent-over-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга гантелей с упором в грудь",
    "group": "Спина",
    "image": "images/exercises/v-chest-supported-db-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/chest-supported-db-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-row"
  },
  {
    "name": "Тяга блока стоя на коленях",
    "group": "Спина",
    "image": "images/exercises/v-kneeling-cable-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kneeling-cable-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "cable-row"
  },
  {
    "name": "Тяга Пендли",
    "group": "Спина",
    "image": "images/exercises/v-pendlay-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pendlay-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "barbell-row"
  },
  {
    "name": "Тяга со стоек",
    "group": "Спина",
    "image": "images/exercises/v-rack-pull.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/rack-pull-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Становая тяга с дефицита",
    "group": "Спина",
    "image": "images/exercises/v-deficit-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/deficit-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Становая тяга с гантелями",
    "group": "Спина",
    "image": "images/exercises/v-dumbbell-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Становая тяга с паузой",
    "group": "Спина",
    "image": "images/exercises/v-pause-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pause-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Тяга гири одной рукой в наклоне",
    "group": "Спина",
    "image": "images/exercises/v-one-arm-kettlebell-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-kettlebell-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-row"
  },
  {
    "name": "Тяга гантели в планке",
    "group": "Спина",
    "image": "images/exercises/v-renegade-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/renegade-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-row"
  },
  {
    "name": "«Супермен» (гиперэкстензия лёжа)",
    "group": "Спина",
    "image": "images/exercises/v-superman.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/superman-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hyperextension"
  },
  {
    "name": "Гиперэкстензия в тренажёре",
    "group": "Спина",
    "image": "images/exercises/v-machine-back-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-back-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hyperextension"
  },
  {
    "name": "Тяга на петлях TRX",
    "group": "Спина",
    "image": "images/exercises/v-trx-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/trx-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "inverted-row"
  },
  {
    "name": "Тяга на кольцах",
    "group": "Спина",
    "image": "images/exercises/v-ring-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ring-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "inverted-row"
  },
  {
    "name": "Тяга резинового эспандера стоя",
    "group": "Спина",
    "image": "images/exercises/v-banded-standing-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-standing-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "inverted-row"
  },
  {
    "name": "Шраги со штангой за спиной",
    "group": "Спина",
    "image": "images/exercises/v-behind-the-back-barbell-shrug.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/behind-the-back-barbell-shrug-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "shrug"
  },
  {
    "name": "Шраги с гантелями с упором в грудь",
    "group": "Спина",
    "image": "images/exercises/v-chest-supported-dumbbell-shrug.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/chest-supported-dumbbell-shrug-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "shrug"
  },
  {
    "name": "Болгарский сплит-присед со штангой",
    "group": "Ноги",
    "image": "images/exercises/v-barbell-bulgarian-split-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-bulgarian-split-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "split-squat"
  },
  {
    "name": "Болгарский сплит-присед с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-bulgarian-split-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-bulgarian-split-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "split-squat"
  },
  {
    "name": "Болгарский сплит-присед в Смите",
    "group": "Ноги",
    "image": "images/exercises/v-smith-machine-bulgarian-split.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-bulgarian-split-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "split-squat"
  },
  {
    "name": "Сплит-присед",
    "group": "Ноги",
    "image": "images/exercises/v-split-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/split-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "split-squat"
  },
  {
    "name": "Сплит-присед с гантелями",
    "group": "Ноги",
    "image": "images/exercises/v-dumbbell-split-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-split-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "split-squat"
  },
  {
    "name": "Выпады",
    "group": "Ноги",
    "image": "images/exercises/v-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Выпады назад со штангой",
    "group": "Ноги",
    "image": "images/exercises/v-barbell-reverse-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-reverse-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Выпады назад без веса",
    "group": "Ноги",
    "image": "images/exercises/v-bodyweight-reverse-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bodyweight-reverse-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Выпады назад с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-reverse-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-reverse-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Выпады назад в Смите",
    "group": "Ноги",
    "image": "images/exercises/v-smith-machine-reverse-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-reverse-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Казацкий присед",
    "group": "Ноги",
    "image": "images/exercises/v-cossack-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cossack-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-squat"
  },
  {
    "name": "Приседания со штангой на тумбу",
    "group": "Ноги",
    "image": "images/exercises/v-barbell-box-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-box-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания на тумбу",
    "group": "Ноги",
    "image": "images/exercises/v-box-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/box-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Фронтальные приседания с гантелями",
    "group": "Ноги",
    "image": "images/exercises/v-dumbbell-front-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-front-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания с гантелями",
    "group": "Ноги",
    "image": "images/exercises/v-db-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-squat"
  },
  {
    "name": "Приседания сумо с гантелью",
    "group": "Ноги",
    "image": "images/exercises/v-db-sumo-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/db-sumo-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-squat"
  },
  {
    "name": "Приседания с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "db-squat"
  },
  {
    "name": "Гоблет-выпады с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-goblet-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-goblet-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lunge"
  },
  {
    "name": "Приседания со штангой над головой",
    "group": "Ноги",
    "image": "images/exercises/v-overhead-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/overhead-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания Зерхера",
    "group": "Ноги",
    "image": "images/exercises/v-zercher-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/zercher-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседания с пятками на возвышении",
    "group": "Ноги",
    "image": "images/exercises/v-heel-elevated-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/heel-elevated-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Приседание пистолетом",
    "group": "Ноги",
    "image": "images/exercises/v-pistol-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pistol-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pistol"
  },
  {
    "name": "Приседание пистолетом с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-pistol-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-pistol-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pistol"
  },
  {
    "name": "Приседание креветкой",
    "group": "Ноги",
    "image": "images/exercises/v-shrimp-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/shrimp-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pistol"
  },
  {
    "name": "Сисси-присед",
    "group": "Ноги",
    "image": "images/exercises/v-sissy-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/sissy-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Хип-траст со штангой",
    "group": "Ноги",
    "image": "images/exercises/v-hip-thrust.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hip-thrust-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Хип-траст с гантелью",
    "group": "Ноги",
    "image": "images/exercises/v-dumbbell-hip-thrust.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-hip-thrust-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Хип-траст с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-hip-thrust.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-hip-thrust-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Хип-траст на одной ноге",
    "group": "Ноги",
    "image": "images/exercises/v-single-leg-hip-thrust.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-leg-hip-thrust-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Хип-траст с резиновой петлёй",
    "group": "Ноги",
    "image": "images/exercises/v-banded-hip-thrust.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-hip-thrust-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Ягодичный мост в тренажёре",
    "group": "Ноги",
    "image": "images/exercises/v-plate-loaded-glute-drive.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/plate-loaded-glute-drive-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hip-thrust"
  },
  {
    "name": "Ягодичный мост",
    "group": "Ноги",
    "image": "images/exercises/v-glute-bridge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/glute-bridge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "glute-bridge"
  },
  {
    "name": "Ягодичный мост с резиновой петлёй",
    "group": "Ноги",
    "image": "images/exercises/v-banded-glute-bridge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-glute-bridge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "glute-bridge"
  },
  {
    "name": "Наклоны с резиновой петлёй",
    "group": "Ноги",
    "image": "images/exercises/v-banded-good-morning.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-good-morning-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "good-morning"
  },
  {
    "name": "Наклоны без веса",
    "group": "Ноги",
    "image": "images/exercises/v-bodyweight-good-morning.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bodyweight-good-morning-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "good-morning"
  },
  {
    "name": "Румынская тяга с EZ-штангой",
    "group": "Ноги",
    "image": "images/exercises/v-ez-bar-romanian-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-romanian-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "romanian-deadlift"
  },
  {
    "name": "Румынская тяга с резиновой петлёй",
    "group": "Ноги",
    "image": "images/exercises/v-banded-romanian-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-romanian-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "romanian-deadlift"
  },
  {
    "name": "Румынская тяга в Смите",
    "group": "Ноги",
    "image": "images/exercises/v-smith-machine-rdl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/smith-machine-rdl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "romanian-deadlift"
  },
  {
    "name": "Румынская тяга с гантелью на одной ноге",
    "group": "Ноги",
    "image": "images/exercises/v-one-arm-single-leg-dumbbell-romanian-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-single-leg-dumbbell-romanian-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "single-leg-rdl"
  },
  {
    "name": "Становая тяга с гирей на одной ноге",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-single-leg-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-single-leg-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "single-leg-rdl"
  },
  {
    "name": "Становая тяга сумо с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-sumo-deadlift.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-sumo-deadlift-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "deadlift"
  },
  {
    "name": "Махи гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-swing.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-swing-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "swing"
  },
  {
    "name": "Махи гирей одной рукой",
    "group": "Ноги",
    "image": "images/exercises/v-one-arm-kettlebell-swing.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-kettlebell-swing-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "swing"
  },
  {
    "name": "Нордические сгибания ног",
    "group": "Ноги",
    "image": "images/exercises/v-nordic-hamstring-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/nordic-hamstring-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "nordic"
  },
  {
    "name": "Сгибание ног на фитболе",
    "group": "Ноги",
    "image": "images/exercises/v-ball-leg-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ball-leg-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Сгибание ног на петлях TRX",
    "group": "Ноги",
    "image": "images/exercises/v-trx-hamstring-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/trx-hamstring-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Обратное нордическое сгибание",
    "group": "Ноги",
    "image": "images/exercises/v-reverse-nordic-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/reverse-nordic-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "tibialis"
  },
  {
    "name": "Подъём на носки со штангой",
    "group": "Ноги",
    "image": "images/exercises/v-barbell-calf-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъём на носки «ослик»",
    "group": "Ноги",
    "image": "images/exercises/v-donkey-calf-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/donkey-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъём на носки в тренажёре",
    "group": "Ноги",
    "image": "images/exercises/v-machine-calf-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-calf-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "calf-raise"
  },
  {
    "name": "Подъём носков с гирей",
    "group": "Ноги",
    "image": "images/exercises/v-kettlebell-tibialis-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-tibialis-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "tibialis"
  },
  {
    "name": "Выпрыгивания из приседа",
    "group": "Ноги",
    "image": "images/exercises/v-jump-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/jump-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plyo"
  },
  {
    "name": "Запрыгивания на тумбу",
    "group": "Ноги",
    "image": "images/exercises/v-box-jump.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/box-jump-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plyo"
  },
  {
    "name": "Плиометрические выпады",
    "group": "Ноги",
    "image": "images/exercises/v-plyo-lunge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/plyo-lunge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plyo"
  },
  {
    "name": "Приседания с резиновой петлёй",
    "group": "Ноги",
    "image": "images/exercises/v-banded-squat.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-squat-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "squat"
  },
  {
    "name": "Боковая ходьба с резиновой петлёй",
    "group": "Ноги",
    "image": "images/exercises/v-banded-lateral-walk.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-lateral-walk-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "abduction"
  },
  {
    "name": "Тяга между ног на блоке",
    "group": "Ноги",
    "image": "images/exercises/v-cable-pull-through.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-pull-through-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-through"
  },
  {
    "name": "Тяга резиновой петли между ног",
    "group": "Ноги",
    "image": "images/exercises/v-band-pull-through.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/band-pull-through-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pull-through"
  },
  {
    "name": "Разгибание рук со штангой из-за головы",
    "group": "Руки",
    "image": "images/exercises/v-barbell-overhead-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-overhead-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Молотковые сгибания на блоке",
    "group": "Руки",
    "image": "images/exercises/v-cable-hammer-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-hammer-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hammer-curl"
  },
  {
    "name": "Разгибание руки на блоке в наклоне",
    "group": "Руки",
    "image": "images/exercises/v-cable-tricep-kickback.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-tricep-kickback-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-kickback"
  },
  {
    "name": "Молотковое сгибание поперёк корпуса",
    "group": "Руки",
    "image": "images/exercises/v-cross-body-hammer-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cross-body-hammer-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hammer-curl"
  },
  {
    "name": "Тяговое сгибание штанги на бицепс",
    "group": "Руки",
    "image": "images/exercises/v-drag-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/drag-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Сгибание «паук» с EZ-штангой",
    "group": "Руки",
    "image": "images/exercises/v-ez-bar-spider-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-spider-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "spider-curl"
  },
  {
    "name": "Сгибание «паук» с гантелями",
    "group": "Руки",
    "image": "images/exercises/v-spider-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/spider-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "spider-curl"
  },
  {
    "name": "Сгибание Зоттмана",
    "group": "Руки",
    "image": "images/exercises/v-zottman-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/zottman-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "reverse-curl"
  },
  {
    "name": "Молотковые сгибания на наклонной скамье",
    "group": "Руки",
    "image": "images/exercises/v-incline-hammer-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/incline-hammer-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hammer-curl"
  },
  {
    "name": "Молотковое сгибание одной рукой",
    "group": "Руки",
    "image": "images/exercises/v-single-arm-hammer-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/single-arm-hammer-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hammer-curl"
  },
  {
    "name": "Сгибания на бицепс в тренажёре",
    "group": "Руки",
    "image": "images/exercises/v-machine-bicep-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-bicep-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Сгибания на бицепс в тренажёре Скотта",
    "group": "Руки",
    "image": "images/exercises/v-machine-preacher-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-preacher-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "preacher-curl"
  },
  {
    "name": "Разгибание рук в тренажёре",
    "group": "Руки",
    "image": "images/exercises/v-machine-triceps-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/machine-triceps-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Отжимания на брусьях в гравитроне",
    "group": "Руки",
    "image": "images/exercises/v-assisted-dips.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/assisted-dips-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "dips"
  },
  {
    "name": "Французский жим с EZ-штангой из-за головы",
    "group": "Руки",
    "image": "images/exercises/v-ez-bar-overhead-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-overhead-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Французский жим с EZ-штангой лёжа",
    "group": "Руки",
    "image": "images/exercises/v-ez-bar-lying-tricep-extension.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-lying-tricep-extension-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "triceps-extension"
  },
  {
    "name": "Подъём двух гирь на бицепс",
    "group": "Руки",
    "image": "images/exercises/v-double-kettlebell-bicep-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/double-kettlebell-bicep-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "bicep-curl"
  },
  {
    "name": "Концентрированный подъём гири на бицепс",
    "group": "Руки",
    "image": "images/exercises/v-kettlebell-concentration-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-concentration-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "concentration-curl"
  },
  {
    "name": "Сгибание запястий на блоке",
    "group": "Руки",
    "image": "images/exercises/v-cable-wrist-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-wrist-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "wrist-curl"
  },
  {
    "name": "Ролик для запястий",
    "group": "Руки",
    "image": "images/exercises/v-wrist-roller.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/wrist-roller-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "forearm"
  },
  {
    "name": "Удержание блина щипковым хватом",
    "group": "Руки",
    "image": "images/exercises/v-plate-pinch.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/plate-pinch-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "forearm"
  },
  {
    "name": "Сгибание запястий с гантелями",
    "group": "Руки",
    "image": "images/exercises/v-dumbbell-wrist-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-wrist-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "wrist-curl"
  },
  {
    "name": "Сгибание запястий с гирей",
    "group": "Руки",
    "image": "images/exercises/v-kettlebell-wrist-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-wrist-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "wrist-curl"
  },
  {
    "name": "Разгибание запястий с гирей",
    "group": "Руки",
    "image": "images/exercises/v-kettlebell-reverse-wrist-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-reverse-wrist-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "reverse-wrist-curl"
  },
  {
    "name": "Разведение резиновой петли перед собой",
    "group": "Плечи",
    "image": "images/exercises/v-band-pull-apart.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/band-pull-apart-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rear-delt"
  },
  {
    "name": "Жим над головой с резиновой петлёй",
    "group": "Плечи",
    "image": "images/exercises/v-banded-overhead-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-overhead-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Тяга штанги на заднюю дельту",
    "group": "Плечи",
    "image": "images/exercises/v-barbell-rear-delt-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/barbell-rear-delt-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rear-delt"
  },
  {
    "name": "Подъём руки на блоке перед собой",
    "group": "Плечи",
    "image": "images/exercises/v-cable-front-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-front-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "front-raise"
  },
  {
    "name": "Тяга к подбородку на блоке",
    "group": "Плечи",
    "image": "images/exercises/v-cable-upright-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-upright-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "upright-row"
  },
  {
    "name": "Жим двух гирь над головой",
    "group": "Плечи",
    "image": "images/exercises/v-double-kettlebell-overhead-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/double-kettlebell-overhead-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Швунг двух гирь",
    "group": "Плечи",
    "image": "images/exercises/v-double-kettlebell-push-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/double-kettlebell-push-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-press"
  },
  {
    "name": "Швунг с гантелями",
    "group": "Плечи",
    "image": "images/exercises/v-dumbbell-push-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-push-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-press"
  },
  {
    "name": "Тяга гантелей к подбородку",
    "group": "Плечи",
    "image": "images/exercises/v-dumbbell-upright-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-upright-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "upright-row"
  },
  {
    "name": "Подъём EZ-штанги перед собой",
    "group": "Плечи",
    "image": "images/exercises/v-ez-bar-front-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-front-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "front-raise"
  },
  {
    "name": "Тяга EZ-штанги к подбородку",
    "group": "Плечи",
    "image": "images/exercises/v-ez-bar-upright-row.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/ez-bar-upright-row-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "upright-row"
  },
  {
    "name": "Отжимания в стойке на руках",
    "group": "Плечи",
    "image": "images/exercises/v-handstand-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/handstand-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "handstand"
  },
  {
    "name": "Жим с упором в угол",
    "group": "Плечи",
    "image": "images/exercises/v-landmine-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/landmine-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "landmine"
  },
  {
    "name": "Жим одной рукой с упором в угол",
    "group": "Плечи",
    "image": "images/exercises/v-one-arm-landmine-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-landmine-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "landmine"
  },
  {
    "name": "Жим гантели одной рукой",
    "group": "Плечи",
    "image": "images/exercises/v-one-arm-dumbbell-shoulder-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-dumbbell-shoulder-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Жим гири одной рукой",
    "group": "Плечи",
    "image": "images/exercises/v-one-arm-kettlebell-shoulder-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/one-arm-kettlebell-shoulder-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Отжимания «уголком»",
    "group": "Плечи",
    "image": "images/exercises/v-pike-push-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/pike-push-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "handstand"
  },
  {
    "name": "Швунг штанги",
    "group": "Плечи",
    "image": "images/exercises/v-push-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/push-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-press"
  },
  {
    "name": "Жим штанги стоя с паузой",
    "group": "Плечи",
    "image": "images/exercises/v-paused-ohp.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/paused-ohp-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "overhead-press"
  },
  {
    "name": "Махи в сторону лёжа на боку",
    "group": "Плечи",
    "image": "images/exercises/v-side-lying-lateral-raise.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/side-lying-lateral-raise-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "lateral-raise"
  },
  {
    "name": "Трастеры со штангой",
    "group": "Плечи",
    "image": "images/exercises/v-thruster.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/thruster-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "push-press"
  },
  {
    "name": "Тяга к лицу на петлях TRX",
    "group": "Плечи",
    "image": "images/exercises/v-trx-face-pull.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/trx-face-pull-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "face-pull"
  },
  {
    "name": "Y-разведение на петлях TRX",
    "group": "Плечи",
    "image": "images/exercises/v-trx-y-fly.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/trx-y-fly-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rear-delt"
  },
  {
    "name": "Внешняя ротация плеча с резиновой петлёй",
    "group": "Плечи",
    "image": "images/exercises/v-band-shoulder-external-rotation.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/band-shoulder-external-rotation-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "rotation"
  },
  {
    "name": "«Птица-собака»",
    "group": "Пресс",
    "image": "images/exercises/v-bird-dog.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bird-dog-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "Жим Паллофа на блоке",
    "group": "Пресс",
    "image": "images/exercises/v-cable-pallof-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cable-pallof-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pallof"
  },
  {
    "name": "Жим Паллофа с резиновой петлёй",
    "group": "Пресс",
    "image": "images/exercises/v-banded-pallof-press.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-pallof-press-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "pallof"
  },
  {
    "name": "Подъём ног в висе «складка»",
    "group": "Пресс",
    "image": "images/exercises/v-hanging-pike.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/hanging-pike-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hanging"
  },
  {
    "name": "Носки к перекладине",
    "group": "Пресс",
    "image": "images/exercises/v-toes-to-bar.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/toes-to-bar-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "hanging"
  },
  {
    "name": "«Драконий флаг»",
    "group": "Пресс",
    "image": "images/exercises/v-dragon-flag.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dragon-flag-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "dragon-flag"
  },
  {
    "name": "Махи ногами лёжа «флаттер»",
    "group": "Пресс",
    "image": "images/exercises/v-flutter-kicks.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/flutter-kicks-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-raise"
  },
  {
    "name": "«Ножницы»",
    "group": "Пресс",
    "image": "images/exercises/v-scissor-kicks.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/scissor-kicks-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-raise"
  },
  {
    "name": "Касания пяток",
    "group": "Пресс",
    "image": "images/exercises/v-heel-touches.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/heel-touches-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "oblique-crunch"
  },
  {
    "name": "«Складной нож»",
    "group": "Пресс",
    "image": "images/exercises/v-jackknife-sit-up.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/jackknife-sit-up-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "v-up"
  },
  {
    "name": "Подъёмы корпуса лёжа",
    "group": "Пресс",
    "image": "images/exercises/v-sit-ups.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/sit-ups-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "oblique-crunch"
  },
  {
    "name": "Наклоны в сторону с гантелью",
    "group": "Пресс",
    "image": "images/exercises/v-dumbbell-side-bend.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/dumbbell-side-bend-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "side-bend"
  },
  {
    "name": "Русский твист с гирей",
    "group": "Пресс",
    "image": "images/exercises/v-kettlebell-russian-twist.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/kettlebell-russian-twist-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "twist"
  },
  {
    "name": "Бросок медбола в пол",
    "group": "Пресс",
    "image": "images/exercises/v-medicine-ball-slam.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/medicine-ball-slam-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "medicine-ball"
  },
  {
    "name": "Бросок медбола в сторону",
    "group": "Пресс",
    "image": "images/exercises/v-medicine-ball-side-throw.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/medicine-ball-side-throw-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "medicine-ball"
  },
  {
    "name": "Подтягивание колен в планке",
    "group": "Пресс",
    "image": "images/exercises/v-plank-knee-tuck.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/plank-knee-tuck-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "«Кокон»",
    "group": "Пресс",
    "image": "images/exercises/v-cocoons.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/cocoons-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "crunch"
  },
  {
    "name": "«Дворники» лёжа",
    "group": "Пресс",
    "image": "images/exercises/v-supine-windshield-wipers.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/supine-windshield-wipers-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "twist"
  },
  {
    "name": "Подтягивание ног на скамье",
    "group": "Пресс",
    "image": "images/exercises/v-bench-leg-pull-in.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/bench-leg-pull-in-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-raise"
  },
  {
    "name": "Подтягивание колен на фитболе",
    "group": "Пресс",
    "image": "images/exercises/v-stability-ball-knee-tuck.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/stability-ball-knee-tuck-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "plank"
  },
  {
    "name": "Ягодичный мост на фитболе",
    "group": "Ноги",
    "image": "images/exercises/v-stability-ball-hip-bridge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/stability-ball-hip-bridge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "glute-bridge"
  },
  {
    "name": "Ягодичный мост на полусфере BOSU",
    "group": "Ноги",
    "image": "images/exercises/v-balance-dome-glute-bridge.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/balance-dome-glute-bridge-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "glute-bridge"
  },
  {
    "name": "Сгибание ног с резиновой петлёй стоя",
    "group": "Ноги",
    "image": "images/exercises/v-banded-standing-curl.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/banded-standing-curl-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "leg-curl"
  },
  {
    "name": "Отведение ноги лёжа на боку",
    "group": "Ноги",
    "image": "images/exercises/v-side-lying-hip-abduction.jpg",
    "origin": "https://huggingface.co/datasets/RepDB/exercise-dataset/resolve/main/images/flat/side-lying-hip-abduction-peak.webp",
    "page": "https://repdb.co/exercises/",
    "provider": "RepDB",
    "family": "abduction"
  }
];
})(typeof self !== 'undefined' ? self : this);
