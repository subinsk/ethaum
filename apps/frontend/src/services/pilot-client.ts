const API_URL = "http://localhost:8000/api/v1";

export async function getPilots(token: string) {
    const res = await fetch(`${API_URL}/pilots/`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return [];
    return res.json();
}

export async function createPilot(token: string, data: any) {
    const res = await fetch(`${API_URL}/pilots/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create pilot");
    return res.json();
}

export async function generateContract(token: string, id: string) {
    const res = await fetch(`${API_URL}/pilots/${id}/generate-contract`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to generate contract");
    return res.json();
}

export async function payPilot(token: string, id: string) {
    const res = await fetch(`${API_URL}/pilots/${id}/pay`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Payment failed");
    return res.json();
}
