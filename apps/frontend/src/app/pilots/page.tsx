"use client";

import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Plus, Loader2, FileText, CreditCard } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { getPilots, generateContract, payPilot } from "@/services/pilot-client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function PilotsPage() {
    const { token } = useAuth();
    const [pilots, setPilots] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (token) loadPilots();
    }, [token]);

    async function loadPilots() {
        try {
            const data = await getPilots(token!);
            setPilots(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }
    
    // Group by status
    const columns = {
        PROPOSED: pilots.filter(p => p.status === "PROPOSED"),
        NEGOTIATING: pilots.filter(p => p.status === "NEGOTIATING"),
        ACTIVE: pilots.filter(p => ["ACTIVE", "PENDING_PAYMENT"].includes(p.status)),
        COMPLETED: pilots.filter(p => p.status === "COMPLETED"),
    };

    return (
        <PageShell>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Pilots & Deals</h1>
                    <p className="text-muted-foreground">Manage your active proofs of concept.</p>
                </div>
                {/* <Link href="/pilots/new"><Button><Plus className="mr-2 h-4 w-4"/> New Proposal</Button></Link> */}
                 <Button variant="outline"><Plus className="mr-2 h-4 w-4"/> New Proposal (Coming Soon)</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[calc(100vh-200px)] overflow-x-auto">
                {Object.entries(columns).map(([status, items]) => (
                    <div key={status} className="bg-background/50 rounded-xl p-4 border border-border/50 flex flex-col gap-3">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-semibold text-card-foreground text-sm uppercase tracking-wide">{status}</h3>
                            <Badge variant="outline" className="text-xs">{items.length}</Badge>
                        </div>
                        
                        {items.length === 0 && <div className="text-center text-muted-foreground text-sm py-8 border-2 border-dashed rounded-lg border-border/50">No pilots</div>}

                        {items.map((pilot: any) => (
                            <PilotCard key={pilot.id} pilot={pilot} token={token!} onUpdate={loadPilots} />
                        ))}
                    </div>
                ))}
            </div>
        </PageShell>
    );
}

function PilotCard({ pilot, token, onUpdate }: { pilot: any, token: string, onUpdate: () => void }) {
    const [loading, setLoading] = useState(false);

    async function handleGenerateContract() {
        if (loading) return;
        setLoading(true);
        try {
            await generateContract(token, pilot.id);
            onUpdate();
        } catch(e) { alert("Error generating contract"); }
        finally { setLoading(false); }
    }

    async function handlePay() {
         if (loading) return;
        setLoading(true);
        try {
            await payPilot(token, pilot.id);
            onUpdate();
        } catch(e) { alert("Error paying"); }
        finally { setLoading(false); }
    }

    return (
        <Card className="hover:shadow-md transition-shadow bg-card border-border">
            <CardContent className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                    <h4 className="font-semibold text-foreground line-clamp-2">{pilot.title}</h4>
                </div>
                
                <div className="flex justify-between text-xs text-muted-foreground">
                     <span>{pilot.startup_name}</span>
                     <span className="font-mono">{pilot.currency} {pilot.amount?.toLocaleString()}</span>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-border/50 flex gap-2">
                    {/* Contract Action */}
                    {!pilot.contract_url && pilot.status === "NEGOTIATING" && (
                         <Button size="xs" variant="outline" className="w-full" onClick={handleGenerateContract} disabled={loading}>
                            {loading ? <Loader2 className="animate-spin h-3 w-3"/> : <FileText className="h-3 w-3 mr-1"/>} 
                            Draft Contract
                         </Button>
                    )}
                    
                    {/* Pay Action - If Enterprise and Signed? Simplified logic for now */}
                    {pilot.status === "PROPOSED" && (
                         // Just show status
                         <Badge variant="secondary" className="w-full justify-center">Pending Review</Badge>
                    )}
                    
                    {/* If Contract generated but not paid */}
                    {pilot.contract_url && !pilot.is_paid && (
                        <div className="flex flex-col gap-2 w-full">
                            <Link href={pilot.contract_url} target="_blank" className="text-xs text-info hover:underline text-center">View Contract</Link>
                             <Button size="xs" className="w-full bg-success hover:bg-green-700" onClick={handlePay} disabled={loading}>
                                <CreditCard className="h-3 w-3 mr-1"/> Pay Now
                             </Button>
                        </div>
                    )}
                    
                    {pilot.is_paid && <Badge className="w-full justify-center bg-success/20 text-green-800 hover:bg-green-200">Active Pilot</Badge>}
                </div>
            </CardContent>
        </Card>
    )
}
