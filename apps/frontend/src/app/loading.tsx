import { PageShell } from "@/components/layout/PageShell";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <PageShell>
            <div className="max-w-5xl mx-auto space-y-8 animate-pulse">
                <Skeleton className="h-12 w-1/3" />
                <div className="space-y-4">
                    <Skeleton className="h-64 w-full rounded-xl" />
                    <div className="grid md:grid-cols-3 gap-6">
                        <Skeleton className="h-40 w-full rounded-xl" />
                        <Skeleton className="h-40 w-full rounded-xl" />
                        <Skeleton className="h-40 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        </PageShell>
    )
}
