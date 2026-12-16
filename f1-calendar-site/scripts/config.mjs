// Общие настройки. Для следующего сезона поменяйте YEAR.
export const YEAR = 2027;
export const SOURCE_URL = process.env.F1_SOURCE_URL || `https://raw.githubusercontent.com/sportstimes/f1/main/_db/f1/${YEAR}.json`;

// Длительность сессий, минуты
export const LENGTH = { fp1: 60, fp2: 60, fp3: 60, qualifying: 60, sprintQualifying: 45, sprint: 30, gp: 120 };
export const SESSION_NAME = {
  fp1: 'Практика 1', fp2: 'Практика 2', fp3: 'Практика 3',
  sprintQualifying: 'Квалификация к спринту', sprint: 'Спринт', qualifying: 'Квалификация', gp: 'Гонка',
};
// Какие сессии входят в вариант календаря
export const VARIANTS = {
  race: ['gp'],
  quali: ['sprintQualifying', 'sprint', 'qualifying', 'gp'],
  all: ['fp1', 'fp2', 'fp3', 'sprintQualifying', 'sprint', 'qualifying', 'gp'],
};
// Напоминания, минуты до начала (0 = без напоминания)
export const ALARMS = [0, 30, 60, 1440];

// Русские названия по slug этапа. Если этапа тут нет, берутся английские из источника.
export const NAMES = {
  'bahrain-grand-prix': ['Бахрейна', 'Сахир'],
  'saudi-arabia-grand-prix': ['Саудовской Аравии', 'Джидда'],
  'australian-grand-prix': ['Австралии', 'Мельбурн'],
  'japanese-grand-prix': ['Японии', 'Сузука'],
  'chinese-grand-prix': ['Китая', 'Шанхай'],
  'miami-grand-prix': ['Майами', 'Майами'],
  'canadian-grand-prix': ['Канады', 'Монреаль'],
  'monaco-grand-prix': ['Монако', 'Монте-Карло'],
  'portuguese-grand-prix': ['Португалии', 'Портимау'],
  'british-grand-prix': ['Великобритании', 'Сильверстоун'],
  'austrian-grand-prix': ['Австрии', 'Шпильберг'],
  'belgian-grand-prix': ['Бельгии', 'Спа-Франкоршам'],
  'hungarian-grand-prix': ['Венгрии', 'Будапешт'],
  'italian-grand-prix': ['Италии', 'Монца'],
  'spanish-grand-prix': ['Испании', 'Мадрид'],
  'azerbaijan-grand-prix': ['Азербайджана', 'Баку'],
  'turkish-grand-prix': ['Турции', 'Стамбул'],
  'singapore-grand-prix': ['Сингапура', 'Сингапур'],
  'us-grand-prix': ['США', 'Остин'],
  'mexican-grand-prix': ['Мексики', 'Мехико'],
  'brazilian-grand-prix': ['Бразилии', 'Сан-Паулу'],
  'las-vegas-grand-prix': ['Лас-Вегаса', 'Лас-Вегас'],
  'qatar-grand-prix': ['Катара', 'Доха'],
  'abu-dhabi-grand-prix': ['Абу-Даби', 'Яс-Марина'],
};
