"use client"

import { Badge } from "@/components/ui/Badge"
import { Card } from "@/components/ui/Card"
import { ArrowBigUp, MessageSquare } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useAuth } from "@/lib/auth"
import { upvoteLaunch } from "@/lib/api"
import { motion, AnimatePresence } from "framer-motion"
import { LoginModal } from "@/components/auth/LoginModal"

export function LaunchItem({ launch }: { launch: any }) {
    const { token, isAuthenticated, logout } = useAuth()
    const [upvotes, setUpvotes] = useState(launch.upvotes_count || 0)
    const [isUpvoted, setIsUpvoted] = useState(launch.is_upvoted)
    const [isVoting, setIsVoting] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)

    const performUpvote = async () => {
        if (isVoting) return

        // Optimistic update
        const previousUpvotes = upvotes
        const previousState = isUpvoted

        setIsVoting(true)
        if (isUpvoted) {
            // Toggle OFF
            setUpvotes(previousUpvotes - 1)
            setIsUpvoted(false)
        } else {
            // Toggle ON
            setUpvotes(previousUpvotes + 1)
            setIsUpvoted(true)
        }

        try {
            const res = await upvoteLaunch(launch.id, token!) // Token guaranteed if we get here
            // Backend returns "Upvoted" or "Upvote removed"

            if (res.msg === "Upvote removed") {
                setIsUpvoted(false)
                if (previousState) setUpvotes(previousUpvotes - 1)
            } else if (res.msg === "Upvoted") {
                setIsUpvoted(true)
                if (!previousState) setUpvotes(previousUpvotes + 1)
            }
        } catch (error: any) {
            // Revert
            setUpvotes(previousUpvotes)
            setIsUpvoted(previousState)
            console.error(error)

            // Handle 401 Unauthorized (Stale Token)
            if (error.message?.includes("401")) {
                logout()
            }
        } finally {
            setIsVoting(false)
        }
    }

    const handleUpvoteClick = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (!isAuthenticated || !token) {
            setShowLoginModal(true)
            return
        }

        performUpvote()
    }

    return (
        <>
            <Card className="group flex flex-row items-center p-4 gap-4 hover:border-input transition-all border-transparent shadow-none bg-transparent hover:bg-card">
                {/* Thumbnail / Logo Placeholder */}
                <div className="h-16 w-16 shrink-0 rounded-lg bg-muted flex items-center justify-center text-2xl font-bold text-muted-foreground select-none">
                    {launch.title.charAt(0)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <Link href={`/company/${launch.company_id}`} className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                            {launch.title}
                        </Link>
                        <span className="text-muted-foreground text-sm hidden sm:inline">— {launch.tagline}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 md:line-clamp-1 mb-2">
                        {launch.description}
                    </p>

                    {/* Tags */}
                    {launch.tags && launch.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                            {launch.tags.map((tag: string, i: number) => (
                                <Link
                                    key={i}
                                    href={`/launches/tag/${encodeURIComponent(tag)}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="px-2 py-0.5 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary text-[10px] font-medium rounded-full uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                    {tag}
                                </Link>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs font-normal text-muted-foreground bg-muted uppercase tracking-wider">
                            {launch.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1 ml-2">
                            <MessageSquare size={12} /> {launch.feedback_count || 0}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            • {new Date(launch.launch_date || launch.created_at).toLocaleDateString()}
                        </span>
                    </div>
                </div>

                {/* Upvote Button */}
                <button
                    onClick={handleUpvoteClick}
                    className={`flex flex-col items-center justify-center h-16 w-14 rounded-xl border transition-all active:scale-95 ${isUpvoted
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-input hover:text-card-foreground"
                        }`}
                >
                    <motion.div
                        animate={isUpvoted ? { scale: [1, 1.4, 1] } : {}}
                        transition={{ duration: 0.3 }}
                    >
                        <ArrowBigUp size={24} className={isUpvoted ? "fill-current" : ""} />
                    </motion.div>
                    <span className="text-xs font-bold mt-[-2px]">{upvotes}</span>
                </button>
            </Card>

            <LoginModal
                open={showLoginModal}
                onOpenChange={setShowLoginModal}
                onSuccess={() => {
                    setShowLoginModal(false)
                }}
            />
        </>
    )
}
