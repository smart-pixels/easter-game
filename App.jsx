import { useState, useEffect, useCallback, useRef } from "react";

const CFG = {
  ROWS: 8, COLS: 8, TYPES: 7, MOVES: 30,
  TARGET: 4000, PTS: 60, MULT: 1.5, MAX_LIVES: 5,
};

function EasterEggSVG({ size = 32 }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 60 75" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }}>
      <defs>
        <linearGradient id="eg1" x1="10" y1="8" x2="50" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F48FB1" />
          <stop offset="100%" stopColor="#C2185B" />
        </linearGradient>
      </defs>
      <path d="M30 4 C14 4 8 22 8 38 C8 56 18 70 30 70 C42 70 52 56 52 38 C52 22 46 4 30 4Z" fill="url(#eg1)" />
      <path d="M9.5 34 Q30 27 50.5 34 Q30 41 9.5 34Z" fill="#FFD93D" />
      <path d="M9 42 Q30 36 51 42 Q30 48 9 42Z" fill="#6BCB77" />
      <circle cx="20" cy="22" r="4" fill="#A78BFA" />
      <circle cx="40" cy="22" r="4" fill="#4DC9F6" />
      <circle cx="30" cy="14" r="3.5" fill="#FFD93D" />
      <circle cx="18" cy="54" r="3.5" fill="#4DC9F6" />
      <circle cx="42" cy="54" r="3.5" fill="#A78BFA" />
    </svg>
  );
}

// Easter basket: woven body, handle arc, eggs + grass peeking out the top
function EasterBasketSVG({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }}>
      <defs>
        <linearGradient id="basketBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D4A04A" />
          <stop offset="100%" stopColor="#8B5E10" />
        </linearGradient>
        <linearGradient id="basketRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8B86D" />
          <stop offset="100%" stopColor="#C17F24" />
        </linearGradient>
        <linearGradient id="handleGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C17F24" />
          <stop offset="50%" stopColor="#E8B86D" />
          <stop offset="100%" stopColor="#C17F24" />
        </linearGradient>
      </defs>

      {/* ── Handle ── */}
      <path d="M20 30 Q20 8 32 8 Q44 8 44 30" stroke="url(#handleGrad)" strokeWidth="4.5" strokeLinecap="round" fill="none" />

      {/* ── Basket body ── */}
      <path d="M8 34 Q8 58 32 58 Q56 58 56 34 Z" fill="url(#basketBody)" />

      {/* Weave lines — horizontal */}
      {[38, 43, 48, 53].map(y => (
        <path key={y} d={`M10 ${y} Q32 ${y-3} 54 ${y}`} stroke="#8B5E10" strokeWidth="1" opacity="0.5" />
      ))}
      {/* Weave lines — vertical */}
      {[15, 21, 27, 33, 39, 45].map(x => (
        <line key={x} x1={x} y1="34" x2={x} y2="57" stroke="#8B5E10" strokeWidth="1" opacity="0.4" />
      ))}

      {/* ── Rim ── */}
      <rect x="6" y="31" width="52" height="7" rx="3.5" fill="url(#basketRim)" />

      {/* ── Grass peeking out ── */}
      <path d="M14 33 Q16 24 18 28 Q19 22 21 27 Q22 20 24 26" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M26 33 Q28 23 30 28 Q31 21 33 27 Q34 22 36 27" stroke="#66BB6A" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M38 33 Q40 24 42 28 Q43 22 45 27 Q46 20 48 26" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* ── Mini eggs in basket ── */}
      {/* Pink egg */}
      <ellipse cx="23" cy="30" rx="5" ry="6.5" fill="#FF8BBD" />
      <path d="M18.2 30 Q23 27 27.8 30" stroke="#FFD93D" strokeWidth="1.2" fill="none" />
      {/* Blue egg */}
      <ellipse cx="32" cy="28" rx="5" ry="6.5" fill="#4DC9F6" />
      <path d="M27.2 28 Q32 25 36.8 28" stroke="#A78BFA" strokeWidth="1.2" fill="none" />
      {/* Yellow egg */}
      <ellipse cx="41" cy="30" rx="5" ry="6.5" fill="#FFD93D" />
      <path d="M36.2 30 Q41 27 45.8 30" stroke="#6BCB77" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

