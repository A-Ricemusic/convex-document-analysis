import type {
  GenericActionCtx,
  GenericDataModel,
  GenericMutationCtx,
} from "convex/server";
import type { ComponentApi } from "../component/_generated/component.js";

// Convenient types for `ctx` args
type MutationCtx = Pick<
  GenericMutationCtx<GenericDataModel>,
  "runMutation"
>;
type ActionCtx = Pick<
  GenericActionCtx<GenericDataModel>,
  "runQuery" | "runMutation" | "runAction"
>;

/**
 * DocumentAnalysis client for interacting with the document analysis component.
 *
 * @example
 * ```typescript
 * import { DocumentAnalysis } from "convex-document-analysis";
 * import { components } from "./_generated/api";
 *
 * const docAnalysis = new DocumentAnalysis(components.documentAnalysis);
 *
 * // In a mutation
 * const uploadUrl = await docAnalysis.getUploadUrl(ctx);
 *
 * // In an action
 * const result = await docAnalysis.analyze(ctx, {
 *   storageId: "...",
 *   prompt: "Describe this image",
 *   model: "anthropic/claude-sonnet-4",
 * });
 * ```
 */
export class DocumentAnalysis {
  private apiKey?: string;

  constructor(
    public component: ComponentApi,
    options?: {
      /**
       * OpenRouter API key. If not provided, will use process.env.OPENROUTER_API_KEY
       */
      OPENROUTER_API_KEY?: string;
    }
  ) {
    this.apiKey = options?.OPENROUTER_API_KEY;
  }

  /**
   * Get an upload URL for storing a document in Convex storage.
   * The returned URL can be used to upload a file via POST request.
   */
  async getUploadUrl(ctx: MutationCtx): Promise<string> {
    return await ctx.runMutation(this.component.lib.generateUploadUrl, {});
  }

  /**
   * Analyze a document using OpenRouter AI.
   *
   * @param ctx - The action context
   * @param args - Analysis arguments
   * @param args.storageId - The Convex storage ID of the uploaded document
   * @param args.prompt - The prompt to send to the AI model
   * @param args.model - The OpenRouter model to use (e.g., "anthropic/claude-sonnet-4")
   * @returns The AI's response text
   */
  async analyze(
    ctx: ActionCtx,
    args: {
      storageId: string;
      prompt: string;
      model: string;
    }
  ): Promise<string> {
    const apiKey = this.apiKey ?? process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY is required. Pass it to the DocumentAnalysis constructor or set it as an environment variable."
      );
    }

    // API key is passed as argument - ensure it's never logged
    return await ctx.runAction(this.component.lib.analyzeDocument, {
      storageId: args.storageId,
      prompt: args.prompt,
      model: args.model,
      apiKey,
    });
  }
}
