import { parseRepo } from "./github/parse";
import { fetchSnapshot } from "./github/fetch";
import { fetchContents } from "./github/contents";
import { fetchCommunity } from "./github/community";
import { buildInput } from "./input";
import { analyze } from "./analyze";
import { redis } from "./redis";
import type { XrayOutput } from "./types";

export type XrayResult = XrayOutput & {
  repo: string;
  languages: Record<string, number>;
  scannedAt: string;
};

const CACHE_VERSION = "v1"; // bump when rules or weights change

export async function runXray(repoInput: string): Promise<XrayResult> {
  const { owner, repo } = parseRepo(repoInput);
  const snap = await fetchSnapshot(owner, repo);

  const key = `xray:${CACHE_VERSION}:${owner}/${repo}@${snap.treeSha}`;
  if (redis) {
    const hit = await redis.get<XrayResult>(key);
    if (hit) return hit;
  }

  const [community, contents] = await Promise.all([
    fetchCommunity(owner, repo),
    fetchContents(snap),
  ]);

  const input = buildInput(snap, community, contents);
  const output: XrayOutput = JSON.parse(analyze(JSON.stringify(input)));

  const result: XrayResult = {
    ...output,
    repo: `${owner}/${repo}`,
    languages: snap.languages,
    scannedAt: new Date().toISOString(),
  };

  if (redis) await redis.set(key, result, { ex: 60 * 60 * 24 }); // keep for 1 day
  return result;
}
