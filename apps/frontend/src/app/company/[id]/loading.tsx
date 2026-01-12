import { PageShell } from "@/components/layout/PageShell";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <PageShell>
            <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
                {/* Header */}
                <div className="flex justify-between items-end bg-white p-8 rounded-xl border">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-16 w-16 rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-8 w-64" />
                            <Skeleton className="h-4 w-48" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24 ml-auto" />
                        <Skeleton className="h-8 w-32 ml-auto" />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <Skeleton className="h-64 w-full rounded-xl" />
                        <Skeleton className="h-48 w-full rounded-xl" />
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        <Skeleton className="h-80 w-full rounded-xl" />
                        <Skeleton className="h-40 w-full rounded-xl" />
                        <Skeleton className="h-40 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        </PageShell>
    )
}
