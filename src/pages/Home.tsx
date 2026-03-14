import { useEffect, useRef } from "react";
import * as THREE from "three";
import HeroSection from "../components/HeroSection";

// ─── GSAP CDN via window ───────────────────────────────────────────────
declare global {
    interface Window {
        gsap: any;
        ScrollTrigger: any;
    }
}

export default function Home() {
    const canvasRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLDivElement>(null);
    const aboutRef = useRef<HTMLDivElement>(null);
    const skillsRef = useRef<HTMLDivElement>(null);
    const projectsRef = useRef<HTMLDivElement>(null);
    const expRef = useRef<HTMLDivElement>(null);
    const contactRef = useRef<HTMLDivElement>(null);

    // ── Three.js Background ─────────────────────────────────────────────
    useEffect(() => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        if (canvasRef.current) canvasRef.current.appendChild(renderer.domElement);

        camera.position.z = 5;

        // Floating particles
        const particleCount = 120;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount * 3; i++) {
            positions[i] = (Math.random() - 0.5) * 20;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({ color: 0x63ffb4, size: 0.05, transparent: true, opacity: 0.6 });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        // Floating torus knot
        const torusGeo = new THREE.TorusKnotGeometry(1.2, 0.35, 128, 16);
        const torusMat = new THREE.MeshStandardMaterial({
            color: 0x63ffb4, wireframe: true, transparent: true, opacity: 0.15
        });
        const torus = new THREE.Mesh(torusGeo, torusMat);
        torus.position.set(3.5, 0, -2);
        scene.add(torus);

        // Ambient + point light
        scene.add(new THREE.AmbientLight(0xffffff, 0.5));
        const pLight = new THREE.PointLight(0x63ffb4, 2, 10);
        pLight.position.set(2, 3, 2);
        scene.add(pLight);

        let mouseX = 0, mouseY = 0;
        window.addEventListener("mousemove", (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 0.3;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
        });

        let frame = 0;
        const animate = () => {
            frame++;
            requestAnimationFrame(animate);
            particles.rotation.y += 0.0008;
            particles.rotation.x += 0.0003;
            torus.rotation.x += 0.004;
            torus.rotation.y += 0.006;
            camera.position.x += (mouseX - camera.position.x) * 0.05;
            camera.position.y += (-mouseY - camera.position.y) * 0.05;
            renderer.render(scene, camera);
        };
        animate();

        const onResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("resize", onResize);
            renderer.dispose();
            if (canvasRef.current) canvasRef.current.innerHTML = "";
        };
    }, []);

    // ── GSAP Animations ─────────────────────────────────────────────────
    useEffect(() => {
        const loadGSAP = async () => {
            if (!window.gsap) return;
            const gsap = window.gsap;
            gsap.registerPlugin(window.ScrollTrigger);
            const ST = window.ScrollTrigger;

            // Hero stagger
            gsap.fromTo(".hero-label", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, delay: 0.3 });
            gsap.fromTo(".hero-name", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.2, delay: 0.5 });
            gsap.fromTo(".hero-role", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, delay: 0.8 });
            gsap.fromTo(".hero-desc", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, delay: 1 });
            gsap.fromTo(".hero-btns", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 1.2 });
            gsap.fromTo(".hero-stats", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8, delay: 1.4 });

            // Section reveals
            [".about-content", ".skill-item", ".project-card", ".exp-item", ".contact-wrap"].forEach(sel => {
                gsap.fromTo(sel, { opacity: 0, y: 50 }, {
                    opacity: 1, y: 0, duration: 0.8, stagger: 0.1,
                    scrollTrigger: { trigger: sel, start: "top 85%", toggleActions: "play none none none" }
                });
            });

            // Skill bar fill
            document.querySelectorAll(".skill-bar-fill").forEach((el: any) => {
                const w = el.dataset.width;
                gsap.fromTo(el, { width: "0%" }, {
                    width: w, duration: 1.2, ease: "power2.out",
                    scrollTrigger: { trigger: el, start: "top 90%" }
                });
            });
        };

        const interval = setInterval(() => {
            if (window.gsap && window.ScrollTrigger) { loadGSAP(); clearInterval(interval); }
        }, 100);
        return () => clearInterval(interval);
    }, []);

    const skills = [
        { name: "React.js", level: 90 }, { name: "JavaScript ES6+", level: 88 },
        { name: "TypeScript", level: 75 }, { name: "Redux Toolkit", level: 85 },
        { name: "Tailwind CSS", level: 88 }, { name: "Framer Motion", level: 80 },
        { name: "REST API / Axios", level: 85 }, { name: "Git / Webpack / Vite", level: 78 },
    ];

    const projects = [
        {
            title: "Focult — Employee Monitoring App",
            stack: "React.js · Redux Toolkit · Tailwind CSS · Framer Motion",
            desc: "Scalable SPA with real-time employee activity tracking. Reduced re-renders by 35%, UI duplication by 60%.",
            tag: "Production",
            color: "#63ffb4",
        },
        {
            title: "UAV Manufacturing Website",
            stack: "React.js · JavaScript · CSS3 · SMTP · Web3",
            desc: "Full drone purchase, UAV service booking & training enrollment platform. Improved load time by 30%.",
            tag: "Production",
            color: "#63ffb4",
        },
        {
            title: "IndiGo Airlines Clone",
            stack: "React.js · Tailwind CSS · Redux · Framer Motion",
            desc: "Pixel-accurate IndiGo Airlines UI clone with custom hooks for flight search, form validation & booking state.",
            tag: "Project",
            color: "#a78bfa",
        },
        {
            title: "Travel Booking Application",
            stack: "React.js · Tailwind CSS · Redux · Custom Hooks",
            desc: "End-to-end travel booking app with flight search, trip planning & multi-step booking confirmation.",
            tag: "Project",
            color: "#a78bfa",
        },
    ];

    const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
        ref.current?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <>
            {/* GSAP + ScrollTrigger CDN */}
            <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" />
            <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" />

            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: #070707; color: #f0f0f0; font-family: 'Syne', sans-serif; overflow-x: hidden; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #63ffb4; border-radius: 2px; }

        /* NAV */
        .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 1000; padding: 0 48px; height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(7,7,7,0.8); backdrop-filter: blur(20px); border-bottom: 1px solid #111; }
        .nav-logo { font-size: 20px; font-weight: 800; color: #f0f0f0; cursor: pointer; letter-spacing: -0.5px; }
        .nav-logo em { color: #63ffb4; font-style: normal; }
        .nav-links { display: flex; gap: 36px; list-style: none; }
        .nav-links li { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 2px;
          text-transform: uppercase; color: #555; cursor: pointer; transition: color 0.2s; }
        .nav-links li:hover { color: #63ffb4; }

        /* THREE CANVAS */
        .canvas-wrap { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
        .canvas-wrap canvas { width: 100% !important; height: 100% !important; }

        /* SECTIONS */
        .section { position: relative; z-index: 1; min-height: 100vh; padding: 120px 80px 80px; }
        .section-label { font-family: 'DM Mono', monospace; font-size: 10px; color: #63ffb4;
          letter-spacing: 3px; text-transform: uppercase; margin-bottom: 16px; opacity: 0.8; }
        .section-title { font-size: 48px; font-weight: 800; letter-spacing: -2px; color: #f0f0f0; margin-bottom: 48px; line-height: 1; }
        .section-title em { color: #63ffb4; font-style: normal; }
        .divider { width: 100%; height: 1px; background: linear-gradient(90deg, #1a1a1a, #2a2a2a, #1a1a1a); margin: 0; }

        /* HERO */
        .hero-section { display: flex; flex-direction: column; justify-content: center; min-height: 100vh; padding: 0 80px; }
        .hero-label { font-family: 'DM Mono', monospace; font-size: 11px; color: #63ffb4; letter-spacing: 3px;
          text-transform: uppercase; margin-bottom: 20px; opacity: 0; }
        .hero-name { font-size: clamp(52px, 8vw, 96px); font-weight: 800; letter-spacing: -3px;
          color: #f0f0f0; line-height: 1; margin-bottom: 16px; opacity: 0; }
        .hero-name em { color: #63ffb4; font-style: normal; }
        .hero-role { font-family: 'DM Mono', monospace; font-size: 14px; color: #555;
          letter-spacing: 2px; text-transform: uppercase; margin-bottom: 24px; opacity: 0; }
        .hero-desc { max-width: 560px; font-size: 16px; color: #666; line-height: 1.7; margin-bottom: 40px; opacity: 0; }
        .hero-btns { display: flex; gap: 16px; opacity: 0; }
        .btn-primary { padding: 14px 32px; background: #63ffb4; color: #070707; border: none;
          border-radius: 8px; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700;
          letter-spacing: 1px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(99,255,180,0.3); }
        .btn-outline { padding: 14px 32px; background: transparent; color: #f0f0f0;
          border: 1px solid #2a2a2a; border-radius: 8px; font-family: 'Syne', sans-serif;
          font-size: 13px; font-weight: 600; letter-spacing: 1px; cursor: pointer; transition: all 0.2s; }
        .btn-outline:hover { border-color: #63ffb4; color: #63ffb4; }
        .hero-stats { display: flex; gap: 48px; margin-top: 64px; padding-top: 48px;
          border-top: 1px solid #1a1a1a; opacity: 0; }
        .stat-num { font-size: 36px; font-weight: 800; color: #63ffb4; letter-spacing: -1px; line-height: 1; }
        .stat-label { font-family: 'DM Mono', monospace; font-size: 10px; color: #444;
          letter-spacing: 2px; text-transform: uppercase; margin-top: 6px; }

        /* ABOUT */
        .about-content { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
        .about-text { font-size: 17px; color: #888; line-height: 1.8; }
        .about-text p { margin-bottom: 20px; }
        .about-text strong { color: #63ffb4; font-weight: 600; }
        .about-card { background: #0d0d0d; border: 1px solid #1a1a1a; border-radius: 20px; padding: 32px; }
        .about-card-item { display: flex; align-items: center; gap: 16px; padding: 16px 0;
          border-bottom: 1px solid #161616; }
        .about-card-item:last-child { border-bottom: none; }
        .about-card-icon { width: 36px; height: 36px; background: rgba(99,255,180,0.1);
          border-radius: 10px; display: flex; align-items: center; justify-content: center;
          font-size: 16px; flex-shrink: 0; }
        .about-card-text { font-family: 'DM Mono', monospace; font-size: 12px; color: #888; }
        .about-card-text strong { color: #f0f0f0; font-size: 14px; display: block; margin-bottom: 2px; }

        /* SKILLS */
        .skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .skill-item { background: #0d0d0d; border: 1px solid #1a1a1a; border-radius: 16px; padding: 24px; }
        .skill-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
        .skill-name { font-size: 15px; font-weight: 600; color: #f0f0f0; }
        .skill-pct { font-family: 'DM Mono', monospace; font-size: 12px; color: #63ffb4; }
        .skill-bar { height: 4px; background: #1a1a1a; border-radius: 2px; overflow: hidden; }
        .skill-bar-fill { height: 100%; background: linear-gradient(90deg, #63ffb4, #00d4aa); border-radius: 2px; }

        /* PROJECTS */
        .projects-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .project-card { background: #0d0d0d; border: 1px solid #1a1a1a; border-radius: 20px;
          padding: 32px; position: relative; overflow: hidden; transition: border-color 0.3s, transform 0.3s; cursor: pointer; }
        .project-card::before { content: ''; position: absolute; top: -40px; right: -40px;
          width: 120px; height: 120px; border-radius: 50%;
          background: radial-gradient(circle, rgba(99,255,180,0.08), transparent 70%); }
        .project-card.purple::before { background: radial-gradient(circle, rgba(167,139,250,0.08), transparent 70%); }
        .project-card:hover { border-color: #63ffb4; transform: translateY(-4px); }
        .project-card.purple:hover { border-color: #a78bfa; }
        .project-tag { display: inline-block; font-family: 'DM Mono', monospace; font-size: 9px;
          letter-spacing: 2px; text-transform: uppercase; padding: 4px 12px; border-radius: 20px;
          margin-bottom: 20px; }
        .project-tag.prod { background: rgba(99,255,180,0.1); color: #63ffb4; border: 1px solid rgba(99,255,180,0.2); }
        .project-tag.self { background: rgba(167,139,250,0.1); color: #a78bfa; border: 1px solid rgba(167,139,250,0.2); }
        .project-title { font-size: 20px; font-weight: 700; color: #f0f0f0; margin-bottom: 10px; letter-spacing: -0.5px; }
        .project-stack { font-family: 'DM Mono', monospace; font-size: 10px; color: #444; letter-spacing: 1px; margin-bottom: 16px; }
        .project-desc { font-size: 14px; color: #666; line-height: 1.7; margin-bottom: 24px; }
        .project-link { font-family: 'DM Mono', monospace; font-size: 10px; color: #63ffb4;
          letter-spacing: 2px; text-transform: uppercase; text-decoration: none; }
        .project-card.purple .project-link { color: #a78bfa; }

        /* EXPERIENCE */
        .exp-timeline { position: relative; padding-left: 32px; }
        .exp-timeline::before { content: ''; position: absolute; left: 0; top: 8px; bottom: 8px;
          width: 1px; background: linear-gradient(180deg, #63ffb4, #1a1a1a); }
        .exp-item { position: relative; margin-bottom: 48px; }
        .exp-dot { position: absolute; left: -37px; top: 6px; width: 10px; height: 10px;
          border-radius: 50%; background: #63ffb4; box-shadow: 0 0 12px rgba(99,255,180,0.5); }
        .exp-period { font-family: 'DM Mono', monospace; font-size: 10px; color: #63ffb4;
          letter-spacing: 2px; text-transform: uppercase; margin-bottom: 8px; }
        .exp-title { font-size: 22px; font-weight: 700; color: #f0f0f0; letter-spacing: -0.5px; margin-bottom: 4px; }
        .exp-company { font-size: 14px; color: #555; margin-bottom: 16px; }
        .exp-bullets { list-style: none; }
        .exp-bullets li { font-size: 14px; color: #666; line-height: 1.7; padding: 6px 0;
          padding-left: 16px; position: relative; }
        .exp-bullets li::before { content: '→'; position: absolute; left: 0; color: #63ffb4; }

        /* CONTACT */
        .contact-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
        .contact-info { display: flex; flex-direction: column; gap: 20px; }
        .contact-item { display: flex; align-items: center; gap: 16px; }
        .contact-icon { width: 44px; height: 44px; background: rgba(99,255,180,0.08);
          border: 1px solid rgba(99,255,180,0.15); border-radius: 12px;
          display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
        .contact-text { font-family: 'DM Mono', monospace; font-size: 13px; color: #888; }
        .contact-text a { color: #f0f0f0; text-decoration: none; transition: color 0.2s; }
        .contact-text a:hover { color: #63ffb4; }
        .contact-cta { background: #0d0d0d; border: 1px solid #1a1a1a; border-radius: 20px; padding: 40px; text-align: center; }
        .contact-cta p { font-size: 15px; color: #666; line-height: 1.7; margin-bottom: 24px; }

        /* FOOTER */
        .footer { position: relative; z-index: 1; padding: 32px 80px; border-top: 1px solid #111;
          display: flex; justify-content: space-between; align-items: center; }
        .footer-text { font-family: 'DM Mono', monospace; font-size: 10px; color: #333; letter-spacing: 1px; }
        .footer-dot { color: #63ffb4; }

        @media (max-width: 768px) {
          .nav { padding: 0 24px; }
          .hero-section, .section { padding-left: 24px; padding-right: 24px; }
          .about-content, .skills-grid, .projects-grid, .contact-wrap { grid-template-columns: 1fr; }
          .hero-stats { gap: 32px; flex-wrap: wrap; }
          .nav-links { display: none; }
          .footer { padding: 24px; flex-direction: column; gap: 12px; }
        }
      `}</style>

            {/* Three.js Canvas */}
            <div className="canvas-wrap" ref={canvasRef} />

            {/* NAV */}
            <nav className="nav">
                <div className="nav-logo">Arun<em>.</em></div>
                <ul className="nav-links">
                    {[["About", aboutRef], ["Skills", skillsRef], ["Projects", projectsRef], ["Experience", expRef], ["Contact", contactRef]].map(([label, ref]) => (
                        <li key={label as string} onClick={() => scrollTo(ref as React.RefObject<HTMLDivElement>)}>{label as string}</li>
                    ))}
                </ul>
            </nav>

            {/* HERO */}
            <HeroSection
                onViewProjects={() => projectsRef.current?.scrollIntoView({ behavior: "smooth" })}
                onContact={() => contactRef.current?.scrollIntoView({ behavior: "smooth" })}
            />

            <div className="divider" />

            {/* ABOUT */}
            <section className="section" ref={aboutRef}>
                <div className="section-label">01 — About</div>
                <h2 className="section-title">Who I <em>Am</em></h2>
                <div className="about-content">
                    <div className="about-text">
                        <p>I'm a <strong>Frontend Developer</strong> with 2+ years of experience building production-grade React.js applications. I specialize in creating performant, component-driven UIs that users love.</p>
                        <p>My journey is unique — I <strong>self-transitioned</strong> from an Aeronautical Engineering background into software development, mastering the full React ecosystem through hands-on delivery and continuous learning.</p>
                        <p>Currently working at <strong>Emayam Technology</strong> on Focult, an Employee Monitoring SPA. I'm expanding into Java Full Stack development to grow into a full-stack engineer.</p>
                    </div>
                    <div className="about-card">
                        {[
                            ["🎓", "KCG College of Technology", "B.E. Aeronautical Engineering, 2017–2021"],
                            ["💼", "Emayam Technology", "Frontend Developer, Jul 2025–Present"],
                            ["🏢", "Vayuratha Pvt Ltd", "Frontend Developer, Oct 2023–Jan 2025"],
                            ["📍", "Chennai, Tamil Nadu", "Open to Remote"],
                            ["📚", "Currently Learning", "Java Full Stack · Spring Boot"],
                        ].map(([icon, title, sub]) => (
                            <div className="about-card-item" key={title as string}>
                                <div className="about-card-icon">{icon}</div>
                                <div className="about-card-text">
                                    <strong>{title}</strong>{sub}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <div className="divider" />

            {/* SKILLS */}
            <section className="section" ref={skillsRef}>
                <div className="section-label">02 — Skills</div>
                <h2 className="section-title">Tech <em>Stack</em></h2>
                <div className="skills-grid">
                    {skills.map(({ name, level }) => (
                        <div className="skill-item" key={name}>
                            <div className="skill-top">
                                <span className="skill-name">{name}</span>
                                <span className="skill-pct">{level}%</span>
                            </div>
                            <div className="skill-bar">
                                <div className="skill-bar-fill" data-width={`${level}%`} style={{ width: "0%" }} />
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* PROJECTS */}
            <section className="section" ref={projectsRef}>
                <div className="section-label">03 — Projects</div>
                <h2 className="section-title">What I've <em>Built</em></h2>
                <div className="projects-grid">
                    {projects.map((p) => (
                        <div className={`project-card ${p.color === "#a78bfa" ? "purple" : ""}`} key={p.title}>
                            <div className={`project-tag ${p.tag === "Production" ? "prod" : "self"}`}>{p.tag}</div>
                            <div className="project-title">{p.title}</div>
                            <div className="project-stack">{p.stack}</div>
                            <div className="project-desc">{p.desc}</div>
                            <a href="https://github.com/Arun131199" target="_blank" className="project-link">View on GitHub →</a>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* EXPERIENCE */}
            <section className="section" ref={expRef}>
                <div className="section-label">04 — Experience</div>
                <h2 className="section-title">Where I've <em>Worked</em></h2>
                <div className="exp-timeline">
                    <div className="exp-item">
                        <div className="exp-dot" />
                        <div className="exp-period">Jul 2025 — Present</div>
                        <div className="exp-title">Frontend Developer</div>
                        <div className="exp-company">Emayam Technology · Focult Employee Monitoring App</div>
                        <ul className="exp-bullets">
                            {["Reduced UI duplication by ~60% via reusable component architecture.",
                                "Architected Redux Toolkit state across 10+ feature modules.",
                                "Optimized performance — reduced re-renders by ~35% using useMemo & useCallback.",
                                "Built REST API integration for real-time activity, attendance & performance data.",
                                "Implemented React Router v6 with protected routes."
                            ].map(b => <li key={b}>{b}</li>)}
                        </ul>
                    </div>
                    <div className="exp-item">
                        <div className="exp-dot" />
                        <div className="exp-period">Oct 2023 — Jan 2025</div>
                        <div className="exp-title">Frontend Developer</div>
                        <div className="exp-company">Vayuratha Private Limited · UAV Manufacturing Website</div>
                        <ul className="exp-bullets">
                            {["Built full drone purchase, service booking & training enrollment platform.",
                                "Improved page load by ~30% via code splitting & lazy loading.",
                                "Implemented SMTP email notifications & Web3 token integration.",
                                "Ensured cross-browser compatibility with responsive media query layouts."
                            ].map(b => <li key={b}>{b}</li>)}
                        </ul>
                    </div>
                </div>
            </section>

            <div className="divider" />

            {/* CONTACT */}
            <section className="section" ref={contactRef}>
                <div className="section-label">05 — Contact</div>
                <h2 className="section-title">Let's <em>Talk</em></h2>
                <div className="contact-wrap">
                    <div className="contact-info">
                        {[
                            ["📞", "Phone", "+91 805 609 8117", "tel:+918056098117"],
                            ["✉️", "Email", "kumaravelarunkumar12@gmail.com", "mailto:kumaravelarunkumar12@gmail.com"],
                            ["💼", "LinkedIn", "arunkumar-k-71274b215", "https://www.linkedin.com/in/arunkumar-k-71274b215/"],
                            ["🐙", "GitHub", "Arun131199", "https://github.com/Arun131199"],
                        ].map(([icon, label, text, href]) => (
                            <div className="contact-item" key={label as string}>
                                <div className="contact-icon">{icon}</div>
                                <div className="contact-text">
                                    <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#444", marginBottom: 4, fontFamily: "'DM Mono', monospace" }}>{label}</div>
                                    <a href={href as string} target="_blank">{text}</a>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="contact-cta">
                        <div className="section-label" style={{ marginBottom: 12 }}>Open to Work</div>
                        <h3 style={{ fontSize: 28, fontWeight: 800, color: "#f0f0f0", letterSpacing: -1, marginBottom: 16 }}>
                            Frontend Developer<br /><em style={{ color: "#63ffb4", fontStyle: "normal" }}>React.js Roles</em>
                        </h3>
                        <p>Looking for mid-level Frontend / React Developer roles in Chennai or Remote. Let's build something great together.</p>
                        <a href="mailto:kumaravelarunkumar12@gmail.com">
                            <button className="btn-primary" style={{ width: "100%" }}>Send Me an Email →</button>
                        </a>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer">
                <div className="footer-text">© 2026 Arunkumar K <span className="footer-dot">·</span> Built with React.js + Three.js + GSAP</div>
                <div className="footer-text">Chennai, Tamil Nadu <span className="footer-dot">·</span> Open to Work</div>
            </footer>
        </>
    );
}