"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchSonarSummary = fetchSonarSummary;
const axios_1 = __importDefault(require("axios"));
async function fetchSonarSummary(sonarUrl, projectKey, token) {
    try {
        const authHeader = token
            ? { Authorization: `Basic ${Buffer.from(`${token}:`).toString("base64")}` }
            : {};
        // 呼叫 SonarQube REST API
        const response = await axios_1.default.get(`${sonarUrl}/api/measures/component`, {
            headers: authHeader,
            params: {
                component: projectKey,
                metricKeys: "bugs,vulnerabilities,code_smells,coverage",
            },
        });
        const measuresArray = response.data.component?.measures ?? [];
        const measures = measuresArray.reduce((acc, m) => {
            const num = Number(m.value);
            acc[m.metric] = Number.isNaN(num) ? 0 : num;
            return acc;
        }, {});
        return {
            bugs: measures.bugs || 0,
            vulnerabilities: measures.vulnerabilities || 0,
            codeSmells: measures.code_smells || 0,
            coverage: measures.coverage || 0,
        };
    }
    catch (error) {
        console.error("SonarQube API error:", error.message);
        throw new Error("Failed to fetch SonarQube metrics");
    }
}
