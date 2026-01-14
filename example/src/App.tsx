import "./App.css";
import { useAction, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useState } from "react";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("Describe this image in detail.");
  const [model, setModel] = useState("anthropic/claude-sonnet-4");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getUploadUrl = useMutation(api.example.getUploadUrl);
  const analyze = useAction(api.example.analyze);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Step 1: Get upload URL
      const uploadUrl = await getUploadUrl();

      // Step 2: Upload the file
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload file");
      }

      const { storageId } = await uploadResponse.json();

      // Step 3: Analyze the document
      const analysisResult = await analyze({
        storageId,
        prompt,
        model,
      });

      setResult(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <h1>Document Analysis</h1>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Upload an image to analyze it using AI.
      </p>

      <div style={{ marginBottom: "1.5rem" }}>
        <label
          htmlFor="file-input"
          style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}
        >
          Select Image
        </label>
        <input
          id="file-input"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ marginBottom: "0.5rem" }}
        />
        {file && (
          <p style={{ fontSize: "0.875rem", color: "#666" }}>
            Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
          </p>
        )}
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <label
          htmlFor="prompt-input"
          style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}
        >
          Prompt
        </label>
        <textarea
          id="prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          style={{
            width: "100%",
            padding: "0.5rem",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <label
          htmlFor="model-select"
          style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}
        >
          Model
        </label>
        <select
          id="model-select"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          style={{
            width: "100%",
            padding: "0.5rem",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        >
          <option value="anthropic/claude-sonnet-4">Claude Sonnet 4</option>
          <option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet</option>
          <option value="openai/gpt-4o">GPT-4o</option>
          <option value="openai/gpt-4o-mini">GPT-4o Mini</option>
          <option value="google/gemini-2.0-flash-001">Gemini 2.0 Flash</option>
        </select>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading || !file}
        style={{
          padding: "0.75rem 1.5rem",
          backgroundColor: loading || !file ? "#ccc" : "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading || !file ? "not-allowed" : "pointer",
          fontSize: "1rem",
        }}
      >
        {loading ? "Analyzing..." : "Analyze Document"}
      </button>

      {error && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            backgroundColor: "#fee",
            border: "1px solid #fcc",
            borderRadius: "4px",
            color: "#c00",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            backgroundColor: "#f5f5f5",
            border: "1px solid #ddd",
            borderRadius: "4px",
          }}
        >
          <h3 style={{ marginTop: 0 }}>Analysis Result</h3>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{result}</p>
        </div>
      )}
    </div>
  );
}

export default App;
