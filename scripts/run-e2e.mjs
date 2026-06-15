import { spawn } from "node:child_process";

const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"],
  { stdio: "inherit" }
);

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch("http://127.0.0.1:4173");
      if (response.ok) return;
    } catch {
      // The preview server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Vite preview server did not become ready");
}

try {
  await waitForServer();
  const playwright = spawn(
    process.execPath,
    ["node_modules/@playwright/test/cli.js", "test"],
    { stdio: "inherit" }
  );
  const exitCode = await new Promise((resolve) => playwright.on("exit", resolve));
  process.exitCode = exitCode ?? 1;
} finally {
  server.kill();
}
