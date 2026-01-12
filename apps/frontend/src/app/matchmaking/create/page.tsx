"use client";

import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input"; // Assuming these exist
import { Textarea } from "@/components/ui/Textarea"; // Assuming these exist
import { useAuth } from "@/lib/auth";
import { createIntent } from "@/services/intent-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateIntentPage() {
    const { token } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        desired_category: "",
        problem_statement: "",
        budget_range: "50K-100K" // Default matching one of Enum values
    });

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!token) return;

        setIsLoading(true);
        try {
            await createIntent(token, formData);
            router.push("/matchmaking");
        } catch (error) {
            console.error(error);
            alert("Failed to create intent");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <PageShell>
            <div className="max-w-2xl mx-auto">
                <Link href="/matchmaking" className="flex items-center text-muted-foreground hover:text-foreground mb-6">
                    <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
                </Link>

                <Card>
                    <CardHeader>
                        <CardTitle>Create New Intent</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">

                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Target Category</label>
                                <Input
                                    placeholder="e.g. Generative AI, CyberSecurity"
                                    value={formData.desired_category}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, desired_category: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Problem Statement</label>
                                <Textarea
                                    placeholder="Describe your problem or what you are looking for..."
                                    className="min-h-[120px]"
                                    value={formData.problem_statement}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, problem_statement: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Budget Range</label>
                                <select
                                    className="w-full rounded-md border border-input p-2"
                                    value={formData.budget_range}
                                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, budget_range: e.target.value })}
                                >
                                    <option value="UNDER_10K">Under $10k</option>
                                    <option value="10K-50K">$10k - $50k</option>
                                    <option value="50K-100K">$50k - $100k</option>
                                    <option value="OVER_100K">Over $100k</option>
                                </select>
                            </div>

                            <Button type="submit" disabled={isLoading} className="w-full">
                                {isLoading ? "Creating..." : "Create Intent"}
                            </Button>

                        </form>
                    </CardContent>
                </Card>
            </div>
        </PageShell>
    );
}
