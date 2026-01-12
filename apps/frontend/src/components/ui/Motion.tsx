"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

export function FadeIn({
    children,
    delay = 0,
    duration = 0.5,
    className = ""
}: {
    children: ReactNode;
    delay?: number;
    duration?: number;
    className?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration, delay, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function SlideUp({
    children,
    delay = 0,
    duration = 0.5,
    offset = 20,
    className = ""
}: {
    children: ReactNode;
    delay?: number;
    duration?: number;
    offset?: number;
    className?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: offset }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration, delay, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function StaggerContainer({
    children,
    staggerDelay = 0.1,
    className = ""
}: {
    children: ReactNode;
    staggerDelay?: number;
    className?: string;
}) {
    return (
        <motion.div
            initial="hidden"
            animate="show"
            variants={{
                hidden: {},
                show: {
                    transition: {
                        staggerChildren: staggerDelay,
                    },
                },
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export const StaggerItem = motion.div;

export const fadeInVariant = {
    hidden: { opacity: 0 },
    show: { opacity: 1 },
};

export const slideUpVariant = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
};
