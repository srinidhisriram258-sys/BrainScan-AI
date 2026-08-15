const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  return ''; // Default to relative URL for proxied dev & production deployments
};

const BASE_URL = getApiBaseUrl();

export async function fetchHealth() {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) throw new Error("Backend server unreachable");
  return res.json();
}

export async function fetchModelInfo() {
  const res = await fetch(`${BASE_URL}/api/model-info`);
  if (!res.ok) throw new Error("Failed to load AI model details");
  return res.json();
}

export async function analyzeMri(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || errorData.message || "Failed to complete AI inference scan.");
  }
  return res.json();
}

export async function fetchHistory(limit = 50) {
  const res = await fetch(`${BASE_URL}/api/history?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch scan history log");
  return res.json();
}

export async function fetchAnalytics() {
  const res = await fetch(`${BASE_URL}/api/analytics`);
  if (!res.ok) throw new Error("Failed to load system analytics");
  return res.json();
}

export async function fetchSystemStatus() {
  const res = await fetch(`${BASE_URL}/api/system-status`);
  if (!res.ok) throw new Error("Failed to fetch system diagnostic status");
  return res.json();
}
