import { expect, test } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema.js";
import { api } from "./_generated/api.js";

const modules = import.meta.glob("./**/*.ts");

test("generateUploadUrl returns a string", async () => {
  const t = convexTest(schema, modules);

  const uploadUrl = await t.mutation(api.lib.generateUploadUrl, {});

  expect(typeof uploadUrl).toBe("string");
  expect(uploadUrl).toContain("upload");
});

// Note: analyzeDocument action requires actual file storage and OpenRouter API,
// so it's tested via integration tests in the example app.
