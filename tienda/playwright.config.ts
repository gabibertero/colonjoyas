import { defineConfig } from "@playwright/test";

const baseURL = new URL(process.env.TIENDA_URL ?? "http://127.0.0.1:3100").origin;

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: { baseURL, channel: "chrome", screenshot: process.env.CJ064_TEST_ACCOUNTS ? "off" : "only-on-failure" },
  webServer: process.env.TIENDA_URL ? undefined : {
    command: "npm start -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
  },
});
