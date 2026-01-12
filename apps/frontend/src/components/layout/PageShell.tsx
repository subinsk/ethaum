import { cn } from "@/lib/utils"
import { Navbar } from "./Navbar"
import { Footer } from "./Footer"

interface PageShellProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode
    fullWidth?: boolean
}

export function PageShell({ children, className, fullWidth = false, ...props }: PageShellProps) {
    return (
        <div className="min-h-screen flex flex-col bg-background font-sans">
            <Navbar />
            <main className={cn("flex-1", !fullWidth && "container mx-auto px-4 py-8 sm:px-8", className)} {...props}>
                {children}
            </main>
            <Footer />
        </div>
    )
}
