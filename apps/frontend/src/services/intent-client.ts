const API_URL = "http://localhost:8000/api/v1";

export async function createIntent(token: string, data: any) {
    const res = await fetch(`${API_URL}/buyer-intents/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create intent");
    return res.json();
}

export async function getMyIntents(token: string) {
    const res = await fetch(`${API_URL}/buyer-intents/me`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    if (!res.ok) return [];
    return res.json();
}

export async function getMatches(token: string, intentId: string) {
    const res = await fetch(`${API_URL}/matchmaking/results?intent_id=${intentId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    if (!res.ok) return [];
    return res.json();
}
