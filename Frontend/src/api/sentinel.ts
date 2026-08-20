export type SentinelAlert = {
  id: string;
  customer: string;
  alertType: string;
  priority: string;
  status: string;
};

export type Customer = {
  name: string;
  customer_id: string;
  account_type: string;
  account_number: string;
  relationship_since: string | null;
  expected_monthly_activity: number;
};

export type ActivityPeriod = {
  start_date: string;
  end_date: string | null;
};

export type Transaction = {
  transaction_id: string;
  date: string;
  type: string;
  amount: number;
  currency: string;
  counterparty: string | null;
  counterparty_country: string | null;
};

export type InvestigationCase = {
  case_id: string;
  customer: Customer;
  activity_period: ActivityPeriod;
  transactions: Transaction[];

  alert_type: string;
  status: string;

  officer_notes: string;
  findings: string;
  reason_for_suspicion: string;
  supporting_information: string | null;
};

export type CaseAnalysis = {
  total_transaction_amount: number;
  largest_transaction: number;
  transaction_count: number;
  international_transaction_count: number;
  expected_monthly_activity: number;
  risk_indicators: string[];
  recommended_priority: string;
};

export type AIResult = {
  case_id: string;
  activity_summary: string;
  suspicion_rationale: string;
  transaction_summary: string;
  sar_narrative: string;
  missing_information: string[];
  requires_human_review: boolean;
};

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

export async function getAlerts(): Promise<SentinelAlert[]> {
  const response = await fetch(`${BASE_URL}/api/cases`);

  if (!response.ok) {
    throw new Error("Failed to load Sentinel alerts");
  }

  const data = await response.json();

  return data.map((item: any) => ({
    id: item.case_id,
    customer: item.customer_name,
    alertType: item.alert_type,
    priority: item.priority,
    status: item.status,
  }));
}

export async function getCase(
  caseId: string
): Promise<InvestigationCase> {
  const response = await fetch(
    `${BASE_URL}/api/cases/${caseId}`
  );

  if (response.status === 404) {
    throw new Error("CASE_NOT_FOUND");
  }

  if (!response.ok) {
    throw new Error(
      "Failed to load investigation case"
    );
  }

  return response.json();
}

export async function getCaseAnalysis(
  caseId: string
): Promise<CaseAnalysis> {
  const response = await fetch(
    `${BASE_URL}/api/cases/${caseId}/analysis`
  );

  if (!response.ok) {
    throw new Error(
      "Failed to load case analysis"
    );
  }

  return response.json();
}

export async function analyzeCaseWithAI(
  caseId: string
): Promise<AIResult> {
  const response = await fetch(
    `${BASE_URL}/api/cases/${caseId}/analyze-ai`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    let message =
      "Sentinel AI analysis failed.";

    try {
      const errorData = await response.json();

      if (errorData?.detail) {
        message = errorData.detail;
      }
    } catch {
      // Keep fallback error message.
    }

    throw new Error(message);
  }

  return response.json();
}

export function saveAIResult(
  result: AIResult
) {
  sessionStorage.setItem(
    `sentinel-ai-${result.case_id}`,
    JSON.stringify(result)
  );
}

export function getSavedAIResult(
  caseId: string
): AIResult | null {
  const stored = sessionStorage.getItem(
    `sentinel-ai-${caseId}`
  );

  if (!stored) {
    return null;
  }

  try {
    return JSON.parse(stored) as AIResult;
  } catch {
    sessionStorage.removeItem(
      `sentinel-ai-${caseId}`
    );

    return null;
  }

  
}

export type SARSubmissionResult = {
  case_id: string;
  status: string;
  message: string;
  sar_narrative: string;
};

export async function submitSAR(
  caseId: string,
  sarNarrative: string
): Promise<SARSubmissionResult> {
  const response = await fetch(
    `${BASE_URL}/api/cases/${caseId}/submit-sar`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sar_narrative: sarNarrative,
      }),
    }
  );

  if (!response.ok) {
    let message =
      "Unable to submit SAR for review.";

    try {
      const data = await response.json();

      if (data?.detail) {
        message = data.detail;
      }
    } catch {
      // Keep fallback message.
    }

    throw new Error(message);
  }

  return response.json();
}

export async function resetSentinelDemo(): Promise<void> {
  const response = await fetch(
    `${BASE_URL}/api/reset`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    throw new Error(
      "Unable to reset Sentinel demo."
    );
  }
}