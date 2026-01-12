const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export interface CompanyCreate {
    name: string;
    website_url: string;
    company_type: "STARTUP" | "ENTERPRISE" | "HYBRID";
    industry?: string;
    company_size?: string;
    // Startup fields
    arr_range?: string;
    funding_stage?: string;
    primary_category?: string;
    secondary_category?: string;
    problem_statement?: string;
    solution_description?: string;
    key_features?: string[];
    target_customers?: string;
    integrations?: string;
}

export async function createCompany(data: CompanyCreate, token: string) {
    const res = await fetch(`${API_URL}/companies/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data),
    });

    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to create company");
    }
    return res.json();
}

export async function searchCompanies(query: string, token: string) {
    const res = await fetch(`${API_URL}/companies/search?q=${encodeURIComponent(query)}`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return [];
    return res.json();
}

export async function joinCompany(companyId: string, token: string) {
    const res = await fetch(`${API_URL}/companies/${companyId}/join`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to join company");
    }
    return res.json();
}

export async function fetchPublicCompany(id: string) {
    const res = await fetch(`${API_URL}/public/companies/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}

export async function fetchMyCompany(token: string) {
    const res = await fetch(`${API_URL}/companies/me`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return null;
    return res.json();
}

export async function updateCompany(data: any, token: string) {
    const res = await fetch(`${API_URL}/companies/me`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to update company");
    }
    return res.json();
}

export async function updateUser(data: any, token: string) {
    const res = await fetch(`${API_URL}/users/me`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to update user");
    }
    return res.json();
}

export interface FetchLaunchesParams {
    page?: number;
    size?: number;
    search?: string;
    sort?: string;
    tags?: string;  // Comma-separated tags
    dateFrom?: string;  // YYYY-MM-DD
    dateTo?: string;  // YYYY-MM-DD
    minUpvotes?: number;
    maxUpvotes?: number;
    companyType?: string;  // Comma-separated
    fundingStage?: string;  // Comma-separated
    companySize?: string;  // Comma-separated
    companyId?: string;
    token?: string;
}

export interface PaginatedLaunches {
    items: any[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

export async function fetchLiveLaunches(params: FetchLaunchesParams = {}): Promise<PaginatedLaunches> {
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.append("page", params.page.toString());
    if (params.size) searchParams.append("size", params.size.toString());
    if (params.search) searchParams.append("search", params.search);
    if (params.sort) searchParams.append("sort", params.sort);
    if (params.tags) searchParams.append("tags", params.tags);
    if (params.dateFrom) searchParams.append("date_from", params.dateFrom);
    if (params.dateTo) searchParams.append("date_to", params.dateTo);
    if (params.minUpvotes !== undefined) searchParams.append("min_upvotes", params.minUpvotes.toString());
    if (params.maxUpvotes !== undefined) searchParams.append("max_upvotes", params.maxUpvotes.toString());
    if (params.companyType) searchParams.append("company_type", params.companyType);
    if (params.fundingStage) searchParams.append("funding_stage", params.fundingStage);
    if (params.companySize) searchParams.append("company_size", params.companySize);
    if (params.companyId) searchParams.append("company_id", params.companyId);

    const headers: Record<string, string> = {};
    if (params.token) headers["Authorization"] = `Bearer ${params.token}`;

    const res = await fetch(`${API_URL}/launches/live?${searchParams.toString()}`, {
        cache: "no-store",
        headers
    });
    if (!res.ok) return { items: [], total: 0, page: 1, size: 10, pages: 0 };
    return res.json();
}

export interface LaunchCreate {
    title: string;
    tagline: string;
    description: string;
    tags?: string[];
    launch_date?: string;
}

export async function createLaunch(data: LaunchCreate, token: string) {
    const res = await fetch(`${API_URL}/launches/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Failed to create launch");
    }
    return res.json();
}

export async function upvoteLaunch(launchId: string, token: string) {
    const res = await fetch(`${API_URL}/launches/${launchId}/upvote`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to upvote: ${res.status} ${res.statusText} - ${errorText}`);
    }
    return res.json();
}

export async function fetchMarketInsight(id: string) {
    const res = await fetch(`${API_URL}/companies/${id}/market-insight`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}

export async function fetchCredibility(id: string) {
    const res = await fetch(`${API_URL}/companies/${id}/credibility`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}

export async function fetchBadges(id: string) {
    const res = await fetch(`${API_URL}/public/companies/${id}/badges`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
}

export async function fetchQuadrant(category?: string) {
    const url = category
        ? `${API_URL}/insights/quadrant?category=${category}`
        : `${API_URL}/insights/quadrant`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
}

export async function fetchMarketPulse(category?: string) {
    const url = category
        ? `${API_URL}/insights/pulse?category=${category}`
        : `${API_URL}/insights/pulse`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}

export async function fetchReviews(id: string) {
    const res = await fetch(`${API_URL}/companies/${id}/reviews`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
}

export async function fetchMe(token: string) {
    const res = await fetch(`${API_URL}/users/me`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return null;
    return res.json();
}

export async function login(username: string, password: string) {

    const params = new URLSearchParams();
    params.append("username", username);
    params.append("password", password);

    const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
    });

    if (!res.ok) {
        const errorText = await res.text();
        console.error("Login Error:", res.status, errorText);
        throw new Error(errorText || "Login failed");
    }
    return res.json();
}

export async function register(email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "user" }),
    });

    if (!res.ok) {
        throw new Error("Registration failed");
    }
    return res.json();
}

// Categories API
export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    level: number;
    display_order: number;
    parent_id?: string;
    children: Category[];
}

export interface CategoryTree {
    categories: Category[];
}

export async function fetchCategoryTree(): Promise<CategoryTree> {
    const res = await fetch(`${API_URL}/categories/tree`, { cache: "no-store" });
    if (!res.ok) return { categories: [] };
    return res.json();
}

export interface CategoryWithProducts extends Category {
    product_count: number;
}

export async function fetchCategoryBySlug(slug: string): Promise<CategoryWithProducts | null> {
    const res = await fetch(`${API_URL}/categories/${slug}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}

export async function fetchCategoryLaunches(slug: string, skip: number = 0, limit: number = 20) {
    const res = await fetch(`${API_URL}/categories/${slug}/launches?skip=${skip}&limit=${limit}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
}
