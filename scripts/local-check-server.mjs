import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server";

const PORT = "3100";
const withMeet = !process.argv.includes("--no-meet");

const mongod = await MongoMemoryServer.create();

const env = {
  ...process.env,
  MONGODB_URI: mongod.getUri(),
  MONGODB_DB: "local_check",
  SESSION_SECRET: randomBytes(32).toString("hex"),
  INTERVIEWER_PASSWORD: "local-check-password",
  MAIL_FROM: "disabled-for-local-check",
  NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
};
if (withMeet) {
  env.MEET_URL = "https://meet.google.com/abc-defg-hij";
} else {
  delete env.MEET_URL;
}

const indexes = spawnSync(process.execPath, ["scripts/ensure-indexes.mjs"], {
  env,
  stdio: "inherit",
});
if (indexes.status !== 0) {
  await mongod.stop();
  process.exit(indexes.status ?? 1);
}

console.log(
  `local check: in-memory database, mail disabled, Meet link ${withMeet ? "set" : "unset"}, http://localhost:${PORT}`,
);

const next = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "-p", PORT],
  { env, stdio: "inherit" },
);

const stop = async () => {
  next.kill();
  await mongod.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
next.on("exit", async (code) => {
  await mongod.stop();
  process.exit(code ?? 0);
});
