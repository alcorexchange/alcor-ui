import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { counterpartPath } = require('../utils/newAlcorRoutes.js')

const q = new URLSearchParams()

test('a spot market opens the swap for the same coin', () => {
  assert.equal(
    counterpartPath('xpr', '/trade/PUSSY-xprpussydao_XPR-eosio.token', q),
    '/v/xpr/swap/xpr-eosio.token_pussy-xprpussydao',
  )
  assert.equal(
    counterpartPath('wax', '/trade/tlm-alien.worlds_wax-eosio.token', q),
    '/v/wax/swap/wax-eosio.token_tlm-alien.worlds',
  )
})

test('creating an NFT on Telos leads to Alcor on XPR; elsewhere it stays', () => {
  assert.equal(counterpartPath('telos', '/nft-market/create', q), '/v/xpr/swap')
  assert.equal(counterpartPath('wax', '/nft-market/create', q), null)
})
