import { action, mutation } from "./_generated/server.js";
import { components } from "./_generated/api.js";
import { DocumentAnalysis } from "convex-document-analysis";
import { v } from "convex/values";

// Initialize the document analysis client
// Note: API key is passed at runtime from environment variables
const docAnalysis = new DocumentAnalysis(components.documentAnalysis);

/**
 * Get an upload URL for storing a document.
 * Use this URL to upload a file via POST request.
 *
 * @example
 * ```typescript
 * const uploadUrl = await ctx.runMutation(api.example.getUploadUrl, {});
 * const response = await fetch(uploadUrl, {
 *   method: "POST",
 *   headers: { "Content-Type": file.type },
 *   body: file,
 * });
 * const { storageId } = await response.json();
 * ```
 */
export const getUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    return await docAnalysis.getUploadUrl(ctx);
  },
});

/**
 * Analyze a document using AI.
 *
 * @param storageId - The Convex storage ID of the uploaded document
 * @param prompt - The prompt to send to the AI model
 * @param model - The OpenRouter model to use (e.g., "anthropic/claude-sonnet-4")
 * @returns The AI's response text
 *
 * @example
 * ```typescript
 * const result = await ctx.runAction(api.example.analyze, {
 *   storageId: "kg2...",
 *   prompt: "Describe this image in detail",
 *   model: "anthropic/claude-sonnet-4",
 * });
 * ```
 */
export const analyze = action({
  args: {
    storageId: v.string(),
    prompt: v.string(),
    model: v.string(),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    // Read API key from environment at runtime
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY environment variable is not set. " +
          "Add it to your .env.local file or set it in the Convex dashboard."
      );
    }

    // Create client with the API key
    const client = new DocumentAnalysis(components.documentAnalysis, {
      OPENROUTER_API_KEY: apiKey,
    });

    return await client.analyze(ctx, {
      storageId: args.storageId,
      prompt: args.prompt,
      model: args.model,
    });
  },
});
