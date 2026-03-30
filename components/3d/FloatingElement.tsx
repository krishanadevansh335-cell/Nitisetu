'use client';

import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface FloatingElementProps {
    children: React.ReactNode;
    className?: string;
    depth?: number; // 1 to 5, where 5 is closest (moves fastest)
    delay?: number;
}

export default function FloatingElement({
    children,
    className,
    depth = 1,
    delay = 0
}: FloatingElementProps) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"]
    });

    // Parallax effect based on depth
    const y = useTransform(scrollYProgress, [0, 1], [0, -100 * depth]);
    const rotate = useTransform(scrollYProgress, [0, 1], [0, 5 * depth]);
    const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

    return (
        <motion.div
            ref={ref}
            style={{ y, rotate, opacity }}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.8,
                delay: delay,
                ease: "easeOut"
            }}
            className={cn("relative will-change-transform", className)}
        >
            {children}
        </motion.div>
    );
}
