import Link from "next/link"

export function Footer() {
    return (
        <footer className="border-t bg-background/50">
            <div className="container mx-auto px-4 py-8 sm:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium text-foreground">EthAum.AI © 2026</p>
                    <p className="text-xs text-muted-foreground">The Enterprise AI Marketplace.</p>
                </div>

                <div className="flex gap-6 text-sm text-muted-foreground">
                    <Link href="#" className="hover:text-foreground transition-colors">Privacy</Link>
                    <Link href="#" className="hover:text-foreground transition-colors">Terms</Link>
                    <Link href="#" className="hover:text-foreground transition-colors">Twitter</Link>
                </div>
            </div>
        </footer>
    )
}
