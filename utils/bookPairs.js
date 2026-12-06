// Рынки книги v2 (`book.alcor`) на новом Alcor: ключи пар, как в его ссылках
// (`xpr-eosio.token_xusdc-xtokens` — что торгуют _ за что). По ним редирект
// старого спота решает, вести рынок в книгу v2 или на свап.
//
// Список с индексера, в памяти на 10 минут. Индексер не ответил — пустой список
// (рынок уйдёт на свап) и новая попытка через минуту, страницу это не задерживает дольше таймаута.

const axios = require('axios')

const INDEXER = 'https://api.alcor.exchange'
const TTL_MS = 10 * 60 * 1000
const RETRY_MS = 60 * 1000
const TIMEOUT_MS = 1500

/** venue нового Alcor → сеть индексера; у Vaulta книги v2 нет. */
const BOOK_CHAINS = {
  wax: 'wax',
  xpr: 'xpr',
  telos: 'telos',
}

const cache = new Map()

function pairKey(asset) {
  return `${asset.symbol}-${asset.contract}`.toLowerCase()
}

async function fetchBookPairs(chain) {
  const { data } = await axios.get(`${INDEXER}/${chain}/book/markets`, { timeout: TIMEOUT_MS })
  if (!Array.isArray(data)) throw new Error(`book markets of ${chain}: not a list`)
  return new Set(data.map(m => `${pairKey(m.base)}_${pairKey(m.quote)}`))
}

/**
 * Ключи рынков книги v2 в сети `venue`, или пустое множество.
 *
 * @param {string} venue
 * @returns {Promise<Set<string>>}
 */
async function bookPairs(venue) {
  const chain = BOOK_CHAINS[venue]
  if (!chain) return new Set()

  const hit = cache.get(chain)
  if (hit && hit.expires > Date.now()) return hit.pairs

  try {
    const pairs = await fetchBookPairs(chain)
    cache.set(chain, { pairs, expires: Date.now() + TTL_MS })
    return pairs
  } catch (e) {
    console.error(`[newAlcorRedirect] book markets of ${chain}:`, e.message)
    const pairs = hit ? hit.pairs : new Set()
    cache.set(chain, { pairs, expires: Date.now() + RETRY_MS })
    return pairs
  }
}

module.exports = { bookPairs }
