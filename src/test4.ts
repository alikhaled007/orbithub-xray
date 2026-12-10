import { runXray } from "./xray";
const result = await runXray(process.argv[2] ?? "expressjs/express");
console.log(JSON.stringify(result, null, 2).slice(0, 600));
