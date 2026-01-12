"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArrowBigUp, MessageSquare, Rocket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { upvoteLaunch } from "@/lib/api";
import { motion } from "framer-motion";
import { LoginModal } from "@/components/auth/LoginModal";
import { Button } from "@/components/ui/Button";

interface ProductCardProps {
    product: any;
}

export function ProductCard({ product }: ProductCardProps) {
    const { token, isAuthenticated } = useAuth();
    const [upvotes, setUpvotes] = useState(product.upvotes_count || 0);
    const [isUpvoted, setIsUpvoted] = useState(product.is_upvoted);
    const [isVoting, setIsVoting] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);

    const performUpvote = async () => {
        if (isVoting) return;

        const previousUpvotes = upvotes;
        const previousState = isUpvoted;

        setIsVoting(true);
        if (isUpvoted) {
            setUpvotes(previousUpvotes - 1);
            setIsUpvoted(false);
        } else {
            setUpvotes(previousUpvotes + 1);
            setIsUpvoted(true);
        }

        try {
            const res = await upvoteLaunch(product.id, token!);
            if (res.msg === "Upvote removed") {
                setIsUpvoted(false);
            } else if (res.msg === "Upvoted") {
                setIsUpvoted(true);
            }
        } catch (error) {
            setUpvotes(previousUpvotes);
            setIsUpvoted(previousState);
            console.error(error);
        } finally {
            setIsVoting(false);
        }
    }

    const handleUpvoteClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated || !token) {
            setShowLoginModal(true);
            return;
        }

        performUpvote();
    }

    return (
        <>
            <Card className="group relative flex flex-col h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50">
                {/* Image/Thumbnail Placeholder */}
                <div className="h-40 w-full bg-muted/50 relative overflow-hidden group-hover:bg-muted/80 transition-colors">
                    <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-muted-foreground/20 select-none">
                        {product.title.charAt(0)}
                    </div>
                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                <div className="flex flex-col flex-1 p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                            <Link href={`/company/${product.company_id}`} className="block">
                                <h3 className="font-bold text-lg leading-tight text-foreground group-hover:text-primary transition-colors mb-1">
                                    {product.title}
                                </h3>
                            </Link>
                            <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
                                {product.tagline}
                            </p>
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                        {product.tags?.slice(0, 3).map((tag: string) => (
                            <span key={tag} className="px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider rounded-full bg-primary/5 text-primary/80 border border-primary/10">
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* Footer Stats */}
                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-border/50">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <MessageSquare size={14} /> {product.feedback_count || 0}
                            </span>
                            <span className="flex items-center gap-1">
                                <Rocket size={14} /> {product.status || 'Live'}
                            </span>
                        </div>

                        <button
                            onClick={handleUpvoteClick}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${isUpvoted
                                    ? "bg-primary/10 text-primary"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                                }`}
                        >
                            <ArrowBigUp size={18} className={isUpvoted ? "fill-current" : ""} />
                            {upvotes}
                        </button>
                    </div>
                </div>
            </Card>

            <LoginModal
                open={showLoginModal}
                onOpenChange={setShowLoginModal}
                onSuccess={() => setShowLoginModal(false)}
            />
        </>
    );
}
