"use client";

import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle2, Zap, ArrowRight, Sparkles, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { getMyIntents, getMatches } from "@/services/intent-client";

export default function MatchmakingPage() {
    const { token, user } = useAuth();
    const [intents, setIntents] = useState<any[]>([]);
    const [activeIntent, setActiveIntent] = useState<any>(null);
    const [matches, setMatches] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (token) {
            loadData();
        }
    }, [token]);

    async function loadData() {
        try {
            const myIntents = await getMyIntents(token!);
            setIntents(myIntents);
            if (myIntents.length > 0) {
                const first = myIntents[0];
                setActiveIntent(first);
                // Fetch matches for first intent
                const results = await getMatches(token!, first.id);
                setMatches(results);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }

    if (!token) {
        return (
            <PageShell>
                <div className="flex flex-col items-center justify-center min-h-[50vh]">
                    <h2 className="text-2xl font-bold">Please Log In</h2>
                    <p className="text-muted-foreground mb-4">You need to be an enterprise buyer to view matches.</p>
                    <Link href="/login"><Button>Log In</Button></Link>
                </div>
            </PageShell>
        )
    }

    return (
        <PageShell>
            <div className="max-w-4xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Matchmaking</h1>
                        <p className="text-muted-foreground mt-2">AI-driven partner selection based on your intent.</p>
                    </div>
                    {/* Link to Create Page */}
                    <Link href="/matchmaking/create"><Button><Plus className="mr-2 h-4 w-4" /> New Intent</Button></Link>
                </div>

                {/* Active Intent */}
                {activeIntent ? (
                    <Card className="border-primary/20 bg-primary/10/50">
                        <CardHeader>
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                <div>
                                    <Badge variant="marketing" className="mb-2">Active Intent</Badge>
                                    <CardTitle className="text-xl text-indigo-900">{activeIntent.problem_statement?.substring(0, 50)}...</CardTitle>
                                </div>
                                <Button variant="outline" size="sm" className="bg-card">Edit Intent</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-card-foreground mb-4">{activeIntent.problem_statement}</p>
                            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-sm text-muted-foreground">
                                <span className="font-medium">Budget: {activeIntent.budget_range}</span>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                            <p>No intents found.</p>
                            <Button variant="link" className="mt-2">Create your first intent</Button>
                        </CardContent>
                    </Card>
                )}

                {/* Matches */}
                {activeIntent && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="text-primary" size={18} />
                            <h2 className="text-lg font-bold text-foreground">Top Matches</h2>
                        </div>

                        {matches.length === 0 && <p className="text-muted-foreground">No matches found yet.</p>}

                        {matches.map(match => (
                            <Card key={match.id} className="hover:border-indigo-200 transition-colors group">
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row gap-6">
                                        {/* Score */}
                                        <div className="shrink-0 flex flex-col items-center justify-center h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-success/10 border-4 border-success/20">
                                            <span className="text-xl sm:text-2xl font-black text-success">{match.match_score}%</span>
                                            <span className="text-[9px] sm:text-[10px] text-success font-bold uppercase tracking-wider">Match</span>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 space-y-3 w-full">
                                            <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                                                <div>
                                                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                                                        {match.startup_name}
                                                    </h3>
                                                    {/* Tags mock/real? */}
                                                </div>
                                                <Button size="sm" className="w-full sm:w-auto">Request Intro <ArrowRight className="ml-2 h-4 w-4" /></Button>
                                            </div>

                                            <div className="p-3 bg-background rounded-lg border border-border/50">
                                                <div className="flex gap-2 items-start">
                                                    <CheckCircle2 size={16} className="text-primary mt-0.5 shrink-0" />
                                                    <p className="text-sm text-card-foreground font-medium">{match.explanation || "Strong strategic fit."}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </PageShell>
    );
}
