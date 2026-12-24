import { defineConfig } from "vitest/config";
// The simulation takes most of a minute, so it only runs when asked for: npm run sim -w @app/core
export default defineConfig(({ mode }) => ({ test: { include: mode === "sim" ? ["test/**/*.sim.ts"] : ["test/**/*.test.ts"] } }));
