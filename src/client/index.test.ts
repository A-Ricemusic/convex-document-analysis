import { expect, test } from "vitest";
import { DocumentAnalysis } from "./index.js";
import type { ComponentApi } from "../component/_generated/component.js";

// Mock component API structure
const mockComponent = {
  lib: {
    generateUploadUrl: {} as never,
    analyzeDocument: {} as never,
  },
} as ComponentApi;

test("DocumentAnalysis constructor accepts component and options", () => {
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

test("getUploadUrl calls runMutation with correct arguments", async () => {
  const docAnalysis = new DocumentAnalysis(mockComponent);
  const mockUploadUrl = "https://convex.site/upload/test123";

  // Mock mutation context
  const mockCtx = {
    runMutation: async (fnRef: unknown, args: unknown) => {
      expect(fnRef).toBe(mockComponent.lib.generateUploadUrl);
      expect(args).toEqual({});
      return mockUploadUrl;
    },
  } as Parameters<typeof docAnalysis.getUploadUrl>[0];

  const result = await docAnalysis.getUploadUrl(mockCtx);
  expect(result).toBe(mockUploadUrl);
});

test("analyze calls runAction with correct arguments", async () => {
  const testApiKey = "test-api-key-123";
  const docAnalysis = new DocumentAnalysis(mockComponent, {
    OPENROUTER_API_KEY: testApiKey,
  });
  const mockResult = "This is a test analysis result";

  const testArgs = {
    storageId: "kg123abc",
    prompt: "Describe this image",
    model: "anthropic/claude-sonnet-4",
  };

  // Mock action context
  const mockCtx = {
    runAction: async (fnRef: unknown, args: unknown) => {
      expect(fnRef).toBe(mockComponent.lib.analyzeDocument);
      expect(args).toEqual({
        storageId: testArgs.storageId,
        prompt: testArgs.prompt,
        model: testArgs.model,
        apiKey: testApiKey,
      });
      return mockResult;
    },
  } as Parameters<typeof docAnalysis.analyze>[0];

  const result = await docAnalysis.analyze(mockCtx, testArgs);
  expect(result).toBe(mockResult);
});

test("analyze uses environment variable if API key not provided", async () => {
  const envApiKey = "env-api-key-456";
  // Mock process.env
  const originalEnv = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = envApiKey;

  try {
    const docAnalysis = new DocumentAnalysis(mockComponent);
    const mockResult = "Test result";

    const testArgs = {
      storageId: "kg123abc",
      prompt: "Describe this image",
      model: "anthropic/claude-sonnet-4",
    };

    const mockCtx = {
      runAction: async (fnRef: unknown, args: unknown) => {
        expect(args).toEqual({
          storageId: testArgs.storageId,
          prompt: testArgs.prompt,
          model: testArgs.model,
          apiKey: envApiKey,
        });
        return mockResult;
      },
    } as Parameters<typeof docAnalysis.analyze>[0];

    const result = await docAnalysis.analyze(mockCtx, testArgs);
    expect(result).toBe(mockResult);
  } finally {
    // Restore original env
    if (originalEnv) {
      process.env.OPENROUTER_API_KEY = originalEnv;
    } else {
      delete process.env.OPENROUTER_API_KEY;
    }
  }
});

test("analyze throws error if API key is not provided", async () => {
  const originalEnv = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;

  try {
    const docAnalysis = new DocumentAnalysis(mockComponent);
    const testArgs = {
      storageId: "kg123abc",
      prompt: "Describe this image",
      model: "anthropic/claude-sonnet-4",
    };

    const mockCtx = {
      runQuery: async () => {
        throw new Error("Should not be called");
      },
      runMutation: async () => {
        throw new Error("Should not be called");
      },
      runAction: async () => {
        throw new Error("Should not be called");
      },
    } as Parameters<typeof docAnalysis.analyze>[0];

    await expect(docAnalysis.analyze(mockCtx, testArgs)).rejects.toThrow(
      "OPENROUTER_API_KEY is required"
    );
  } finally {
    if (originalEnv) {
      process.env.OPENROUTER_API_KEY = originalEnv;
    }
  }
});
