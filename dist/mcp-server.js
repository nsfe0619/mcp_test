"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const cors_1 = __importDefault(require("cors"));
const sonar_service_1 = require("./sonar.service");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(body_parser_1.default.json());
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
        const result = await (0, sonar_service_1.fetchSonarSummary)(sonarUrl, projectKey, token);
        return res.json({
            message: "SonarQube scan completed successfully",
            result,
        });
    }
    catch (error) {
        return res.status(500).json({ error: error.message });
    }
});
// 啟動 MCP Server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 MCP HTTP server running at http://localhost:${PORT}/mcp`);
});
