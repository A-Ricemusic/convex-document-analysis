import { defineApp } from "convex/server";
import documentAnalysis from "convex-document-analysis/convex.config.js";

const app = defineApp();
app.use(documentAnalysis);

export default app;
