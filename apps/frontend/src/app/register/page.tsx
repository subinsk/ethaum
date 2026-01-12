
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/lib/api";
import { useAuth } from "@/lib/auth"; // We might need login from here to auto-login
import { PageShell } from "@/components/layout/PageShell";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Lock, Mail } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            // Register
            await register(email, password);

            // Auto Login
            await login(email, password);

            // Login handles the redirect to /company/create if no company

        } catch (err: any) {
            setError(err.message || "Registration failed. Please try again.");
            setLoading(false);
        }
    };

    return (
        <PageShell>
            <div className="min-h-[60vh] flex items-center justify-center py-10 px-4">
                <Card className="w-full max-w-md shadow-lg border-border">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-4">
                            <Mail className="text-primary h-6 w-6" />
                        </div>
                        <CardTitle className="text-2xl font-bold text-foreground">Create Account</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">Get started with Ethaum today</p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20">
                                    {error}
                                </div>
                            )}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-card-foreground">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10"
                                        placeholder="name@company.com"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-card-foreground">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="pl-10"
                                        placeholder="••••••••"
                                        minLength={8}
                                    />
                                </div>
                            </div>

                            <Button className="w-full bg-primary hover:bg-primary h-10 text-base" disabled={loading}>
                                {loading ? "Creating Account..." : "Create Account"}
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="justify-center pt-2">
                        <p className="text-sm text-muted-foreground">
                            Already have an account? <span className="text-primary font-medium cursor-pointer hover:underline" onClick={() => router.push("/login")}>Sign In</span>
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </PageShell>
    );
}
