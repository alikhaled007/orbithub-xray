import { parseRepo } from "./github/parse";
import { fetchSnapshot } from "./github/fetch";
import { fetchContents } from "./github/contents";

const { owner, repo } = parseRepo(process.argv[2] ?? "expressjs/express");
const snap = await fetchSnapshot(owner, repo);
const contents = await fetchContents(snap);

for (const [path, text] of Object.entries(contents)) {
  console.log(path, "-", text.length, "characters");
}
console.log("Total files read:", Object.keys(contents).length);
