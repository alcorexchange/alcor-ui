import { createClient } from 'redis'
import type { RedisClientType } from 'redis'

let client: RedisClientType | null = null
let publisher: RedisClientType | null = null
let subscriber: RedisClientType | null = null
let connectionPromise: Promise<void> | null = null

// node-redis emits 'error' on every connection failure. EventEmitter throws
// when there is no listener, so a Redis restart or outage would crash the
// whole service. With the listener it logs and node-redis reconnects.
export function createRedisClients(options?: Parameters<typeof createClient>[0]) {
  const client = createClient(options) as RedisClientType
  const publisher = client.duplicate()
  const subscriber = client.duplicate()

  for (const [name, c] of Object.entries({ client, publisher, subscriber })) {
    c.on('error', (e) => console.error(`Redis ${name} error:`, e.message))
  }

  return { client, publisher, subscriber }
}

export async function initRedis(): Promise<void> {
  if (connectionPromise) return connectionPromise

  connectionPromise = (async () => {
    ;({ client, publisher, subscriber } = createRedisClients())

    await Promise.all([
      client.connect(),
      publisher.connect(),
      subscriber.connect()
    ])

    console.log('Redis connected (client + publisher + subscriber)')
  })()

  return connectionPromise
}

export function getRedis(): RedisClientType {
  if (!client?.isOpen) throw new Error('Redis not connected. Call initRedis() first')
  return client
}

export function getPublisher(): RedisClientType {
  if (!publisher?.isOpen) throw new Error('Redis publisher not connected')
  return publisher
}

export function getSubscriber(): RedisClientType {
  if (!subscriber?.isOpen) throw new Error('Redis subscriber not connected')
  return subscriber
}

export async function closeRedis(): Promise<void> {
  await Promise.all([
    client?.quit(),
    publisher?.quit(),
    subscriber?.quit()
  ])
  client = publisher = subscriber = null
  connectionPromise = null
}
