'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { Scale, Gavel, BookOpen, Shield, Users } from 'lucide-react';

const cardData = [
    {
        id: 0,
        title: "The Law Deck",
        description: "Explore the fundamental pillars of the Indian Legal System.",
        icon: Scale,
        color: "from-slate-800 to-slate-900",
        image: "/law_deck_cover_v2.png" // This will be the generated image
    },
    {
        id: 1,
        title: "The Constitution",
        description: "The supreme law of the land, establishing the framework of government and fundamental rights.",
        icon: Scale,
        color: "from-amber-500 to-orange-600"
    },
    {
        id: 2,
        title: "Bharatiya Nyaya Sanhita",
        description: "The new criminal code replacing the IPC, defining offenses and penalties.",
        icon: Gavel,
        color: "from-red-500 to-rose-600"
    },
    {
        id: 3,
        title: "Civil Procedure",
        description: "Rules governing the administration of civil lawsuits and justice.",
        icon: BookOpen,
        color: "from-blue-500 to-indigo-600"
    },
    {
        id: 4,
        title: "Digital Rights",
        description: "Laws protecting data privacy and regulating digital interactions.",
        icon: Shield,
        color: "from-emerald-500 to-teal-600"
    },
    {
        id: 5,
        title: "Family & Succession",
        description: "Personal laws governing marriage, divorce, and inheritance.",
        icon: Users,
        color: "from-purple-500 to-violet-600"
    }
];

function Card({ data, index, progress, total }: { data: typeof cardData[0], index: number, progress: MotionValue<number>, total: number }) {
    // Each card is "active" (at the front) when progress is between index/total and (index+1)/total
    const step = 1 / total;
    const start = index * step;
    const end = (index + 1) * step;

    // 1. Coming to Front (Waiting Phase)
    // When progress < start, the card is waiting in the stack.
    // We want it to scale up from 0.8 to 1 as it approaches its turn.
    // Range: [0, start]
    // But specifically, it moves 'up' the stack.
    // Let's map the "distance from active" to scale/y.

    // We use a custom transform that calculates the "visual position" based on progress
    const scale = useTransform(progress, (p) => {
        if (p < start) {
            // It is in the stack
            // Calculate how far down the stack it is
            // p=0, index=2 -> distance = 2. Scale = 1 - 2*0.05 = 0.9
            // p=start, index=2 -> distance = 0. Scale = 1.
            const distance = index - (p * total);
            return Math.max(0.8, 1 - distance * 0.05);
        } else if (p >= start && p <= end) {
            // It is the active card (flying away)
            // We can scale it up slightly as it leaves or keep it 1
            return 1 + (p - start) * 0.5; // Grow more as it flies
        }
        return 1.5; // Gone
    });

    const y = useTransform(progress, (p) => {
        if (p < start) {
            const distance = index - (p * total);
            return distance * 20; // Stack offset
        } else if (p >= start && p <= end) {
            // Fly away upwards/randomly
            const progressInStep = (p - start) / step;
            // Fly up significantly more to clear screen completely
            return -2000 * progressInStep;
        }
        return -2000;
    });

    const x = useTransform(progress, (p) => {
        if (p < start) {
            return 0;
        } else if (p >= start && p <= end) {
            const progressInStep = (p - start) / step;
            // Alternate fly direction based on index
            const direction = index % 2 === 0 ? 1 : -1;
            // Fly left/right further to clear screen
            return direction * 2000 * progressInStep;
        }
        return index % 2 === 0 ? 2000 : -2000;
    });

    const rotate = useTransform(progress, (p) => {
        if (p < start) {
            // Random slight rotation for messy stack look
            return (index % 2 === 0 ? 2 : -2) * (index - (p * total));
        } else if (p >= start && p <= end) {
            const progressInStep = (p - start) / step;
            const direction = index % 2 === 0 ? 1 : -1;
            // More rotation as it flies out
            return direction * 120 * progressInStep;
        }
        return index % 2 === 0 ? 120 : -120;
    });

    const opacity = useTransform(progress, (p) => {
        if (p < start) {
            // Fade in as it gets closer to top? Or just always visible?
            // Let's keep it visible but maybe dim lower cards
            const distance = index - (p * total);
            return Math.max(0.5, 1 - distance * 0.2);
        } else if (p >= start && p <= end) {
            // Keep opacity full until it's really far gone
            return 1;
        }
        return 0;
    });

    return (
        <motion.div
            style={{
                scale,
                y,
                x,
                rotate,
                opacity,
                zIndex: total - index,
            }}
            className={`absolute w-72 h-[450px] rounded-3xl bg-gradient-to-br ${data.color} p-8 shadow-2xl border border-white/20 flex flex-col justify-between backdrop-blur-sm origin-bottom overflow-hidden`}
        >
            {/* Background Image if present */}
            {data.image && (
                <div className="absolute inset-0 z-0">
                    <img src={data.image} alt={data.title} className="w-full h-full object-cover opacity-80 mix-blend-overlay" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                </div>
            )}

            <div className="relative z-10 w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md shadow-inner">
                <data.icon className="w-7 h-7 text-white" />
            </div>
            <div className="relative z-10">
                <h3 className="text-3xl font-bold text-white mb-3 font-serif tracking-wide">{data.title}</h3>
                <p className="text-white/90 text-base leading-relaxed font-medium">{data.description}</p>
            </div>
            <div className="relative z-10 flex items-center gap-2 opacity-60">
                <div className="h-1 flex-1 bg-white/40 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-2/3 rounded-full" />
                </div>
                <span className="text-xs text-white font-mono">0{index + 1}</span>
            </div>
        </motion.div>
    );
}

export default function LawDeck() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    return (
        <div ref={containerRef} className="h-[500vh] relative bg-slate-950">
            <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden pt-40">

                {/* Background Elements */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950 to-slate-950 pointer-events-none" />

                <div className="relative z-10 flex flex-col items-center">
                    <motion.div
                        style={{
                            opacity: useTransform(scrollYProgress, [0, 0.1], [1, 0]),
                            y: useTransform(scrollYProgress, [0, 0.1], [0, -50])
                        }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-4xl md:text-6xl font-bold text-white font-serif mb-4">
                            The Law Deck
                        </h2>
                        <p className="text-slate-400">Scroll to reveal the cards</p>
                    </motion.div>

                    <div className="relative w-72 h-[450px] flex items-center justify-center">
                        {cardData.map((card, index) => (
                            <Card
                                key={card.id}
                                data={card}
                                index={index}
                                progress={scrollYProgress}
                                total={cardData.length}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
