import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  resolve: { alias: { "server-only": at("./test/stubs/empty.ts"), "@app/core": at("../../packages/core/src/index.ts") } },
  test: { include: ["test/**/*.test.ts"], env: { DATA_KEY_V1: Buffer.alloc(32, 7).toString("base64"), ANTHROPIC_API_KEY: "test" } },
});
