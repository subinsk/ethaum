import { fetchPublicCompany, fetchCredibility, fetchBadges, fetchMarketInsight, fetchReviews, fetchLiveLaunches } from "@/lib/api";
import { PageShell } from "@/components/layout/PageShell";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { LaunchItem } from "@/components/ui/LaunchItem";
import { CredibilityBreakdown } from "@/components/charts/CredibilityBreakdown";
import { QuadrantChart } from "@/components/charts/QuadrantChart";
import { CheckCircle2, Globe, Shield, Activity } from "lucide-react";

export const revalidate = 0;

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const company = await fetchPublicCompany(id);

    if (!company) {
        return <div className="p-12 text-center text-gray-500">Company not found.</div>;
    }

    const [credibility, badges, insight, reviews] = await Promise.all([
        fetchCredibility(id),
        fetchBadges(id),
        fetchMarketInsight(id).catch(() => null),
        fetchReviews(id),
        fetchLiveLaunches({ companyId: id })
    ]);
    const launchesData = (await Promise.all([fetchLiveLaunches({ companyId: id, size: 5 })]))[0];
    const launches = launchesData.items;
    // Let's rewrite the Promise.all


    // Mock Signal Data for Breakdown (since API just gives total)
    // In a real app, these would come from the API breakdown
    const score = credibility?.credibility_score || 0;
    const signals = [
        { label: "Launch Velocity", value: Math.min(score + 5, 95), max: 100, color: "bg-blue-500" },
        { label: "User Feedback", value: Math.min(score - 5, 90), max: 100, color: "bg-green-500" },
        { label: "Market Fit", value: Math.min(score + 2, 98), max: 100, color: "bg-purple-500" },
    ];

    // Mock Competitor Data for Quadrant
    const quadrantData = [
        { x: insight?.traction_score || 50, y: insight?.maturity_score || 50, name: company.name, color: '#4f46e5' }, // Current Company
        { x: 20, y: 30, name: "Competitor A" },
        { x: 70, y: 60, name: "Competitor B" },
        { x: 85, y: 20, name: "Competitor C" },
        { x: 40, y: 80, name: "Competitor D" }
    ];

    return (
        <PageShell>
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-6 md:p-8 rounded-2xl border shadow-sm">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-16 w-16 rounded-xl bg-gray-900 text-white flex items-center justify-center text-3xl font-bold">
                                {company.name.charAt(0)}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                                    {company.name}
                                    {score > 70 && <CheckCircle2 className="text-blue-500 h-6 w-6" />}
                                </h1>
                                <a href={company.website_url} target="_blank" className="text-gray-500 hover:text-indigo-600 flex items-center gap-1.5 text-sm mt-1">
                                    <Globe size={14} /> {company.website_url.replace(/^https?:\/\//, '')}
                                </a>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">{company.company_type}</Badge>
                            <Badge variant="outline" className="border-gray-200">{company.primary_category}</Badge>
                            {badges.map((b: any) => (
                                <Badge key={b.id} variant="marketing" className="bg-amber-100 text-amber-800 border-amber-200">
                                    <Shield size={10} className="mr-1" /> {b.badge_type.replace(/_/g, " ")}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-8">
                        <div className="text-right hidden md:block">
                            <p className="text-xs text-uppercase font-bold text-gray-400 mb-1">FUNDING</p>
                            <p className="font-semibold text-gray-900">{company.funding_stage || "Bootstrapped"}</p>
                        </div>
                        <div className="text-right hidden md:block">
                            <p className="text-xs text-uppercase font-bold text-gray-400 mb-1">ARR</p>
                            <p className="font-semibold text-gray-900">{company.arr_range || "Undisclosed"}</p>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">

                    {/* Left Column: Stats & Scores */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Activity className="text-indigo-600" size={20} /> Readiness Score
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CredibilityBreakdown total={score} signals={signals} />
                                <div className="mt-6 p-4 bg-gray-50 rounded-lg text-xs text-gray-500 leading-relaxed">
                                    This score is calculated based on validated launch data, customer feedback velocity, and market fit indicators.
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle className="text-sm text-gray-500 uppercase">Company Overview</CardTitle></CardHeader>
                            <CardContent className="space-y-4 text-sm">
                                <div>
                                    <span className="font-semibold block text-gray-900">Problem</span>
                                    <p className="text-gray-600 mt-1">{company.problem_statement || "No problem statement provided."}</p>
                                </div>
                                <div>
                                    <span className="font-semibold block text-gray-900">Solution</span>
                                    <p className="text-gray-600 mt-1">{company.solution_description || "No solution description provided."}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Visualization & Content */}
                    <div className="md:col-span-2 lg:col-span-2 space-y-6">

                        {/* Market Insight */}
                        <Card className="overflow-hidden">
                            <div className="border-b p-6 flex justify-between items-center bg-gray-50/50">
                                <div>
                                    <h3 className="font-semibold text-gray-900">Market Position</h3>
                                    <p className="text-sm text-gray-500">Compared to category average</p>
                                </div>
                                {insight && <Badge className="bg-indigo-600">{insight.quadrant}</Badge>}
                            </div>
                            <div className="p-6 bg-white">
                                <div className="h-[300px] w-full">
                                    <QuadrantChart data={quadrantData} highlightId={company.name} />
                                </div>
                            </div>
                        </Card>

                        {/* Product Showcase */}
                        <div>
                            <h3 className="font-bold text-lg text-gray-900 mb-4 px-1">Product Showcase</h3>
                            <div className="flex flex-col gap-4">
                                {launches.length > 0 ? (
                                    launches.map((launch: any) => (
                                        <LaunchItem key={launch.id} launch={launch} />
                                    ))
                                ) : (
                                    <div className="p-6 bg-gray-50 rounded-xl border border-dashed text-center text-gray-500 text-sm">
                                        No active launches.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Reviews */}
                        <div>
                            <h3 className="font-bold text-lg text-gray-900 mb-4 px-1">Verfied Reviews</h3>
                            <div className="grid gap-4">
                                {reviews.length > 0 ? reviews.map((r: any) => (
                                    <Card key={r.id} className="bg-white hover:shadow-md transition-shadow">
                                        <CardContent className="p-6">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex gap-1">
                                                    {[1, 2, 3, 4, 5].map(star => (
                                                        <span key={star} className={`text-sm ${star <= (r.rating || 4) ? "text-yellow-400" : "text-gray-200"}`}>★</span>
                                                    ))}
                                                </div>
                                                <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-gray-700 italic">"{r.review_text}"</p>
                                        </CardContent>
                                    </Card>
                                )) : (
                                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed text-gray-400">
                                        No reviews yet.
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </PageShell>
    );
}
