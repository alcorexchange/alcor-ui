import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { counterpartPath, needsBookPairs } = require('../utils/newAlcorRoutes.js')

const q = new URLSearchParams()

test('a spot market without a v2 book opens the swap for the same coin', () => {
  assert.equal(
    counterpartPath('xpr', '/trade/pussy-xprpussydao_xpr-eosio.token', q, new Set()),
    '/v/xpr/swap/xpr-eosio.token_pussy-xprpussydao',
  )
  assert.equal(
    counterpartPath('wax', '/trade/tlm-alien.worlds_wax-eosio.token', q),
    '/v/wax/swap/wax-eosio.token_tlm-alien.worlds',
  )
})

test('a spot market on the v2 book opens there', () => {
  const pairs = new Set(['xpr-eosio.token_xusdc-xtokens'])
  assert.equal(
    counterpartPath('xpr', '/trade/XPR-eosio.token_XUSDC-xtokens', q, pairs),
    '/v/xpr/spot/xpr-eosio.token_xusdc-xtokens?book=v2',
  )
  assert.equal(
    counterpartPath('telos', '/trade/tlos-eosio.token_usdt-tokens.swaps', q, new Set(['tlos-eosio.token_usdt-tokens.swaps'])),
    '/v/telos/spot/tlos-eosio.token_usdt-tokens.swaps',
  )
})

test('vaulta has no v2 book: always the swap', () => {
  assert.equal(
    counterpartPath('vaulta', '/trade/a-x_b-y', q, new Set(['a-x_b-y'])),
    '/v/vaulta/swap/b-y_a-x',
  )
})

test('only a spot market asks for the book list', () => {
  assert.equal(needsBookPairs('/trade/a-x_b-y'), true)
  assert.equal(needsBookPairs('/swap'), false)
  assert.equal(needsBookPairs('/trade'), false)
})

test('creating an NFT on Telos leads to Alcor on XPR; elsewhere it stays', () => {
  assert.equal(counterpartPath('telos', '/nft-market/create', q), '/v/xpr/swap')
  assert.equal(counterpartPath('wax', '/nft-market/create', q), null)
})
