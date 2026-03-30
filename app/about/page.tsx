'use client';


import Footer from '@/components/Footer';
import ScrollSection from '@/components/3d/ScrollSection';
import { motion } from 'framer-motion';

export default function AboutPage() {
    return (
        <div className="flex flex-col min-h-screen bg-transparent overflow-hidden">
            {/* Background handled globally */}

            {/* Header removed */}

            <main className="flex-grow pt-32 pb-20">
                <div className="container mx-auto px-4">
                    {/* Hero Text */}
                    <div className="max-w-4xl mx-auto text-center mb-32">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.2 }}
                            className="text-5xl md:text-7xl font-serif font-bold text-white mb-8"
                        >
                            Democratizing Legal Knowledge
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.6 }}
                            className="text-xl text-slate-400 leading-relaxed"
                        >
                            We believe that access to justice starts with understanding the law. NitiSetu bridges the gap between complex legal statutes and the people they serve.
                        </motion.p>
                    </div>

                    {/* Mission Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center mb-32">
                        <ScrollSection direction="left">
                            <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-2xl group">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 group-hover:opacity-75 transition-opacity duration-500"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-9xl font-serif font-bold text-white/5 select-none">JUSTICE</span>
                                </div>
                            </div>
                        </ScrollSection>

                        <ScrollSection direction="right">
                            <h2 className="text-4xl font-serif font-bold text-white mb-6">Our Mission</h2>
                            <p className="text-lg text-slate-400 mb-6">
                                India&apos;s legal system is vast, historic, and often intimidating. Millions of citizens struggle to understand their basic rights or navigate legal procedures.
                            </p>
                            <p className="text-lg text-slate-400">
                                NitiSetu harnesses the power of advanced Artificial Intelligence to decode legal complexity. We provide instant, accurate, and multilingual legal information to empower every citizen.
                            </p>
                        </ScrollSection>
                    </div>

                    {/* Values Grid */}
                    <div className="mb-20">
                        <ScrollSection className="text-center mb-16">
                            <h2 className="text-4xl font-serif font-bold text-white">Core Values</h2>
                        </ScrollSection>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { title: "Accessibility", desc: "Law should be understood by everyone, regardless of language or background." },
                                { title: "Accuracy", desc: "We prioritize precise, citation-backed information derived from official statutes." },
                                { title: "Privacy", desc: "Your legal queries are personal. We ensure complete anonymity and data security." }
                            ].map((item, idx) => (
                                <ScrollSection key={idx} delay={idx * 0.2}>
                                    <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors h-full">
                                        <h3 className="text-2xl font-serif font-bold text-amber-400 mb-4">{item.title}</h3>
                                        <p className="text-slate-400">{item.desc}</p>
                                    </div>
                                </ScrollSection>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
