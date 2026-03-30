'use client';

import Link from 'next/link';

import Footer from '@/components/Footer';
import FloatingElement from '@/components/3d/FloatingElement';
import ScrollSection from '@/components/3d/ScrollSection';
import { Scale, Shield, BookOpen, ArrowRight, Gavel, FileText, Users } from 'lucide-react';

export default function Home() {
  return (
    <div suppressHydrationWarning className="flex flex-col min-h-screen overflow-x-hidden">
      {/* Background Gradient */}
      {/* Background handled globally by CursorBackground */}

      {/* Header removed in favor of Navbar */}

      <main className="flex-grow">
        {/* Hero Section - 3D Parallax */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
          {/* Floating 3D Elements */}
          <div className="absolute inset-0 pointer-events-none">
            <FloatingElement depth={2} className="absolute top-1/4 left-10 text-slate-800/50">
              <Gavel size={120} />
            </FloatingElement>
            <FloatingElement depth={3} className="absolute bottom-1/3 right-10 text-slate-800/50">
              <Scale size={150} />
            </FloatingElement>
            <FloatingElement depth={1} className="absolute top-1/3 right-1/4 text-blue-900/20 blur-sm">
              <div className="w-64 h-64 rounded-full bg-blue-600/20"></div>
            </FloatingElement>
          </div>

          <div className="container mx-auto px-4 text-center relative z-10">
            <ScrollSection delay={0.2}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-8">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span className="text-sm text-amber-200 font-medium tracking-wide uppercase">AI Legal Counsel</span>
              </div>
            </ScrollSection>

            <ScrollSection delay={0.4}>
              <h1 className="text-6xl md:text-8xl font-serif font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-slate-400 drop-shadow-2xl tracking-tight">
                NitiSetu
              </h1>
            </ScrollSection>

            <ScrollSection delay={0.6}>
              <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed mb-12">
                Navigate the complexities of Indian Law with
                <span className="text-amber-200 font-medium"> AI-powered precision</span>.
                <br />
                Instant analysis, multilingual support, and expert guidance.
              </p>
            </ScrollSection>

            <ScrollSection delay={0.8}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/chat" className="group relative px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full font-bold text-slate-900 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all hover:scale-105 flex items-center gap-2">
                  Start Consultation
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/about" className="px-8 py-4 bg-white/5 border border-white/10 rounded-full font-medium text-white hover:bg-white/10 transition-all hover:scale-105">
                  Learn More
                </Link>
              </div>
            </ScrollSection>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-slate-500">
            <div className="w-6 h-10 border-2 border-current rounded-full flex justify-center pt-2">
              <div className="w-1 h-2 bg-current rounded-full"></div>
            </div>
          </div>
        </section>

        {/* Features Section - Scroll Triggered Cards */}
        <section className="py-32 relative">
          <div className="container mx-auto px-4">
            <ScrollSection className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6">Why Choose NitiSetu?</h2>
              <p className="text-slate-400 max-w-2xl mx-auto">Advanced AI technology meets deep legal expertise to provide accurate, reliable assistance.</p>
            </ScrollSection>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: Scale, title: "Instant Analysis", desc: "Get immediate insights into legal scenarios under IPC, BNS, and other Indian laws." },
                { icon: Shield, title: "Rights Protection", desc: "Understand your fundamental rights and legal protections in any situation." },
                { icon: BookOpen, title: "Multilingual", desc: "Communicate fluently in English, Hindi, and 20+ regional Indian languages." }
              ].map((feature, idx) => (
                <ScrollSection key={idx} delay={idx * 0.2} direction="up">
                  <div className="glass-card p-8 rounded-2xl border border-white/5 hover:border-amber-500/30 transition-all group h-full">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 group-hover:rotate-3">
                      <feature.icon className="w-8 h-8 text-amber-400" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-slate-200 mb-4">{feature.title}</h3>
                    <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
                  </div>
                </ScrollSection>
              ))}
            </div>
          </div>
        </section>

        {/* "Step" Effect Section - How it Works */}
        <section className="py-32 bg-slate-900/50 relative overflow-hidden">
          <div className="container mx-auto px-4">
            <ScrollSection className="mb-20">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6">How It Works</h2>
            </ScrollSection>

            <div className="space-y-24">
              {[
                { step: "01", title: "Describe Your Situation", desc: "Speak or type your legal query in your preferred language.", icon: FileText },
                { step: "02", title: "AI Analysis", desc: "Our advanced AI analyzes your case against thousands of Indian laws.", icon: Scale },
                { step: "03", title: "Get Guidance", desc: "Receive clear, actionable legal information and next steps.", icon: Shield }
              ].map((item, idx) => (
                <ScrollSection key={idx} direction={idx % 2 === 0 ? "left" : "right"} className={`flex flex-col md:flex-row items-center gap-12 ${idx % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
                  <div className="flex-1">
                    <div className="text-8xl font-bold text-slate-800 mb-4 opacity-50 font-serif">{item.step}</div>
                    <h3 className="text-3xl font-bold text-white mb-4">{item.title}</h3>
                    <p className="text-xl text-slate-400">{item.desc}</p>
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="w-full max-w-md aspect-video bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/10 flex items-center justify-center shadow-2xl relative overflow-hidden group">
                      <div className="absolute inset-0 bg-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <item.icon className="w-24 h-24 text-slate-600 group-hover:text-amber-400 transition-colors duration-500 transform group-hover:scale-110" />
                    </div>
                  </div>
                </ScrollSection>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent pointer-events-none"></div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <ScrollSection>
              <h2 className="text-5xl md:text-7xl font-serif font-bold text-white mb-8">Ready to find answers?</h2>
              <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">Join thousands of users who trust NitiSetu for their legal information needs.</p>
              <Link href="/chat" className="inline-flex items-center gap-3 px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-lg hover:bg-amber-400 transition-colors shadow-2xl shadow-white/10 hover:shadow-amber-400/20">
                Get Started Now <ArrowRight className="w-6 h-6" />
              </Link>
            </ScrollSection>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
