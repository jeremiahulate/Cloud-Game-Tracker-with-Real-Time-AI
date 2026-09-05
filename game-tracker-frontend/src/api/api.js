import { fetchAuthSession } from "aws-amplify/auth";

const API_BASE = "https://joiu7j94tc.execute-api.us-east-2.amazonaws.com";

export async function authFetch(path, options = {}) {
    const session = await fetchAuthSession();
    const token = session.tokens?.accessToken?.toString();

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...(options.headers || {}),
        },
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Request failed: ${response.status} ${text}`);
    }

    return response.json();
}