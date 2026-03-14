import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroSection({
    onViewProjects,
    onContact,
}: {
    onViewProjects: () => void;
    onContact: () => void;
}) {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = mountRef.current;
        if (!el) return;

        // ── Scene Setup ──────────────────────────────────────────
        const W = el.clientWidth;
        const H = el.clientHeight;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
        camera.position.set(0, 0, 7);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(W, H);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0);
        el.appendChild(renderer.domElement);

        // ── Lights ───────────────────────────────────────────────
        scene.add(new THREE.AmbientLight(0xffffff, 0.3));

        const greenLight = new THREE.PointLight(0x63ffb4, 6, 20);
        greenLight.position.set(3, 3, 4);
        scene.add(greenLight);

        const blueLight = new THREE.PointLight(0x4488ff, 3, 15);
        blueLight.position.set(-4, -2, 3);
        scene.add(blueLight);

        const rimLight = new THREE.PointLight(0xffffff, 1.5, 12);
        rimLight.position.set(0, 5, -3);
        scene.add(rimLight);

        // ── Main Icosahedron (Core) ───────────────────────────────
        const coreGeo = new THREE.IcosahedronGeometry(1.6, 1);
        const coreMat = new THREE.MeshStandardMaterial({
            color: 0x0a1a12,
            metalness: 0.9,
            roughness: 0.1,
            envMapIntensity: 1,
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        scene.add(core);

        // ── Wireframe Shell ───────────────────────────────────────
        const wireGeo = new THREE.IcosahedronGeometry(1.75, 1);
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0x63ffb4,
            wireframe: true,
            transparent: true,
            opacity: 0.25,
        });
        const wire = new THREE.Mesh(wireGeo, wireMat);
        scene.add(wire);

        // ── Outer Ring 1 ─────────────────────────────────────────
        const ring1Geo = new THREE.TorusGeometry(2.6, 0.012, 8, 100);
        const ring1Mat = new THREE.MeshBasicMaterial({
            color: 0x63ffb4,
            transparent: true,
            opacity: 0.5,
        });
        const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
        ring1.rotation.x = Math.PI / 3;
        scene.add(ring1);

        // ── Outer Ring 2 ─────────────────────────────────────────
        const ring2Geo = new THREE.TorusGeometry(2.2, 0.008, 8, 100);
        const ring2Mat = new THREE.MeshBasicMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: 0.35,
        });
        const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
        ring2.rotation.x = -Math.PI / 5;
        ring2.rotation.y = Math.PI / 4;
        scene.add(ring2);
        const orbitData = [
            { radius: 2.5, size: 0.08, speed: 0.8, color: 0x63ffb4, offset: 0 },
            { radius: 2.2, size: 0.06, speed: -1.1, color: 0x4488ff, offset: Math.PI / 2 },
            { radius: 2.8, size: 0.05, speed: 0.6, color: 0xffffff, offset: Math.PI },
            { radius: 2.4, size: 0.07, speed: -0.9, color: 0x63ffb4, offset: (3 * Math.PI) / 2 },
        ];
        const orbiters: { mesh: THREE.Mesh }[] = [];      
        orbitData.forEach(({ radius, size, color, offset }) => {
            const geo = new THREE.SphereGeometry(size, 12, 12);
            const mat = new THREE.MeshBasicMaterial({ color });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.x = Math.cos(offset) * radius;
            mesh.position.y = Math.sin(offset) * radius * 0.4;
            mesh.position.z = Math.sin(offset) * radius * 0.3;
            scene.add(mesh);
            orbiters.push({ mesh }); 
        });

        // Fix orbiter speeds after array creation
        orbiters.forEach((o, i) => {
            (o as any).speed = orbitData[i].speed;
            (o as any).offset = orbitData[i].offset;
        });

        // ── Floating Particles ────────────────────────────────────
        const pCount = 80;
        const pPositions = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount * 3; i++) {
            pPositions[i] = (Math.random() - 0.5) * 8;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
        const pMat = new THREE.PointsMaterial({
            color: 0x63ffb4,
            size: 0.03,
            transparent: true,
            opacity: 0.5,
        });
        const particles = new THREE.Points(pGeo, pMat);
        scene.add(particles);

        // ── Mouse Interaction ─────────────────────────────────────
        let targetRotX = 0;
        let targetRotY = 0;
        let currentRotX = 0;
        let currentRotY = 0;

        const onMouseMove = (e: MouseEvent) => {
            const rect = el.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            targetRotY = x * 0.6;
            targetRotX = -y * 0.4;
        };
        window.addEventListener("mousemove", onMouseMove);

        // ── Animation Loop ────────────────────────────────────────
        let t = 0;
        let rafId: number;

        const animate = () => {
            rafId = requestAnimationFrame(animate);
            t += 0.008;

            // Smooth mouse follow
            currentRotX += (targetRotX - currentRotX) * 0.04;
            currentRotY += (targetRotY - currentRotY) * 0.04;

            // Core rotation
            core.rotation.x = currentRotX + t * 0.15;
            core.rotation.y = currentRotY + t * 0.2;
            wire.rotation.x = currentRotX + t * 0.12;
            wire.rotation.y = currentRotY - t * 0.18;

            // Rings
            ring1.rotation.z = t * 0.3;
            ring2.rotation.z = -t * 0.25;
            ring2.rotation.x = -Math.PI / 5 + Math.sin(t * 0.5) * 0.1;

            // Orbiters
            orbiters.forEach((o, i) => {
                const speed = orbitData[i].speed;
                const offset = orbitData[i].offset;
                const angle = t * speed + offset;
                const r = orbitData[i].radius;
                o.mesh.position.x = Math.cos(angle) * r;
                o.mesh.position.y = Math.sin(angle) * r * 0.35 + Math.sin(t + i) * 0.1;
                o.mesh.position.z = Math.sin(angle) * r * 0.25;
            });

            // Subtle float
            core.position.y = Math.sin(t * 0.7) * 0.08;
            wire.position.y = Math.sin(t * 0.7) * 0.08;

            // Particles drift
            particles.rotation.y = t * 0.04;
            particles.rotation.x = t * 0.02;

            renderer.render(scene, camera);
        };
        animate();

        // ── Resize ────────────────────────────────────────────────
        const onResize = () => {
            const W2 = el.clientWidth;
            const H2 = el.clientHeight;
            camera.aspect = W2 / H2;
            camera.updateProjectionMatrix();
            renderer.setSize(W2, H2);
        };
        window.addEventListener("resize", onResize);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("resize", onResize);
            renderer.dispose();
            if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
        };
    }, []);

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

        .hero-root {
          position: relative;
          min-height: 100vh;
          background: #070707;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          padding: 80px 72px 60px;
          overflow: hidden;
          gap: 40px;
        }

        /* ── subtle grid bg ── */
        .hero-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(99,255,180,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,255,180,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
        }

        /* ── glow blobs ── */
        .hero-blob-1 {
          position: absolute;
          top: -100px; left: -100px;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(99,255,180,0.06) 0%, transparent 65%);
          pointer-events: none;
        }
        .hero-blob-2 {
          position: absolute;
          bottom: -80px; right: 30%;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(68,136,255,0.05) 0%, transparent 65%);
          pointer-events: none;
        }

        /* ── LEFT: Text ── */
        .hero-left {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .h-tag {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: #63ffb4;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          opacity: 0;
          animation: fadeUp 0.8s ease forwards 0.2s;
        }
        .h-tag::before {
          content: '';
          width: 24px; height: 1px;
          background: #63ffb4;
        }

        .h-name {
          font-family: 'Syne', sans-serif;
          font-size: clamp(44px, 6vw, 80px);
          font-weight: 800;
          color: #f0f0f0;
          letter-spacing: -3px;
          line-height: 0.95;
          margin-bottom: 8px;
          opacity: 0;
          animation: fadeUp 1s ease forwards 0.4s;
        }
        .h-name-accent {
          color: transparent;
          -webkit-text-stroke: 1.5px #63ffb4;
        }

        .h-role-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
          opacity: 0;
          animation: fadeUp 0.8s ease forwards 0.6s;
        }
        .h-role {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: #555;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .h-role-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: #63ffb4;
          animation: blink 1.5s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.2; }
        }

        .h-desc {
          font-size: 15px;
          color: #555;
          line-height: 1.8;
          max-width: 440px;
          margin-bottom: 36px;
          opacity: 0;
          animation: fadeUp 0.8s ease forwards 0.8s;
        }
        .h-desc strong { color: #63ffb4; font-weight: 600; }

        .h-btns {
          display: flex;
          gap: 14px;
          margin-bottom: 52px;
          opacity: 0;
          animation: fadeUp 0.8s ease forwards 1s;
        }
        .h-btn-primary {
          padding: 13px 28px;
          background: #63ffb4;
          color: #070707;
          border: none;
          border-radius: 8px;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .h-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(99,255,180,0.3);
        }
        .h-btn-ghost {
          padding: 13px 28px;
          background: transparent;
          color: #888;
          border: 1px solid #222;
          border-radius: 8px;
          font-family: 'Syne', sans-serif;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
        }
        .h-btn-ghost:hover { border-color: #63ffb4; color: #63ffb4; }

        .h-stats {
          display: flex;
          gap: 32px;
          padding-top: 32px;
          border-top: 1px solid #141414;
          opacity: 0;
          animation: fadeUp 0.8s ease forwards 1.2s;
        }
        .h-stat-num {
          font-family: 'Syne', sans-serif;
          font-size: 30px;
          font-weight: 800;
          color: #63ffb4;
          letter-spacing: -1px;
          line-height: 1;
        }
        .h-stat-label {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          color: #333;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-top: 5px;
        }

        /* ── RIGHT: 3D Canvas ── */
        .hero-right {
          position: relative;
          z-index: 2;
          height: 520px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .hero-canvas-wrap {
          width: 100%;
          height: 100%;
          position: relative;
        }
        .hero-canvas-wrap canvas {
          width: 100% !important;
          height: 100% !important;
        }

        /* Name overlay on 3D */
        .hero-3d-label {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          pointer-events: none;
          z-index: 3;
        }
        .hero-3d-name {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #f0f0f0;
          letter-spacing: -0.5px;
          text-shadow: 0 0 30px rgba(99,255,180,0.4), 0 2px 8px rgba(0,0,0,0.8);
          line-height: 1.1;
          margin-bottom: 6px;
        }
        .hero-3d-role {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          color: #63ffb4;
          letter-spacing: 3px;
          text-transform: uppercase;
          text-shadow: 0 0 20px rgba(99,255,180,0.5);
        }

        /* corner decorations */
        .hero-corner {
          position: absolute;
          width: 20px; height: 20px;
          border-color: #63ffb4;
          border-style: solid;
          opacity: 0.4;
        }
        .hero-corner-tl { top: 0; left: 0; border-width: 1px 0 0 1px; }
        .hero-corner-tr { top: 0; right: 0; border-width: 1px 1px 0 0; }
        .hero-corner-bl { bottom: 0; left: 0; border-width: 0 0 1px 1px; }
        .hero-corner-br { bottom: 0; right: 0; border-width: 0 1px 1px 0; }

        /* scroll indicator */
        .scroll-hint {
          position: absolute;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          opacity: 0;
          animation: fadeUp 0.8s ease forwards 1.6s;
          z-index: 2;
        }
        .scroll-hint-text {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          color: #333;
          letter-spacing: 3px;
          text-transform: uppercase;
        }
        .scroll-line {
          width: 1px; height: 40px;
          background: linear-gradient(180deg, #63ffb4, transparent);
          animation: scrollDrop 1.8s ease-in-out infinite;
        }
        @keyframes scrollDrop {
          0% { transform: scaleY(0); transform-origin: top; opacity: 1; }
          50% { transform: scaleY(1); transform-origin: top; opacity: 1; }
          100% { transform: scaleY(1); transform-origin: bottom; opacity: 0; }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 768px) {
          .hero-root {
            grid-template-columns: 1fr;
            padding: 100px 24px 80px;
            text-align: center;
          }
          .hero-right { height: 320px; }
          .h-tag { justify-content: center; }
          .h-btns { justify-content: center; }
          .h-stats { justify-content: center; }
          .h-desc { margin-left: auto; margin-right: auto; }
        }
      `}</style>

            <section className="hero-root">
                <div className="hero-blob-1" />
                <div className="hero-blob-2" />

                {/* LEFT — Text */}
                <div className="hero-left">
                    <div className="h-tag">Available for work</div>

                    <h1 className="h-name">
                        Arun<br />
                        <span className="h-name-accent">kumar K.</span>
                    </h1>

                    <div className="h-role-wrap">
                        <div className="h-role-dot" />
                        <span className="h-role">Frontend Developer · React.js</span>
                    </div>

                    <p className="h-desc">
                        Building <strong>scalable</strong>, high-performance React.js applications.
                        2+ years across production environments with a focus on
                        <strong> clean code</strong> and exceptional UX.
                    </p>

                    <div className="h-btns">
                        <button className="h-btn-primary" onClick={onViewProjects}>
                            View Projects
                        </button>
                        <button className="h-btn-ghost" onClick={onContact}>
                            Get In Touch
                        </button>
                    </div>

                    <div className="h-stats">
                        {[
                            ["2+", "Years Exp"],
                            ["4", "Projects"],
                            ["35%", "Perf Gain"],
                            ["2", "Prod Apps"],
                        ].map(([num, label]) => (
                            <div key={label}>
                                <div className="h-stat-num">{num}</div>
                                <div className="h-stat-label">{label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RIGHT — 3D Canvas */}
                <div className="hero-right">
                    <div className="hero-canvas-wrap" ref={mountRef}>
                        {/* Corner brackets */}
                        <div className="hero-corner hero-corner-tl" />
                        <div className="hero-corner hero-corner-tr" />
                        <div className="hero-corner hero-corner-bl" />
                        <div className="hero-corner hero-corner-br" />

                        {/* Name overlay on the 3D shape */}
                        <div className="hero-3d-label">
                            <div className="hero-3d-name">Arunkumar K</div>
                            <div className="hero-3d-role">React · Frontend</div>
                        </div>
                    </div>
                </div>

                {/* Scroll hint */}
                <div className="scroll-hint">
                    <span className="scroll-hint-text">Scroll</span>
                    <div className="scroll-line" />
                </div>
            </section>
        </>
    );
}