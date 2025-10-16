import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { fetchSonarSummary } from "./sonar.service";

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.get("/mcp", (req, res) => {
  res.send("✅ MCP server is running! Use POST /mcp for JSON-RPC calls.");
});
// ✅ MCP initialize
app.post("/mcp", (req, res) => {
  const msg = req.body;

  if (msg.method === "initialize") {
    return res.json({
      jsonrpc: "2.0",
      id: msg.id,
      result: { capabilities: {} },
    });
  }

  if (msg.method === "sayHello") {
    const name = msg.params?.name || "Guest";
    return res.json({
      jsonrpc: "2.0",
      id: msg.id,
      result: `Hello ${name} 👋 from MCP HTTP Server!`,
    });
  }

  if (msg.method === "shutdown") {
    return res.json({ jsonrpc: "2.0", id: msg.id, result: null });
  }

  // 未支援的 method
  return res.json({
    jsonrpc: "2.0",
    id: msg.id,
    error: { code: -32601, message: "Method not found" },
  });
});
// ✅ 新增 SonarQube 掃描端點
app.post("/scan", async (req, res) => {
  const { sonarUrl, projectKey, token } = req.body;

  if (!sonarUrl || !projectKey) {
    return res.status(400).json({ error: "Missing sonarUrl or projectKey" });
  }

  try {
    const result = await fetchSonarSummary(sonarUrl, projectKey, token);
    return res.json({
      message: "SonarQube scan completed successfully",
      result,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// 啟動 MCP Server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 MCP HTTP server running at http://localhost:${PORT}/mcp`);
});
