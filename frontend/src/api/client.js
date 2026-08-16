const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && envUrl.trim() !== '') {
    return envUrl.trim().replace(/\/$/, '');
  }
  return 'https://brainscan-ai-2.onrender.com';
};

export const BASE_URL = getApiBaseUrl();

async function handleFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        throw new Error("AI backend is waking up (Render free tier cold start). Please wait 15-30 seconds and try again.");
      }
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || `Server request failed (${res.status})`);
    }
    return await res.json();
  } catch (err) {
    if (err.message && err.message.includes("waking up")) {
      throw err;
    }
    if (err.name === "TypeError" || err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
      throw new Error("AI backend is waking up or temporarily unreachable. Please wait a few seconds and try again.");
    }
    throw err;
  }
}

export async function fetchHealth() {
  return handleFetch(`${BASE_URL}/health`);
}

export async function fetchModelInfo() {
  return handleFetch(`${BASE_URL}/api/model-info`);
}

export async function analyzeMri(file) {
  const formData = new FormData();
  formData.append("file", file);

  return handleFetch(`${BASE_URL}/api/analyze`, {
    method: "POST",
    body: formData,
  });
}

export async function fetchHistory(limit = 50) {
  return handleFetch(`${BASE_URL}/api/history?limit=${limit}`);
}

export async function fetchAnalytics() {
  return handleFetch(`${BASE_URL}/api/analytics`);
}

export async function fetchSystemStatus() {
  return handleFetch(`${BASE_URL}/api/system-status`);
}
