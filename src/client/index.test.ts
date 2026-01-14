import { expect, test } from "vitest";
import { DocumentAnalysis } from "./index.js";
import type { ComponentApi } from "../component/_generated/component.js";

test("DocumentAnalysis constructor accepts component and options", () => {
  // Mock component API structure
  const mockComponent = {
    lib: {
      generateUploadUrl: {} as never,
      analyzeDocument: {} as never,
    },
  } as ComponentApi;

  // Test basic instantiation
  const docAnalysis = new DocumentAnalysis(mockComponent);
  expect(docAnalysis).toBeDefined();
  expect(docAnalysis.component).toBe(mockComponent);

  // Test with API key option
  const withKey = new DocumentAnalysis(mockComponent, {
    OPENROUTER_API_KEY: "test-key",
  });
  expect(withKey).toBeDefined();
});