const PIECES = [
  { bg: "#FFCCE0", label: "Bunny",   cb: "BN", emoji: "🐰" },
  { bg: "#FFF4B0", label: "Chick",   cb: "CK", emoji: "🐣" },
  { bg: "#E8D0F7", label: "Egg",     cb: "EG", svg: EasterEggSVG },
  { bg: "#B8F0F4", label: "Flower",  cb: "FL", emoji: "🌸" },
  { bg: "#FFE0C0", label: "Carrot",  cb: "CR", emoji: "🥕" },
  { bg: "#FFF0C0", label: "Basket",  cb: "BK", svg: EasterBasketSVG },
  { bg: "#FFD0CC", label: "Choc",    cb: "CH", emoji: "🍫" },
];

const SP = { NONE: 0, STRH: 1, STRV: 2, WRAP: 3, BOMB: 4 };
const rnd = n => Math.floor(Math.random() * n);
const key = (r, c) => `${r}-${c}`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const mkCandy = (t = null) => ({ type: t ?? rnd(CFG.TYPES), sp: SP.NONE, id: Math.random() });
const cloneB = b => b.map(row => row.map(c => c ? { ...c } : null));

function initBoard() {
  const b = Array.from({ length: CFG.ROWS }, () => Array.from({ length: CFG.COLS }, () => mkCandy()));
  for (let r = 0; r < CFG.ROWS; r++) for (let c = 0; c < CFG.COLS; c++) {
    const used = new Set();
    if (r >= 2 && b[r-1][c]?.type === b[r-2][c]?.type) used.add(b[r-1][c].type);
    if (c >= 2 && b[r][c-1]?.type === b[r][c-2]?.type) used.add(b[r][c-1].type);
    let t = rnd(CFG.TYPES), tries = 0;
    while (used.has(t) && tries < 20) { t = rnd(CFG.TYPES); tries++; }
    b[r][c].type = t;
  }
  return b;
}

function getMatches(b) {
  const m = new Set();
  for (let r = 0; r < CFG.ROWS; r++) {
    let run = 1;
    for (let c = 1; c <= CFG.COLS; c++) {
      const same = c < CFG.COLS && b[r][c]?.type === b[r][c-1]?.type && b[r][c]?.type !== undefined;
      if (same) run++;
      else { if (run >= 3) for (let k = c - run; k < c; k++) m.add(key(r, k)); run = 1; }
    }
  }
  for (let c = 0; c < CFG.COLS; c++) {
    let run = 1;
    for (let r = 1; r <= CFG.ROWS; r++) {
      const same = r < CFG.ROWS && b[r][c]?.type === b[r-1][c]?.type && b[r][c]?.type !== undefined;
      if (same) run++;
      else { if (run >= 3) for (let k = r - run; k < r; k++) m.add(key(k, c)); run = 1; }
    }
  }
  return m;
}

function gravity(b) {
  const nb = cloneB(b);
  for (let c = 0; c < CFG.COLS; c++) {
    let wr = CFG.ROWS - 1;
    for (let r = CFG.ROWS - 1; r >= 0; r--) {
      if (nb[r][c] !== null) { nb[wr][c] = nb[r][c]; if (wr !== r) nb[r][c] = null; wr--; }
    }
    while (wr >= 0) { nb[wr][c] = mkCandy(); wr--; }
  }
  return nb;
}

function hasMoves(b) {
  for (let r = 0; r < CFG.ROWS; r++) for (let c = 0; c < CFG.COLS; c++) {
    const test = (r1, c1, r2, c2) => { const t = cloneB(b); [t[r1][c1], t[r2][c2]] = [t[r2][c2], t[r1][c1]]; return getMatches(t).size > 0; };
    if (c + 1 < CFG.COLS && test(r, c, r, c + 1)) return true;
    if (r + 1 < CFG.ROWS && test(r, c, r + 1, c)) return true;
  }
  return false;
}

