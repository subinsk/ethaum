
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { fetchMyCompany, updateCompany, updateUser, CompanyCreate } from "@/lib/api";
import { PageShell } from "@/components/layout/PageShell";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { User as UserIcon, Building2, Shield, AlertTriangle } from "lucide-react";

export default function SettingsPage() {
    const { user, token, refreshUser } = useAuth();
    const [activeTab, setActiveTab] = useState<"profile" | "company">("profile");
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Profile State
    const [profileData, setProfileData] = useState({
        email: "",
        role: "STARTUP",
        display_name: "",
        organization_name: ""
    });

    // Company State
    const [companyLoading, setCompanyLoading] = useState(true);
    const [companyData, setCompanyData] = useState<CompanyCreate | any>({});

    useEffect(() => {
        if (user) {
            setProfileData({
                email: user.email || "",
                role: user.role || "STARTUP",
                display_name: user["display_name"] || "",
                organization_name: user["organization_name"] || ""
            });
        }
    }, [user]);

    useEffect(() => {
        const loadCompany = async () => {
            if (token) {
                try {
                    const data = await fetchMyCompany(token);
                    if (data) setCompanyData(data);
                } catch (e) {
                    console.error("Failed to load company", e);
                } finally {
                    setCompanyLoading(false);
                }
            }
        };
        if (activeTab === "company") loadCompany();
    }, [activeTab, token]);


    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);
        try {
            await updateUser(profileData, token!);
            await refreshUser();
            setMsg({ type: 'success', text: "Profile updated successfully." });
        } catch (err: any) {
            setMsg({ type: 'error', text: err.message || "Failed to update profile." });
        } finally {
            setLoading(false);
        }
    };

    const handleCompanyUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);
        try {
            await updateCompany(companyData, token!);
            setMsg({ type: 'success', text: "Company details updated successfully." });
        } catch (err: any) {
            setMsg({ type: 'error', text: err.message || "Failed to update company." });
        } finally {
            setLoading(false);
        }
    };

    const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCompanyData((prev: any) => ({ ...prev, [name]: value }));
    };

    const isStartup = companyData.company_type === "STARTUP";

    return (
        <PageShell>
            <div className="max-w-5xl mx-auto py-10 px-4">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground">Settings</h1>
                    <p className="text-muted-foreground mt-2">Manage your account and organization preferences.</p>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar / Tabs */}
                    <div className="w-full md:w-64 flex-shrink-0 space-y-1">
                        <button
                            onClick={() => setActiveTab("profile")}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === "profile"
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:bg-background hover:text-foreground"
                                }`}
                        >
                            <UserIcon size={18} />
                            My Profile
                        </button>
                        <button
                            onClick={() => setActiveTab("company")}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === "company"
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:bg-background hover:text-foreground"
                                }`}
                        >
                            <Building2 size={18} />
                            Company Profile
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1">
                        {msg && (
                            <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${msg.type === 'success' ? 'bg-success/10 text-success border border-success/30' : 'bg-destructive/10 text-red-700 border border-red-200'}`}>
                                {msg.type === 'error' && <AlertTriangle size={18} />}
                                {msg.text}
                            </div>
                        )}

                        {activeTab === "profile" && (
                            <div className="space-y-6">
                                {/* Profile Card */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Personal Information</CardTitle>
                                        <CardDescription>Update your personal details.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-col md:flex-row gap-8 items-start">
                                            {/* Avatar Placeholder */}
                                            <div className="flex flex-col items-center space-y-3">
                                                <div className="h-24 w-24 rounded-full bg-primary/20 flex items-center justify-center text-primary text-3xl font-semibold border-4 border-white shadow-sm">
                                                    {profileData.display_name ? profileData.display_name.charAt(0).toUpperCase() : (profileData.email ? profileData.email.charAt(0).toUpperCase() : "U")}
                                                </div>
                                                <Button variant="outline" size="sm" className="text-xs">Change Avatar</Button>
                                            </div>

                                            {/* Form */}
                                            <form onSubmit={handleProfileUpdate} className="flex-1 space-y-4 w-full">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium">Display Name</label>
                                                        <Input
                                                            value={profileData.display_name}
                                                            onChange={(e) => setProfileData(p => ({ ...p, display_name: e.target.value }))}
                                                            placeholder="John Doe"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium">Organization Title</label>
                                                        <Input
                                                            value={profileData.organization_name}
                                                            onChange={(e) => setProfileData(p => ({ ...p, organization_name: e.target.value }))}
                                                            placeholder="Product Manager"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Email Address</label>
                                                    <Input
                                                        value={profileData.email}
                                                        onChange={(e) => setProfileData(p => ({ ...p, email: e.target.value }))}
                                                        type="email"
                                                        required
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Role</label>
                                                    <div className="p-2 bg-background border rounded-md text-sm text-card-foreground flex justify-between items-center">
                                                        <span>{profileData.role}</span>
                                                        <span className="text-xs text-muted-foreground">Contact admin to change</span>
                                                    </div>
                                                </div>

                                                <div className="pt-2 flex justify-end">
                                                    <Button type="submit" disabled={loading}>
                                                        {loading ? "Saving..." : "Save Changes"}
                                                    </Button>
                                                </div>
                                            </form>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Security Placeholder */}
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center gap-2">
                                            <Shield className="text-muted-foreground" size={20} />
                                            <CardTitle>Security</CardTitle>
                                        </div>
                                        <CardDescription>Manage your password and security settings.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center justify-between p-4 border rounded-lg bg-background/50">
                                            <div>
                                                <h4 className="font-medium text-foreground">Password</h4>
                                                <p className="text-sm text-muted-foreground">Last changed 3 months ago</p>
                                            </div>
                                            <Button variant="outline" disabled className="opacity-50 cursor-not-allowed">Change Password</Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-2">Password change is currently disabled.</p>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === "company" && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Company Details</CardTitle>
                                    <CardDescription>Update your company information visible to others.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {companyLoading ? (
                                        <div className="text-center py-10 text-muted-foreground">Loading company details...</div>
                                    ) : (
                                        <form onSubmit={handleCompanyUpdate} className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Company Name</label>
                                                    <Input
                                                        name="name"
                                                        required
                                                        value={companyData.name || ""}
                                                        onChange={handleCompanyChange}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Website URL</label>
                                                    <Input
                                                        name="website_url"
                                                        required
                                                        value={companyData.website_url || ""}
                                                        onChange={handleCompanyChange}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Company Type</label>
                                                    <select
                                                        name="company_type"
                                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                        value={companyData.company_type || "STARTUP"}
                                                        onChange={handleCompanyChange}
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
                                                        value={companyData.company_size || ""}
                                                        onChange={handleCompanyChange}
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
                                                    value={companyData.industry || ""}
                                                    onChange={handleCompanyChange}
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
                                                                value={companyData.arr_range || ""}
                                                                onChange={handleCompanyChange}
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
                                                                value={companyData.funding_stage || ""}
                                                                onChange={handleCompanyChange}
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
                                                            value={companyData.primary_category || ""}
                                                            onChange={handleCompanyChange}
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium">Problem Statement</label>
                                                        <Textarea
                                                            name="problem_statement"
                                                            value={companyData.problem_statement || ""}
                                                            onChange={handleCompanyChange}
                                                            rows={3}
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium">Solution Description</label>
                                                        <Textarea
                                                            name="solution_description"
                                                            value={companyData.solution_description || ""}
                                                            onChange={handleCompanyChange}
                                                            rows={3}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <div className="pt-4 flex justify-end">
                                                <Button type="submit" disabled={loading}>
                                                    {loading ? "Saving..." : "Save Company Details"}
                                                </Button>
                                            </div>
                                        </form>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </PageShell>
    );
}
