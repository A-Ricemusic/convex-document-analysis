import { v } from "convex/values";
import { action, mutation } from "./_generated/server.js";
import type { Id } from "./_generated/dataModel.js";

/**
 * Generate an upload URL for storing a document in Convex storage.
 * The returned URL can be used to upload a file via POST request.
 */
export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * Analyze a document using OpenRouter AI.
 * Currently supports images - sends the document URL to a vision model.
 * 
 * Note: API key is passed as an argument but should never be logged or exposed.
 */
export const analyzeDocument = action({
  args: {
    storageId: v.string(),
    prompt: v.string(),
    model: v.string(),
    apiKey: v.string(),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    // API key is passed as argument - do not log or expose it
    const apiKey = args.apiKey;
    if (!apiKey) {
      throw new Error("API key is required");
    }

    // Get signed URL for the stored file
    const url = await ctx.storage.getUrl(args.storageId as Id<"_storage">);
    if (!url) {
      throw new Error(`File not found: ${args.storageId}`);
    }

    // Call OpenRouter API
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: args.model,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: args.prompt },
                { type: "image_url", image_url: { url } },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error(`Unexpected API response: ${JSON.stringify(data)}`);
    }

    // Validate content field before returning
    const content = data.choices[0].message.content;
    if (content === null || content === undefined) {
      throw new Error(
        `OpenRouter API returned null or undefined content: ${JSON.stringify(data)}`
      );
    }
    if (typeof content !== "string") {
      throw new Error(
        `OpenRouter API returned invalid content type: ${typeof content}. Expected string.`
      );
    }
    if (content.trim().length === 0) {
      throw new Error("OpenRouter API returned empty content");
    }

    return content;
  },
});
