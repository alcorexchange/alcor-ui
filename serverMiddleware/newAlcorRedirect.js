// Уводим заходы со старых доменов (wax./proton./eos./telos.alcor.exchange) в новый
// Alcor на alcor.exchange: каждую страницу, у которой там есть аналог.
//
// Кто выбрал остаться, тот остаётся: cookie `alcor_ui=old` (см. `utils/oldUiChoice.js`)
// ставят ссылка «Back to the old version» в новом (`?ui=old`) и кнопка «Stay on the
// old version» в модалке `MigrationPromptModal`. Модалка же ловит тех, кто зашёл на
// страницу без аналога и дошёл до страницы с ним внутри приложения.
//
// Срабатывает только на первом заходе, то есть на запросе страницы к серверу.
// Переходы внутри старого приложения идут через роутер и сюда не попадают.
// Людям 302, а не 301: 301 браузер запоминает навсегда, и «остаться на старом» перестанет работать.
// Поисковикам 301 на чистый адрес без меток: страница переехала насовсем, и в выдаче
// должен стоять новый адрес, а не старый поддомен.

const { VENUES, cleanPath, counterpartPath, needsBookPairs, newAlcorTrackedUrl } = require('../utils/newAlcorRoutes')
const { STAY_PARAM, OLD, stayCookie, staysOnOld } = require('../utils/oldUiChoice')
const { bookPairs } = require('../utils/bookPairs')

const NEW_ALCOR = 'https://alcor.exchange'
const CRAWLER = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|preview/i

module.exports = async function (req, res, next) {
  const hostname = (req.headers.host || '').split(':')[0]
  const venue = VENUES[hostname.split('.')[0]]
  if (!venue) return next()

  const url = new URL(req.url, 'http://localhost')
  // Поисковик на старом не остаётся: `?ui=old` и cookie выбора — для людей. Иначе
  // Googlebot, найдя ссылку «Back to the old version», получал 302 с cookie, шёл
  // с ней назад и индексировал старую страницу с кодом 200.
  const crawler = CRAWLER.test(req.headers['user-agent'] || '')
  if (crawler) url.searchParams.delete(STAY_PARAM)

  // Пришёл по «Back to the old version»: запоминаем выбор и убираем метку из
  // адреса, чтобы она не попала в закладку.
  if (url.searchParams.get(STAY_PARAM) === OLD) {
    url.searchParams.delete(STAY_PARAM)
    res.writeHead(302, { 'Set-Cookie': stayCookie(hostname), Location: url.pathname + url.search })
    return res.end()
  }

  if (!crawler && staysOnOld(req.headers.cookie)) return next()

  const path = cleanPath(url.pathname)
  const pairs = needsBookPairs(path) ? await bookPairs(venue) : undefined
  const target = counterpartPath(venue, path, url.searchParams, pairs)

  // Старый UI остаётся для своих, но в поиске его быть не должно: страница без
  // аналога в новом отдаётся поисковику с noindex.
  if (!target) {
    if (crawler) res.setHeader('X-Robots-Tag', 'noindex')
    return next()
  }

  if (crawler) {
    res.writeHead(301, { Location: `${NEW_ALCOR}${target}` })
    return res.end()
  }

  // Откуда увели: новый покажет дорогу назад на эту же страницу.
  const from = `https://${hostname}${url.pathname}${url.search}`
  res.writeHead(302, { Location: newAlcorTrackedUrl(target, 'redirect', from) })
  res.end()
}
