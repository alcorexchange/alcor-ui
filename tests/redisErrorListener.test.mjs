import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:net'
import { setTimeout as sleep } from 'node:timers/promises'
import { createRedisClients } from '../server/services/redis.ts'

// A Redis that drops the connection after the clients are connected. node-redis
// emits 'error' for that; without a listener the process dies.
test('a Redis connection lost after connect does not crash the process', async () => {
  const sockets = new Set()
  // Answers the two CLIENT SETINFO commands node-redis sends on connect.
  const server = createServer((s) => {
    sockets.add(s)
    s.once('data', () => s.write('+OK\r\n+OK\r\n'))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()

  const { client, publisher, subscriber } = createRedisClients({
    socket: { host: '127.0.0.1', port, reconnectStrategy: false },
  })
  const all = [client, publisher, subscriber]
  await Promise.all(all.map((c) => c.connect()))

  for (const s of sockets) s.destroy()
  await sleep(100)

  assert.ok(all.every((c) => !c.isOpen))
  await new Promise((resolve) => server.close(resolve))
})
