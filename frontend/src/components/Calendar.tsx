import { useState, useEffect, useCallback, useRef } from "react";

const API = "http://localhost:8080/api/transactions";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

type View = "day" | "month" | "year";
type CategoryKey = "Food & Drinks" | "Transport" | "Shopping" | "Bills & Utilities" | "Entertainment" | "Health";

const CATEGORIES: Record<CategoryKey, { icon: string; color: string }> = {
  "Food & Drinks":     { icon: "🍜", color: "#FF6B6B" },
  "Transport":         { icon: "🚗", color: "#4ECDC4" },
  "Shopping":          { icon: "🛍️", color: "#FFE66D" },
  "Bills & Utilities": { icon: "⚡", color: "#C3A6FF" },
  "Entertainment":     { icon: "🎬", color: "#FF9F43" },
  "Health":            { icon: "💊", color: "#A8E6CF" },
};

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: "expense" | "income";
  category: CategoryKey;
  time: string;
}

interface TransactionMap { [key: string]: Transaction[]; }



function getYearRange(base: number) {
  const start = Math.floor(base / 12) * 12;
  return Array.from({ length: 12 }, (_, i) => start + i);
}

export default function Calendar({ onSignOut }: { onSignOut: () => void }) {
  const today = new Date();
  const [view, setView]         = useState<View>("day");
  const [current, setCurrent]   = useState({ month: today.getMonth(), year: today.getFullYear() });
  const [selected, setSelected] = useState({ day: today.getDate(), month: today.getMonth(), year: today.getFullYear() });
  const [data, setData]         = useState<TransactionMap>({});
  const [loading, setLoading]   = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);
  const [yearBase, setYearBase]   = useState(today.getFullYear());
  const [hoverInfo, setHoverInfo] = useState<{ label: string; exp: number; inc: number } | null>(null);
  const [isDark, setIsDark]       = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    if (showSettings) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showSettings]);
  const [form, setForm] = useState({ title: "", amount: "", type: "expense" as "expense" | "income", category: "Food & Drinks" as CategoryKey, time: "12:00" });

  const t = {
    bg:        isDark ? "#0A0A0F"   : "#F4F4F8",
    bg2:       isDark ? "#0D0D14"   : "#FFFFFF",
    bg3:       isDark ? "#13131e"   : "#EEEEF4",
    bg4:       isDark ? "#0e0e18"   : "#E4E4EC",
    border:    isDark ? "#13131e"   : "#E0E0EA",
    border2:   isDark ? "#1a1a2a"   : "#D8D8E8",
    border3:   isDark ? "#2a2a3a"   : "#CCCCDD",
    text:      isDark ? "#ffffff"   : "#111122",
    text2:     isDark ? "#cccccc"   : "#333344",
    text3:     isDark ? "#555555"   : "#888899",
    text4:     isDark ? "#333333"   : "#BBBBCC",
    subtext:   isDark ? "#5c5c63"   : "#9999AA",
    navBorder: isDark ? "#222230"   : "#CCCCDD",
    dayOff:    isDark ? "#1e1e2e"   : "#CCCCDD",
    cardHover: isDark ? "rgba(99,102,241,0.08)" : "rgba(99,102,241,0.06)",
    dayHover:  isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
    selBg:     isDark ? "rgba(99,102,241,0.15)"  : "rgba(99,102,241,0.12)",
    txnHover:  isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
    modalBg:   isDark ? "rgba(0,0,0,0.75)"       : "rgba(0,0,0,0.4)",
  };

  // Convert API transaction (date as string) into TransactionMap key format
  const toKey = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };

  // Auth headers with JWT token
  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token") || ""}`,
  });

  // Fetch ALL transactions once on app load
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}`, { headers: getAuthHeaders() });
      const txns: (Transaction & { date: string })[] = await res.json();
      const map: TransactionMap = {};
      txns.forEach(t => {
        const key = toKey(t.date);
        if (!map[key]) map[key] = [];
        map[key].push({ id: t.id, title: t.title, amount: t.amount, type: t.type, category: t.category, time: t.time.slice(0, 5) });
      });
      setData(map);
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch once on mount only
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);


  const txnKey      = (d: number, m: number, y: number) => `${y}-${m + 1}-${d}`;
  const selectedKey = txnKey(selected.day, selected.month, selected.year);
  const selectedTxns: Transaction[] = (data[selectedKey] || []).slice().sort((a, b) => a.time.localeCompare(b.time));

  const firstDay    = new Date(current.year, current.month, 1).getDay();
  const daysInMonth = new Date(current.year, current.month + 1, 0).getDate();
  const daysInPrev  = new Date(current.year, current.month, 0).getDate();

  const isToday    = (d: number) => d === today.getDate() && current.month === today.getMonth() && current.year === today.getFullYear();
  const isSelected = (d: number) => d === selected.day && current.month === selected.month && current.year === selected.year;
  const getDayTxns = (d: number): Transaction[] => data[txnKey(d, current.month, current.year)] || [];

  const cells: { day: number; type: string }[] = [];
  for (let i = 0; i < firstDay; i++) cells.push({ day: daysInPrev - firstDay + 1 + i, type: "prev" });
  for (let i = 1; i <= daysInMonth; i++) cells.push({ day: i, type: "curr" });
  const rem = 42 - cells.length;
  for (let i = 1; i <= rem; i++) cells.push({ day: i, type: "next" });

  const monthlyTxns  = Object.entries(data).filter(([k]) => { const [y,m] = k.split("-").map(Number); return y === current.year && m === current.month + 1; }).flatMap(([,t]) => t);
  const totalIncome  = monthlyTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthlyTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance      = totalIncome - totalExpense;

  const catBreakdown: Partial<Record<CategoryKey, number>> = {};
  monthlyTxns.filter(t => t.type === "expense").forEach(t => { catBreakdown[t.category] = (catBreakdown[t.category] || 0) + t.amount; });

  const getMonthSummary = (m: number, y: number) => {
    const txns = Object.entries(data).filter(([k]) => { const [ky,km] = k.split("-").map(Number); return ky === y && km === m + 1; }).flatMap(([,t]) => t);
    return { exp: txns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0), inc: txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0) };
  };

  const deleteTransaction = async (id: number) => {
    try {
      await fetch(`${API}/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      fetchAll();
    } catch (err) {
      console.error("Failed to delete transaction:", err);
    }
  };

  const openEdit = (txn: Transaction) => {
    setEditingTxn(txn);
    setForm({ title: txn.title, amount: String(txn.amount), type: txn.type, category: txn.category, time: txn.time });
    setShowModal(true);
  };

  const saveTransaction = async () => {
    if (!form.title.trim() || !form.amount) return;
    const dateStr = `${selected.year}-${String(selected.month + 1).padStart(2, "0")}-${String(selected.day).padStart(2, "0")}`;
    const body = { title: form.title, amount: parseFloat(form.amount), type: form.type, category: form.category, time: form.time, date: dateStr };
    try {
      if (editingTxn) {
        await fetch(`${API}/${editingTxn.id}`, { method: "PUT", headers: getAuthHeaders(), body: JSON.stringify(body) });
      } else {
        await fetch(API, { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(body) });
      }
      setForm({ title: "", amount: "", type: "expense", category: "Food & Drinks", time: "12:00" });
      setEditingTxn(null);
      setShowModal(false);
      fetchAll();
    } catch (err) {
      console.error("Failed to save transaction:", err);
    }
  };


  const years = getYearRange(yearBase);

  return (
    <div style={{ width:"100vw", height:"100vh", background:t.bg, display:"flex", flexDirection:"column", overflow:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'DM Sans',sans-serif; }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:${t.border3};border-radius:2px}
        .nav-btn{transition:all 0.2s;cursor:pointer;background:none;border:1px solid ${t.navBorder};color:${t.text3};border-radius:8px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:16px}
        .nav-btn:hover{border-color:#6366f1;color:#6366f1}
        .day-cell{transition:all 0.15s;cursor:pointer;border-radius:10px;border:1px solid transparent}
        .day-cell:hover{background:${t.dayHover}!important;border-color:${isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"}!important}
        .day-sel{background:${t.selBg}!important;border-color:rgba(99,102,241,0.4)!important}
        .grid-card{transition:all 0.18s;cursor:pointer;border-radius:18px;border:1px solid ${t.border2};background:${t.bg3};padding:22px;display:flex;flex-direction:column;gap:10px}
        .grid-card:hover{border-color:#6366f1;background:${t.cardHover};transform:translateY(-2px)}
        .grid-card.gactive{border-color:#6366f1;background:${t.selBg}}
        .txn-row{transition:background 0.15s;border-radius:10px;display:flex;align-items:center;gap:10px;padding:10px 8px}
        .txn-row:hover{background:${t.txnHover}}
        .del-btn{opacity:0;transition:opacity 0.15s;background:none;border:none;cursor:pointer;color:#FF6B6B;font-size:13px;padding:2px 6px;border-radius:4px;flex-shrink:0}
        .edit-btn{opacity:0;transition:opacity 0.15s;background:none;border:none;cursor:pointer;color:#6366f1;font-size:13px;padding:2px 6px;border-radius:4px;flex-shrink:0}
        .txn-row:hover .del-btn{opacity:1}
        .txn-row:hover .edit-btn{opacity:1}
        .modal-overlay{position:fixed;inset:0;background:${t.modalBg};display:flex;align-items:center;justify-content:center;z-index:100;backdrop-filter:blur(6px)}
        .modal{background:${t.bg3};border:1px solid ${t.border3};border-radius:18px;padding:28px;width:360px}
        .inp{background:${t.bg4};border:1px solid ${t.border3};border-radius:8px;color:${t.text};padding:10px 14px;font-size:13px;width:100%;font-family:inherit;outline:none;transition:border-color 0.2s}
        .inp:focus{border-color:#6366f1}
        select.inp option{background:${t.bg3}}
        .clickable-month{font-family:'Syne',sans-serif;font-weight:800;cursor:pointer;transition:color 0.15s;font-size:26px;color:${t.text};line-height:1}
        .clickable-month:hover{color:#a5b4fc}
        .clickable-year{font-size:11px;color:${t.text3};letter-spacing:3px;cursor:pointer;transition:color 0.15s;margin-top:4px;display:inline-block}
        .clickable-year:hover{color:#a5b4fc}
        .breadcrumb{display:flex;align-items:center;gap:8px;margin-bottom:14px;font-size:11px;color:${t.text3};letter-spacing:1px}
        .bc-link{cursor:pointer;transition:color 0.15s} .bc-link:hover{color:#a5b4fc}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.25s ease forwards}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        .fade-in{animation:fadeIn 0.25s ease forwards}
        @keyframes zoomOut{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:scale(1)}}
        .zoom-out{animation:zoomOut 0.2s ease forwards}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}
        .scale-in{animation:scaleIn 0.2s ease forwards}
      `}</style>

      {/* ── TOP BAR ── */}
      <div style={{ padding:"12px 24px", borderBottom:`1px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0, background:t.bg2 }}>
        <span style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:600, color:t.text, letterSpacing:"-0.5px" }}>See Your Money Flow Through Time</span>

        {/* Fixed-size right slot — never grows */}
        <div style={{ position:"relative", width:380, height:40, flexShrink:0 }}>

          {/* Current month totals — day view only, no hover */}
          {view === "day" && !hoverInfo && (
            <div className="fade-in" style={{ position:"absolute", right:0, top:"50%", transform:"translateY(-50%)", display:"flex", gap:28, alignItems:"center" }}>
              {([["Total Income", totalIncome, "#4ECDC4"],["Total Spent", totalExpense, "#FF6B6B"],["Balance", balance, balance >= 0 ? "#A8E6CF" : "#FF6B6B"]] as [string,number,string][]).map(([label,val,color]) => (
                <div key={label} style={{ textAlign:"right" }}>
                  <div style={{ fontSize:9, color:"#555", letterSpacing:"2px", marginBottom:2 }}>{label}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color }}>{val.toFixed(2)}</div>
                </div>
              ))}
            </div>
          )}

          {/* Hover info — shown on top, no label to avoid width shift */}
          {hoverInfo && (
            <div className="fade-in" style={{ position:"absolute", right:0, top:"50%", transform:"translateY(-50%)", display:"flex", gap:28, alignItems:"center" }}>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:9, color:"#555", letterSpacing:"2px", marginBottom:2 }}>Income</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:"#4ECDC4" }}>{hoverInfo.inc.toFixed(2)}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:9, color:"#555", letterSpacing:"2px", marginBottom:2 }}>Spent</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:"#FF6B6B" }}>{hoverInfo.exp.toFixed(2)}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:9, color:"#555", letterSpacing:"2px", marginBottom:2 }}>Balance</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color: hoverInfo.inc - hoverInfo.exp >= 0 ? "#A8E6CF" : "#FF6B6B" }}>{(hoverInfo.inc - hoverInfo.exp).toFixed(2)}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 300px", flex:1, overflow:"hidden" }}>

        {/* LEFT PANEL */}
        <div style={{ padding:"20px 24px", display:"flex", flexDirection:"column", overflow:"hidden" }}>

          {/* === DAY VIEW === */}
          {view === "day" && (
            <div className="fade-up" style={{ display:"flex", flexDirection:"column", flex:1, overflow:"hidden" }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
                <div>
                  <div className="clickable-month" onClick={() => setView("month")} title="Click to see all months" style={{ display: "block", maxWidth: "100%" }}>
                    {MONTHS[current.month]}
                  </div>
                  <div className="clickable-year" onClick={() => { setYearBase(current.year); setView("year"); }} title="Click to select year" style={{ display: "block", maxWidth: "100%" }}>
                    {current.year} ▾
                  </div>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <button className="nav-btn" onClick={() => setCurrent(c => c.month === 0 ? {month:11,year:c.year-1} : {...c,month:c.month-1})}>‹</button>
                  <button className="nav-btn" onClick={() => setCurrent(c => c.month === 11 ? {month:0,year:c.year+1} : {...c,month:c.month+1})}>›</button>
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", marginBottom:4 }}>
                {DAYS.map(d => <div key={d} style={{ textAlign:"center", fontSize:10, color:t.text4, letterSpacing:"2px", padding:"6px 0" }}>{d}</div>)}
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3, flex:1 }}>
                {cells.map((cell, i) => {
                  const txns  = cell.type === "curr" ? getDayTxns(cell.day) : [];
                  const spent = txns.filter(t2=>t2.type==="expense").reduce((s,t2)=>s+t2.amount,0);
                  const inc   = txns.filter(t2=>t2.type==="income").reduce((s,t2)=>s+t2.amount,0);
                  const sel   = cell.type === "curr" && isSelected(cell.day);
                  const tod   = cell.type === "curr" && isToday(cell.day);
                  const cats  = [...new Set(txns.map(t2=>t2.category))].slice(0,3) as CategoryKey[];
                  return (
                    <div key={i} className={`day-cell${sel ? " day-sel" : ""}`}
                      onClick={() => cell.type === "curr" && setSelected({ day:cell.day, month:current.month, year:current.year })}
                      style={{ padding:"5px 3px", display:"flex", flexDirection:"column", alignItems:"center", minHeight:70 }}
                    >
                      <div style={{ width:24, height:24, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background: tod ? "#6366f1" : "transparent", fontSize:11, fontWeight: tod ? 700 : 400, marginBottom:3, color: cell.type!=="curr" ? t.dayOff : tod ? "#fff" : sel ? "#a5b4fc" : t.text3 }}>
                        {cell.day}
                      </div>
                      {txns.length > 0 && <>
                        {spent > 0 && <div style={{ fontSize:15, color:"#FF6B6B", fontWeight:600, lineHeight:1.3 }}>-RM{spent.toFixed(0)}</div>}
                        {inc   > 0 && <div style={{ fontSize:15, color:"#4ECDC4", fontWeight:600, lineHeight:1.3 }}>+RM{inc.toFixed(0)}</div>}
                        <div style={{ fontSize:10, color:t.text2 }}>{txns.length} txn{txns.length > 1 ? "s" : ""}</div>
                        <div style={{ display:"flex", gap:1 }}>{cats.map(c => <span key={c} style={{ fontSize:8 }}>{CATEGORIES[c].icon}</span>)}</div>
                      </>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === MONTH VIEW === */}
          {view === "month" && (
            <div className="zoom-out" style={{ display:"flex", flexDirection:"column", flex:1 }}>
              <div className="breadcrumb">
                <span className="bc-link" onClick={() => { setYearBase(current.year); setView("year"); }}>← Years</span>
                <span style={{ color:"#222" }}>›</span>
                <span style={{ color:"#a5b4fc" }}>{current.year}</span>
              </div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:"min(26px, 95%)", fontWeight:800, color:"#fff", cursor:"pointer", lineHeight:1, maxWidth: "100%" }} onClick={() => { setYearBase(current.year); setView("year"); }}>
                  {current.year} <span style={{ fontSize:13, color:"#555", fontWeight:400 }}>— select a month</span>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <button className="nav-btn" onClick={() => setCurrent(c => ({...c, year:c.year-1}))}>‹</button>
                  <button className="nav-btn" onClick={() => setCurrent(c => ({...c, year:c.year+1}))}>›</button>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, flex:1, alignContent:"start" }}>
                {MONTHS_SHORT.map((m, idx) => {
                  const { exp, inc } = getMonthSummary(idx, current.year);
                  const isCurr = idx === today.getMonth() && current.year === today.getFullYear();
                  return (
                    <div key={m} className={`grid-card${idx === current.month ? " gactive" : ""}`}
                      onClick={() => { setCurrent(c => ({...c, month:idx})); setView("day"); }}
                      onMouseEnter={() => setHoverInfo({ label: `${m} ${current.year}`, exp, inc })}
                      onMouseLeave={() => setHoverInfo(null)}
                    >
                      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:22, color: isCurr ? "#a5b4fc" : t.text2 }}>{m}</div>
                      {exp > 0 && <div style={{ fontSize:13, color:"#FF6B6B" }}>-RM{exp.toFixed(0)}</div>}
                      {inc > 0 && <div style={{ fontSize:13, color:"#4ECDC4" }}>+RM{inc.toFixed(0)}</div>}
                      {exp === 0 && inc === 0 && <div style={{ fontSize:13, color:t.subtext }}>No data</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === YEAR VIEW === */}
          {view === "year" && (
            <div className="zoom-out" style={{ display:"flex", flexDirection:"column", flex:1 }}>
              <div className="breadcrumb">
                <span style={{ color:"#a5b4fc" }}>Select a Year</span>
              </div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:"min(26px, 95%)", fontWeight:800, color:"#fff", lineHeight:1 }}>
                  {years[0]} – {years[years.length-1]}
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <button className="nav-btn" onClick={() => setYearBase(y => y - 12)}>‹</button>
                  <button className="nav-btn" onClick={() => setYearBase(y => y + 12)}>›</button>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, flex:1, alignContent:"start" }}>
                {years.map(y => {
                  const yTxns = Object.entries(data).filter(([k])=>k.startsWith(`${y}-`)).flatMap(([,t])=>t);
                  const yExp  = yTxns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
                  const yInc  = yTxns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
                  const isCY  = y === today.getFullYear();
                  return (
                    <div key={y} className={`grid-card${y === current.year ? " gactive" : ""}`}
                      onClick={() => { setCurrent(c=>({...c, year:y})); setView("month"); }}
                      onMouseEnter={() => setHoverInfo({ label: `${y}`, exp: yExp, inc: yInc })}
                      onMouseLeave={() => setHoverInfo(null)}
                    >
                      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:28, color: isCY ? "#a5b4fc" : t.text2 }}>{y}</div>
                      {yExp > 0 && <div style={{ fontSize:13, color:"#FF6B6B" }}>-RM{yExp.toFixed(0)}</div>}
                      {yInc > 0 && <div style={{ fontSize:13, color:"#4ECDC4" }}>+RM{yInc.toFixed(0)}</div>}
                      {yExp === 0 && yInc === 0 && <div style={{ fontSize:13, color:t.subtext }}>No data</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR */}
        <div style={{ borderLeft:`1px solid ${t.border}`, display:"flex", flexDirection:"column", overflow:"hidden", background:t.bg2 }}>
          <div style={{ padding:"20px 20px 14px", borderBottom:`1px solid ${t.border}`, flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
              <div>
                <div style={{ fontSize:9, color:t.text4, letterSpacing:"3px", marginBottom:3 }}>SELECTED</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:t.text, lineHeight:1 }}>
                  {selected.day} <span style={{ fontSize:13, color:t.text3, fontWeight:400 }}>{MONTHS[selected.month]}</span>
                </div>
              </div>
              <button onClick={() => setShowModal(true)} style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:10, color:"#fff", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:12, padding:"8px 14px", cursor:"pointer" }}>+ Add</button>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              {([["Spent", selectedTxns.filter(t2=>t2.type==="expense").reduce((s,t2)=>s+t2.amount,0), "#FF6B6B"],["Income", selectedTxns.filter(t2=>t2.type==="income").reduce((s,t2)=>s+t2.amount,0), "#4ECDC4"]] as [string,number,string][]).map(([l,v,c]) => (
                <div key={l} style={{ flex:1, background:t.bg3, borderRadius:10, padding:"10px 12px" }}>
                  <div style={{ fontSize:9, color:t.text4, marginBottom:3 }}>{l}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700, color:c }}>RM {v.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ flex:1, overflowY:"auto", padding:"14px 16px" }}>
            <div style={{ fontSize:9, color:t.subtext, letterSpacing:"3px", marginBottom:10 }}>TRANSACTIONS — {selectedTxns.length}</div>
            {loading ? (
              <div style={{ textAlign:"center", paddingTop:28, color:t.text3, fontSize:12 }}>Loading...</div>
            ) : selectedTxns.length === 0 ? (
              <div style={{ textAlign:"center", paddingTop:28, color:t.text4, fontSize:12 }}>
                <div style={{ fontSize:26, marginBottom:8 }}>🪙</div>
                No transactions yet<br /><span style={{ fontSize:10 }}>Tap + Add to record one</span>
              </div>
            ) : (
              <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:2 }}>
                {selectedTxns.map(txn => (
                  <div key={txn.id} className="txn-row">
                    <div style={{ width:32, height:32, borderRadius:9, background:t.bg3, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0 }}>{CATEGORIES[txn.category].icon}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:12, color:t.text2, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{txn.title}</div>
                      <div style={{ fontSize:10, color:t.subtext, marginTop:1 }}>{txn.category} · {txn.time}</div>
                    </div>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:700, color: txn.type==="income" ? "#4ECDC4" : "#FF6B6B", flexShrink:0 }}>
                      {txn.type==="income" ? "+" : "-"}RM {txn.amount.toFixed(2)}
                    </div>
                    <button className="edit-btn" onClick={() => openEdit(txn)}>✎</button>
                    <button className="del-btn" onClick={() => deleteTransaction(txn.id)}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ padding:"14px 16px", borderTop:`1px solid ${t.border}`, flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
              <div style={{ fontSize:9, color:t.subtext, letterSpacing:"3px" }}>MONTHLY BREAKDOWN</div>
              <div style={{ position:"relative" }} ref={settingsRef}>
                <button onClick={() => setShowSettings(s => !s)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:16, color:t.text3, padding:"2px 4px", lineHeight:1, transition:"color 0.2s", opacity: showSettings ? 1 : 0.6 }}>
                  ⚙️
                </button>
                {showSettings && (
                  <div className="scale-in" style={{ position:"absolute", bottom:28, right:0, background:t.bg3, border:`1px solid ${t.border3}`, borderRadius:12, padding:"14px 16px", width:190, boxShadow:"0 8px 32px rgba(0,0,0,0.25)", zIndex:200 }}>
                    <div style={{ fontSize:9, color:t.subtext, letterSpacing:"2px", marginBottom:12 }}>APPEARANCE</div>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
                      <span style={{ fontSize:12, color:t.text2 }}>{isDark ? "🌙 Dark Mode" : "☀️ Light Mode"}</span>
                      {/* Toggle switch */}
                      <div onClick={() => setIsDark(d => !d)} style={{ width:40, height:22, borderRadius:11, background: isDark ? "#6366f1" : t.border3, cursor:"pointer", position:"relative", transition:"background 0.25s", flexShrink:0 }}>
                        <div style={{ position:"absolute", top:3, left: isDark ? 21 : 3, width:16, height:16, borderRadius:"50%", background:"#fff", transition:"left 0.25s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }} />
                      </div>
                    </div>
                    <div style={{ borderTop:`1px solid ${t.border3}`, paddingTop:12 }}>
                      <div style={{ fontSize:9, color:t.subtext, letterSpacing:"2px", marginBottom:10 }}>ACCOUNT</div>
                      <button onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("userName"); setShowSettings(false); onSignOut(); }} style={{ width:"100%", padding:"8px 12px", borderRadius:8, border:`1px solid rgba(255,107,107,0.3)`, background:"rgba(255,107,107,0.08)", color:"#FF6B6B", cursor:"pointer", fontSize:12, fontFamily:"'DM Sans',sans-serif", fontWeight:500, textAlign:"left", transition:"all 0.15s" }}>
                        🚪 Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {(Object.keys(catBreakdown) as CategoryKey[])
                .sort((a,b) => (catBreakdown[b]||0)-(catBreakdown[a]||0)).slice(0,4)
                .map(cat => {
                  const pct = totalExpense > 0 ? Math.round(((catBreakdown[cat]||0)/totalExpense)*100) : 0;
                  return (
                    <div key={cat}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                        <span style={{ fontSize:11, color:t.text3 }}>{CATEGORIES[cat].icon} {cat}</span>
                        <span style={{ fontSize:11, color:t.text3, fontWeight:600 }}>RM {(catBreakdown[cat]||0).toFixed(0)}</span>
                      </div>
                      <div style={{ height:3, background:t.border2, borderRadius:2, overflow:"hidden" }}>
                        <div style={{ width:`${pct}%`, height:"100%", background:CATEGORIES[cat].color, borderRadius:2, transition:"width 0.5s ease" }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingTxn(null); setForm({ title:"", amount:"", type:"expense", category:"Food & Drinks", time:"12:00" }); }}>
          <div className="modal scale-in" onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:17, fontWeight:800, color:t.text, marginBottom:18 }}>
              {editingTxn ? "Edit Transaction" : "New Transaction"}
              <div style={{ fontSize:11, color:t.subtext, fontWeight:400, marginTop:3 }}>{selected.day} {MONTHS[selected.month]} {selected.year}</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              <div style={{ display:"flex", background:t.bg4, borderRadius:10, padding:4, gap:4 }}>
                {(["expense","income"] as const).map(tp => (
                  <button key={tp} onClick={() => setForm(f=>({...f,type:tp}))} style={{ flex:1, padding:"8px", borderRadius:7, border:"none", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600, fontSize:12, transition:"all 0.2s", background: form.type===tp ? (tp==="expense" ? "#FF6B6B" : "#4ECDC4") : "transparent", color: form.type===tp ? "#000" : t.text3 }}>
                    {tp==="expense" ? "💸 Expense" : "💰 Income"}
                  </button>
                ))}
              </div>
              <input className="inp" placeholder="Title (e.g. Lunch, Grab)" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
              <input className="inp" type="number" min="0" step="0.01" placeholder="Amount (RM)" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} />
              <select className="inp" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value as CategoryKey}))}>
                {(Object.keys(CATEGORIES) as CategoryKey[]).map(c => <option key={c} value={c}>{CATEGORIES[c].icon} {c}</option>)}
              </select>
              <input className="inp" type="time" value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))} />
              <div style={{ display:"flex", gap:10, marginTop:6 }}>
                <button onClick={() => { setShowModal(false); setEditingTxn(null); setForm({ title:"", amount:"", type:"expense", category:"Food & Drinks", time:"12:00" }); }} style={{ flex:1, padding:"11px", borderRadius:10, border:`1px solid ${t.border3}`, background:"transparent", color:t.text3, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:13 }}>Cancel</button>
                <button onClick={saveTransaction} style={{ flex:2, padding:"11px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", cursor:"pointer", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13 }}>{editingTxn ? "Update" : "Save"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}