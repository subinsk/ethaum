
"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { createCompany, searchCompanies, joinCompany, CompanyCreate } from "@/lib/api";
import { PageShell } from "@/components/layout/PageShell";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

// Debounce helper
const useDebounce = (callback: any, delay: number) => {
    const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

    return (...args: any[]) => {
        if (timeoutId) clearTimeout(timeoutId);
        const id = setTimeout(() => {
            callback(...args);
        }, delay);
        setTimeoutId(id);
    };
};

export default function CreateCompanyPage() {
    const router = useRouter();
    const { token, refreshUser } = useAuth();
    const [activeTab, setActiveTab] = useState<"join" | "create">("join");

    // Create Form State
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState<CompanyCreate>({
        name: "",
        website_url: "",
        company_type: "STARTUP",
        industry: "",
        company_size: "",
        arr_range: "",
        funding_stage: "",
        primary_category: "",
        secondary_category: "",
        problem_statement: "",
        solution_description: "",
        key_features: [],
        target_customers: "",
        integrations: ""
    });

    // Search State
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);

    const performSearch = async (query: string) => {
        if (!query || !token) {
            setSearchResults([]);
            return;
        }
        setSearchLoading(true);
        try {
            const results = await searchCompanies(query, token);
            setSearchResults(results);
        } catch (err) {
            console.error("Search failed", err);
        } finally {
            setSearchLoading(false);
        }
    };

    const debouncedSearch = useCallback(useDebounce(performSearch, 500), [token]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);
        debouncedSearch(query);
    };

    const handleJoin = async (companyId: string) => {
        if (!token) return;
        setLoading(true);
        try {
            await joinCompany(companyId, token);
            if (refreshUser) await refreshUser();
            router.push("/company/me");
        } catch (err: any) {
            setError(err.message || "Failed to join company");
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (!token) {
            setError("You must be logged in to create a company.");
            setLoading(false);
            return;
        }

        try {
            await createCompany(formData, token);
            if (refreshUser) await refreshUser();
            router.push("/company/me");
        } catch (err: any) {
            setError(err.message || "Failed to create company.");
        } finally {
            setLoading(false);
        }
    };

    const isStartup = formData.company_type === "STARTUP";

    return (
        <PageShell>
            <div className="max-w-3xl mx-auto py-10 px-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Welcome to Ethaum</CardTitle>
                        <CardDescription>
                            Join an existing organization or create a new one to get started.
                        </CardDescription>

                        {/* Tabs */}
                        <div className="flex space-x-1 bg-muted p-1 rounded-lg mt-4 w-fit">
                            <button
                                onClick={() => setActiveTab("join")}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "join"
                                        ? "bg-card text-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Join Existing
                            </button>
                            <button
                                onClick={() => setActiveTab("create")}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "create"
                                        ? "bg-card text-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Create New
                            </button>
                        </div>
                    </CardHeader>

                    <CardContent>
                        {error && (
                            <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-md text-sm border border-destructive/20">
                                {error}
                            </div>
                        )}

                        {activeTab === "join" ? (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Search Company</label>
                                    <Input
                                        value={searchQuery}
                                        onChange={handleSearchChange}
                                        placeholder="Search by company name..."
                                        className="max-w-md"
                                        autoFocus
                                    />
                                </div>

                                <div className="space-y-2">
                                    {searchLoading ? (
                                        <div className="text-sm text-muted-foreground py-4">Searching...</div>
                                    ) : searchResults.length > 0 ? (
                                        <div className="border rounded-md divide-y">
                                            {searchResults.map((company) => (
                                                <div key={company.id} className="p-4 flex items-center justify-between hover:bg-background transition-colors">
                                                    <div>
                                                        <h4 className="font-medium text-foreground">{company.name}</h4>
                                                        <a href={company.website_url} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground hover:underline">
                                                            {company.website_url}
                                                        </a>
                                                    </div>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleJoin(company.id)}
                                                        disabled={loading}
                                                    >
                                                        {loading ? "Joining..." : "Join"}
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : searchQuery ? (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <p>No companies found matching "{searchQuery}"</p>
                                            <Button
                                                variant="link"
                                                className="mt-2 text-primary"
                                                onClick={() => setActiveTab("create")}
                                            >
                                                Create a new company instead
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-sm text-muted-foreground">
                                            Start typing to find your organization.
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // Create Form
                            <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Company Name *</label>
                                        <Input
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Acme Inc."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Website URL *</label>
                                        <Input
                                            name="website_url"
                                            required
                                            value={formData.website_url}
                                            onChange={handleChange}
                                            placeholder="https://example.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Company Type *</label>
                                        <select
                                            name="company_type"
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={formData.company_type}
                                            onChange={handleChange}
                                        >
                                            <option value="STARTUP">Startup</option>
                                            <option value="ENTERPRISE">Enterprise</option>
                                            <option value="HYBRID">Hybrid</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Company Size</label>
                                        <select
                                            name="company_size"
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={formData.company_size}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Size</option>
                                            <option value="1-10">1-10 Employees</option>
                                            <option value="11-50">11-50 Employees</option>
                                            <option value="51-200">51-200 Employees</option>
                                            <option value="201-1000">201-1000 Employees</option>
                                            <option value="1000+">1000+ Employees</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Industry</label>
                                    <Input
                                        name="industry"
                                        value={formData.industry}
                                        onChange={handleChange}
                                        placeholder="e.g. Fintech, Healthcare, AI"
                                    />
                                </div>

                                {/* Conditional Startup Fields */}
                                {isStartup && (
                                    <div className="space-y-6 pt-4 border-t border-border/50">
                                        <h3 className="font-medium text-foreground">Startup Details</h3>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">ARR Range</label>
                                                <select
                                                    name="arr_range"
                                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                    value={formData.arr_range}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select ARR</option>
                                                    <option value="0-1M">$0 - $1M</option>
                                                    <option value="1-5M">$1M - $5M</option>
                                                    <option value="5-10M">$5M - $10M</option>
                                                    <option value="10-50M">$10M - $50M</option>
                                                    <option value="50M+">$50M+</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">Funding Stage</label>
                                                <select
                                                    name="funding_stage"
                                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                    value={formData.funding_stage}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">Select Stage</option>
                                                    <option value="BOOTSTRAPPED">Bootstrapped</option>
                                                    <option value="PRE_SEED">Pre-Seed</option>
                                                    <option value="SEED">Seed</option>
                                                    <option value="SERIES_A">Series A</option>
                                                    <option value="SERIES_B">Series B</option>
                                                    <option value="SERIES_C">Series C</option>
                                                    <option value="SERIES_D">Series D</option>
                                                    <option value="PUBLIC">Public</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Primary Category</label>
                                            <Input
                                                name="primary_category"
                                                value={formData.primary_category}
                                                onChange={handleChange}
                                                placeholder="Primary business category"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Problem Statement</label>
                                            <Textarea
                                                name="problem_statement"
                                                value={formData.problem_statement}
                                                onChange={handleChange}
                                                placeholder="What problem are you solving?"
                                                rows={3}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Solution Description</label>
                                            <Textarea
                                                name="solution_description"
                                                value={formData.solution_description}
                                                onChange={handleChange}
                                                placeholder="How do you solve it?"
                                                rows={3}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4">
                                    <Button type="submit" className="w-full" disabled={loading}>
                                        {loading ? "Creating Company..." : "Create Company"}
                                    </Button>
                                    <p className="text-center text-sm text-muted-foreground mt-4">
                                        Company already exists? <button type="button" onClick={() => setActiveTab("join")} className="text-primary hover:underline">Join instead</button>
                                    </p>
                                </div>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </PageShell>
    );
}
