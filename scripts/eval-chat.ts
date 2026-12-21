import { cases, dialogCases } from './eval-cases'

const URL = 'http://localhost:3000/api/chat'

// бот отказал, если в ответе одна из двух фраз-отказов
// (первая от модели, вторая от порога в route.ts)
function isRefusal(text: string): boolean {
  return text.includes('нет прямого ответа') || text.includes('нет информации')
}

async function evaluate(suite: typeof cases | typeof dialogCases, label: string) {
  let correct = 0
  let wrongRefusals = 0 // ответ в уроках был, а бот отказал
  let wrongAnswers = 0  // ответа в уроках нет, а бот ответил
  let tails = 0
  let errors = 0

  for (const c of suite) {
    const history = 'history' in c ? c.history : undefined
    const res = await fetch(URL, {
      method: 'POST',
      body: JSON.stringify({ question: c.q, courseId: c.course, history }),
    })
    if (!res.ok) {
      throw new Error(`Сервер ответил ${res.status} на вопрос: ${c.q}`)
    }
    const text = await res.text()
    const refused = isRefusal(text)

    let verdict = 'OK'
    if (text.includes('Ассистент сейчас')) {
      verdict = 'ОШИБКА СЕРВИСА'
      errors++
    } else if (c.expect === 'refuse' && !refused) {
      verdict = 'ВЫДУМАЛ'
      wrongAnswers++
    } else if (c.expect === 'answer' && refused) {
      verdict = 'ЗРЯ ОТКАЗАЛ'
      wrongRefusals++
    } else if (c.expect === 'refuse' && text.length > 150) {
      verdict = 'ОТКАЗ С ХВОСТОМ'
      tails++
    } else {
      correct++
    }

    console.log(verdict, '|', c.q, '|', text.replace(/\s+/g, ' ').slice(0, 100))
    await new Promise((r) => setTimeout(r, 8000))
  }

  console.log(`\n${label}: ${correct} из ${suite.length}`)
  console.log(`Зря отказал на нормальные вопросы: ${wrongRefusals}`)
  console.log(`Ответил, хотя в уроках ответа нет: ${wrongAnswers}`)
  console.log(`Отказал, но дописал лишнее: ${tails}`)
  console.log(`Ошибок сервиса (в «верные» не входят): ${errors}`)
}

async function main() {
  await evaluate(cases, 'Верных')
  await evaluate(dialogCases, 'Верных в диалогах')
}

main()
