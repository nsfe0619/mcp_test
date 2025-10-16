import axios from "axios";

export interface SonarScanResult {
  bugs: number;
  vulnerabilities: number;
  codeSmells: number;
  coverage: number;
}

// Shape of the SonarQube API response we consume
interface SonarApiResponse {
  component?: {
    measures?: {
      metric: string;
      value: string | number;
    }[];
  };
}

export async function fetchSonarSummary(
  sonarUrl: string,
  projectKey: string,
  token?: string
): Promise<SonarScanResult> {
  try {
    const authHeader = token
      ? { Authorization: `Basic ${Buffer.from(`${token}:`).toString("base64")}` }
      : {};

    // 呼叫 SonarQube REST API
    const response = await axios.get<SonarApiResponse>(`${sonarUrl}/api/measures/component`, {
      headers: authHeader,
      params: {
        component: projectKey,
        metricKeys: "bugs,vulnerabilities,code_smells,coverage",
      },
    });

    const measuresArray = response.data.component?.measures ?? [];

    const measures = measuresArray.reduce(
      (acc: Record<string, number>, m: { metric: string; value: string | number }) => {
        const num = Number(m.value);
        acc[m.metric] = Number.isNaN(num) ? 0 : num;
        return acc;
      },
      {}
    );

    return {
      bugs: measures.bugs || 0,
      vulnerabilities: measures.vulnerabilities || 0,
      codeSmells: measures.code_smells || 0,
      coverage: measures.coverage || 0,
    };
  } catch (error) {
    console.error("SonarQube API error:", (error as any).message);
    throw new Error("Failed to fetch SonarQube metrics");
  }
}
