'use client';
'use client';

import { useEffect, useRef, useState } from 'react';

export default function GeometricBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouseRef = useRef({ x: -1000, y: -1000 });
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        if (!isClient) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let particles: Particle[] = [];

        // Configuration
        const particleCount = 40;
        const connectionDistance = 0; // No connections requested, but good to have config
        const repulsionRadius = 150;
        const repulsionStrength = 2;
        const baseColor = 'rgba(148, 163, 184, 0.8)'; // Increased opacity for better visibility

        class Particle {
            x: number;
            y: number;
            vx: number;
            vy: number;
            size: number;
            shape: 'circle' | 'square' | 'triangle';
            angle: number;
            spin: number;

            constructor(w: number, h: number) {
                this.x = Math.random() * w;
                this.y = Math.random() * h;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.size = Math.random() * 20 + 10; // Larger size: 10-30px
                const shapes: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];
                this.shape = shapes[Math.floor(Math.random() * shapes.length)];
                this.angle = Math.random() * Math.PI * 2;
                this.spin = (Math.random() - 0.5) * 0.02;
            }

            update(w: number, h: number) {
                // Mouse Repulsion
                const dx = this.x - mouseRef.current.x;
                const dy = this.y - mouseRef.current.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < repulsionRadius) {
                    const force = (repulsionRadius - distance) / repulsionRadius;
                    const angle = Math.atan2(dy, dx);
                    this.vx += Math.cos(angle) * force * repulsionStrength;
                    this.vy += Math.sin(angle) * force * repulsionStrength;
                }

                // Friction to return to normal speed
                this.vx *= 0.98;
                this.vy *= 0.98;

                // Minimum movement
                if (Math.abs(this.vx) < 0.2) this.vx += (Math.random() - 0.5) * 0.01;
                if (Math.abs(this.vy) < 0.2) this.vy += (Math.random() - 0.5) * 0.01;

                // Update position
                this.x += this.vx;
                this.y += this.vy;
                this.angle += this.spin;

                // Bounce off walls
                if (this.x < 0 || this.x > w) this.vx *= -1;
                if (this.y < 0 || this.y > h) this.vy *= -1;

                // Wrap around (optional, but bouncing is better for repulsion containment)
                if (this.x < -50) this.x = w + 50;
                if (this.x > w + 50) this.x = -50;
                if (this.y < -50) this.y = h + 50;
                if (this.y > h + 50) this.y = -50;
            }

            draw(ctx: CanvasRenderingContext2D) {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);
                ctx.fillStyle = baseColor;
                ctx.strokeStyle = baseColor;
                ctx.lineWidth = 1;

                ctx.beginPath();
                if (this.shape === 'circle') {
                    ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                } else if (this.shape === 'square') {
                    ctx.rect(-this.size / 2, -this.size / 2, this.size, this.size);
                    ctx.fill();
                } else if (this.shape === 'triangle') {
                    ctx.moveTo(0, -this.size / 2);
                    ctx.lineTo(this.size / 2, this.size / 2);
                    ctx.lineTo(-this.size / 2, this.size / 2);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            }
        }

        const init = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            ctx.scale(dpr, dpr);

            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle(window.innerWidth, window.innerHeight));
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); // Clear logical size

            particles.forEach(particle => {
                particle.update(window.innerWidth, window.innerHeight);
                particle.draw(ctx);
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        const handleResize = () => {
            init();
        };

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouseRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);

        init();
        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(animationFrameId);
        };
    }, [isClient]);

    if (!isClient) {
        return (
            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-slate-950">
                <div className="absolute inset-0 bg-slate-950" />
            </div>
        );
    }

    return (
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-slate-950">
            {/* Static Grid Pattern Overlay */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
                    backgroundSize: '50px 50px'
                }}
            />

            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
            />

            {/* Ambient Glows */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2" />
        </div>
    );
}
