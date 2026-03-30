import { useState, useEffect } from "react";

const API = "http://localhost:8080/api/auth";

export default function HomePage({ onSignIn }: { onSignIn: () => void }) {
  const [scrolled, setScrolled]     = useState(false);
  const [visible, setVisible]       = useState(false);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [showAuth, setShowAuth]     = useState(false);
  const [authMode, setAuthMode]     = useState<"login" | "register">("login");
  const [form, setForm]             = useState({ name: "", email: "", password: "" });
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const openAuth = (mode: "login" | "register") => {
    setAuthMode(mode);
    setForm({ name: "", email: "", password: "" });
    setError("");
    setShowAuth(true);
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) { setError("Please fill in all fields."); return; }
    if (authMode === "register" && !form.name) { setError("Please enter your name."); return; }
    setLoading(true);
    setError("");
    try {
      const endpoint = authMode === "login" ? "/login" : "/register";
      const body = authMode === "login"
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const res  = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("userName", data.name);
      setShowAuth(false);
      onSignIn();
    } catch {
      setError("Cannot connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#08080D", fontFamily: "'DM Sans', sans-serif", color: "#fff", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { overflow-x: hidden; max-width: 100vw; }

        @keyframes fadeUp   { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
        @keyframes pulse    { 0%,100% { opacity:0.4; transform:scale(1); } 50% { opacity:0.7; transform:scale(1.05); } }
        @keyframes floatDot { 0%,100% { transform:translateY(0px); } 50% { transform:translateY(-12px); } }
        @keyframes shimmer  { 0% { background-position:-200% center; } 100% { background-position:200% center; } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }

        .nav-link { color:#666; font-size:14px; cursor:pointer; transition:color 0.2s; text-decoration:none; display:block; }
        .nav-link:hover { color:#fff; }

        .btn-primary { background:#fff; color:#08080D; border:none; border-radius:50px; padding:13px 28px; font-family:'DM Sans',sans-serif; font-weight:600; font-size:14px; cursor:pointer; transition:all 0.2s; letter-spacing:-0.2px; white-space:nowrap; }
        .btn-primary:hover { background:#e8e8ff; transform:translateY(-1px); box-shadow:0 8px 24px rgba(255,255,255,0.15); }

        .btn-ghost { background:transparent; color:#888; border:1px solid #222; border-radius:50px; padding:13px 28px; font-family:'DM Sans',sans-serif; font-weight:500; font-size:14px; cursor:pointer; transition:all 0.2s; white-space:nowrap; }
        .btn-ghost:hover { border-color:#555; color:#ccc; }

        .feature-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:20px; padding:28px; transition:all 0.3s; }
        .feature-card:hover { background:rgba(255,255,255,0.05); border-color:rgba(255,255,255,0.12); transform:translateY(-4px); }

        .glow-orb { position:absolute; border-radius:50%; filter:blur(80px); animation:pulse 6s ease-in-out infinite; pointer-events:none; }
        .float { animation:floatDot 4s ease-in-out infinite; }

        .shimmer-text {
          background: linear-gradient(90deg, #666 0%, #fff 40%, #a5b4fc 60%, #666 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }

        .hamburger { display:none; flex-direction:column; gap:5px; cursor:pointer; background:none; border:none; padding:4px; }
        .hamburger span { display:block; width:22px; height:2px; background:#888; border-radius:2px; transition:all 0.25s; }

        .mobile-menu { position:fixed; top:64px; left:0; right:0; background:rgba(8,8,13,0.97); border-bottom:1px solid rgba(255,255,255,0.06); padding:20px 24px; flex-direction:column; gap:16px; z-index:99; animation:slideDown 0.2s ease; backdrop-filter:blur(20px); }

        @media (max-width: 768px) {
          .desktop-nav { display:none !important; }
          .desktop-signin { display:none !important; }
          .hamburger { display:flex !important; }
          .mobile-menu { display:flex; }
          .hero-ctas { flex-direction:column !important; width:100% !important; max-width:100% !important; }
          .hero-ctas button { width:100% !important; flex:none !important; }
          .footer-inner { flex-direction:column !important; align-items:center !important; text-align:center; }
          .cta-btns { flex-direction:column !important; align-items:center !important; }
          .cta-btns button { width:100% !important; max-width:280px; }
          .float { display:none !important; }
        }

        @media (max-width: 480px) {
          .feature-grid { grid-template-columns: 1fr !important; }
        }

        .auth-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:200; backdrop-filter:blur(8px); padding:24px; }
        .auth-modal { background:#111118; border:1px solid rgba(255,255,255,0.08); border-radius:20px; padding:36px; width:100%; max-width:400px; }
        .auth-inp { width:100%; background:#0a0a12; border:1px solid rgba(255,255,255,0.1); border-radius:10px; color:#fff; padding:12px 16px; font-size:14px; font-family:'DM Sans',sans-serif; outline:none; transition:border-color 0.2s; margin-bottom:12px; }
        .auth-inp:focus { border-color:#6366f1; }
        .auth-inp::placeholder { color:#444; }
        .auth-tab { flex:1; padding:10px; border:none; border-radius:8px; font-family:'DM Sans',sans-serif; font-weight:600; font-size:13px; cursor:pointer; transition:all 0.2s; }
      `}</style>

      {/* NAV */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, padding:"0 24px", height:64, display:"flex", alignItems:"center", justifyContent:"space-between", background: scrolled ? "rgba(8,8,13,0.85)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none", transition:"all 0.3s" }}>
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, letterSpacing:"-0.5px", flexShrink:0 }}>
          Cal<span style={{ color:"#a5b4fc" }}>Flow</span>
        </div>
        <div className="desktop-nav" style={{ display:"flex", alignItems:"center", gap:36 }}>
          <a className="nav-link" onClick={() => scrollTo("features")}>Features</a>
          <a className="nav-link" onClick={() => scrollTo("about")}>About</a>
          <a className="nav-link" onClick={() => scrollTo("donate")}>Donate</a>
        </div>
        <button className="btn-primary desktop-signin" style={{ padding:"9px 22px", fontSize:13 }} onClick={() => openAuth("login")}>Sign In →</button>
        <button className="hamburger" onClick={() => setMenuOpen(m => !m)} aria-label="Menu">
          <span style={{ transform: menuOpen ? "rotate(45deg) translateY(7px)" : "none" }} />
          <span style={{ opacity: menuOpen ? 0 : 1 }} />
          <span style={{ transform: menuOpen ? "rotate(-45deg) translateY(-7px)" : "none" }} />
        </button>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <a className="nav-link" style={{ fontSize:16, padding:"4px 0" }} onClick={() => scrollTo("features")}>Features</a>
          <a className="nav-link" style={{ fontSize:16, padding:"4px 0" }} onClick={() => scrollTo("about")}>About</a>
          <a className="nav-link" style={{ fontSize:16, padding:"4px 0" }} onClick={() => scrollTo("donate")}>Donate</a>
          <button className="btn-primary" style={{ marginTop:8 }} onClick={() => { setMenuOpen(false); openAuth("login"); }}>Sign In →</button>
        </div>
      )}

      {/* HERO */}
      <div style={{ position:"relative", minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", textAlign:"center", padding:"80px 24px 60px", overflow:"hidden" }}>
        <div className="glow-orb" style={{ width:500, height:500, background:"rgba(99,102,241,0.15)", top:"10%", left:"50%", transform:"translateX(-50%)", animationDelay:"0s" }} />
        <div className="glow-orb" style={{ width:300, height:300, background:"rgba(139,92,246,0.1)", top:"30%", left:"5%", animationDelay:"2s" }} />
        <div className="glow-orb" style={{ width:250, height:250, background:"rgba(78,205,196,0.08)", top:"20%", right:"5%", animationDelay:"4s" }} />
        {[["10%","25%",2],["80%","18%",1],["18%","45%",3],["88%","40%",0],["50%","55%",2.5]].map(([x,y,d], i) => (
          <div key={i} className="float" style={{ position:"absolute", left:x, top:y, width:4, height:4, borderRadius:"50%", background:"rgba(165,180,252,0.4)", animationDelay:`${d}s` }} />
        ))}

        <div style={{ opacity: visible ? 1 : 0, animation: visible ? "fadeUp 0.6s ease forwards" : "none", marginBottom:24 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(99,102,241,0.12)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:50, padding:"6px 16px" }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:"#a5b4fc", flexShrink:0 }} />
            <span style={{ fontSize:12, color:"#a5b4fc", fontWeight:500, letterSpacing:"0.5px" }}>Personal Finance, Reimagined</span>
          </div>
        </div>

        <div style={{ opacity: visible ? 1 : 0, animation: visible ? "fadeUp 0.6s ease 0.1s forwards" : "none", marginBottom:8 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:600, color:"#444", letterSpacing:"6px" }}>CALFLOW</div>
        </div>

        <h1 style={{ opacity: visible ? 1 : 0, animation: visible ? "fadeUp 0.7s ease 0.2s forwards" : "none", fontFamily:"'Syne',sans-serif", fontSize:"clamp(32px, 6vw, 80px)", fontWeight:800, lineHeight:1.05, letterSpacing:"-2px", maxWidth:780, marginBottom:24 }}>
          See Your Money Flow{" "}
          <span className="shimmer-text">Through Time</span>
        </h1>

        <p style={{ opacity: visible ? 1 : 0, animation: visible ? "fadeUp 0.7s ease 0.35s forwards" : "none", fontSize:"clamp(14px, 2vw, 18px)", color:"#555", lineHeight:1.7, maxWidth:480, marginBottom:40, fontWeight:300, padding:"0 8px" }}>
          Track every transaction across days, months and years. Visualise where your money goes and take back control of your financial story.
        </p>

        <div className="hero-ctas" style={{ opacity: visible ? 1 : 0, animation: visible ? "fadeUp 0.7s ease 0.5s forwards" : "none", display:"flex", gap:12, alignItems:"center", flexWrap:"wrap", justifyContent:"center", width:"100%", maxWidth:340 }}>
          <button className="btn-primary" style={{ flex:1 }} onClick={() => openAuth("login")}>Sign In ↗</button>
          <button className="btn-ghost" style={{ flex:1 }} onClick={() => openAuth("register")}>Register →</button>
        </div>


      </div>

      {/* FEATURES */}
      <div id="features" style={{ padding:"80px 24px", maxWidth:1100, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <div style={{ fontSize:11, color:"#a5b4fc", letterSpacing:"3px", marginBottom:14 }}>FEATURES</div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:"clamp(24px, 4vw, 48px)", fontWeight:800, letterSpacing:"-1px", color:"#eee", lineHeight:1.2 }}>Everything you need,<br />nothing you don't</h2>
        </div>
        <div className="feature-grid" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(260px, 1fr))", gap:16 }}>
          {[
            { icon:"📅", title:"Calendar View",       desc:"See transactions laid out across your calendar. Instantly spot heavy spending days." },
            { icon:"📊", title:"Monthly Breakdown",   desc:"Category-by-category analysis of where your money goes each month." },
            { icon:"🕐", title:"Time-sorted History", desc:"All transactions ordered chronologically. Never lose track of what happened when." },
            { icon:"🌙", title:"Dark & Light Mode",   desc:"A beautiful interface that adapts to your preference, day or night." },
            { icon:"✏️", title:"Edit & Delete",       desc:"Full control over your records. Fix mistakes, update amounts, remove duplicates." },
            { icon:"☁️", title:"Cloud Sync",          desc:"Your data lives in the cloud. Access your finances from any device, anytime." },
          ].map((f, i) => (
            <div key={i} className="feature-card">
              <div style={{ fontSize:26, marginBottom:14 }}>{f.icon}</div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:"#ddd", marginBottom:8 }}>{f.title}</div>
              <div style={{ fontSize:13, color:"#555", lineHeight:1.7 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ABOUT */}
      <div id="about" style={{ padding:"72px 24px", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth:660, margin:"0 auto", textAlign:"center" }}>
          <div style={{ fontSize:11, color:"#a5b4fc", letterSpacing:"3px", marginBottom:18 }}>ABOUT</div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:"clamp(22px, 3vw, 40px)", fontWeight:800, letterSpacing:"-1px", color:"#eee", marginBottom:20, lineHeight:1.2 }}>Built for people who care about their finances</h2>
          <p style={{ fontSize:15, color:"#555", lineHeight:1.8, marginBottom:14 }}>
            CalFlow was built out of frustration with overcomplicated finance apps. We believe tracking your money should feel natural — like flipping through a calendar, not filing a tax return.
          </p>
          <p style={{ fontSize:15, color:"#444", lineHeight:1.8 }}>
            Built on React, Java and MySQL — fast, reliable, and designed to last.
          </p>
        </div>
      </div>

      {/* DONATE */}
      <div id="donate" style={{ padding:"72px 24px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div className="glow-orb" style={{ width:400, height:400, background:"rgba(99,102,241,0.12)", top:"50%", left:"50%", transform:"translate(-50%,-50%)", animationDelay:"1s" }} />
        <div style={{ position:"relative" }}>
          <div style={{ fontSize:11, color:"#a5b4fc", letterSpacing:"3px", marginBottom:18 }}>DONATE</div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:"clamp(24px, 4vw, 52px)", fontWeight:800, letterSpacing:"-1.5px", marginBottom:16, color:"#eee", lineHeight:1.15 }}>
            Support CalFlow ☕
          </h2>
          <p style={{ fontSize:15, color:"#555", lineHeight:1.7, maxWidth:460, margin:"0 auto 32px", fontWeight:300 }}>
            CalFlow is free and open. If it's helped you manage your finances, consider buying us a coffee — it keeps the project alive and growing.
          </p>
          <div className="cta-btns" style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <button className="btn-primary" style={{ padding:"14px 32px", fontSize:15 }} onClick={() => openAuth("login")}>Sign In ↗</button>
            <a href="https://buymeacoffee.com" target="_blank" rel="noopener noreferrer" style={{ textDecoration:"none" }}>
              <button className="btn-ghost" style={{ padding:"14px 32px", fontSize:15 }}>☕ Buy us a coffee</button>
            </a>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ padding:"28px 24px", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <div className="footer-inner" style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:800 }}>Cal<span style={{ color:"#a5b4fc" }}>Flow</span></div>
          <div style={{ fontSize:12, color:"#333" }}>© 2026 CalFlow. All rights reserved.</div>
          <div style={{ display:"flex", gap:20 }}>
            {["Privacy","Terms","Contact"].map(l => <a key={l} className="nav-link" href="#" style={{ fontSize:12 }}>{l}</a>)}
          </div>
        </div>
      </div>
      {/* AUTH MODAL */}
      {showAuth && (
        <div className="auth-overlay" onClick={() => setShowAuth(false)}>
          <div className="auth-modal" onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:"#fff", marginBottom:6 }}>
              {authMode === "login" ? "Welcome back" : "Create account"}
            </div>
            <div style={{ fontSize:13, color:"#444", marginBottom:24 }}>
              {authMode === "login" ? "Sign in to your CalFlow account" : "Start tracking your money today"}
            </div>

            {/* Tabs */}
            <div style={{ display:"flex", background:"#0a0a12", borderRadius:10, padding:4, gap:4, marginBottom:20 }}>
              {(["login","register"] as const).map(m => (
                <button key={m} className="auth-tab" onClick={() => { setAuthMode(m); setError(""); }} style={{ background: authMode===m ? "#6366f1" : "transparent", color: authMode===m ? "#fff" : "#555" }}>
                  {m === "login" ? "Sign In" : "Register"}
                </button>
              ))}
            </div>

            {/* Fields */}
            {authMode === "register" && (
              <input className="auth-inp" placeholder="Full name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
            )}
            <input className="auth-inp" type="email" placeholder="Email address" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
            <input className="auth-inp" type="password" placeholder="Password" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))}
              onKeyDown={e => e.key === "Enter" && handleSubmit()} />

            {/* Error */}
            {error && (
              <div style={{ fontSize:12, color:"#FF6B6B", background:"rgba(255,107,107,0.08)", border:"1px solid rgba(255,107,107,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:14 }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button onClick={handleSubmit} disabled={loading} style={{ width:"100%", padding:"13px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:14, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, transition:"all 0.2s" }}>
              {loading ? "Please wait..." : authMode === "login" ? "Sign In →" : "Create Account →"}
            </button>

            {/* Switch mode */}
            <div style={{ textAlign:"center", marginTop:16, fontSize:13, color:"#444" }}>
              {authMode === "login" ? "Don't have an account? " : "Already have an account? "}
              <span onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setError(""); }} style={{ color:"#a5b4fc", cursor:"pointer", fontWeight:500 }}>
                {authMode === "login" ? "Register" : "Sign In"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}