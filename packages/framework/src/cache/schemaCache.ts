import { Redis } from "@upstash/redis";
import { createClient } from "redis";
import { componentTypes, type ComponentType, type FragmentComponent, type PageSchema } from "@finpilot/framework/types/schema";
import { getSchemaCacheKey as createSchemaCacheKey } from "@finpilot/framework/cache/cacheKeys";

const memoryPageCache = new Map<string, PageSchema>();
const memoryFragmentCache = new Map<string, FragmentComponent>();

type LocalRedisClient = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, options?: { EX: number }) => Promise<unknown>;
  keys: (pattern: string) => Promise<string[]>;
  del: (keys: string | string[]) => Promise<number>;
};

let redisClientPromise: Promise<LocalRedisClient | null> | null = null;

async function getRedisClient(): Promise<LocalRedisClient | null> {
  if (!process.env.REDIS_URL) {
    return null;
  }

  if (!redisClientPromise) {
    const client = createClient({
      url: process.env.REDIS_URL
    });

    client.on("error", () => {
      // Fail silently and fall back to other cache layers.
    });

    redisClientPromise = client
      .connect()
      .then(() => client as unknown as LocalRedisClient)
      .catch(() => null);
  }

  return redisClientPromise;
}

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      })
    : null;

export function getSchemaCacheKey(intent: string): string {
  return createSchemaCacheKey(intent);
}

export function getCacheBackendLabel(): "redis" | "upstash" | "memory" {
  if (process.env.REDIS_URL) {
    return "redis";
  }

  if (redis) {
    return "upstash";
  }

  return "memory";
}

export async function getCachedSchema(cacheKey: string): Promise<PageSchema | null> {
  const redisClient = await getRedisClient();

  if (redisClient) {
    const value = await redisClient.get(cacheKey);

    if (value) {
      try {
        return JSON.parse(value) as PageSchema;
      } catch {
        return null;
      }
    }
  }

  if (redis) {
    const fromRedis = await redis.get<PageSchema>(cacheKey);
    return fromRedis ?? null;
  }

  return memoryPageCache.get(cacheKey) ?? null;
}

export async function setCachedSchema(cacheKey: string, schema: PageSchema): Promise<void> {
  const redisClient = await getRedisClient();

  if (redisClient) {
    await redisClient.set(cacheKey, JSON.stringify(schema), {
      EX: 60 * 60 * 24
    });
    return;
  }

  if (redis) {
    await redis.set(cacheKey, schema, { ex: 60 * 60 * 24 });
    return;
  }

  memoryPageCache.set(cacheKey, schema);
}

export async function getCachedFragment(cacheKey: string): Promise<FragmentComponent | null> {
  const redisClient = await getRedisClient();

  if (redisClient) {
    const value = await redisClient.get(cacheKey);

    if (value) {
      try {
        return JSON.parse(value) as FragmentComponent;
      } catch {
        return null;
      }
    }
  }

  if (redis) {
    const fromRedis = await redis.get<FragmentComponent>(cacheKey);
    return fromRedis ?? null;
  }

  return memoryFragmentCache.get(cacheKey) ?? null;
}

export async function setCachedFragment(cacheKey: string, fragment: FragmentComponent): Promise<void> {
  const redisClient = await getRedisClient();

  if (redisClient) {
    await redisClient.set(cacheKey, JSON.stringify(fragment), {
      EX: 60 * 60 * 24
    });
    return;
  }

  if (redis) {
    await redis.set(cacheKey, fragment, { ex: 60 * 60 * 24 });
    return;
  }

  memoryFragmentCache.set(cacheKey, fragment);
}

export type CacheInvalidationPattern = "all" | "intent" | "component";

export type CacheInvalidationRequest =
  | {
      pattern: "all";
    }
  | {
      pattern: "intent";
      intent: string;
    }
  | {
      pattern: "component";
      componentType: ComponentType;
    };

export type CacheInvalidationResult = {
  backend: "redis" | "upstash" | "memory";
  pattern: CacheInvalidationPattern;
  deletedPageKeys: number;
  deletedFragmentKeys: number;
};

function isComponentType(value: string): value is ComponentType {
  return (componentTypes as readonly string[]).includes(value);
}

function deleteMemoryByPattern(store: Map<string, unknown>, pattern: string): number {
  const regex = new RegExp(`^${pattern.replace(/\*/g, ".*")}$`);
  let deleted = 0;

  for (const key of Array.from(store.keys())) {
    if (regex.test(key)) {
      store.delete(key);
      deleted += 1;
    }
  }

  return deleted;
}

async function deleteLocalRedisByPattern(redisClient: LocalRedisClient, pattern: string): Promise<number> {
  const keys = await redisClient.keys(pattern);

  if (keys.length === 0) {
    return 0;
  }

  return redisClient.del(keys);
}

async function deleteUpstashByPattern(pattern: string): Promise<number> {
  if (!redis) {
    return 0;
  }

  const keys = await redis.keys(pattern);

  if (!keys || keys.length === 0) {
    return 0;
  }

  return redis.del(...keys);
}

export async function invalidateCaches(request: CacheInvalidationRequest): Promise<CacheInvalidationResult> {
  const backend = getCacheBackendLabel();
  const redisClient = await getRedisClient();

  const schemaPatterns: string[] = [];
  const fragmentPatterns: string[] = [];

  if (request.pattern === "all") {
    schemaPatterns.push("schema:intent:*");
    fragmentPatterns.push("fragment:*");
  }

  if (request.pattern === "intent") {
    schemaPatterns.push(getSchemaCacheKey(request.intent));
    fragmentPatterns.push(`fragment:${request.intent}:*`);
  }

  if (request.pattern === "component") {
    if (!isComponentType(request.componentType)) {
      throw new Error("Unsupported component type for invalidation.");
    }

    fragmentPatterns.push(`fragment:*:${request.componentType}:*`);
  }

  let deletedPageKeys = 0;
  let deletedFragmentKeys = 0;

  for (const pattern of schemaPatterns) {
    if (redisClient) {
      deletedPageKeys += await deleteLocalRedisByPattern(redisClient, pattern);
      continue;
    }

    if (redis) {
      deletedPageKeys += await deleteUpstashByPattern(pattern);
      continue;
    }

    deletedPageKeys += deleteMemoryByPattern(memoryPageCache as Map<string, unknown>, pattern);
  }

  for (const pattern of fragmentPatterns) {
    if (redisClient) {
      deletedFragmentKeys += await deleteLocalRedisByPattern(redisClient, pattern);
      continue;
    }

    if (redis) {
      deletedFragmentKeys += await deleteUpstashByPattern(pattern);
      continue;
    }

    deletedFragmentKeys += deleteMemoryByPattern(memoryFragmentCache as Map<string, unknown>, pattern);
  }

  return {
    backend,
    pattern: request.pattern,
    deletedPageKeys,
    deletedFragmentKeys
  };
}
