import { expect, test } from "vitest";
import { convexTest } from "convex-test";
import { api } from "./_generated/api.js";
import schema from "./schema.js";
import componentSchema from "../../src/component/schema.js";

const modules = import.meta.glob("./**/*.ts");
const componentModules = import.meta.glob("../../src/component/**/*.ts");

test("getUploadUrl returns a URL string", async () => {
  const t = convexTest(schema, modules);
  t.registerComponent("documentAnalysis", componentSchema, componentModules);

  const uploadUrl = await t.mutation(api.example.getUploadUrl, {});

  expect(typeof uploadUrl).toBe("string");
  expect(uploadUrl.length).toBeGreaterThan(0);
});

// Note: The analyze action requires actual OpenRouter API access,
// so integration testing should be done manually or with mocked responses.
