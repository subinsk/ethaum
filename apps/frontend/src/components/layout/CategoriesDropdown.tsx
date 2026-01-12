"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronDown, ChevronRight,
    Brain, MessageSquare, Eye, TrendingUp, Cog,
    Code, CheckCircle, GitBranch, Webhook, Layers,
    Shield, Lock, Key, AlertTriangle, FileCheck,
    Database, Server, BarChart, Zap,
    Briefcase, Trello, Users, BookOpen, Clock,
    Mail, Presentation, PieChart,
    Cloud, CloudLightning, Activity, FileCode, DollarSign,
    Heart, Headphones, MessageCircle, BarChart2, Target
} from "lucide-react";
import { fetchCategoryTree, Category } from "@/lib/api";

const iconMap: Record<string, any> = {
    "Brain": Brain, "MessageSquare": MessageSquare, "Eye": Eye, "TrendingUp": TrendingUp, "Cog": Cog,
    "Code": Code, "CheckCircle": CheckCircle, "GitBranch": GitBranch, "Webhook": Webhook, "Layers": Layers,
    "Shield": Shield, "Lock": Lock, "Key": Key, "AlertTriangle": AlertTriangle, "FileCheck": FileCheck,
    "Database": Database, "Server": Server, "BarChart": BarChart, "Zap": Zap,
    "Briefcase": Briefcase, "Trello": Trello, "Users": Users, "BookOpen": BookOpen, "Clock": Clock,
    "Mail": Mail, "Presentation": Presentation, "PieChart": PieChart,
    "Cloud": Cloud, "CloudLightning": CloudLightning, "Activity": Activity, "FileCode": FileCode, "DollarSign": DollarSign,
    "Heart": Heart, "Headphones": Headphones, "MessageCircle": MessageCircle, "BarChart2": BarChart2, "Target": Target
};

export function CategoriesDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
    const [hoveredSubcategory, setHoveredSubcategory] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const loadCategories = async () => {
            const data = await fetchCategoryTree();
            setCategories(data.categories || []);
        };
        loadCategories();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setHoveredCategory(null);
                setHoveredSubcategory(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleMouseEnter = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setIsOpen(true);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setIsOpen(false);
            setHoveredCategory(null);
            setHoveredSubcategory(null);
        }, 200);
    };

    const handleCategoryHover = (categoryId: string) => {
        setHoveredCategory(categoryId);
        setHoveredSubcategory(null);
    };

    const handleSubcategoryHover = (subcategoryId: string) => {
        setHoveredSubcategory(subcategoryId);
    };

    const hoveredCategoryData = categories.find(cat => cat.id === hoveredCategory);
    const hoveredSubcategoryData = hoveredCategoryData?.children.find(sub => sub.id === hoveredSubcategory);

    return (
        <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {/* Trigger Button */}
            <button
                className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                Categories
                <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-2 z-50"
                    >
                        <div className="flex gap-0 bg-card border border-border rounded-xl shadow-2xl overflow-hidden backdrop-blur-lg">
                            {/* Main Categories Column */}
                            <div className="w-64 p-2 border-r border-border">
                                <div className="space-y-1">
                                    {categories.map((category) => {
                                        const IconComponent = category.icon && iconMap[category.icon] ? iconMap[category.icon] : null;
                                        return (
                                            <div
                                                key={category.id}
                                                onMouseEnter={() => handleCategoryHover(category.id)}
                                                className={`group relative rounded-lg transition-all duration-150 ${hoveredCategory === category.id
                                                    ? 'bg-primary/10'
                                                    : 'hover:bg-muted'
                                                    }`}
                                            >
                                                <Link
                                                    href={`/category/${category.slug}`}
                                                    className="flex items-center justify-between px-3 py-2.5 w-full"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${hoveredCategory === category.id
                                                            ? 'bg-primary/20 text-primary'
                                                            : 'bg-muted text-muted-foreground'
                                                            }`}>
                                                            {IconComponent ? <IconComponent size={18} /> : (
                                                                <span className="text-sm font-semibold">
                                                                    {category.name.charAt(0)}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className={`text-sm font-medium transition-colors ${hoveredCategory === category.id
                                                                ? 'text-primary'
                                                                : 'text-foreground'
                                                                }`}>
                                                                {category.name}
                                                            </div>
                                                            {category.description && (
                                                                <div className="text-xs text-muted-foreground line-clamp-1">
                                                                    {category.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {category.children && category.children.length > 0 && (
                                                        <ChevronRight
                                                            size={16}
                                                            className={`transition-colors ${hoveredCategory === category.id
                                                                ? 'text-primary'
                                                                : 'text-muted-foreground'
                                                                }`}
                                                        />
                                                    )}
                                                </Link>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Subcategories Column */}
                            <AnimatePresence mode="wait">
                                {hoveredCategory && hoveredCategoryData && hoveredCategoryData.children.length > 0 && (
                                    <motion.div
                                        key={hoveredCategory}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        transition={{ duration: 0.15 }}
                                        className="w-64 p-2 border-r border-border"
                                    >
                                        <div className="space-y-1">
                                            {hoveredCategoryData.children.map((subcategory) => (
                                                <div
                                                    key={subcategory.id}
                                                    onMouseEnter={() => handleSubcategoryHover(subcategory.id)}
                                                    className={`group rounded-lg transition-all duration-150 ${hoveredSubcategory === subcategory.id
                                                        ? 'bg-primary/10'
                                                        : 'hover:bg-muted'
                                                        }`}
                                                >
                                                    <Link
                                                        href={`/category/${hoveredCategoryData.slug}/${subcategory.slug}`}
                                                        className="flex items-center justify-between px-3 py-2 w-full"
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <div className={`text-sm font-medium transition-colors ${hoveredSubcategory === subcategory.id
                                                                ? 'text-primary'
                                                                : 'text-foreground'
                                                                }`}>
                                                                {subcategory.name}
                                                            </div>
                                                        </div>
                                                        {subcategory.children && subcategory.children.length > 0 && (
                                                            <ChevronRight
                                                                size={14}
                                                                className={`transition-colors ${hoveredSubcategory === subcategory.id
                                                                    ? 'text-primary'
                                                                    : 'text-muted-foreground'
                                                                    }`}
                                                            />
                                                        )}
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Sub-subcategories Column */}
                            <AnimatePresence mode="wait">
                                {hoveredCategoryData && hoveredSubcategory && hoveredSubcategoryData && hoveredSubcategoryData.children.length > 0 && (
                                    <motion.div
                                        key={hoveredSubcategory}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        transition={{ duration: 0.15 }}
                                        className="w-56 p-2"
                                    >
                                        <div className="space-y-1">
                                            {hoveredSubcategoryData.children.map((subsubcategory) => (
                                                <Link
                                                    key={subsubcategory.id}
                                                    href={`/category/${hoveredCategoryData.slug}/${hoveredSubcategoryData.slug}/${subsubcategory.slug}`}
                                                    className="block px-3 py-2 rounded-lg text-sm text-foreground hover:bg-primary/10 hover:text-primary transition-all duration-150"
                                                >
                                                    {subsubcategory.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