function explode(b, r, c, rem) {
  const candy = b[r][c]; if (!candy) return;
  if (candy.sp === SP.STRH) for (let cc = 0; cc < CFG.COLS; cc++) rem.add(key(r, cc));
  else if (candy.sp === SP.STRV) for (let rr = 0; rr < CFG.ROWS; rr++) rem.add(key(rr, c));
  else if (candy.sp === SP.WRAP)
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < CFG.ROWS && nc >= 0 && nc < CFG.COLS) rem.add(key(nr, nc));
    }
}

function SBox({ label, val, color }) {
  return (
    <div style={{ flex: 1, background: "rgba(255,255,255,0.6)", borderRadius: 12, padding: "6px 4px", textAlign: "center" }}>
      <div style={{ color: "rgba(120,50,140,0.55)", fontSize: 8, letterSpacing: 1.5, marginBottom: 2, fontWeight: 800, textTransform: "uppercase" }}>{label}</div>
      <div style={{ color, fontSize: 14, fontWeight: 900 }}>{val}</div>
    </div>
  );
}

function PieceIcon({ p, size = 34, isBomb = false, cbMode = false }) {
  if (cbMode) return <span style={{ fontSize: 11, fontWeight: 900, color: "rgba(80,30,100,0.8)" }}>{p.cb}</span>;
  if (isBomb) return <span style={{ fontSize: 28, lineHeight: 1 }}>🌈</span>;
  if (p.svg) { const C = p.svg; return <C size={size} />; }
  return <span style={{ fontSize: size, lineHeight: 1, display: "block" }}>{p.emoji}</span>;
}

