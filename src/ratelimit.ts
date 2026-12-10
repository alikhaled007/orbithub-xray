import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis.js";

const limiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 m"), prefix: "xray" })
  : null;

export async function allowed(ip: string): Promise<boolean> {
  if (!limiter) return true;
  return (await limiter.limit(ip)).success;
}
