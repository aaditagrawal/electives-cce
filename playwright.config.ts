import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:3216",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "bun run start --hostname 127.0.0.1 -p 3216",
    url: "http://127.0.0.1:3216",
    reuseExistingServer: false,
  },
});
