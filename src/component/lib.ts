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
 * Note: API key is read from OPENROUTER_API_KEY environment variable to avoid
 * logging sensitive credentials in function arguments.
 */
export const analyzeDocument = action({
  args: {
    storageId: v.string(),
    prompt: v.string(),
    model: v.string(),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    // Read API key from environment variable (not from args to avoid logging)
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY environment variable is not set. " +
          "Set it in your Convex dashboard or .env.local file."
      );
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

    return data.choices[0].message.content;
  },
});