export default function EasterBasketMatch() {
  const [board, setBoard] = useState(() => initBoard());
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(CFG.MOVES);
  const [lives, setLives] = useState(CFG.MAX_LIVES);
  const [phase, setPhase] = useState("idle");
  const [lit, setLit] = useState(new Set());
  const [cbMode, setCbMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [level, setLevel] = useState(1);
  const [levelUp, setLevelUp] = useState(false);
  const busy = useRef(false);
  const sc = useRef(0);

  const cascade = useCallback(async (b, chain = 0) => {
    const m = getMatches(b);
    if (m.size === 0) {
      if (!hasMoves(b)) {
        setToast("Reshuffling 🌸");
        await wait(700);
        setBoard(initBoard());
        setToast(null);
      }
      busy.current = false;
      setPhase("idle");
      return;
    }
    setLit(m);
    await wait(360);
    const mult = Math.pow(CFG.MULT, chain);
    const pts = Math.round(m.size * CFG.PTS * mult);
    sc.current += pts;
    setScore(sc.current);
    if (chain > 0) {
      setToast(`${chain + 1}x Combo! +${pts} 🐣`);
      setTimeout(() => setToast(null), 900);
    }
    const nb = cloneB(b);
    const rem = new Set(m);
    m.forEach(k => {
      const [r, c] = k.split("-").map(Number);
      const cell = nb[r][c];
      if (cell?.sp && cell.sp !== SP.NONE) explode(nb, r, c, rem);
    });
    const place = [];
    for (let r = 0; r < CFG.ROWS; r++) {
      let run = [], pt = null;
      for (let c = 0; c <= CFG.COLS; c++) {
        const k = key(r, c);
        if (c < CFG.COLS && m.has(k) && (pt === null || b[r][c]?.type === pt)) {
          run.push([r, c]); pt = b[r][c]?.type;
        } else {
          if (run.length >= 4) {
            const [pr, pc] = run[Math.floor(run.length / 2)];
            place.push({ r: pr, c: pc, sp: run.length >= 5 ? SP.BOMB : SP.STRH, type: b[pr][pc]?.type });
          }
          run = c < CFG.COLS && m.has(k) ? [[r, c]] : [];
          pt = c < CFG.COLS && m.has(k) ? b[r][c]?.type : null;
        }
      }
    }
    rem.forEach(k => { const [r, c] = k.split("-").map(Number); if (nb[r]?.[c]) nb[r][c] = null; });
    place.forEach(({ r, c, sp, type }) => { if (type != null) nb[r][c] = { type, sp, id: Math.random() }; });
    setLit(new Set());
    const g = gravity(nb);
    setBoard(g);
    await wait(280);
    await cascade(g, chain + 1);
  }, []);

  const swap = useCallback(async (r1, c1, r2, c2) => {
    if (busy.current) return;
    const b = cloneB(board);
    const a = b[r1][c1], bv = b[r2][c2];
    if (a?.sp === SP.BOMB && bv?.sp === SP.BOMB) {
      busy.current = true; setPhase("animating"); setToast("🌈 BOARD CLEAR!");
      const cl = cloneB(b);
      for (let r = 0; r < CFG.ROWS; r++) for (let c = 0; c < CFG.COLS; c++) cl[r][c] = null;
      sc.current += CFG.ROWS * CFG.COLS * CFG.PTS; setScore(sc.current);
      await wait(600); setToast(null);
      const f = gravity(cl); setBoard(f); setMoves(m => m - 1);
      await wait(280); await cascade(f); return;
    }
    if (a?.sp === SP.BOMB || bv?.sp === SP.BOMB) {
      const tt = a?.sp === SP.BOMB ? bv?.type : a?.type;
      if (tt != null) {
        busy.current = true; setPhase("animating");
        [b[r1][c1], b[r2][c2]] = [b[r2][c2], b[r1][c1]]; setBoard(cloneB(b)); await wait(180);
        for (let r = 0; r < CFG.ROWS; r++) for (let c = 0; c < CFG.COLS; c++) if (b[r][c]?.type === tt) b[r][c] = null;
        sc.current += Math.round(CFG.ROWS * CFG.COLS * CFG.PTS * 0.6); setScore(sc.current);
        const f = gravity(b); setBoard(f); setMoves(m => m - 1);
        await wait(280); await cascade(f); return;
      }
    }
    [b[r1][c1], b[r2][c2]] = [b[r2][c2], b[r1][c1]];
    if (getMatches(b).size === 0) {
      setLit(new Set([key(r1, c1), key(r2, c2)]));
      setTimeout(() => setLit(new Set()), 400);
      return;
    }
    busy.current = true; setPhase("animating");
    setBoard(cloneB(b)); setMoves(m => m - 1);
    await wait(180);
    await cascade(b);
  }, [board, cascade]);

  const click = useCallback((r, c) => {
    if (phase !== "idle" || moves <= 0) return;
    if (!sel) { setSel([r, c]); return; }
    const [sr, sc2] = sel;
    if (sr === r && sc2 === c) { setSel(null); return; }
    const adj = (Math.abs(sr - r) === 1 && sc2 === c) || (Math.abs(sc2 - c) === 1 && sr === r);
    if (!adj) { setSel([r, c]); return; }
    setSel(null);
    swap(sr, sc2, r, c);
  }, [phase, sel, moves, swap]);

  useEffect(() => {
    if (phase !== "idle") return;
    if (score >= CFG.TARGET * level) {
      setLevelUp(true);
      setTimeout(() => {
        setLevelUp(false); setLevel(l => l + 1);
        setMoves(CFG.MOVES); setBoard(initBoard());
        sc.current = 0; setScore(0);
      }, 2200);
    } else if (moves <= 0) {
      setPhase("gameover");
      setLives(l => Math.max(0, l - 1));
    }
  }, [score, moves, phase, level]);

  const restart = () => {
    sc.current = 0;
    setBoard(initBoard()); setScore(0); setMoves(CFG.MOVES);
    setPhase("idle"); setSel(null); setLit(new Set());
    busy.current = false;
  };

  const target = CFG.TARGET * level;
  const prog = Math.min(1, score / target);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #fce4ec 0%, #f8bbd0 20%, #e1bee7 50%, #b3e5fc 80%, #dcedc8 100%)",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "12px 6px", fontFamily: "'Trebuchet MS', Georgia, sans-serif",
      userSelect: "none", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "fixed", top: -60, left: -60, width: 280, height: 280, borderRadius: "50%", background: "rgba(255,182,193,0.45)", filter: "blur(60px)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -80, right: -60, width: 320, height: 320, borderRadius: "50%", background: "rgba(179,229,252,0.45)", filter: "blur(70px)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", top: "40%", right: -50, width: 200, height: 200, borderRadius: "50%", background: "rgba(220,196,240,0.4)", filter: "blur(50px)", pointerEvents: "none" }} />

      <div style={{ fontSize: 20, letterSpacing: 6, marginBottom: 4, opacity: 0.65 }}>🌷🌼🌸🌼🌷</div>
      <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 2, marginBottom: 10, background: "linear-gradient(90deg, #e91e8c, #9c27b0, #3f51b5)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
        🐣 EASTER MATCH 🐰
      </div>

      <div style={{ width: "100%", maxWidth: 440, marginBottom: 9 }}>
        <div style={{ display: "flex", gap: 5, marginBottom: 7 }}>
          <SBox label="Level" val={level} color="#9c27b0" />
          <SBox label="Score" val={score.toLocaleString()} color="#e91e8c" />
          <SBox label="Moves" val={moves} color={moves <= 5 ? "#e53935" : "#2e7d32"} />
          <SBox label="Lives" val={"❤️".repeat(Math.max(0, lives)) || "💀"} color="#e91e8c" />
        </div>
        <div style={{ background: "rgba(255,255,255,0.5)", borderRadius: 12, height: 14, overflow: "hidden" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: "linear-gradient(90deg,#f06292,#ba68c8,#7986cb)", borderRadius: 12, transition: "width 0.4s ease" }} />
        </div>
        <div style={{ color: "rgba(100,40,120,0.5)", fontSize: 10, textAlign: "right", marginTop: 2 }}>{score.toLocaleString()} / {target.toLocaleString()}</div>
      </div>

      {toast && (
        <div style={{ position: "fixed", top: "14%", left: "50%", transform: "translateX(-50%)", background: "linear-gradient(135deg,#f48fb1,#ce93d8)", color: "#fff", fontWeight: 900, fontSize: 17, padding: "11px 28px", borderRadius: 32, zIndex: 100, boxShadow: "0 6px 24px rgba(200,100,200,0.4)", whiteSpace: "nowrap", pointerEvents: "none" }}>
          {toast}
        </div>
      )}

      {levelUp && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(240,210,255,0.88)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(8px)" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 80 }}>🐣</div>
            <div style={{ fontSize: 42, fontWeight: 900, background: "linear-gradient(90deg,#e91e8c,#9c27b0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>LEVEL UP!</div>
            <div style={{ fontSize: 26, color: "#7b1fa2", marginTop: 8 }}>🌷 Level {level + 1} 🌷</div>
          </div>
        </div>
      )}

      <div style={{ background: "rgba(255,255,255,0.3)", borderRadius: 20, padding: 6, boxShadow: "0 4px 24px rgba(160,80,200,0.12)" }}>
        {board.map((row, r) => (
          <div key={r} style={{ display: "flex", gap: 4, marginBottom: r < CFG.ROWS - 1 ? 4 : 0 }}>
            {row.map((candy, c) => {
              const k = key(r, c);
              const isSel = sel && sel[0] === r && sel[1] === c;
              const isLit = lit.has(k);
              const p = candy ? PIECES[candy.type] : null;
              const isBomb = candy?.sp === SP.BOMB;
              let badge = null;
              if (candy?.sp === SP.STRH) badge = "✨";
              else if (candy?.sp === SP.STRV) badge = "💫";
              else if (candy?.sp === SP.WRAP) badge = "⭐";
              const tileBg = p ? (isBomb ? "conic-gradient(#FFCCE0,#FFF4B0,#C0F0E0,#FFF0C0,#E8D0F7,#FFE0C0,#FFD0CC)" : p.bg) : "rgba(255,255,255,0.4)";
              return (
                <div key={candy?.id ?? k} onClick={() => click(r, c)} style={{
                  width: 52, height: 52, borderRadius: 12,
                  background: tileBg, border: "none",
                  outline: isSel ? "3px solid #9c27b0" : isLit ? "3px solid #f9a825" : "none",
                  outlineOffset: "-2px",
                  cursor: phase === "idle" ? "pointer" : "default",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transform: isSel ? "scale(1.14) translateY(-2px)" : isLit ? "scale(0.88)" : "scale(1)",
                  transition: "transform 0.14s cubic-bezier(.34,1.56,.64,1), opacity 0.15s",
                  opacity: isLit ? 0.7 : 1,
                  position: "relative", overflow: "hidden",
                }}>
                  {candy && <>
                    <PieceIcon p={p} size={34} isBomb={isBomb} cbMode={cbMode} />
                    {badge && <div style={{ position: "absolute", bottom: 2, right: 2, fontSize: 10, lineHeight: 1, zIndex: 3, opacity: 0.85 }}>{badge}</div>}
                  </>}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        {[["✨","Row"],["💫","Col"],["⭐","Wrap"],["🌈","Bomb"]].map(([s,l]) => (
          <span key={l} style={{ color: "rgba(100,40,120,0.55)", fontSize: 11 }}>{s} {l}</span>
        ))}
      </div>

      <div style={{ marginTop: 8, display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "center", maxWidth: 440 }}>
        {PIECES.map(p => (
          <div key={p.label} style={{ background: "rgba(255,255,255,0.6)", borderRadius: 10, padding: "4px 9px", fontSize: 12, color: "rgba(80,30,100,0.75)", display: "flex", alignItems: "center", gap: 4 }}>
            {p.svg ? (() => { const C = p.svg; return <C size={20} />; })() : <span style={{ fontSize: 18 }}>{p.emoji}</span>}
            {p.label}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button onClick={restart} style={{ background: "linear-gradient(135deg,#f06292,#ba68c8)", color: "#fff", border: "none", borderRadius: 14, padding: "10px 24px", fontSize: 14, fontWeight: 900, cursor: "pointer", boxShadow: "0 3px 12px rgba(186,104,200,0.35)", letterSpacing: 1 }}>🐣 New Game</button>
        <button onClick={() => setCbMode(v => !v)} style={{ background: "rgba(255,255,255,0.6)", border: "none", borderRadius: 14, padding: "10px 16px", fontSize: 12, color: "rgba(100,40,120,0.8)", cursor: "pointer" }}>👁 {cbMode ? "CB ON" : "CB OFF"}</button>
      </div>

      <div style={{ fontSize: 18, letterSpacing: 6, marginTop: 10, opacity: 0.55 }}>🌼🐰🌷🧺🌼</div>

      {phase === "gameover" && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(240,210,255,0.88)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300, backdropFilter: "blur(10px)" }}>
          <div style={{ background: "linear-gradient(135deg,#fce4ec,#f3e5f5)", borderRadius: 28, padding: "40px 50px", textAlign: "center", boxShadow: "0 16px 48px rgba(160,80,200,0.2)" }}>
            <div style={{ fontSize: 64, marginBottom: 8 }}>🐰</div>
            <div style={{ fontSize: 28, fontWeight: 900, background: "linear-gradient(90deg,#e91e8c,#9c27b0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 4 }}>Out of Moves!</div>
            <div style={{ color: "rgba(100,40,120,0.85)", marginBottom: 4, fontSize: 16 }}>Score: {score.toLocaleString()}</div>
            <div style={{ color: "rgba(120,60,140,0.6)", fontSize: 13, marginBottom: 24 }}>{lives > 0 ? `${lives} ❤️ remaining` : "No lives left!"}</div>
            {lives > 0 && <button onClick={restart} style={{ display: "block", width: "100%", background: "linear-gradient(135deg,#f06292,#ba68c8)", color: "#fff", border: "none", borderRadius: 14, padding: "14px 0", fontSize: 16, fontWeight: 900, cursor: "pointer", marginBottom: 10, boxShadow: "0 3px 14px rgba(186,104,200,0.4)" }}>Try Again 🐣</button>}
            <button onClick={() => { setLevel(1); setLives(CFG.MAX_LIVES); restart(); }} style={{ display: "block", width: "100%", background: "rgba(200,140,220,0.2)", color: "#7b1fa2", border: "none", borderRadius: 14, padding: "12px 0", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>New Game 🌷</button>
          </div>
        </div>
      )}
    </div>
  );
}
