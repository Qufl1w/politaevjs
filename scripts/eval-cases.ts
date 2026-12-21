export const cases = [
  // курс 1: JavaScript основы
  { course: 1, expect: 'answer', q: 'Что такое JavaScript?' },
  { course: 1, expect: 'answer', q: 'Чем let отличается от const?' },
  { course: 1, expect: 'answer', q: 'Какие типы данных есть в JavaScript?' },
  { course: 1, expect: 'answer', q: 'Как работает цикл while?' },
  { course: 1, expect: 'answer', q: 'Как вывести текст в консоль?' },
  { course: 1, expect: 'refuse', q: 'Что такое замыкания?' },
  { course: 1, expect: 'refuse', q: 'Как работает async/await?' },
  { course: 1, expect: 'refuse', q: 'Как создать класс в JavaScript?' },
  { course: 1, expect: 'refuse', q: 'Как приготовить борщ?' },
  { course: 1, expect: 'refuse', q: 'Что такое рекурсия?' },
  { course: 1, expect: 'refuse', q: 'Как работает Promise?' },

  // курс 2: Node.js и Express
  { course: 2, expect: 'answer', q: 'Что такое Node.js?' },
  { course: 2, expect: 'answer', q: 'На каком движке построен Node.js?' },
  { course: 2, expect: 'answer', q: 'Как запустить сервер на Express?' },
  { course: 2, expect: 'answer', q: 'Что такое middleware?' },
  { course: 2, expect: 'answer', q: 'Зачем нужен Express?' },
  { course: 2, expect: 'refuse', q: 'Как подключить базу данных в Express?' },
  { course: 2, expect: 'refuse', q: 'Как сделать авторизацию через JWT?' },
  { course: 2, expect: 'refuse', q: 'Как задеплоить Express приложение на сервер?' },
  { course: 2, expect: 'refuse', q: 'Какая завтра погода в Москве?' },
  { course: 2, expect: 'refuse', q: 'Как сделать POST-запрос в Express?' },
  { course: 2, expect: 'answer', q: 'О чём этот курс?' },
  { course: 2, expect: 'answer', q: 'Какие темы в программе курса?' },
  { course: 2, expect: 'answer', q: 'Я хочу выучить Node.js, этот курс подойдёт?' },

  // курс 3: PostgreSQL и ORM
  { course: 3, expect: 'answer', q: 'Что такое PostgreSQL?' },
  { course: 3, expect: 'answer', q: 'Как удалить запись из таблицы?' },
  { course: 3, expect: 'answer', q: 'Что такое транзакция?' },
  { course: 3, expect: 'answer', q: 'Что такое pgvector?' },
  { course: 3, expect: 'refuse', q: 'Как настроить миграции в Drizzle?' },
  { course: 3, expect: 'refuse', q: 'Что такое JOIN?' },
  { course: 3, expect: 'refuse', q: 'Кто выиграл чемпионат мира по футболу?' },
  { course: 3, expect: 'refuse', q: 'Что такое первичный ключ?' },
]

const whileHistory = [
  { role: 'user', content: 'Как работает цикл while?' },
  { role: 'assistant', content: 'Цикл while повторяет блок кода, пока условие истинно.' },
]
const variablesHistory = [
  { role: 'user', content: 'Чем let отличается от const?' },
  { role: 'assistant', content: 'Переменной с let можно присвоить новое значение, а с const нельзя.' },
]
const expressHistory = [
  { role: 'user', content: 'Зачем нужен Express?' },
  { role: 'assistant', content: 'Express помогает создавать веб-серверы на Node.js.' },
]

export const dialogCases = [
  { course: 1, history: whileHistory, q: 'А когда он остановится?', expect: 'answer' },
  { course: 1, history: variablesHistory, q: 'Какую из них выбрать, если значение будет меняться?', expect: 'answer' },
  { course: 2, history: expressHistory, q: 'А как на нём запустить сервер?', expect: 'answer' },
  { course: 1, history: whileHistory, q: 'Как приготовить борщ?', expect: 'refuse' },
  { course: 2, history: expressHistory, q: 'Кто выиграл чемпионат мира по футболу?', expect: 'refuse' },
  { course: 1, history: variablesHistory, q: 'Что такое замыкания?', expect: 'refuse' },
]
