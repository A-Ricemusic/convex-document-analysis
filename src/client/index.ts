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
  constructor(
    public component: ComponentApi,
    options?: {
      /**
       * @deprecated API key is now read from OPENROUTER_API_KEY environment variable
       * in the action handler to avoid logging sensitive credentials.
       * This option is kept for backwards compatibility but is ignored.
       */
      OPENROUTER_API_KEY?: string;
    }
  ) {
    // API key is now read from environment variable in the action handler
    // to prevent it from being logged in function arguments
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
   * 
   * Note: The API key is read from OPENROUTER_API_KEY environment variable
   * in the action handler to avoid logging sensitive credentials.
   */
  async analyze(
    ctx: ActionCtx,
    args: {
      storageId: string;
      prompt: string;
      model: string;
    }
  ): Promise<string> {
    // API key is read from environment variable in the action handler
    // to prevent it from being logged in function arguments
    return await ctx.runAction(this.component.lib.analyzeDocument, {
      storageId: args.storageId,
      prompt: args.prompt,
      model: args.model,
    });
  }
}
