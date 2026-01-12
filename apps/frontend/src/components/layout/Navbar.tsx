"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth";
import { Rocket, BarChart3, Users, LogOut, User as UserIcon, Settings } from "lucide-react";
import { useState } from "react";
import { CategoriesDropdown } from "./CategoriesDropdown";

export function Navbar() {
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass h-16">
            <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="bg-primary text-white p-1.5 rounded-lg group-hover:scale-105 transition-transform">
                        <Rocket size={20} fill="currentColor" className="text-white" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-foreground">EthAum<span className="text-primary">.AI</span></span>
                </Link>

                {/* Nav Links */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
                    <CategoriesDropdown />
                    <Link href="/launches" className="hover:text-primary transition-colors flex items-center gap-1.5">
                        <Rocket size={16} /> Launches
                    </Link>
                    <Link href="/insights" className="hover:text-primary transition-colors flex items-center gap-1.5">
                        <BarChart3 size={16} /> Insights
                    </Link>
                    <Link href="/matchmaking" className="hover:text-primary transition-colors flex items-center gap-1.5">
                        <Users size={16} /> Matchmaking
                    </Link>
                </div>

                {/* Action Area */}
                <div className="flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3 pl-4 border-l border-border">
                                <div className="hidden md:flex flex-col items-end">
                                    <span className="text-sm font-semibold text-foreground">{user["display_name"] || user.email?.split('@')[0]}</span>
                                    <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded uppercase tracking-wider">{user.role}</span>
                                </div>

                                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 p-[2px]">
                                    <div className="h-full w-full rounded-full bg-card flex items-center justify-center">
                                        <span className="font-bold text-xs text-primary">
                                            {user["display_name"]
                                                ? user["display_name"].substring(0, 2).toUpperCase()
                                                : user.email?.substring(0, 2).toUpperCase()
                                            }
                                        </span>
                                    </div>
                                </div>

                                <Link
                                    href="/settings"
                                    className="p-2 text-muted-foreground hover:text-muted-foreground hover:bg-muted rounded-full transition-all"
                                    title="Settings"
                                >
                                    <Settings size={18} />
                                </Link>

                                <button
                                    onClick={logout}
                                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-all"
                                    title="Logout"
                                >
                                    <LogOut size={18} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <Link href="/login" className="hidden md:block text-sm font-medium text-muted-foreground hover:text-primary">
                                Log in
                            </Link>
                            <Button size="sm" className="bg-foreground text-white hover:bg-foreground/90 shadow-lg shadow-gray-200">
                                Get Started
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
