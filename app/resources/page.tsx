'use client';


import Footer from '@/components/Footer';
import ScrollSection from '@/components/3d/ScrollSection';
import LawDeck from '@/components/LawDeck';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Book, Shield, Lock, Users, Home as HomeIcon, Briefcase, AlertTriangle, Globe } from 'lucide-react';

function TiltCard({ title, desc, icon: Icon }: { title: string, desc: string, icon: any }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
    const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseXFromCenter = e.clientX - rect.left - width / 2;
        const mouseYFromCenter = e.clientY - rect.top - height / 2;
        x.set(mouseXFromCenter / width);
        y.set(mouseYFromCenter / height);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative h-full w-full rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 p-8 shadow-xl cursor-pointer group perspective-1000"
        >
            <div style={{ transform: "translateZ(50px)" }} className="mb-6 w-12 h-12 rounded-lg bg-slate-700/50 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
                <Icon className="w-6 h-6 text-slate-300 group-hover:text-amber-400 transition-colors" />
            </div>
            <h3 style={{ transform: "translateZ(40px)" }} className="text-xl font-bold text-white mb-3 group-hover:text-amber-200 transition-colors">{title}</h3>
            <p style={{ transform: "translateZ(30px)" }} className="text-slate-400 text-sm leading-relaxed">{desc}</p>
        </motion.div>
    );
}



export default function ResourcesPage() {
    const topics = [
        { title: "Constitutional Rights", desc: "Fundamental rights, duties, and directive principles under the Constitution of India.", icon: Book },
        { title: "Criminal Law (BNS)", desc: "Understanding the new Bharatiya Nyaya Sanhita and criminal procedures.", icon: AlertTriangle },
        { title: "Cyber Law", desc: "IT Act provisions, digital privacy, and protection against cyber crimes.", icon: Globe },
        { title: "Property Law", desc: "Rights related to ownership, tenancy, transfer of property, and disputes.", icon: HomeIcon },
        { title: "Family Law", desc: "Marriage, divorce, adoption, and succession laws across different communities.", icon: Users },
        { title: "Corporate Law", desc: "Company regulations, compliance, contracts, and business ethics.", icon: Briefcase },
        { title: "Consumer Rights", desc: "Protection against unfair trade practices and product liability.", icon: Shield },
        { title: "Data Privacy", desc: "Digital Personal Data Protection Act and your privacy rights.", icon: Lock },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-transparent">
            {/* Background handled globally */}

            {/* Header removed */}

            <main className="flex-grow">
                <LawDeck />

                <div className="container mx-auto px-4 py-20">
                    <ScrollSection className="text-center mb-20">
                        <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-6">Legal Resources</h1>
                        <p className="text-xl text-slate-400 max-w-2xl mx-auto">Explore our comprehensive library of legal topics. Hover over cards to interact.</p>
                    </ScrollSection>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {topics.map((topic, idx) => (
                            <ScrollSection key={idx} delay={idx * 0.1}>
                                <div className="h-64"> {/* Fixed height container for tilt effect */}
                                    <TiltCard {...topic} />
                                </div>
                            </ScrollSection>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
