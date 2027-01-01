const { useState, useMemo, useEffect, useLayoutEffect, useRef } = React;
const R = window.Recharts;
const FM = window.Motion || window.FramerMotion || {};
const motion = FM.motion || new Proxy({}, { get: (_, tag) => React.forwardRef(({ initial, animate, exit, transition, whileTap, layout, layoutId, variants, ...p }, ref) => React.createElement(tag, { ...p, ref })) });
const AnimatePresence = FM.AnimatePresence || (({ children }) => children);
const useMotionValue = FM.useMotionValue || ((v) => ({ get: () => v, set() {
} }));
const useTransform = FM.useTransform || (() => 0);
const useDragControls = FM.useDragControls || (() => ({ start() {
} }));
const animateMV = FM.animate || ((mv, to, o = {}) => {
  mv.set(to);
  o.onComplete && o.onComplete();
});
const CATS = {
  Food: { type: "out", color: "#f97316", icon: "fork" },
  Rent: { type: "out", color: "#a78bfa", icon: "home" },
  Transport: { type: "out", color: "#38bdf8", icon: "car" },
  Shopping: { type: "out", color: "#f472b6", icon: "bag" },
  Bills: { type: "out", color: "#facc15", icon: "bolt" },
  Entertainment: { type: "out", color: "#fb7185", icon: "film" },
  Health: { type: "out", color: "#2dd4bf", icon: "heart" },
  Other: { type: "out", color: "#94a3b8", icon: "dots" },
  Salary: { type: "in", color: "#22c55e", icon: "wallet" },
  Freelance: { type: "in", color: "#4ade80", icon: "laptop" },
  Investments: { type: "in", color: "#34d399", icon: "trend" },
  Gift: { type: "in", color: "#86efac", icon: "gift" }
};
const OUT_CATS = Object.keys(CATS).filter((k) => CATS[k].type === "out");
const IN_CATS = Object.keys(CATS).filter((k) => CATS[k].type === "in");
const KEY = "paisa.v1";
const P = {
  fork: "M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M17 3c-2 1.5-3 4-3 7h3v11",
  home: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  car: "M5 16l1.5-6h11L19 16M4 16h16v3H4zM7 19v2M17 19v2",
  bag: "M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  film: "M4 5h16v14H4zM8 5v14M16 5v14M4 10h4M16 10h4M4 14h4M16 14h4",
  heart: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  wallet: "M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16 14h2",
  laptop: "M5 6h14v9H5zM2 19h20",
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0",
  plus: "M12 5v14M5 12h14",
  down: "M7 7l10 10M17 9v8H9",
  up: "M7 17L17 7M9 7h8v8",
  home2: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  calc: "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  chart: "M5 20V10M12 20V4M19 20v-7",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  check: "M5 12.5l4.5 4.5L19 7",
  undo: "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  chev: "M6 9l6 6 6-6",
  edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.7a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.7a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z",
  back: "M4 12h16M4 12l5-5M4 12l5 5M16 6l4 6-4 6",
  close: "M6 6l12 12M18 6L6 18"
};
const Icon = ({ name, size = 20, stroke = 1.8, className = "" }) => /* @__PURE__ */ React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round", className, "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: P[name] }));
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const todayIso = () => iso(/* @__PURE__ */ new Date());
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const prettyDate = (s) => {
  const d = parse(s);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
};
const CREATOR = "Tishant Sharma";
const WEB_URL = "https://pocketmoneymanager.edgeone.dev/";
const GITHUB_URL = "https://github.com/tishantsharma21x-rgb";
const PFP = "data:image/jpeg;base64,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";
const MAX_INR = 999999999;
const groupInt = (int, inr) => {
  if (int.length <= 3 || int[0] === "0") return int;
  if (!inr) return int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + int.slice(-3);
};
const groupExpr = (s, inr) => String(s).replace(/(\d+)(\.\d*)?/g, (_, i, f) => groupInt(i, inr) + (f || ""));
function AmountInput({ value, onChange, inr, max, ...rest }) {
  const ref = useRef(null);
  const caret = useRef(null);
  const shown = groupExpr(String(value == null ? "" : value).replace(/,/g, ""), inr);
  useLayoutEffect(() => {
    if (caret.current != null && ref.current) {
      try {
        ref.current.setSelectionRange(caret.current, caret.current);
      } catch {
      }
    }
    caret.current = null;
  });
  const handle = (e) => {
    const el = e.target;
    const pos = el.selectionStart == null ? el.value.length : el.selectionStart;
    const before = el.value.slice(0, pos).replace(/[^0-9.]/g, "").length;
    let r = el.value.replace(/[^0-9.]/g, "");
    const dot = r.indexOf(".");
    if (dot !== -1) r = r.slice(0, dot + 1) + r.slice(dot + 1).replace(/\./g, "").slice(0, 2);
    if (max != null && (parseFloat(r) || 0) > max) return;
    const g = groupExpr(r, inr);
    let seen = 0, np = 0;
    while (np < g.length && seen < before) {
      if (/[0-9.]/.test(g[np])) seen++;
      np++;
    }
    caret.current = np;
    onChange(r);
  };
  return /* @__PURE__ */ React.createElement("input", { ref, inputMode: "decimal", value: shown, onChange: handle, ...rest });
}
const longDate = (s) => {
  const d = parse(s);
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
};
function makeSample() {
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rint = (a, b) => Math.round(a + rnd() * (b - a));
  const now = /* @__PURE__ */ new Date();
  const tIso = iso(now);
  const out = [];
  let id = 1;
  const add = (date, type, category, amount, note) => {
    if (date <= tIso) out.push({ id: "s" + id++, date, type, category, amount, note });
  };
  for (let m = 11; m >= 0; m--) {
    const base = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const Y = base.getFullYear(), M = base.getMonth();
    const D = (d) => iso(new Date(Y, M, d));
    const dim = new Date(Y, M + 1, 0).getDate();
    add(D(1), "in", "Salary", 92e3 + m % 3 * 1500, "Monthly salary");
    if (m % 2 === 0) add(D(rint(12, 20)), "in", "Freelance", rint(9e3, 22e3), "Design project payout");
    if (m % 4 === 1) add(D(rint(8, 14)), "in", "Investments", rint(2500, 6500), "Mutual fund dividend");
    if (m === 2) add(D(18), "in", "Gift", 5e3, "Birthday gift");
    add(D(3), "out", "Rent", 24e3, "Flat rent");
    add(D(6), "out", "Bills", rint(1800, 2900), "Electricity bill");
    add(D(8), "out", "Bills", 799, "Broadband");
    add(D(9), "out", "Bills", 399, "Mobile recharge");
    for (let k = 0; k < 6; k++) add(D(rint(2, dim)), "out", "Food", rint(180, 1400), ["Swiggy dinner", "Grocery run", "Lunch with team", "Chai and snacks", "Zomato order", "Weekend brunch"][k]);
    for (let k = 0; k < 4; k++) add(D(rint(2, dim)), "out", "Transport", rint(90, 650), ["Uber to office", "Metro card top-up", "Auto fare", "Petrol"][k]);
    add(D(rint(10, dim)), "out", "Shopping", rint(900, 4800), "Clothes and accessories");
    if (m % 2 === 1) add(D(rint(10, dim)), "out", "Entertainment", rint(250, 1200), "Movie night");
    add(D(5), "out", "Entertainment", 199, "Streaming subscription");
    if (m % 3 === 0) add(D(rint(10, dim)), "out", "Health", rint(400, 2200), "Pharmacy");
  }
  const ago = (n) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return iso(d);
  };
  const recent = [[0, "Food", 340, "Lunch at cafe"], [1, "Transport", 220, "Uber to office"], [1, "Food", 780, "Dinner with friends"], [2, "Shopping", 1850, "Headphones case"], [3, "Food", 420, "Grocery top-up"], [4, "Entertainment", 650, "Concert tickets"], [5, "Transport", 310, "Metro and auto"], [6, "Food", 560, "Weekend brunch"]];
  recent.forEach(([n, c, a, note]) => add(ago(n), "out", c, a, note));
  add(ago(2), "in", "Freelance", 14500, "Logo project payout");
  add(ago(5), "in", "Investments", 3200, "Dividend credit");
  return out;
}
function evaluate(expr) {
  let e = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, "");
  e = e.replace(/[+\-*/.]+$/, "");
  if (!e || !/^[0-9+\-*/.]+$/.test(e)) return null;
  const toks = e.match(/\d+\.?\d*|\.\d+|[+\-*/]/g);
  if (!toks || toks.join("") !== e) return null;
  let i = 0;
  const num = () => {
    let sign = 1;
    while (toks[i] === "-" || toks[i] === "+") {
      if (toks[i] === "-") sign = -sign;
      i++;
    }
    const t = toks[i++];
    if (t === void 0 || /^[+\-*/]$/.test(t)) return NaN;
    return sign * parseFloat(t);
  };
  const term = () => {
    let v2 = num();
    while (toks[i] === "*" || toks[i] === "/") {
      const o = toks[i++];
      const r = num();
      v2 = o === "*" ? v2 * r : v2 / r;
    }
    return v2;
  };
  let v = term();
  while (toks[i] === "+" || toks[i] === "-") {
    const o = toks[i++];
    const r = term();
    v = o === "+" ? v + r : v - r;
  }
  if (i !== toks.length || !Number.isFinite(v)) return null;
  return Math.round(v * 100) / 100;
}
const THEME_DARK = { "--bg": "#0c0c0e", "--surface": "#161618", "--surface-2": "#222226", "--line": "#2d2d33", "--fg": "#ffffff", "--muted": "#8e8e98", "--fg-inv": "#111111", "--row-bd": "#000000", "--row-sh": "rgba(255,255,255,.14)" };
const THEME_LIGHT = { "--bg": "#fafafa", "--surface": "#f0f0f1", "--surface-2": "#e6e6e8", "--line": "#e4e4e7", "--fg": "#0e0e10", "--muted": "#74747e", "--fg-inv": "#ffffff", "--row-bd": "#0e0e10", "--row-sh": "rgba(255,255,255,.95)" };
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const SPRING = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 };
const BLOCK = "input,select,textarea,.overflow-x-auto,[data-no-swipe]";
function SwipeBack({ canGoBack, onBack, renderPrev, prevStyle, topStyle, children }) {
  const x = useMotionValue(0);
  const controls = useDragControls();
  const [peek, setPeek] = useState(false);
  const track = useRef(null);
  const dragged = useRef(false);
  const animating = useRef(false);
  const W = () => Math.max(window.innerWidth, 1);
  const prevX = useTransform(x, (v) => -0.3 * W() * (1 - clamp01(v / W())));
  const dim = useTransform(x, (v) => 0.45 * (1 - clamp01(v / W())));
  const shadow = useTransform(x, (v) => clamp01(v / 40));
  const begin = (e) => {
    setPeek(true);
    controls.start(e);
  };
  useEffect(() => {
    const settle = () => setTimeout(() => {
      if (!dragged.current && !animating.current) {
        setPeek(false);
      }
      track.current = null;
    }, 140);
    window.addEventListener("pointerup", settle);
    window.addEventListener("pointercancel", settle);
    return () => {
      window.removeEventListener("pointerup", settle);
      window.removeEventListener("pointercancel", settle);
    };
  }, []);
  const onPointerDown = (e) => {
    if (!canGoBack || e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest && e.target.closest(BLOCK)) return;
    track.current = { x: e.clientX, y: e.clientY, decided: false };
  };
  const onPointerMove = (e) => {
    const t = track.current;
    if (!t || t.decided) return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    t.decided = true;
    if (dx > 0 && dx > Math.abs(dy) * 1.6) begin(e);
  };
  const endTrack = () => {
    track.current = null;
  };
  const finish = (_, info) => {
    const w = W(), cur = x.get();
    const complete = cur > w * 0.35 || info.velocity.x > 300 && cur > 24;
    animating.current = true;
    if (complete) {
      animateMV(x, w, { ...SPRING, velocity: info.velocity.x, onComplete: () => {
        ReactDOM.flushSync(() => {
          onBack();
          setPeek(false);
        });
        x.set(0);
        animating.current = false;
      } });
    } else {
      animateMV(x, 0, { ...SPRING, velocity: info.velocity.x, onComplete: () => {
        setPeek(false);
        animating.current = false;
      } });
    }
    setTimeout(() => {
      dragged.current = false;
    }, 60);
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, peek && renderPrev && /* @__PURE__ */ React.createElement(motion.div, { "aria-hidden": "true", className: "fixed inset-0 z-0 overflow-hidden pointer-events-none", style: { x: prevX, background: "var(--bg)", color: "var(--fg)", ...prevStyle } }, renderPrev(), /* @__PURE__ */ React.createElement(motion.div, { className: "absolute inset-0", style: { background: "#000", opacity: dim } })), /* @__PURE__ */ React.createElement(
    motion.div,
    {
      className: "fixed inset-0 z-10",
      drag: canGoBack ? "x" : false,
      dragListener: false,
      dragControls: controls,
      dragConstraints: { left: 0, right: typeof window !== "undefined" ? window.innerWidth : 400 },
      dragElastic: 0,
      dragMomentum: false,
      onDragStart: () => {
        dragged.current = true;
      },
      onDragEnd: finish,
      onPointerDown,
      onPointerMove,
      onPointerUp: endTrack,
      onPointerCancel: endTrack,
      onClickCapture: (e) => {
        if (dragged.current) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      style: { x, touchAction: "pan-y", userSelect: peek ? "none" : void 0, WebkitUserSelect: peek ? "none" : void 0, background: "var(--bg)", color: "var(--fg)", ...topStyle }
    },
    /* @__PURE__ */ React.createElement(motion.div, { "aria-hidden": "true", className: "absolute top-0 bottom-0 right-full w-10 pointer-events-none", style: { opacity: shadow, background: "linear-gradient(to left, rgba(0,0,0,.38), rgba(0,0,0,.12) 45%, rgba(0,0,0,0))" } }),
    children
  ), canGoBack && /* @__PURE__ */ React.createElement("div", { "aria-hidden": "true", className: "fixed left-0 top-0 bottom-0 w-4 z-30", style: { touchAction: "none" }, onPointerDown: (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    begin(e);
  } }));
}
const claudeUse = (name) => window.claude && window.claude.use ? window.claude.use(name) : Promise.resolve(null);
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
const CHUNK = 400;
function useCloud(applyRemote) {
  const [c, setC] = useState({ status: "loading", savedAt: null, hasBackup: false, busy: "", msg: "" });
  const ref = useRef({ db: null, uid: null });
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const [db, user] = await withTimeout(Promise.all([claudeUse("db"), claudeUse("user")]), 12e3);
        if (!db || !user) throw new Error("none");
        const uid = await user.id();
        let canWrite = true;
        try {
          canWrite = await user.can("data.write") !== false;
        } catch {
        }
        ref.current = { db, uid };
        const snap = await withTimeout(db.doc(`data/users/${uid}/backup`).get(), 1e4);
        if (dead) return;
        const d = snap.exists ? snap.data() : null;
        setC({ status: canWrite ? "ready" : "readonly", savedAt: d ? d.savedAt : null, hasBackup: !!d, busy: "", msg: "" });
      } catch {
        if (!dead) setC((x) => ({ ...x, status: "unavailable" }));
      }
    })();
    return () => {
      dead = true;
    };
  }, []);
  const save = async (st) => {
    const { db, uid } = ref.current;
    if (!db) return false;
    setC((x) => ({ ...x, busy: "save", msg: "" }));
    try {
      const chunks = [];
      for (let i = 0; i < st.txs.length; i += CHUNK) chunks.push(st.txs.slice(i, i + CHUNK));
      for (let i = 0; i < chunks.length; i++) await db.doc(`data/users/${uid}/backup_c${i}`).set({ txs: chunks[i] });
      const savedAt = Date.now();
      await db.doc(`data/users/${uid}/backup`).set({ savedAt, chunks: chunks.length, count: st.txs.length, currency: st.currency, rate: st.rate, opening: st.opening || 0, version: 1 });
      setC((x) => ({ ...x, savedAt, hasBackup: true, busy: "", msg: "Saved to your cloud." }));
      return true;
    } catch {
      setC((x) => ({ ...x, busy: "", msg: "Could not save. Check your connection and try again." }));
      return false;
    }
  };
  const restore = async () => {
    const { db, uid } = ref.current;
    if (!db) return false;
    setC((x) => ({ ...x, busy: "restore", msg: "" }));
    try {
      const meta = await db.doc(`data/users/${uid}/backup`).get();
      if (!meta.exists) {
        setC((x) => ({ ...x, busy: "", hasBackup: false, msg: "No backup found yet." }));
        return false;
      }
      const m = meta.data();
      let txs = [];
      for (let i = 0; i < m.chunks; i++) {
        const ch = await db.doc(`data/users/${uid}/backup_c${i}`).get();
        if (!ch.exists) throw new Error("missing");
        txs = txs.concat(ch.data().txs);
      }
      applyRemote({ txs, currency: m.currency || "INR", rate: m.rate || 85, opening: m.opening || 0 });
      setC((x) => ({ ...x, busy: "", savedAt: m.savedAt, msg: `Restored ${txs.length} transactions.` }));
      return true;
    } catch {
      setC((x) => ({ ...x, busy: "", msg: "Could not restore. Your current data was not changed." }));
      return false;
    }
  };
  return [c, save, restore];
}
function DeviceBackup({ exportJson, importJson }) {
  const [msg, setMsg] = useState(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const say = (t, ok) => setMsg({ t, ok });
  const copy = async () => {
    const j = exportJson();
    try {
      await navigator.clipboard.writeText(j);
      say("Backup copied. Paste it into a note or message to keep it safe.", true);
    } catch {
      setText(j);
      setOpen(true);
      say("Select and copy the text below to keep it safe.", true);
    }
  };
  const restore = () => {
    if (importJson(text)) {
      say("Restored from your backup.", true);
      setText("");
      setOpen(false);
    } else say("That doesn't look like a Pocket Money Manager backup.", false);
  };
  const btn = { background: "var(--surface-2)", border: "1px solid var(--line)", color: "var(--fg)" };
  return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs leading-relaxed", style: { color: "var(--muted)" } }, "Your data is kept on this device. To keep a safe copy or move to a new phone, copy a backup and paste it somewhere safe. To restore, paste it back here."), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("button", { onClick: copy, className: "rounded-2xl py-2.5 text-sm font-semibold", style: { background: "var(--in)", color: "#052e12" } }, "Copy backup"), /* @__PURE__ */ React.createElement("button", { onClick: () => {
    setOpen(!open);
    setMsg(null);
  }, className: "rounded-2xl py-2.5 text-sm font-semibold", style: btn }, open ? "Cancel" : "Restore")), open && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { htmlFor: "bk-text", className: "sr-only" }, "Backup text"), /* @__PURE__ */ React.createElement("textarea", { id: "bk-text", value: text, onChange: (e) => setText(e.target.value), rows: 4, placeholder: "Paste your backup here", className: "w-full rounded-2xl p-3 text-xs outline-none resize-none", style: { background: "var(--bg)", color: "var(--fg)", border: "1px solid var(--line)" } }), /* @__PURE__ */ React.createElement("button", { onClick: restore, disabled: !text.trim(), className: "rounded-2xl py-2.5 text-sm font-semibold disabled:opacity-40", style: { background: "var(--out)", color: "#fff" } }, "Replace my data with this backup")), msg && /* @__PURE__ */ React.createElement("p", { role: "status", className: "text-xs", style: { color: msg.ok ? "var(--in)" : "var(--out)" } }, msg.t));
}
function CloudPanel({ cloud, onSave, onRestore, autoSync, setAutoSync, exportJson, importJson }) {
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!confirm) return;
    const t = setTimeout(() => setConfirm(false), 4e3);
    return () => clearTimeout(t);
  }, [confirm]);
  const when = cloud.savedAt ? new Date(cloud.savedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : null;
  const note = (t) => /* @__PURE__ */ React.createElement("p", { className: "text-xs leading-relaxed", style: { color: "var(--muted)" } }, t);
  if (cloud.status === "loading") return note("Connecting to your cloud\u2026");
  if (cloud.status === "unavailable") return /* @__PURE__ */ React.createElement(DeviceBackup, { exportJson, importJson });
  if (cloud.status === "readonly") return note("You have view-only access to this app, so backups can't be saved to the cloud.");
  const busy = cloud.busy;
  const btn = { background: "var(--surface-2)", border: "1px solid var(--line)", color: "var(--fg)" };
  return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3" }, note(when ? `Last backup: ${when}. Only you can see it.` : "No backup yet. Save one so your data is safe if you switch device or clear your browser."), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("button", { onClick: onSave, disabled: !!busy, className: "rounded-2xl py-2.5 text-sm font-semibold disabled:opacity-60", style: { background: "var(--in)", color: "#052e12" } }, busy === "save" ? "Saving\u2026" : "Save to cloud"), /* @__PURE__ */ React.createElement("button", { onClick: () => confirm ? (setConfirm(false), onRestore()) : setConfirm(true), disabled: !!busy || !cloud.hasBackup, className: "rounded-2xl py-2.5 text-sm font-semibold disabled:opacity-40", style: confirm ? { background: "var(--out)", color: "#fff" } : btn }, busy === "restore" ? "Restoring\u2026" : confirm ? "Tap to replace" : "Restore")), confirm && note("Restoring replaces the data on this device with your last cloud backup."), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sm" }, "Auto-save changes", /* @__PURE__ */ React.createElement("span", { className: "block text-xs", style: { color: "var(--muted)" } }, "Backs up a few seconds after each change")), /* @__PURE__ */ React.createElement("button", { role: "switch", "aria-checked": autoSync, "aria-label": "Auto-save to cloud", onClick: () => setAutoSync(!autoSync), className: "relative h-7 w-12 shrink-0 rounded-full transition-colors", style: { background: autoSync ? "var(--in)" : "var(--line)" } }, /* @__PURE__ */ React.createElement("span", { className: "absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all", style: { left: autoSync ? 22 : 2 } }))), cloud.msg && /* @__PURE__ */ React.createElement("p", { role: "status", className: "text-xs", style: { color: /Could not|No backup/.test(cloud.msg) ? "var(--out)" : "var(--in)" } }, cloud.msg));
}
function Onboarding({ currency, setCurrency, rate, hasOwn, cloud, onDone, onRestore }) {
  const [amt, setAmt] = useState("");
  const [mode, setMode] = useState("fresh");
  const sym = currency === "INR" ? "\u20B9" : "$";
  const quick = currency === "INR" ? [5e3, 25e3, 1e5] : [100, 500, 2e3];
  const n = parseFloat(String(amt).replace(/,/g, ""));
  const submit = () => onDone({ opening: Number.isFinite(n) && n > 0 ? currency === "USD" ? n * rate : n : 0, fresh: !hasOwn && mode === "fresh" });
  const dark = { ...THEME_DARK };
  return /* @__PURE__ */ React.createElement(motion.div, { className: "fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-3", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, style: { background: "rgba(0,0,0,.72)", backdropFilter: "blur(6px)", paddingBottom: "max(12px, env(safe-area-inset-bottom, 0px))" } }, /* @__PURE__ */ React.createElement(
    motion.div,
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Welcome",
      initial: { y: 40, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: { y: 40, opacity: 0 },
      transition: { type: "spring", stiffness: 340, damping: 32 },
      className: "w-full max-w-md max-h-full overflow-y-auto scroll rounded-[32px] p-6 border",
      style: { ...dark, background: "var(--surface)", color: "var(--fg)", borderColor: "var(--line)" }
    },
    /* @__PURE__ */ React.createElement("span", { className: "h-12 w-12 rounded-full grid place-items-center text-white", style: { background: "linear-gradient(135deg,#22c55e,#14532d)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "wallet", size: 22 })),
    /* @__PURE__ */ React.createElement("h2", { className: "text-2xl font-bold mt-4", style: { fontFamily: "var(--font-display)" } }, "Welcome to Pocket Money Manager"),
    /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-1.5", style: { color: "var(--muted)" } }, "How much money is in your wallet right now? This is your starting balance. You can change it later in settings."),
    /* @__PURE__ */ React.createElement("div", { className: "flex p-1 rounded-full border mt-5 w-fit", style: { background: "var(--bg)", borderColor: "var(--line)" }, role: "group", "aria-label": "Currency" }, [["INR", "\u20B9 INR"], ["USD", "$ USD"]].map(([c, l]) => /* @__PURE__ */ React.createElement("button", { key: c, onClick: () => setCurrency(c), "aria-pressed": currency === c, className: "px-3.5 py-1.5 rounded-full text-xs font-semibold", style: { background: currency === c ? "#fff" : "transparent", color: currency === c ? "#111" : "var(--muted)" } }, l))),
    /* @__PURE__ */ React.createElement("label", { htmlFor: "ob-amt", className: "sr-only" }, "Starting wallet balance"),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mt-3 rounded-[22px] px-4", style: { background: "var(--bg)", border: "1px solid var(--line)" } }, /* @__PURE__ */ React.createElement("span", { className: "num text-3xl", style: { color: "var(--muted)" } }, sym), /* @__PURE__ */ React.createElement(AmountInput, { id: "ob-amt", autoFocus: true, inr: sym === "\u20B9", value: amt, onChange: setAmt, onKeyDown: (e) => e.key === "Enter" && submit(), placeholder: "0", className: "num flex-1 min-w-0 bg-transparent py-4 text-4xl font-bold outline-none" })),
    /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mt-3 flex-wrap" }, quick.map((q) => /* @__PURE__ */ React.createElement("button", { key: q, onClick: () => setAmt(String(q)), className: "rounded-full px-3 py-1.5 text-xs border", style: { borderColor: "var(--line)", color: "var(--muted)" } }, sym, q.toLocaleString(currency === "INR" ? "en-IN" : "en-US")))),
    !hasOwn && /* @__PURE__ */ React.createElement("div", { className: "mt-5" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs mb-2", style: { color: "var(--muted)" } }, "Transactions"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2", role: "group", "aria-label": "Starting data" }, [["fresh", "Start fresh", "An empty history"], ["sample", "Explore with samples", "A year of example entries"]].map(([m, t, d]) => /* @__PURE__ */ React.createElement("button", { key: m, onClick: () => setMode(m), "aria-pressed": mode === m, className: "text-left rounded-2xl p-3 border", style: { background: mode === m ? "var(--surface-2)" : "transparent", borderColor: mode === m ? "var(--in)" : "var(--line)" } }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold" }, t), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-0.5", style: { color: "var(--muted)" } }, d))))),
    /* @__PURE__ */ React.createElement("button", { onClick: submit, className: "mt-6 w-full rounded-full py-3.5 text-base font-semibold", style: { background: "var(--in)", color: "#052e12" } }, "Start tracking"),
    cloud.status === "ready" && cloud.hasBackup && /* @__PURE__ */ React.createElement("button", { onClick: onRestore, disabled: !!cloud.busy, className: "mt-3 w-full rounded-full py-3 text-sm font-medium border disabled:opacity-60", style: { borderColor: "var(--line)" } }, cloud.busy === "restore" ? "Restoring\u2026" : "Restore my cloud backup instead"),
    cloud.msg && cloud.busy === "" && /Could not/.test(cloud.msg) && /* @__PURE__ */ React.createElement("p", { role: "alert", className: "text-xs mt-2 text-center", style: { color: "var(--out)" } }, cloud.msg),
    /* @__PURE__ */ React.createElement("button", { onClick: () => onDone({ opening: 0, fresh: false }), className: "mt-2 w-full py-2 text-xs", style: { color: "var(--muted)" } }, "Skip for now")
  ));
}
function TabBar({ tabs, tab, go }) {
  const STEP = 60, PADX = 8, W = 56, MAX = (tabs.length - 1) * STEP;
  const idx = Math.max(0, tabs.findIndex((t) => t[0] === tab));
  const px = useMotionValue(idx * STEP);
  const ref = useRef(null);
  const st = useRef({ down: false, last: -1 });
  const anim = useRef(null);
  const [hot, setHot] = useState(null);
  const spring = { type: "spring", stiffness: 520, damping: 38, mass: 0.8 };
  const clamp = (v) => Math.min(MAX, Math.max(0, v));
  const near = (v) => Math.min(tabs.length - 1, Math.max(0, Math.round(v / STEP)));
  const moveTo = (v, animated) => {
    if (anim.current && anim.current.stop) anim.current.stop();
    anim.current = animated ? animateMV(px, v, spring) : (px.set(v), null);
  };
  useEffect(() => {
    if (!st.current.down) moveTo(idx * STEP, true);
  }, [idx]);
  const local = (e) => clamp(e.clientX - ref.current.getBoundingClientRect().left - PADX - W / 2);
  const tick = (n) => {
    if (st.current.last !== n) {
      st.current.last = n;
      setHot(n);
      try {
        if (navigator.vibrate) navigator.vibrate(4);
      } catch {
      }
    }
  };
  const down = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    st.current = { down: true, last: -1 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    const v = local(e);
    moveTo(v, true);
    tick(near(v));
  };
  const move = (e) => {
    if (!st.current.down) return;
    const v = local(e);
    moveTo(v, false);
    tick(near(v));
  };
  const up = (e) => {
    if (!st.current.down) return;
    st.current.down = false;
    const n = near(local(e));
    setHot(null);
    moveTo(n * STEP, true);
    if (tabs[n][0] !== tab) go(tabs[n][0]);
  };
  const cancel = () => {
    st.current.down = false;
    setHot(null);
    moveTo(idx * STEP, true);
  };
  const lit = hot !== null ? hot : idx;
  return /* @__PURE__ */ React.createElement("nav", { className: "fixed left-0 right-0 bottom-0 z-40 flex justify-center pointer-events-none", style: { paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 14px)" } }, /* @__PURE__ */ React.createElement(
    "div",
    {
      ref,
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: cancel,
      className: "pointer-events-auto relative flex items-center gap-1 rounded-full p-2 select-none",
      style: { background: "#161618", border: "1px solid #2d2d33", boxShadow: "0 12px 32px rgba(0,0,0,.35)", touchAction: "none" }
    },
    /* @__PURE__ */ React.createElement(
      motion.div,
      {
        "aria-hidden": "true",
        className: "absolute rounded-full",
        animate: { scale: hot !== null ? 1.12 : 1 },
        transition: { type: "spring", stiffness: 500, damping: 26 },
        style: { left: PADX, top: PADX, width: W, height: 48, x: px, background: "#3a3a3f", boxShadow: hot !== null ? "0 0 22px rgba(255,255,255,.14)" : "none" }
      }
    ),
    tabs.map(([id, label, ic], i) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: id,
        onClick: (e) => {
          if (e.detail === 0) go(id);
        },
        "aria-label": label,
        "aria-current": tab === id ? "page" : void 0,
        className: "relative h-12 w-14 grid place-items-center rounded-full",
        style: { color: i === lit ? "#ffffff" : "#8e8e98", transition: "color .15s" }
      },
      /* @__PURE__ */ React.createElement(motion.span, { className: "grid place-items-center", animate: { y: hot === i ? -2 : 0, scale: hot === i ? 1.12 : 1 }, transition: { type: "spring", stiffness: 500, damping: 26 } }, /* @__PURE__ */ React.createElement(Icon, { name: ic, size: 21 }))
    ))
  ));
}
const SPLASH_NAME = "Pocket Money Manager";
const Coin3D = ({ w, sym, cd, i }) => {
  const t = Math.max(5, Math.round(w * 0.2)), N = 8;
  return /* @__PURE__ */ React.createElement("span", { className: "c3", "aria-hidden": "true", style: { width: w, height: w, "--cw": w + "px", "--ct": t / 2 + 0.6 + "px", animationDuration: cd + "s", animationDelay: -(i * 0.55) + "s" } }, Array.from({ length: N }, (_, k) => /* @__PURE__ */ React.createElement("span", { key: k, className: "c3-e", style: { transform: "translateZ(" + (-t / 2 + t * k / (N - 1)).toFixed(2) + "px)", background: k % 2 ? "#e6a020" : "#b3650a" } })), /* @__PURE__ */ React.createElement("span", { className: "c3-f c3-front" }, /* @__PURE__ */ React.createElement("i", null, sym)), /* @__PURE__ */ React.createElement("span", { className: "c3-f c3-back" }, /* @__PURE__ */ React.createElement("i", null, sym)));
};
function Splash({ onDone, calm }) {
  const [sk, setSk] = useState(false);
  useEffect(() => {
    const t1 = calm ? 0 : setTimeout(() => setSk(true), 1850);
    const t2 = setTimeout(onDone, calm ? 1300 : 2300);
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("keydown", skip);
    };
  }, []);
  const d = (n) => ({ animationDelay: n + "s" });
  return /* @__PURE__ */ React.createElement(
    motion.div,
    {
      role: "status",
      "aria-label": "Pocket Money Manager is starting",
      onClick: onDone,
      className: "sp2" + (sk ? " sk" : ""),
      initial: false,
      exit: { opacity: 0 },
      transition: { duration: 0.2, ease: "easeOut" }
    },
    /* @__PURE__ */ React.createElement("div", { className: "sp2-brand" }, /* @__PURE__ */ React.createElement("div", { className: "sp2-icon sp2-in", style: d(0) }, /* @__PURE__ */ React.createElement(Icon, { name: "wallet", size: 40 })), /* @__PURE__ */ React.createElement("div", { className: "sp2-coin sp2-in", style: d(0.14) }, /* @__PURE__ */ React.createElement(Coin3D, { w: 46, sym: "\u20B9", cd: 1.15, i: 0 })), /* @__PURE__ */ React.createElement("h1", { className: "sp2-name sp2-fade", style: d(0.4), "aria-label": SPLASH_NAME }, SPLASH_NAME), /* @__PURE__ */ React.createElement("p", { className: "sp2-cap sp2-fade", style: d(0.6) }, "Track cash & cards")),
    /* @__PURE__ */ React.createElement("div", { className: "sp2-skel", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("div", { className: "sk-hero" }, /* @__PURE__ */ React.createElement("i", { className: "sk-b", style: { width: 92, height: 10, marginTop: 84 } }), /* @__PURE__ */ React.createElement("i", { className: "sk-b", style: { width: 196, height: 38, marginTop: 18 } }), /* @__PURE__ */ React.createElement("i", { className: "sk-b", style: { width: 72, height: 10, marginTop: 16 } }), /* @__PURE__ */ React.createElement("div", { className: "sk-acts" }, /* @__PURE__ */ React.createElement("i", { className: "sk-pill" }), /* @__PURE__ */ React.createElement("i", { className: "sk-pill sk-round" }), /* @__PURE__ */ React.createElement("i", { className: "sk-pill" }))), /* @__PURE__ */ React.createElement("div", { className: "sk-two" }, /* @__PURE__ */ React.createElement("i", { className: "sk-card" }), /* @__PURE__ */ React.createElement("i", { className: "sk-card" })), [0, 1, 2].map((n) => /* @__PURE__ */ React.createElement("div", { key: n, className: "sk-row" }, /* @__PURE__ */ React.createElement("i", { className: "sk-dot" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("i", { className: "sk-l", style: { width: 90 } }), /* @__PURE__ */ React.createElement("i", { className: "sk-l", style: { width: 140, height: 8, marginTop: 8 } })), /* @__PURE__ */ React.createElement("i", { className: "sk-l", style: { width: 54, marginLeft: "auto" } }))))
  );
}
function App() {
  const [state, setState] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.txs) return { opening: 0, onboarded: false, autoSync: false, sound: true, ...s };
    } catch {
    }
    return { txs: makeSample(), currency: "INR", rate: 85, opening: 0, onboarded: false, autoSync: false, sound: true };
  });
  const { txs, currency, rate } = state;
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
    }
  }, [state]);
  const [splash, setSplash] = useState(() => location.hash === "#splash" || !navigator.webdriver);
  const [stack, setStack] = useState(["home"]);
  const tab = stack[stack.length - 1];
  const prevTab = stack.length > 1 ? stack[stack.length - 2] : null;
  const wentBack = useRef(false);
  const go = (t) => setStack((st) => st[st.length - 1] === t ? st : [...st, t].slice(-12));
  const goBack = () => {
    wentBack.current = true;
    setStack((st) => st.length > 1 ? st.slice(0, -1) : st);
  };
  const [draft, setDraft] = useState({ type: "out", date: todayIso() });
  const [editing, setEditing] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [calDate, setCalDate] = useState(todayIso());
  const k = currency === "USD" ? 1 / rate : 1;
  const toDisplay = (inr) => inr * k;
  const toInr = (v) => currency === "USD" ? v * rate : v;
  const nf = useMemo(() => currency === "INR" ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 }) : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }), [currency]);
  const fmt = (inr) => nf.format(toDisplay(inr));
  const sym = currency === "INR" ? "\u20B9" : "$";
  const compact = (v) => {
    const a = Math.abs(v);
    if (currency === "INR") return a >= 1e5 ? `${sym}${+(v / 1e5).toFixed(1)}L` : a >= 1e3 ? `${sym}${+(v / 1e3).toFixed(1)}k` : `${sym}${Math.round(v)}`;
    return a >= 1e3 ? `${sym}${+(v / 1e3).toFixed(1)}k` : `${sym}${Math.round(v)}`;
  };
  const sorted = useMemo(() => [...txs].sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id))), [txs]);
  const liveTxs = useMemo(() => txs.filter((t) => !t.void), [txs]);
  const totalIn = liveTxs.reduce((s, t) => s + (t.type === "in" ? t.amount : 0), 0);
  const totalOut = liveTxs.reduce((s, t) => s + (t.type === "out" ? t.amount : 0), 0);
  const balance = (state.opening || 0) + totalIn - totalOut;
  const save = (tx) => setState((s) => ({ ...s, txs: s.txs.some((t) => t.id === tx.id) ? s.txs.map((t) => t.id === tx.id ? tx : t) : [...s.txs, tx] }));
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast(null), 5e3);
    return () => clearTimeout(h);
  }, [toast]);
  const remove = (id) => {
    const tx = state.txs.find((t) => t.id === id);
    if (!tx) return;
    setState((s) => ({ ...s, txs: s.txs.filter((t) => t.id !== id) }));
    setToast({ k: Date.now(), msg: "Deleted " + (tx.note || tx.category), undo: () => setState((s) => s.txs.some((t) => t.id === tx.id) ? s : { ...s, txs: [...s.txs, tx] }) });
  };
  const toggleVoid = (id) => {
    const tx = state.txs.find((t) => t.id === id);
    if (!tx) return;
    const was = !!tx.void;
    const set = (v) => setState((s) => ({ ...s, txs: s.txs.map((t) => t.id === id ? { ...t, void: v || void 0 } : t) }));
    set(!was);
    setToast({ k: Date.now(), msg: was ? "Restored \xB7 counted again" : "Crossed out \xB7 not counted", undo: () => set(was) });
  };
  const setCurrency = (c) => setState((s) => ({ ...s, currency: c }));
  const setRate = (r) => setState((s) => ({ ...s, rate: r }));
  const startAdd = (type, date) => {
    setDraft({ type, date: date || todayIso(), n: Math.random() });
    go("calc");
  };
  const applyRemote = (r) => setState((s) => ({ ...s, ...r, onboarded: true }));
  const [cloud, cloudSave, cloudRestore] = useCloud(applyRemote);
  const setAutoSync = (v) => setState((s) => ({ ...s, autoSync: v }));
  const exportJson = () => JSON.stringify({ app: "pocket-money-manager", v: 1, txs: state.txs, currency: state.currency, rate: state.rate, opening: state.opening || 0 });
  const importJson = (txt) => {
    try {
      const o = JSON.parse(String(txt).trim());
      if (!o || o.app !== "pocket-money-manager" || !Array.isArray(o.txs)) return false;
      const ok = o.txs.every((t) => t && typeof t.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && (t.type === "in" || t.type === "out") && typeof t.category === "string" && Number.isFinite(t.amount));
      if (!ok) return false;
      applyRemote({ txs: o.txs, currency: o.currency === "USD" ? "USD" : "INR", rate: o.rate > 0 ? o.rate : 85, opening: Number.isFinite(o.opening) ? o.opening : 0 });
      return true;
    } catch {
      return false;
    }
  };
  const cloudProps = { cloud, exportJson, importJson, onSave: () => cloudSave(state), onRestore: cloudRestore, autoSync: !!state.autoSync, setAutoSync };
  useEffect(() => {
    if (!state.autoSync || !state.onboarded || cloud.status !== "ready") return;
    const t = setTimeout(() => cloudSave(state), 4e3);
    return () => clearTimeout(t);
  }, [state.txs, state.opening, state.currency, state.rate, state.autoSync, state.onboarded, cloud.status]);
  const openingDisplay = toDisplay(state.opening || 0);
  const setOpeningDisplay = (v) => setState((s) => ({ ...s, opening: toInr(v) }));
  const finishOnboarding = ({ opening, fresh }) => setState((s) => ({ ...s, opening, onboarded: true, txs: fresh ? s.txs.filter((t) => !String(t.id).startsWith("s")) : s.txs }));
  const hasOwn = txs.some((t) => !String(t.id).startsWith("s"));
  const setSoundOn = (v) => setState((s) => ({ ...s, sound: v }));
  const soundOn = state.sound !== false;
  const headerProps = { soundOn, setSoundOn, currency, setCurrency, rate, setRate, open: settingsOpen, setOpen: setSettingsOpen, openingDisplay, setOpeningDisplay, cloudProps };
  useEffect(() => {
    document.documentElement.classList.toggle("home-light", tab === "home");
  }, [tab]);
  const ctx = { soundOn, cloudProps, headerProps, setCurrency, rate, txs, sorted, fmt, compact, sym, currency, toDisplay, toInr, save, remove, toggleVoid, setEditing, startAdd, totalIn, totalOut, balance, draft, calDate, setCalDate, setTab: go };
  const mainRef = useRef(null);
  const topOp = useMotionValue(0), zeroOp = useMotionValue(0);
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTo({ top: 0 });
    topOp.set(0);
  }, [tab]);
  const tabs = [["home", "Home", "home2"], ["calc", "Calculator", "calc"], ["cal", "Calendar", "cal"], ["stats", "Stats", "chart"]];
  const screen = (t, live) => /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "mx-auto h-full w-full max-w-md md:max-w-[1280px] flex flex-col", style: { paddingTop: "env(safe-area-inset-top, 0px)", paddingLeft: "max(16px, env(safe-area-inset-left, 0px))", paddingRight: "max(16px, env(safe-area-inset-right, 0px))" } }, t !== "home" && /* @__PURE__ */ React.createElement(Header, { ...headerProps }), /* @__PURE__ */ React.createElement("main", { ref: live ? mainRef : void 0, onScroll: live && t === "home" ? (e) => topOp.set(Math.min(1, e.currentTarget.scrollTop / 56)) : void 0, className: "scroll flex-1 min-h-0 overflow-y-auto overscroll-contain pb-32 -mx-4 px-4 " + (t === "home" ? "pt-3" : "pt-1") }, t === "home" && /* @__PURE__ */ React.createElement(Home, { ...ctx }), t === "calc" && /* @__PURE__ */ React.createElement(Calc, { ...ctx }), t === "cal" && /* @__PURE__ */ React.createElement(Cal, { ...ctx }), t === "stats" && /* @__PURE__ */ React.createElement(Stats, { ...ctx, txs: liveTxs }))), t === "home" && /* @__PURE__ */ React.createElement(TopGlass, { op: live ? topOp : zeroOp }));
  useEffect(() => {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    const standalone = window.matchMedia && window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
    if (!req || standalone || isNative()) return;
    const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    const evs = ["pointerup", "touchend", "click", "keydown"];
    const stop = () => evs.forEach((n) => window.removeEventListener(n, enter, true));
    const enter = () => {
      if (isFs()) return stop();
      try {
        const r = req.call(el, { navigationUI: "hide" });
        if (r && r.then) r.then(stop, () => {
        });
      } catch {
      }
    };
    const onChange = () => {
      if (isFs()) stop();
    };
    evs.forEach((n) => window.addEventListener(n, enter, true));
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      stop();
      document.removeEventListener("fullscreenchange", onChange);
    };
  }, []);
  useEffect(() => {
    const h = () => {
      if (editing) setEditing(null);
      else if (settingsOpen) setSettingsOpen(false);
      else if (state.onboarded === false) return;
      else if (stack.length > 1) goBack();
      else if (window.__nativeExit) window.__nativeExit();
    };
    window.addEventListener("app-back", h);
    return () => window.removeEventListener("app-back", h);
  }, [editing, settingsOpen, stack.length, state.onboarded]);
  const themeOf = (t) => t === "home" ? THEME_LIGHT : THEME_DARK;
  const skipEnter = wentBack.current;
  useEffect(() => {
    wentBack.current = false;
  });
  const order = ["home", "calc", "cal", "stats"];
  const lastTab = useRef(tab);
  const dir = Math.sign(order.indexOf(tab) - order.indexOf(lastTab.current)) || 0;
  useEffect(() => {
    lastTab.current = tab;
  }, [tab]);
  const calm = useRef(!!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)).current;
  const [warm, setWarm] = useState(-1);
  useEffect(() => {
    if (state.onboarded === false) return;
    const list = order.filter((t) => t !== "home");
    let i = 0, h, dead = false;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 180));
    const next = () => {
      if (dead) return;
      if (i >= list.length) {
        setWarm(-1);
        return;
      }
      setWarm(i);
      i += 1;
      h = setTimeout(() => idle(next, { timeout: 600 }), 260);
    };
    h = setTimeout(() => idle(next, { timeout: 1200 }), 900);
    return () => {
      dead = true;
      clearTimeout(h);
    };
  }, [state.onboarded]);
  const warmTab = warm >= 0 ? order.filter((t) => t !== "home")[warm] : null;
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(SwipeBack, { canGoBack: !!prevTab, onBack: goBack, topStyle: themeOf(tab), prevStyle: prevTab ? themeOf(prevTab) : void 0, renderPrev: prevTab ? () => screen(prevTab, false) : null }, /* @__PURE__ */ React.createElement(motion.div, { key: tab, className: "h-full", style: { willChange: "transform, opacity" }, initial: skipEnter ? false : { opacity: 0, x: calm ? 0 : dir * 26 }, animate: { opacity: 1, x: 0 }, transition: { duration: calm ? 0.12 : 0.32, ease: [0.22, 1, 0.36, 1] } }, screen(tab, true))), warmTab && warmTab !== tab && /* @__PURE__ */ React.createElement("div", { "aria-hidden": "true", inert: "", style: { position: "fixed", left: -1e4, top: 0, width: "100vw", height: "100dvh", visibility: "hidden", pointerEvents: "none", contain: "strict" } }, screen(warmTab, false)), /* @__PURE__ */ React.createElement(TabBar, { tabs, tab, go }), /* @__PURE__ */ React.createElement(AnimatePresence, null, !state.onboarded && /* @__PURE__ */ React.createElement(Onboarding, { key: "onb", currency, setCurrency, rate, hasOwn, cloud, onDone: finishOnboarding, onRestore: cloudRestore })), /* @__PURE__ */ React.createElement(EditSheet, { editing, close: () => setEditing(null), save, ...ctx }), /* @__PURE__ */ React.createElement("div", { "aria-live": "polite", className: "fixed left-0 right-0 flex justify-center pointer-events-none", style: { bottom: "calc(env(safe-area-inset-bottom, 0px) + 96px)", zIndex: 70 } }, /* @__PURE__ */ React.createElement(AnimatePresence, null, toast && /* @__PURE__ */ React.createElement(
    motion.div,
    {
      key: toast.k,
      role: "status",
      initial: { opacity: 0, y: 16, scale: 0.96 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: 10, scale: 0.97 },
      transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      className: "pointer-events-auto flex items-center gap-4 rounded-full pl-5 pr-2 py-2 text-sm",
      style: { background: "#1f1f23", color: "#fff", boxShadow: "0 12px 32px rgba(0,0,0,.35)", border: "1px solid #34343a", maxWidth: "calc(100vw - 32px)" }
    },
    /* @__PURE__ */ React.createElement("span", { className: "truncate" }, toast.msg),
    /* @__PURE__ */ React.createElement("button", { onClick: () => {
      toast.undo();
      setToast(null);
    }, className: "shrink-0 rounded-full px-3.5 py-1.5 font-semibold", style: { color: "#4ade80", background: "rgba(74,222,128,.12)" } }, "Undo")
  ))), /* @__PURE__ */ React.createElement(AnimatePresence, null, splash && /* @__PURE__ */ React.createElement(Splash, { key: "splash", calm, onDone: () => setSplash(false) })));
}
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
function FullscreenRow() {
  const [fs, setFs] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  if (!document.documentElement.requestFullscreen || isNative()) return null;
  const toggle = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else {
        const r = document.documentElement.requestFullscreen({ navigationUI: "hide" });
        if (r && r.catch) r.catch(() => {
        });
      }
    } catch {
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "mt-4 flex items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sm" }, "Full screen", /* @__PURE__ */ React.createElement("span", { className: "block text-xs", style: { color: "var(--muted)" } }, "Opens on your first tap")), /* @__PURE__ */ React.createElement("button", { onClick: toggle, className: "rounded-full px-4 py-2 text-sm font-semibold", style: { background: "var(--surface)", border: "1px solid var(--line)", color: "var(--fg)" } }, fs ? "Exit" : "Enter"));
}
function Header({ currency, setCurrency, rate, setRate, open, setOpen, hero, openingDisplay, setOpeningDisplay, cloudProps, soundOn, setSoundOn }) {
  const [credits, setCredits] = useState(false);
  const [val, setVal] = useState(String(rate));
  const [ob, setOb] = useState("");
  useEffect(() => {
    setVal(String(rate));
    setOb(String(Math.round(openingDisplay * 100) / 100));
  }, [rate, open, openingDisplay]);
  const commitRate = () => {
    const n = parseFloat(val);
    if (n > 0 && n !== rate) setRate(n);
  };
  const commitOpening = () => {
    const n = parseFloat(String(ob).replace(/,/g, ""));
    if (n >= 0 && Math.abs(n - openingDisplay) > 4e-3) setOpeningDisplay(n);
  };
  const field = "flex items-center gap-2 mt-1 rounded-2xl px-3 py-2";
  const sym = currency === "INR" ? "\u20B9" : "$";
  return /* @__PURE__ */ React.createElement("header", { className: "flex items-center justify-between relative z-20 " + (hero ? "" : "py-4") }, hero ? /* @__PURE__ */ React.createElement("span", { className: "h-11 w-11 rounded-full grid place-items-center text-white", style: { background: "linear-gradient(135deg,#22c55e,#14532d)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "wallet", size: 20 })) : /* @__PURE__ */ React.createElement("div", { className: "min-w-0 pr-2" }, /* @__PURE__ */ React.createElement("p", { className: "text-[13px]", style: { color: "var(--muted)" } }, (/* @__PURE__ */ new Date()).getHours() < 12 ? "Good morning" : (/* @__PURE__ */ new Date()).getHours() < 17 ? "Good afternoon" : "Good evening"), /* @__PURE__ */ React.createElement("h1", { className: "text-[17px] leading-tight font-semibold", style: { fontFamily: "var(--font-display)" } }, "Pocket Money Manager")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 shrink-0" }, /* @__PURE__ */ React.createElement("div", { role: "group", "aria-label": "Currency", className: "flex p-1 rounded-full border", style: { background: "var(--surface)", borderColor: "var(--line)" } }, [["INR", "\u20B9 INR"], ["USD", "$ USD"]].map(([c, l]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: c,
      onClick: () => setCurrency(c),
      "aria-pressed": currency === c,
      className: "px-3 py-1.5 whitespace-nowrap rounded-full text-xs font-semibold transition-colors",
      style: { background: currency === c ? "var(--fg)" : "transparent", color: currency === c ? "#111" : "var(--muted)" }
    },
    l
  ))), /* @__PURE__ */ React.createElement("button", { onClick: () => {
    setOpen(!open);
    setCredits(false);
  }, "aria-label": "Settings", "aria-expanded": open, className: "h-10 w-10 grid place-items-center rounded-full border", style: { background: "var(--surface)", borderColor: "var(--line)", color: "var(--muted)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "gear", size: 17 }))), open && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 z-10", onClick: () => setOpen(false), "aria-hidden": "true" }), /* @__PURE__ */ React.createElement(AnimatePresence, null, open && /* @__PURE__ */ React.createElement(
    motion.div,
    {
      role: "dialog",
      "aria-label": "Settings",
      initial: { opacity: 0, y: -6, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -6 },
      transition: { duration: 0.15 },
      className: "scroll absolute right-0 top-[56px] z-20 w-[min(21rem,calc(100vw-32px))] max-h-[72vh] overflow-y-auto rounded-[24px] border p-4 shadow-2xl",
      style: { background: "var(--surface-2)", borderColor: "var(--line)", color: "var(--fg)" }
    },
    /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold" }, "Settings"),
    /* @__PURE__ */ React.createElement("div", { className: "mt-3" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "rate", className: "text-xs", style: { color: "var(--muted)" } }, "Exchange rate: 1 USD equals"), /* @__PURE__ */ React.createElement("div", { className: field, style: { background: "var(--bg)" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "var(--muted)" } }, "\u20B9"), /* @__PURE__ */ React.createElement("input", { id: "rate", inputMode: "decimal", value: val, onChange: (e) => setVal(e.target.value), onBlur: commitRate, onKeyDown: (e) => e.key === "Enter" && commitRate(), className: "num flex-1 min-w-0 bg-transparent text-lg outline-none" }))),
    /* @__PURE__ */ React.createElement("div", { className: "mt-3" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "opening", className: "text-xs", style: { color: "var(--muted)" } }, "Starting wallet balance"), /* @__PURE__ */ React.createElement("div", { className: field, style: { background: "var(--bg)" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "var(--muted)" } }, sym), /* @__PURE__ */ React.createElement(AmountInput, { id: "opening", inr: sym === "\u20B9", value: ob, onChange: setOb, onBlur: commitOpening, onKeyDown: (e) => e.key === "Enter" && commitOpening(), className: "num flex-1 min-w-0 bg-transparent text-lg outline-none" })), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] mt-1.5", style: { color: "var(--muted)" } }, "Wallet balance = starting balance + money in \u2212 money out.")),
    /* @__PURE__ */ React.createElement("div", { className: "mt-4 flex items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sm" }, "Sound effects", /* @__PURE__ */ React.createElement("span", { className: "block text-xs", style: { color: "var(--muted)" } }, "Cash sounds when you save")), /* @__PURE__ */ React.createElement("button", { role: "switch", "aria-checked": soundOn, "aria-label": "Sound effects", onClick: () => {
      setSoundOn(!soundOn);
      if (!soundOn) playCash("in");
    }, className: "relative h-7 w-12 shrink-0 rounded-full transition-colors", style: { background: soundOn ? "var(--in)" : "var(--line)" } }, /* @__PURE__ */ React.createElement("span", { className: "absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all", style: { left: soundOn ? 22 : 2 } }))),
    /* @__PURE__ */ React.createElement(FullscreenRow, null),
    /* @__PURE__ */ React.createElement("div", { className: "mt-4 pt-4 border-t", style: { borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold mb-2" }, "Cloud backup"), /* @__PURE__ */ React.createElement(CloudPanel, { ...cloudProps })),
    /* @__PURE__ */ React.createElement("a", { href: WEB_URL, target: "_blank", rel: "noopener noreferrer", className: "mt-4 flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 border", style: { background: "var(--bg)", borderColor: "var(--line)", color: "var(--fg)", textDecoration: "none" } }, /* @__PURE__ */ React.createElement("span", { className: "min-w-0 text-sm font-semibold" }, "Pocket Money Manager on web", /* @__PURE__ */ React.createElement("span", { className: "block text-xs font-normal truncate", style: { color: "var(--muted)" } }, "pocketmoneymanager.edgeone.dev")), /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "text-base", style: { color: "var(--muted)" } }, "\u2197")),
    /* @__PURE__ */ React.createElement("div", { className: "mt-4 pt-4 border-t", style: { borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement("button", { onClick: () => setCredits((c) => !c), "aria-expanded": credits, "aria-controls": "credits-panel", className: "w-full flex items-center gap-3 text-left rounded-2xl" }, /* @__PURE__ */ React.createElement("img", { src: PFP, alt: "", width: "36", height: "36", className: "h-9 w-9 shrink-0 rounded-full object-cover", style: { boxShadow: "0 0 0 1.5px var(--line)" } }), /* @__PURE__ */ React.createElement("span", { className: "min-w-0 flex-1 text-sm font-semibold" }, "Credits", /* @__PURE__ */ React.createElement("span", { className: "block text-xs font-normal truncate", style: { color: "var(--muted)" } }, "Created by ", CREATOR)), /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "text-xs transition-transform", style: { color: "var(--muted)", transform: credits ? "rotate(180deg)" : "none" } }, "\u25BE")), /* @__PURE__ */ React.createElement(AnimatePresence, { initial: false }, credits && /* @__PURE__ */ React.createElement(motion.div, { id: "credits-panel", initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] }, style: { overflow: "hidden" } }, /* @__PURE__ */ React.createElement("div", { className: "mt-3 rounded-[20px] p-4 flex flex-col items-center text-center", style: { background: "var(--bg)" } }, /* @__PURE__ */ React.createElement("img", { src: PFP, alt: CREATOR, width: "88", height: "88", className: "h-[88px] w-[88px] rounded-full object-cover", style: { boxShadow: "0 0 0 2px var(--line), 0 10px 28px rgba(0,0,0,.35)" } }), /* @__PURE__ */ React.createElement("p", { className: "mt-3 text-[11px] uppercase tracking-widest", style: { color: "var(--muted)" } }, "Created by"), /* @__PURE__ */ React.createElement("p", { className: "text-lg font-semibold", style: { fontFamily: "var(--font-display)" } }, CREATOR), /* @__PURE__ */ React.createElement("p", { className: "mt-1 text-xs", style: { color: "var(--muted)" } }, "Pocket Money Manager"), /* @__PURE__ */ React.createElement("a", { href: GITHUB_URL, target: "_blank", rel: "noopener noreferrer", className: "mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border", style: { background: "var(--surface-2)", borderColor: "var(--line)", color: "var(--fg)", textDecoration: "none" } }, /* @__PURE__ */ React.createElement("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" })), "GitHub \xB7 tishantsharma21x-rgb"))))),
    /* @__PURE__ */ React.createElement("button", { onClick: () => {
      commitRate();
      commitOpening();
      setOpen(false);
    }, className: "mt-4 w-full rounded-2xl py-2.5 text-sm font-semibold", style: { background: "var(--fg)", color: "var(--fg-inv)" } }, "Done")
  )));
}
const Card = ({ children, className = "", style }) => /* @__PURE__ */ React.createElement("div", { className: "rounded-[28px] border " + className, style: { background: "var(--surface)", borderColor: "var(--line)", ...style } }, children);
const CatIcon = ({ cat, size = 44 }) => {
  const c = CATS[cat] || CATS.Other;
  return /* @__PURE__ */ React.createElement("span", { className: "grid place-items-center shrink-0 rounded-2xl", style: { width: size, height: size, background: c.color + "22", color: c.color } }, /* @__PURE__ */ React.createElement(Icon, { name: c.icon, size: size * 0.46 }));
};
const SWIPE_TH = 96;
const ROW_SPRING = { type: "spring", stiffness: 520, damping: 42, mass: 0.8 };
function TxRow({ t, fmt, setEditing, remove, toggleVoid, card }) {
  const isIn = t.type === "in", cut = !!t.void;
  const x = useMotionValue(0);
  const box = useRef(null);
  const moved = useRef(false);
  const armed = useRef({ l: false, r: false });
  const leftW = useTransform(x, (v) => Math.max(0, v - 8));
  const rightW = useTransform(x, (v) => Math.max(0, -v - 8));
  const leftIco = useTransform(x, [0, 36, SWIPE_TH], [0, 0.6, 1]);
  const rightIco = useTransform(x, [0, -36, -SWIPE_TH], [0, 0.6, 1]);
  const leftSc = useTransform(x, [0, SWIPE_TH], [0.7, 1.12]);
  const rightSc = useTransform(x, [0, -SWIPE_TH], [0.7, 1.12]);
  useEffect(() => {
    if (!x.on) return;
    return x.on("change", (v) => {
      const a = armed.current, l = v > SWIPE_TH, r = v < -SWIPE_TH;
      if (l && !a.l || r && !a.r) {
        try {
          navigator.vibrate && navigator.vibrate(10);
        } catch {
        }
      }
      a.l = l;
      a.r = r;
    });
  }, []);
  const end = (_, info) => {
    const w = box.current && box.current.offsetWidth || 360, o = info.offset.x, v = info.velocity.x;
    if (o < -SWIPE_TH || v < -650 && o < -28) {
      animateMV(x, -w - 30, { duration: 0.2, ease: "easeIn", onComplete: () => remove(t.id) });
    } else if (o > SWIPE_TH || v > 650 && o > 28) {
      toggleVoid(t.id);
      animateMV(x, 0, ROW_SPRING);
    } else animateMV(x, 0, ROW_SPRING);
  };
  const title = t.note || t.category;
  const onKey = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setEditing(t);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove(t.id);
    } else if (e.key === "x" || e.key === "X") {
      e.preventDefault();
      toggleVoid(t.id);
    }
  };
  return /* @__PURE__ */ React.createElement(motion.li, { layout: false, exit: { height: 0, opacity: 0, paddingBottom: 0 }, transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] }, style: { overflow: "hidden", paddingBottom: card ? 8 : 0, borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement("div", { ref: box, className: "tx-fade relative overflow-hidden " + (card ? "rounded-[24px]" : "") }, /* @__PURE__ */ React.createElement("div", { "aria-hidden": "true", className: "absolute inset-0 flex items-center justify-between pointer-events-none" }, /* @__PURE__ */ React.createElement(motion.div, { className: "h-full grid place-items-center overflow-hidden", style: { width: leftW, borderRadius: 999, background: "#22c55e", color: "#04210f", boxShadow: "0 0 10px rgba(34,197,94,.45)" } }, /* @__PURE__ */ React.createElement(motion.span, { style: { opacity: leftIco, scale: leftSc, display: "grid" } }, /* @__PURE__ */ React.createElement(Icon, { name: cut ? "undo" : "check", size: 22, stroke: 2.2 }))), /* @__PURE__ */ React.createElement(motion.div, { className: "h-full grid place-items-center overflow-hidden", style: { width: rightW, borderRadius: 999, background: "#ef4444", color: "#ffffff", boxShadow: "0 0 10px rgba(239,68,68,.45)" } }, /* @__PURE__ */ React.createElement(motion.span, { style: { opacity: rightIco, scale: rightSc, display: "grid" } }, /* @__PURE__ */ React.createElement(Icon, { name: "trash", size: 22, stroke: 2 })))), /* @__PURE__ */ React.createElement(
    motion.div,
    {
      "data-no-swipe": true,
      role: "button",
      tabIndex: 0,
      onKeyDown: onKey,
      onPointerDown: () => {
        moved.current = false;
      },
      onDragStart: () => {
        moved.current = true;
      },
      onClick: () => {
        if (!moved.current) setEditing(t);
      },
      "aria-label": `${title}, ${isIn ? "income" : "expense"} ${fmt(t.amount)}${cut ? ", crossed out" : ""}. Enter to edit, Delete to remove, X to cross out`,
      drag: "x",
      dragDirectionLock: true,
      dragMomentum: false,
      dragElastic: 0,
      onDragEnd: end,
      className: "relative flex items-center gap-4 " + (card ? "p-4 rounded-[24px]" : "py-4"),
      style: { x, background: "var(--surface)", border: "1px solid var(--row-bd)", boxShadow: "inset 0 0 0 1px var(--row-sh)", touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none", cursor: "grab", outlineOffset: -2 }
    },
    /* @__PURE__ */ React.createElement("span", { style: { opacity: cut ? 0.5 : 1, transition: "opacity .3s", display: "contents" } }, /* @__PURE__ */ React.createElement(CatIcon, { cat: t.category }), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("p", { className: "text-[15px] font-medium truncate" }, /* @__PURE__ */ React.createElement("span", { className: "strike" + (cut ? " on" : "") }, title)), /* @__PURE__ */ React.createElement("p", { className: "text-xs truncate", style: { color: "var(--muted)" } }, t.category, " \xB7 ", prettyDate(t.date), cut ? " \xB7 Not counted" : "")), /* @__PURE__ */ React.createElement("div", { className: "text-right shrink-0" }, /* @__PURE__ */ React.createElement("p", { className: "num text-[15px] font-semibold", style: { color: isIn ? "var(--in)" : "var(--out)" } }, /* @__PURE__ */ React.createElement("span", { className: "strike" + (cut ? " on" : "") }, /* @__PURE__ */ React.createElement(Amt, { v: (isIn ? "+ " : "\u2212 ") + fmt(t.amount) })))))
  )));
}
const Amt = ({ v, dec = 0.56, symScale = 0.8 }) => {
  const m = /^([+\u2212-]?\s*)([^\d\s.,+\u2212-]*)\s*([\d,]+)(\.\d+)?(.*)$/.exec(String(v));
  if (!m) return /* @__PURE__ */ React.createElement(React.Fragment, null, v);
  return /* @__PURE__ */ React.createElement(React.Fragment, null, m[1], m[2] && /* @__PURE__ */ React.createElement("span", { style: { fontSize: symScale + "em", fontWeight: 600 } }, m[2]), m[3], m[4] && /* @__PURE__ */ React.createElement("span", { style: { fontSize: dec + "em", fontWeight: 600, opacity: 0.72, letterSpacing: "0.01em" } }, m[4]), m[5]);
};
const TxList = ({ items, cards, ...p }) => /* @__PURE__ */ React.createElement("ul", { className: cards ? "flex flex-col" : "divide-y", style: { borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement(AnimatePresence, { initial: false }, items.map((t) => /* @__PURE__ */ React.createElement(TxRow, { key: t.id, t, card: cards, ...p }))));
const DARK_VARS = { "--bg": "#0c0c0e", "--fg-inv": "#111111", "--surface": "#222226", "--surface-2": "#2e2e33", "--line": "#34343a", "--fg": "#ffffff", "--muted": "#9a9aa3" };
const heroBtn = { background: "linear-gradient(180deg,#2e2e32,#151517)", border: "1px solid #3a3a40", color: "#fff", boxShadow: "inset 0 1px 0 rgba(255,255,255,.08)" };
function Home({ sorted, fmt, balance, totalIn, totalOut, startAdd, setEditing, remove, toggleVoid, headerProps, currency, setCurrency, rate }) {
  const [limit, setLimit] = useState(8);
  const items = sorted.slice(0, limit);
  const other = currency === "INR" ? "USD" : "INR";
  const otherStr = other === "USD" ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(balance / rate) : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(balance);
  return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6 md:grid md:grid-cols-[minmax(340px,440px)_minmax(0,1fr)] md:gap-8 md:items-start" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement("div", { className: "relative rounded-[40px] px-6 pt-6 pb-8 text-white", style: { ...DARK_VARS, background: "linear-gradient(180deg,#303033 0%,#0d0d0e 34%,#000 100%)", boxShadow: "0 18px 40px rgba(0,0,0,.22)" } }, /* @__PURE__ */ React.createElement(Header, { ...headerProps, hero: true }), /* @__PURE__ */ React.createElement("div", { className: "text-center mt-10" }, /* @__PURE__ */ React.createElement("p", { className: "text-base", style: { color: "#d4d4d8" } }, "Wallet balance"), /* @__PURE__ */ React.createElement(
    motion.p,
    {
      key: fmt(balance),
      initial: { opacity: 0.5, y: 4 },
      animate: { opacity: 1, y: 0 },
      className: "num font-bold leading-none mt-2 inline-block max-w-full break-words",
      style: { fontSize: "clamp(34px, 11.5vw, 54px)", backgroundImage: "linear-gradient(90deg,#ffffff 0%,#ffffff 50%,#74747a 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }
    },
    /* @__PURE__ */ React.createElement(Amt, { v: fmt(balance), dec: 0.5, symScale: 0.72 })
  ), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("button", { onClick: () => setCurrency(other), "aria-label": "Show balance in " + other, className: "inline-flex items-center gap-2 text-[15px] rounded-full px-2 py-1", style: { color: "#d4d4d8" } }, /* @__PURE__ */ React.createElement("span", { className: "num" }, /* @__PURE__ */ React.createElement(Amt, { v: otherStr, dec: 0.72, symScale: 0.9 })), /* @__PURE__ */ React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" }))))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-center gap-4 mt-10" }, /* @__PURE__ */ React.createElement("button", { onClick: () => startAdd("in"), className: "flex items-center justify-center gap-2 rounded-full h-12 flex-1 max-w-[132px] text-sm font-medium", style: heroBtn }, /* @__PURE__ */ React.createElement(Icon, { name: "up", size: 16, className: "rotate-180" }), "Income"), /* @__PURE__ */ React.createElement("button", { onClick: () => startAdd("out"), "aria-label": "Add transaction", className: "h-14 w-14 shrink-0 rounded-full grid place-items-center", style: heroBtn }, /* @__PURE__ */ React.createElement(Icon, { name: "plus", size: 26, stroke: 1.6 })), /* @__PURE__ */ React.createElement("button", { onClick: () => startAdd("out"), className: "flex items-center justify-center gap-2 rounded-full h-12 flex-1 max-w-[132px] text-sm font-medium", style: heroBtn }, /* @__PURE__ */ React.createElement(Icon, { name: "up", size: 16 }), "Expense")), /* @__PURE__ */ React.createElement("div", { className: "flex justify-center mt-8" }, /* @__PURE__ */ React.createElement("span", { className: "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium", style: { ...heroBtn, borderColor: "#34343a" } }, /* @__PURE__ */ React.createElement("i", { className: "h-1.5 w-1.5 rounded-full", style: { background: "#22c55e" } }), "Saved on this device"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, [["Money in", totalIn, "var(--in)", "down"], ["Money out", totalOut, "var(--out)", "up"]].map(([l, v, col, ic]) => /* @__PURE__ */ React.createElement("div", { key: l, className: "rounded-[28px] p-4 min-w-0", style: { background: "var(--surface)" } }, /* @__PURE__ */ React.createElement("span", { className: "h-10 w-10 rounded-xl grid place-items-center", style: { background: col === "var(--in)" ? "#22c55e22" : "#ef444422", color: col } }, /* @__PURE__ */ React.createElement(Icon, { name: ic, size: 18 })), /* @__PURE__ */ React.createElement("p", { className: "num text-xl font-semibold mt-4 break-words", style: { lineHeight: "32px" } }, /* @__PURE__ */ React.createElement(Amt, { v: fmt(v) })), /* @__PURE__ */ React.createElement("p", { className: "text-xs", style: { color: "var(--muted)", lineHeight: "16px" } }, l))))), /* @__PURE__ */ React.createElement("section", { "aria-label": "Transaction history" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-baseline justify-between px-1 mb-4" }, /* @__PURE__ */ React.createElement("h2", { className: "text-[17px] font-medium", style: { fontFamily: "var(--font-display)" } }, "Transactions"), items.length > 0 && /* @__PURE__ */ React.createElement("span", { className: "text-xs", style: { color: "var(--muted)" } }, "Swipe right to cross out, left to delete")), items.length ? /* @__PURE__ */ React.createElement(TxList, { cards: true, items, fmt, setEditing, remove, toggleVoid }) : /* @__PURE__ */ React.createElement("p", { className: "py-8 text-center text-sm", style: { color: "var(--muted)" } }, "No transactions yet. Tap + to add your first one."), sorted.length > 8 && /* @__PURE__ */ React.createElement("div", { className: "mt-2 flex flex-col gap-2.5" }, limit === 8 && /* @__PURE__ */ React.createElement("button", { onClick: () => setLimit(30), className: "w-full h-12 rounded-full inline-flex items-center justify-center gap-2 text-sm font-semibold", style: { background: "var(--fg)", color: "var(--fg-inv)" } }, "View all ", sorted.length, " transactions", /* @__PURE__ */ React.createElement(Icon, { name: "chev", size: 16, stroke: 2.2 })), limit > 8 && limit < sorted.length && /* @__PURE__ */ React.createElement("button", { onClick: () => setLimit(limit + 30), className: "w-full h-12 rounded-full inline-flex items-center justify-center gap-2 text-sm font-semibold", style: { background: "var(--fg)", color: "var(--fg-inv)" } }, "Show more", /* @__PURE__ */ React.createElement(Icon, { name: "chev", size: 16, stroke: 2.2 })), limit > 8 && /* @__PURE__ */ React.createElement("button", { onClick: () => setLimit(8), className: "w-full h-11 rounded-full text-sm font-medium", style: { background: "var(--surface)", color: "var(--muted)" } }, "Show less"))));
}
let _ac = null, _noise = null;
function audioCtx() {
  try {
    if (!_ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) _ac = new C();
    }
    if (_ac && _ac.state === "suspended") _ac.resume();
  } catch {
  }
  return _ac;
}
function noiseBuf(ac) {
  if (!_noise) {
    const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    _noise = b;
  }
  return _noise;
}
function playCash(kind) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);
    const flick = (at, vol, freq) => {
      const src = ac.createBufferSource();
      src.buffer = noiseBuf(ac);
      const f = ac.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = 0.9;
      const g = ac.createGain();
      g.gain.setValueAtTime(1e-4, t + at);
      g.gain.exponentialRampToValueAtTime(vol, t + at + 3e-3);
      g.gain.exponentialRampToValueAtTime(1e-4, t + at + 0.035);
      src.connect(f);
      f.connect(g);
      g.connect(master);
      src.start(t + at, Math.random() * 0.8, 0.06);
    };
    const whirr = (at, dur, f0, f1, vol) => {
      const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f0, t + at);
      o.frequency.linearRampToValueAtTime(f1, t + at + dur);
      lp.type = "lowpass";
      lp.frequency.value = 420;
      g.gain.setValueAtTime(1e-4, t + at);
      g.gain.exponentialRampToValueAtTime(vol, t + at + 0.04);
      g.gain.setValueAtTime(vol, t + at + dur - 0.06);
      g.gain.exponentialRampToValueAtTime(1e-4, t + at + dur);
      o.connect(lp);
      lp.connect(g);
      g.connect(master);
      o.start(t + at);
      o.stop(t + at + dur + 0.05);
    };
    const tone = (freq, at, len, vol, type) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t + at);
      g.gain.setValueAtTime(1e-4, t + at);
      g.gain.exponentialRampToValueAtTime(vol, t + at + 8e-3);
      g.gain.exponentialRampToValueAtTime(1e-4, t + at + len);
      o.connect(g);
      g.connect(master);
      o.start(t + at);
      o.stop(t + at + len + 0.05);
    };
    if (kind === "out") {
      whirr(0, 0.42, 110, 190, 0.22);
      for (let i = 0; i < 16; i++) flick(0.14 + i * 0.034 + Math.random() * 0.01, 0.5 + Math.random() * 0.4, 3200 + Math.random() * 2800);
      tone(86, 0.72, 0.14, 0.5, "sine");
      flick(0.72, 0.7, 1500);
    } else {
      flick(0, 0.5, 2400);
      whirr(0.02, 0.4, 210, 120, 0.2);
      for (let i = 0; i < 14; i++) flick(0.1 + i * 0.03 + Math.random() * 0.01, 0.45 + Math.random() * 0.35, 2800 + Math.random() * 2600);
      tone(1568, 0.58, 0.32, 0.3, "sine");
      tone(2093, 0.66, 0.5, 0.26, "sine");
      tone(3136, 0.66, 0.25, 0.08, "sine");
    }
  } catch {
  }
}
const GLASS = [[1, 100], [2, 80], [4, 60], [8, 40]];
function TopGlass({ op }) {
  const display = useTransform(op, (v) => v > 0.01 ? "block" : "none");
  return /* @__PURE__ */ React.createElement(motion.div, { "aria-hidden": "true", className: "absolute left-0 right-0 top-0 pointer-events-none", style: { zIndex: 30, height: "calc(env(safe-area-inset-top, 0px) + 64px)", opacity: op, display } }, GLASS.map(([b, e]) => /* @__PURE__ */ React.createElement("div", { key: b, className: "absolute inset-0", style: { backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, WebkitMaskImage: `linear-gradient(to bottom, #000 0%, transparent ${e}%)`, maskImage: `linear-gradient(to bottom, #000 0%, transparent ${e}%)` } })), /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0", style: { background: "linear-gradient(to bottom, rgba(12,12,14,.92) 0%, rgba(12,12,14,.66) 28%, rgba(60,60,66,.26) 62%, rgba(250,250,250,0) 100%)" } }));
}
const EASE = [0.32, 0.72, 0, 1];
const SAVING_MS = 900, BLOOM_MS = 420, SHOW_MS = 3600, HOLD_MS = 800;
const GLOWS = [
  { c: "139,92,246", pos: { left: "-28%", bottom: "-26%" }, dur: "3.6s", delay: "0s", a: 0.7 },
  { c: "245,158,11", pos: { right: "-30%", bottom: "-28%" }, dur: "4.2s", delay: "-1.4s", a: 0.62 },
  { c: "94,234,212", pos: { left: "18%", bottom: "-38%" }, dur: "3.9s", delay: "-2.4s", a: 0.5 }
];
const layerStyle = (show) => ({ opacity: show ? 1 : 0, transform: show ? "none" : "translateY(6px)", visibility: show ? "visible" : "hidden", pointerEvents: show ? "auto" : "none", transition: `opacity .3s ease, transform .3s ease, visibility 0s linear ${show ? 0 : 0.3}s` });
const fadeStyle = (on) => ({ opacity: on ? 1 : 0, transform: on ? "scale(1)" : "scale(.6)", transition: "opacity .3s ease, transform .3s ease" });
const SBTN = "h-11 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-white/90 active:scale-[.97] transition-transform";
const SBTN_STYLE = { background: "rgba(255,255,255,.10)", border: "1px solid rgba(255,255,255,.14)", color: "#ffffff" };
function SaveFlow({ type, ready, blockMsg, onSave, onUndo, onRecat, cats, fmtAmt, soundOn }) {
  const rgb = type === "in" ? "34,197,94" : "239,68,68";
  const onColor = type === "in" ? "#052e12" : "#ffffff";
  const word = type === "in" ? "income" : "expense";
  const trigRef = useRef(null), wrapRef = useRef(null), rootRef = useRef(null), pillRef = useRef(null), rect = useRef(null);
  const prog = useMotionValue(0);
  const holdAnim = useRef(null), holding = useRef(false), marks = useRef([false, false, false]);
  const [pressed, setPressed] = useState(false);
  const [hint, setHint] = useState(false);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState("saving");
  const [mode, setMode] = useState("confirm");
  const [tx, setTx] = useState(null);
  const [bloom, setBloom] = useState(0);
  const [paused, setPaused] = useState(false);
  const [shake, setShake] = useState(false);
  const timers = useRef([]), closing = useRef(false), shownRef = useRef("saving"), reduce = useRef(false);
  const px = useMotionValue(0), py = useMotionValue(0), psx = useMotionValue(1), psy = useMotionValue(1);
  const bg = useMotionValue(`rgb(${rgb})`);
  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  };
  const buzz = (pat) => {
    try {
      if (navigator.vibrate) navigator.vibrate(pat);
    } catch {
    }
  };
  const walletOp = useTransform(prog, [0, 0.5, 0.75], [1, 1, 0]);
  const tickOp = useTransform(prog, [0.5, 0.8], [0, 1]);
  const tickLen = useTransform(prog, [0.55, 1], [0, 1]);
  useEffect(() => prog.on("change", (v) => {
    const t = marks.current;
    [0.33, 0.66].forEach((m, i) => {
      if (v >= m && !t[i]) {
        t[i] = true;
        buzz(6 + i * 6);
      }
    });
  }), [prog]);
  useEffect(() => {
    reduce.current = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => timers.current.forEach(clearTimeout);
  }, []);
  const flipFrom = (r) => {
    const n = pillRef.current.getBoundingClientRect();
    return { x: r.left + r.width / 2 - (n.left + n.width / 2), y: r.top + r.height / 2 - (n.top + n.height / 2), sx: r.width / n.width, sy: r.height / n.height };
  };
  useLayoutEffect(() => {
    if (!open || !pillRef.current) return;
    if (rootRef.current) rootRef.current.focus({ preventScroll: true });
    if (reduce.current) {
      px.set(0);
      py.set(0);
      psx.set(1);
      psy.set(1);
      bg.set("#0e0e11");
      return;
    }
    const f = flipFrom(rect.current);
    px.set(f.x);
    py.set(f.y);
    psx.set(f.sx);
    psy.set(f.sy);
    bg.set(`rgb(${rgb})`);
    const o = { duration: 0.5, ease: EASE };
    animateMV(px, 0, o);
    animateMV(py, 0, o);
    animateMV(psx, 1, o);
    animateMV(psy, 1, o);
    animateMV(bg, "#0e0e11", { duration: 0.45, ease: "easeOut" });
  }, [open]);
  useEffect(() => {
    if (phase !== "closing" || !pillRef.current || reduce.current) return;
    const r = trigRef.current ? trigRef.current.getBoundingClientRect() : rect.current;
    const f = flipFrom(r), o = { duration: 0.46, ease: EASE };
    animateMV(px, f.x, o);
    animateMV(py, f.y, o);
    animateMV(psx, f.sx, o);
    animateMV(psy, f.sy, o);
    animateMV(bg, `rgb(${rgb})`, { duration: 0.4, ease: "easeIn" });
  }, [phase]);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    setPhase("closing");
    setMode("confirm");
    later(() => {
      setOpen(false);
      closing.current = false;
      prog.set(0);
      if (trigRef.current) trigRef.current.focus({ preventScroll: true });
    }, reduce.current ? 200 : 480);
  };
  useEffect(() => {
    if (!open || phase !== "saved" || mode !== "confirm" || paused) return;
    const t = setTimeout(close, SHOW_MS);
    return () => clearTimeout(t);
  }, [open, phase, mode, paused, bloom]);
  const begin = () => {
    if (open) return;
    const r = wrapRef.current.getBoundingClientRect();
    rect.current = { left: r.left, top: r.top, width: r.width, height: r.height };
    const t = onSave();
    if (!t) {
      prog.set(0);
      return;
    }
    closing.current = false;
    shownRef.current = "saving";
    setTx(t);
    setPhase("saving");
    setMode("confirm");
    setPaused(false);
    setOpen(true);
    buzz(8);
    later(() => {
      setBloom((b) => b + 1);
      if (soundOn) playCash(type);
      buzz([10, 40, 16]);
    }, SAVING_MS);
    later(() => setPhase((ph) => ph === "saving" ? "saved" : ph), SAVING_MS + BLOOM_MS);
  };
  const startHold = () => {
    if (open || holding.current) return;
    if (!ready) {
      buzz(30);
      setShake(true);
      later(() => setShake(false), 1200);
      return;
    }
    audioCtx();
    holding.current = true;
    marks.current = [false, false, false];
    setHint(false);
    setPressed(true);
    buzz(8);
    holdAnim.current = animateMV(prog, 1, { duration: HOLD_MS / 1e3, ease: "linear", onComplete: () => {
      holdAnim.current = null;
      holding.current = false;
      setPressed(false);
      begin();
    } });
  };
  const endHold = () => {
    if (!holdAnim.current) return;
    if (holdAnim.current.stop) holdAnim.current.stop();
    holdAnim.current = null;
    holding.current = false;
    setPressed(false);
    animateMV(prog, 0, { duration: 0.28, ease: "easeOut" });
    setHint(true);
    later(() => setHint(false), 1300);
  };
  const down = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    startHold();
  };
  const keyDown = (e) => {
    if (e.key !== "Enter" && e.key !== " " || e.repeat) return;
    e.preventDefault();
    startHold();
  };
  const keyUp = (e) => {
    if (e.key === "Enter" || e.key === " ") endHold();
  };
  const undo = () => {
    onUndo(tx);
    setPhase("undone");
    buzz(12);
    later(close, 700);
  };
  const pick = (c) => {
    const t2 = onRecat(tx, c);
    setTx(t2);
    setMode("confirm");
    setBloom((b) => b + 1);
    buzz(10);
  };
  const onKey = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (mode === "pick") setMode("confirm");
      else if (phase === "saved") close();
      return;
    }
    if (e.key !== "Tab" || !rootRef.current) return;
    const f = Array.from(rootRef.current.querySelectorAll("button")).filter((b) => getComputedStyle(b).visibility !== "hidden");
    if (!f.length) {
      e.preventDefault();
      return;
    }
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) {
      e.preventDefault();
      f[f.length - 1].focus();
    } else if (!e.shiftKey && i === f.length - 1) {
      e.preventDefault();
      f[0].focus();
    }
  };
  if (phase !== "closing") shownRef.current = phase;
  const shown = shownRef.current, leaving = phase === "closing";
  const cat = tx ? tx.category : "";
  const msg = shown === "saving" ? `Saving to ${cat}\u2026` : shown === "undone" ? "Entry removed" : `Saved to ${cat}`;
  const small = bloom > 1;
  const textSpan = (on, text) => /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "absolute inset-0 flex items-center truncate text-[15px] font-semibold", style: { color: "#f4f4f5", opacity: on ? 1 : 0, transform: on ? "none" : "translateY(5px)", filter: on ? "blur(0)" : "blur(4px)", transition: "opacity .35s ease, transform .35s ease, filter .35s ease" } }, text);
  const overlay = open && ReactDOM.createPortal(
    /* @__PURE__ */ React.createElement("div", { ref: rootRef, "data-no-swipe": true, role: "dialog", "aria-modal": "true", "aria-label": shown === "undone" ? "Entry removed" : "Saving entry", tabIndex: -1, onKeyDown: onKey, className: "fixed inset-0 outline-none", style: { zIndex: 200, fontFamily: "var(--font-body)" } }, /* @__PURE__ */ React.createElement(
      motion.div,
      {
        className: "absolute inset-0",
        initial: { opacity: 0 },
        animate: { opacity: leaving ? 0 : 1 },
        transition: { duration: 0.4, ease: EASE },
        onClick: () => {
          if (phase === "saved" && mode === "confirm") close();
        },
        style: { background: "rgba(8,8,11,.58)", backdropFilter: "blur(16px) saturate(1.15)", WebkitBackdropFilter: "blur(16px) saturate(1.15)" }
      }
    ), /* @__PURE__ */ React.createElement(motion.div, { "aria-hidden": "true", className: "absolute inset-0 overflow-hidden pointer-events-none", initial: { opacity: 0 }, animate: { opacity: leaving ? 0 : shown === "saving" ? 1 : 0.6 }, transition: { duration: shown === "saving" ? 0.6 : 1.4, ease: EASE } }, GLOWS.map((g, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "absolute rounded-full sv-breathe", style: { ...g.pos, width: "min(100vw, 760px)", aspectRatio: "1", background: `radial-gradient(circle, rgba(${g.c},${g.a}) 0%, rgba(${g.c},0) 66%)`, animationDuration: g.dur, animationDelay: g.delay, willChange: "transform, opacity" } })), /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 sv-breathe", style: { boxShadow: "inset 0 0 90px 6px rgba(139,92,246,.30), inset 0 -80px 120px -20px rgba(245,158,11,.22), inset 0 70px 110px -30px rgba(94,234,212,.18)", animationDuration: "4.6s" } })), bloom > 0 && !reduce.current && /* @__PURE__ */ React.createElement(
      motion.div,
      {
        key: bloom,
        "aria-hidden": "true",
        className: "absolute pointer-events-none",
        initial: { y: "62vh", scale: 0.7, opacity: 0 },
        animate: { y: small ? "-8vh" : "-38vh", scale: 1.15, opacity: [0, small ? 0.6 : 1, 0] },
        transition: { y: { duration: small ? 0.8 : 1.25, ease: EASE }, scale: { duration: small ? 0.8 : 1.25, ease: EASE }, opacity: { duration: small ? 0.8 : 1.25, times: [0, 0.45, 1], ease: "easeInOut" } },
        style: { left: "50%", top: "50%", width: "min(120vw, 900px)", aspectRatio: "1", translate: "-50% -50%", willChange: "transform, opacity", background: "radial-gradient(circle, rgba(255,255,255,.92) 0%, rgba(254,232,200,.8) 16%, rgba(245,158,11,.55) 36%, rgba(139,92,246,.5) 58%, rgba(139,92,246,0) 72%)" }
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 grid place-items-center pointer-events-none" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col", style: { width: "min(320px, calc(100vw - 32px))" } }, /* @__PURE__ */ React.createElement(motion.div, { ref: pillRef, className: "pointer-events-auto relative w-full overflow-hidden", style: { x: px, y: py, scaleX: psx, scaleY: psy, height: 56, borderRadius: 28, background: bg, border: "1px solid rgba(255,255,255,.10)", boxShadow: shown === "saved" ? "0 10px 40px rgba(0,0,0,.5), 0 0 46px rgba(94,234,212,.22)" : "0 10px 40px rgba(0,0,0,.5), 0 0 40px rgba(139,92,246,.2)", transition: "box-shadow .8s ease" } }, /* @__PURE__ */ React.createElement(motion.div, { className: "absolute inset-0", initial: { opacity: 0 }, animate: { opacity: leaving ? 0 : 1 }, transition: { delay: leaving ? 0 : 0.14, duration: 0.25 } }, /* @__PURE__ */ React.createElement("span", { className: "absolute left-4 top-4 h-6 w-6", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("span", { className: "absolute inset-0", style: fadeStyle(shown === "saving") }, /* @__PURE__ */ React.createElement("svg", { className: "sv-spin", width: "24", height: "24", viewBox: "0 0 24 24", fill: "none" }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9", stroke: "rgba(255,255,255,.2)", strokeWidth: "2.5" }), /* @__PURE__ */ React.createElement("path", { d: "M12 3a9 9 0 0 1 9 9", stroke: "#ffffff", strokeWidth: "2.5", strokeLinecap: "round" }))), /* @__PURE__ */ React.createElement("span", { className: "absolute inset-0", style: fadeStyle(shown === "saved") }, /* @__PURE__ */ React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none" }, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "11", fill: "#f4f4f5" }), /* @__PURE__ */ React.createElement(motion.path, { d: "M7 12.5l3.2 3.2L17 8.8", stroke: "#0e0e11", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", initial: false, animate: { pathLength: shown === "saved" ? 1 : 0 }, transition: { duration: 0.35, delay: shown === "saved" ? 0.1 : 0 } }))), /* @__PURE__ */ React.createElement("span", { className: "absolute inset-0", style: fadeStyle(shown === "undone") }, /* @__PURE__ */ React.createElement("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "#f4f4f5", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ React.createElement("path", { d: "M9 14L4 9l5-5" }), /* @__PURE__ */ React.createElement("path", { d: "M4 9h10a6 6 0 0 1 0 12h-3" })))), /* @__PURE__ */ React.createElement("span", { className: "absolute top-0 bottom-0", style: { left: 52, right: 84 } }, textSpan(shown === "saving", `Saving to ${cat}\u2026`), textSpan(shown === "saved", `Saved to ${cat}`), textSpan(shown === "undone", "Entry removed")), /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "num absolute right-5 top-0 bottom-0 flex items-center text-sm font-semibold", style: { color: "rgba(244,244,245,.62)" } }, tx ? (tx.type === "in" ? "+" : "\u2212") + fmtAmt(tx) : "")), /* @__PURE__ */ React.createElement("span", { role: "status", className: "sr-only" }, msg)), /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "relative w-full mt-3 pointer-events-auto",
        style: { height: 44 },
        onPointerEnter: () => setPaused(true),
        onPointerLeave: () => setPaused(false),
        onFocusCapture: () => setPaused(true),
        onBlurCapture: () => setPaused(false)
      },
      /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 flex gap-2", style: layerStyle(mode === "confirm" && shown === "saved" && !leaving) }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: undo, className: SBTN + " px-5", style: SBTN_STYLE }, /* @__PURE__ */ React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M9 14L4 9l5-5" }), /* @__PURE__ */ React.createElement("path", { d: "M4 9h10a6 6 0 0 1 0 12h-3" })), "Undo"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setMode("pick"), "aria-haspopup": "true", className: SBTN + " flex-1", style: SBTN_STYLE }, "Change category")),
      /* @__PURE__ */ React.createElement("div", { className: "scroll absolute inset-0 flex items-center gap-2 overflow-x-auto", "data-no-swipe": true, style: layerStyle(mode === "pick") }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setMode("confirm"), "aria-label": "Back", className: SBTN + " w-11 shrink-0", style: SBTN_STYLE }, /* @__PURE__ */ React.createElement("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: "M15 5l-7 7 7 7" }))), cats.map((c) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: c,
          type: "button",
          onClick: () => pick(c),
          "aria-pressed": cat === c,
          className: SBTN + " shrink-0 pl-3 pr-4",
          style: { ...SBTN_STYLE, borderColor: cat === c ? CATS[c].color : "rgba(255,255,255,.14)", background: cat === c ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.10)" }
        },
        /* @__PURE__ */ React.createElement("span", { style: { color: CATS[c].color } }, /* @__PURE__ */ React.createElement(Icon, { name: CATS[c].icon, size: 15 })),
        c
      )))
    )))),
    document.body
  );
  return /* @__PURE__ */ React.createElement("div", { ref: wrapRef, className: "relative h-[60px]" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      ref: trigRef,
      type: "button",
      "aria-pressed": open && phase !== "closing",
      "aria-label": `Press and hold to save ${word}. With a keyboard, press and hold Enter.`,
      onPointerDown: down,
      onPointerUp: endHold,
      onPointerCancel: endHold,
      onLostPointerCapture: endHold,
      onBlur: endHold,
      onKeyDown: keyDown,
      onKeyUp: keyUp,
      onContextMenu: (e) => e.preventDefault(),
      className: "relative w-full h-full rounded-full overflow-hidden select-none text-[15px] font-semibold inline-flex items-center justify-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0c0e]" + (shake ? " hold-shake" : ""),
      style: { background: `rgb(${rgb})`, backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0) 62%)", color: onColor, boxShadow: `0 0 34px rgba(${rgb},.55), inset 0 1px 0 rgba(255,255,255,.35)`, opacity: open ? 0 : 1, pointerEvents: open ? "none" : "auto", transform: pressed ? "scale(.975)" : "none", transition: "opacity .18s ease, transform .18s ease", touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }
    },
    /* @__PURE__ */ React.createElement(motion.span, { "aria-hidden": "true", className: "absolute inset-0 pointer-events-none", style: { scaleX: prog, transformOrigin: "0 50%", background: "linear-gradient(90deg, rgba(255,255,255,.10), rgba(255,255,255,.36))" } }),
    /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "relative h-[22px] w-[22px]" }, /* @__PURE__ */ React.createElement(motion.span, { className: "absolute inset-0 grid place-items-center", style: { opacity: walletOp } }, /* @__PURE__ */ React.createElement(Icon, { name: "wallet", size: 22, stroke: 2.2 })), /* @__PURE__ */ React.createElement(motion.svg, { className: "absolute inset-0", width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", style: { opacity: tickOp } }, /* @__PURE__ */ React.createElement(motion.path, { d: "M5 12.5l4.5 4.5L19 7", style: { pathLength: tickLen } }))),
    /* @__PURE__ */ React.createElement("span", { className: "relative" }, shake ? blockMsg || "Enter an amount first" : hint ? "Keep holding to save" : `Hold to save ${word}`)
  ), overlay);
}
function AnimatedAmount({ text, prefix }) {
  const ref = useRef(null);
  const prev = useRef(/* @__PURE__ */ new Map());
  const chars = Array.from(String(text));
  let n = 0;
  const keys = chars.map((ch, i) => {
    if (ch !== ",") return n++ + "-" + ch;
    return "c" + chars.slice(i + 1).join("").match(/^[\d,]*/)[0].replace(/,/g, "").length;
  });
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !root.parentElement) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = root.parentElement.getBoundingClientRect();
    const next = /* @__PURE__ */ new Map();
    root.querySelectorAll("[data-k]").forEach((el) => {
      let tx = 0, ty = 0;
      const running = el.getAnimations ? el.getAnimations() : [];
      if (running.length) {
        try {
          const m = new DOMMatrix(getComputedStyle(el).transform);
          tx = m.e;
          ty = m.f;
        } catch {
        }
        running.forEach((a) => a.cancel());
      }
      const r = el.getBoundingClientRect();
      const cur = { x: r.left - base.left, b: r.bottom - base.top, h: r.height };
      next.set(el.dataset.k, cur);
      const p = prev.current.get(el.dataset.k);
      if (p && !reduce && el.animate) {
        const dx = p.x + tx - cur.x, dy = p.b + ty - cur.b, sc = p.h / cur.h;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sc - 1) > 0.01) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sc})` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" });
        }
      }
    });
    prev.current = next;
  }, [text, prefix]);
  return /* @__PURE__ */ React.createElement("span", { ref, className: "inline-flex items-baseline", role: "text", "aria-label": (prefix || "") + String(text).trim() }, prefix && /* @__PURE__ */ React.createElement("span", { "data-k": "prefix", "aria-hidden": "true", className: "amt-ch amt-static", style: { opacity: 0.55, fontSize: "0.62em", marginRight: "0.12em" } }, /* @__PURE__ */ React.createElement("span", { className: "amt-in" }, prefix)), chars.map((ch, i) => /* @__PURE__ */ React.createElement("span", { key: keys[i], "data-k": keys[i], "aria-hidden": "true", className: "amt-ch" + (ch === "," ? " amt-comma" : "") }, /* @__PURE__ */ React.createElement("span", { className: "amt-in" }, ch))));
}
const Key = React.memo(function Key2({ k, kind, type, h }) {
  const light = kind === "op" || kind === "eq", fn = kind === "fn", inc = type === "in";
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      "aria-label": k === "\u232B" ? "Backspace" : k === "C" ? "Clear" : k,
      className: "key-btn num h-12 rounded-full text-xl font-medium " + (kind === "wide" ? "col-span-2" : "") + (light ? " key-light" : ""),
      style: { background: light ? "#ffffff" : fn ? inc ? "#22c55e" : "#ef4444" : "var(--surface-2)", color: light ? "#111111" : fn ? inc ? "#052e12" : "#ffffff" : "var(--fg)", boxShadow: fn ? `0 0 16px ${inc ? "rgba(34,197,94,.35)" : "rgba(239,68,68,.35)"}` : "none" },
      onPointerDown: (e) => h.current.keyDown(e, k),
      onPointerUp: (e) => h.current.keyUp(e, k),
      onPointerLeave: () => h.current.keyAbort(),
      onPointerCancel: () => h.current.keyAbort(),
      onClick: (e) => {
        if (e.detail === 0) h.current.onKey(k);
      }
    },
    k
  );
});
const slotStyle = (on) => ({ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(5px)", filter: on ? "blur(0)" : "blur(4px)", transition: "opacity .3s ease, transform .3s ease, filter .3s ease" });
function Calc({ draft, save, remove, sym, currency, rate, toInr, toDisplay, setTab, setCalDate, soundOn }) {
  const [expr, setExpr] = useState("");
  const [type, setType] = useState(draft.type);
  const [cat, setCat] = useState(draft.type === "in" ? "Salary" : "Food");
  const [date, setDate] = useState(draft.date);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [limit, setLimit] = useState(null);
  const [shakeOn, setShakeOn] = useState(false);
  const [saved, setSaved] = useState(false);
  const draftRef = useRef(null);
  useEffect(() => {
    setType(draft.type);
    setCat(draft.type === "in" ? "Salary" : "Food");
    setDate(draft.date);
  }, [draft]);
  const cats = type === "in" ? IN_CATS : OUT_CATS;
  const result = evaluate(expr);
  const hasOp = /[+\-*/×÷−]/.test(expr.replace(/^-/, ""));
  const inr = currency === "INR";
  const maxDisp = Math.floor(toDisplay(MAX_INR) * 100) / 100;
  const maxLabel = sym + groupExpr(String(maxDisp), inr);
  const over = result !== null && result > maxDisp;
  const topText = hasOp ? groupExpr(expr, inr) + (result !== null ? " =" : "") : "\xA0";
  const mainText = hasOp ? result !== null ? result.toLocaleString(inr ? "en-IN" : "en-US", { maximumFractionDigits: 2 }) : "\u2026" : expr ? groupExpr(expr, inr) : "0";
  const mainSize = Math.round(Math.max(24, Math.min(56, 56 - Math.max(0, mainText.length + 1 - 5) * 3.1)));
  const conv = (result === null ? 0 : result) * (inr ? 1 / rate : rate);
  const convText = "\u2248 " + (inr ? "$" : "\u20B9") + conv.toLocaleString(inr ? "en-US" : "en-IN", { maximumFractionDigits: 2 });
  const warn = limit ? limit.n > 1 ? "Still at the limit" : `Maximum amount is ${maxLabel}` : over ? `Result is above ${maxLabel}` : "";
  const lastWarn = useRef("");
  if (warn) lastWarn.current = warn;
  useEffect(() => {
    if (!limit) return;
    const t = setTimeout(() => setLimit(null), 2800);
    return () => clearTimeout(t);
  }, [limit]);
  const reject = () => {
    try {
      if (navigator.vibrate) navigator.vibrate([18, 40, 18]);
    } catch {
    }
    setLimit((l) => ({ n: l ? l.n + 1 : 1 }));
    setShakeOn(true);
    setTimeout(() => setShakeOn(false), 420);
  };
  const press = (v) => {
    const ops = "+\u2212\xD7\xF7";
    let nx;
    if (ops.includes(v)) {
      if (!expr) {
        if (v !== "\u2212") return;
        nx = "\u2212";
      } else if (ops.includes(expr.slice(-1))) nx = expr.slice(0, -1) + v;
      else nx = expr + v;
    } else if (v === ".") {
      const last = expr.split(/[+−×÷]/).pop();
      if (last.includes(".")) return;
      nx = expr + (last === "" ? "0." : ".");
    } else nx = expr + v;
    if (!ops.includes(v)) {
      const parts = nx.split(/[+−×÷]/);
      if (/\.\d{3,}$/.test(parts[parts.length - 1])) return;
      if (parts.some((p) => (parseFloat(p) || 0) > maxDisp)) {
        reject();
        return;
      }
    }
    setErr("");
    setLimit(null);
    setExpr(nx);
  };
  const eq = () => {
    if (result !== null) setExpr(String(Math.round(result * 100) / 100));
  };
  const submit = () => {
    const v = evaluate(expr);
    if (v === null || v <= 0) {
      setErr("Enter an amount greater than zero.");
      return null;
    }
    if (v > maxDisp) {
      setErr(`Amounts above ${maxLabel} are not allowed.`);
      return null;
    }
    const tx = { id: "t" + Date.now() + Math.random().toString(36).slice(2, 6), type, category: cat, amount: Math.round(toInr(v) * 100) / 100, date, note: note.trim() };
    draftRef.current = { expr, note, cat, date, type };
    save(tx);
    setExpr("");
    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
    setCalDate(date);
    return tx;
  };
  const undoSave = (tx) => {
    remove(tx.id);
    const d = draftRef.current;
    if (d) {
      setType(d.type);
      setCat(d.cat);
      setDate(d.date);
      setNote(d.note);
      setExpr(d.expr);
    }
  };
  const recat = (tx, c) => {
    const t2 = { ...tx, category: c };
    save(t2);
    return t2;
  };
  const fmtAmt = (t) => sym + groupExpr(String(Math.round(toDisplay(t.amount) * 100) / 100), currency === "INR");
  const keys = [["C", "fn"], ["\u232B", "fn"], ["\xF7", "op"], ["\xD7", "op"], ["7"], ["8"], ["9"], ["\u2212", "op"], ["4"], ["5"], ["6"], ["+", "op"], ["1"], ["2"], ["3"], ["=", "eq"], ["0", "wide"], ["."], ["00"]];
  const repeat = useRef(null);
  const stopRepeat = () => {
    if (repeat.current) {
      clearTimeout(repeat.current.t);
      clearInterval(repeat.current.i);
      repeat.current = null;
    }
  };
  useEffect(() => stopRepeat, []);
  const onKey = (k) => k === "C" ? (setExpr(""), setErr(""), setLimit(null)) : k === "\u232B" ? (setLimit(null), setExpr((e) => e.slice(0, -1))) : k === "=" ? eq() : press(k);
  const tap = (k) => {
    try {
      if (navigator.vibrate) navigator.vibrate(6);
    } catch {
    }
    onKey(k);
  };
  const press0 = useRef(null);
  const keyDown = (e, k) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    press0.current = { x: e.clientX, y: e.clientY, k };
    if (k === "\u232B") {
      tap(k);
      stopRepeat();
      const r = {};
      r.t = setTimeout(() => {
        r.i = setInterval(() => onKey("\u232B"), 70);
      }, 380);
      repeat.current = r;
    }
  };
  const keyUp = (e, k) => {
    const p = press0.current;
    press0.current = null;
    stopRepeat();
    if (!p || p.k !== k || k === "\u232B") return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14) tap(k);
  };
  const keyAbort = () => {
    press0.current = null;
    stopRepeat();
  };
  const hRef = useRef({});
  hRef.current = { keyDown, keyUp, keyAbort, onKey };
  return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-6 md:items-start" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex p-1 rounded-full border", style: { background: "var(--surface)", borderColor: "var(--line)" }, role: "group", "aria-label": "Entry type" }, [["out", "Expense", "var(--out)"], ["in", "Income", "var(--in)"]].map(([t, l, col]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: t,
      onClick: () => {
        setType(t);
        setCat(t === "in" ? "Salary" : "Food");
      },
      "aria-pressed": type === t,
      className: "flex-1 py-2.5 rounded-full text-sm font-semibold transition-colors",
      style: { background: type === t ? col : "transparent", color: type === t ? t === "in" ? "#052e12" : "#fff" : "var(--muted)" }
    },
    l
  ))), /* @__PURE__ */ React.createElement("div", { className: "scroll flex gap-2 overflow-x-auto -mx-1 px-1 py-0.5" }, cats.map((c) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: c,
      onClick: () => setCat(c),
      "aria-pressed": cat === c,
      className: "shrink-0 flex items-center gap-2 pl-2 pr-3.5 py-2 rounded-full text-sm border transition-colors",
      style: { background: cat === c ? "var(--surface-2)" : "var(--surface)", borderColor: cat === c ? CATS[c].color : "var(--line)", color: cat === c ? "var(--fg)" : "var(--muted)" }
    },
    /* @__PURE__ */ React.createElement("span", { style: { color: CATS[c].color } }, /* @__PURE__ */ React.createElement(Icon, { name: CATS[c].icon, size: 16 })),
    c
  ))), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("p", { className: "num flex justify-center min-h-[22px] text-base", style: { color: "var(--muted)" } }, /* @__PURE__ */ React.createElement(AnimatedAmount, { text: topText })), /* @__PURE__ */ React.createElement("p", { className: "num flex justify-center items-center font-bold mt-1" + (shakeOn ? " hold-shake" : ""), style: { height: 66, fontSize: mainSize, lineHeight: 1.18, color: warn && !limit ? "var(--out)" : type === "in" ? "var(--in)" : "var(--fg)", transition: "color .3s ease" } }, /* @__PURE__ */ React.createElement(AnimatedAmount, { text: mainText, prefix: sym })), /* @__PURE__ */ React.createElement("div", { className: "relative h-[22px] mt-1 text-[13px] font-medium", "aria-live": "polite" }, /* @__PURE__ */ React.createElement("span", { className: "absolute inset-0 grid place-items-center num", style: { color: "var(--muted)", ...slotStyle(!warn) } }, convText), /* @__PURE__ */ React.createElement("span", { className: "absolute inset-0 grid place-items-center", style: { color: "var(--out)", ...slotStyle(!!warn) } }, warn || lastWarn.current)), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-[1fr_auto] gap-2 mt-3" }, /* @__PURE__ */ React.createElement("input", { id: "note", "aria-label": "Note", value: note, onChange: (e) => setNote(e.target.value), placeholder: "Add a note", className: "min-w-0 rounded-2xl px-4 py-3 text-sm outline-none", style: { background: "var(--bg)", color: "var(--fg)" } }), /* @__PURE__ */ React.createElement("input", { id: "date", "aria-label": "Date", type: "date", value: date, max: todayIso(), onChange: (e) => e.target.value && setDate(e.target.value), className: "rounded-2xl px-3 py-3 text-sm outline-none", style: { background: "var(--bg)", color: "var(--fg)" } })))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-4 gap-2" }, keys.map(([k, kind]) => /* @__PURE__ */ React.createElement(Key, { key: k, k, kind, type, h: hRef }))), err && /* @__PURE__ */ React.createElement("p", { role: "alert", className: "text-sm text-center", style: { color: "var(--out)" } }, err), /* @__PURE__ */ React.createElement(SaveFlow, { type, ready: result !== null && result > 0 && !over, blockMsg: over ? "Above the amount limit" : "", onSave: submit, onUndo: undoSave, onRecat: recat, cats, fmtAmt, soundOn })));
}
function Cal({ txs, fmt, calDate, setCalDate, startAdd, setEditing, remove, toggleVoid }) {
  const sel = parse(calDate);
  const [view, setView] = useState({ y: sel.getFullYear(), m: sel.getMonth() });
  const byDay = useMemo(() => {
    const o = {};
    txs.forEach((t) => {
      (o[t.date] = o[t.date] || []).push(t);
    });
    return o;
  }, [txs]);
  const first = new Date(view.y, view.m, 1);
  const dim = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first.getDay(); i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(d);
  const shift = (n) => {
    const d = new Date(view.y, view.m + n, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };
  const list = byDay[calDate] || [];
  const spent = list.filter((t) => t.type === "out" && !t.void).reduce((s, t) => s + t.amount, 0);
  const earned = list.filter((t) => t.type === "in" && !t.void).reduce((s, t) => s + t.amount, 0);
  const tI = todayIso();
  return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-4 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-6 md:items-start" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h2", { className: "text-3xl font-bold", style: { fontFamily: "var(--font-display)" } }, MONTHS[view.m], " ", /* @__PURE__ */ React.createElement("span", { style: { color: "var(--muted)" } }, view.y)), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1" }, [[-1, "left", "Previous month"], [1, "right", "Next month"]].map(([n, ic, l]) => /* @__PURE__ */ React.createElement("button", { key: n, onClick: () => shift(n), "aria-label": l, className: "h-10 w-10 grid place-items-center rounded-full border", style: { background: "var(--surface)", borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement(Icon, { name: ic, size: 18 }))))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1.5 mb-1.5" }, ["S", "M", "T", "W", "T", "F", "S"].map((d, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: "text-center text-[11px] font-medium", style: { color: "var(--muted)" } }, d))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1.5" }, cells.map((d, i) => {
    if (!d) return /* @__PURE__ */ React.createElement("span", { key: i });
    const ds = `${view.y}-${pad(view.m + 1)}-${pad(d)}`;
    const L = byDay[ds] || [];
    const hasIn = L.some((t) => t.type === "in"), hasOut = L.some((t) => t.type === "out");
    const isSel = ds === calDate, isToday = ds === tI;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: i,
        onClick: () => setCalDate(ds),
        "aria-label": longDate(ds) + (L.length ? `, ${L.length} transactions` : ""),
        "aria-pressed": isSel,
        className: "tap-btn aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 border transition-colors",
        style: { background: "var(--surface)", borderColor: isSel ? "var(--fg)" : isToday ? "#4a4a52" : "var(--surface)", color: ds > tI ? "#5c5c66" : "var(--fg)" }
      },
      /* @__PURE__ */ React.createElement("span", { className: "num text-sm font-medium" }, d),
      /* @__PURE__ */ React.createElement("span", { className: "flex gap-1 h-1.5" }, hasIn && /* @__PURE__ */ React.createElement("i", { className: "h-1.5 w-1.5 rounded-full", style: { background: "var(--in)" } }), hasOut && /* @__PURE__ */ React.createElement("i", { className: "h-1.5 w-1.5 rounded-full", style: { background: "var(--out)" } }))
    );
  })))), /* @__PURE__ */ React.createElement(Card, { className: "p-5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold" }, longDate(calDate)), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-0.5", style: { color: "var(--muted)" } }, list.length, " ", list.length === 1 ? "transaction" : "transactions")), /* @__PURE__ */ React.createElement("button", { onClick: () => startAdd("out", calDate), className: "shrink-0 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold", style: { background: "var(--fg)", color: "#111" } }, /* @__PURE__ */ React.createElement(Icon, { name: "plus", size: 16 }), "Add entry")), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2 mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl p-4", style: { background: "var(--surface-2)" } }, /* @__PURE__ */ React.createElement("p", { className: "num text-lg font-semibold break-words", style: { color: "var(--out)", lineHeight: "24px" } }, /* @__PURE__ */ React.createElement(Amt, { v: fmt(spent) })), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-1", style: { color: "var(--muted)" } }, "Spent")), /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl p-4", style: { background: "var(--surface-2)" } }, /* @__PURE__ */ React.createElement("p", { className: "num text-lg font-semibold break-words", style: { color: "var(--in)", lineHeight: "24px" } }, /* @__PURE__ */ React.createElement(Amt, { v: fmt(earned) })), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-1", style: { color: "var(--muted)" } }, "Earned"))), list.length ? /* @__PURE__ */ React.createElement(TxList, { cards: true, items: list, fmt, setEditing, remove, toggleVoid }) : /* @__PURE__ */ React.createElement("p", { className: "py-6 text-center text-sm", style: { color: "var(--muted)" } }, "Nothing recorded on this day.")));
}
function periodRange(period, offset) {
  const now = /* @__PURE__ */ new Date();
  now.setHours(0, 0, 0, 0);
  if (period === "Yearly") {
    const end2 = new Date(now.getFullYear(), now.getMonth() - 12 * offset, 1);
    return { start: new Date(end2.getFullYear(), end2.getMonth() - 11, 1), end: end2, endDay: new Date(end2.getFullYear(), end2.getMonth() + 1, 0) };
  }
  const n = period === "Weekly" ? 7 : 30;
  const end = new Date(now);
  end.setDate(end.getDate() - n * offset);
  const start = new Date(end);
  start.setDate(start.getDate() - (n - 1));
  return { start, end, endDay: end, n };
}
function rangeLabel(period, offset) {
  const { start, end } = periodRange(period, offset);
  const m = (d) => MONTHS[d.getMonth()].slice(0, 3);
  if (period === "Yearly") return `${m(start)} ${start.getFullYear()} \u2013 ${m(end)} ${end.getFullYear()}`;
  return `${start.getDate()} ${m(start)}${start.getFullYear() !== end.getFullYear() ? " " + start.getFullYear() : ""} \u2013 ${end.getDate()} ${m(end)} ${end.getFullYear()}`;
}
function buildSeries(txs, period, type, toDisplay, offset = 0, cat = null) {
  const { end, n } = periodRange(period, offset);
  let buckets = [];
  const match = (t) => t.type === type && (!cat || t.category === cat);
  if (period === "Yearly") {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(end.getFullYear(), end.getMonth() - i, 1);
      buckets.push({ key: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, label: MONTHS[d.getMonth()].slice(0, 3), v: 0 });
    }
    txs.forEach((t) => {
      if (!match(t)) return;
      const b = buckets.find((b2) => b2.key === t.date.slice(0, 7));
      if (b) b.v += t.amount;
    });
  } else {
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(end);
      d.setDate(d.getDate() - i);
      buckets.push({ key: iso(d), label: period === "Weekly" ? d.toLocaleDateString("en-US", { weekday: "short" }) : String(d.getDate()), v: 0 });
    }
    txs.forEach((t) => {
      if (!match(t)) return;
      const b = buckets.find((b2) => b2.key === t.date);
      if (b) b.v += t.amount;
    });
  }
  if (period === "Monthly") {
    const g = [];
    for (let j = 0; j < buckets.length; j += 3) {
      const part = buckets.slice(j, j + 3);
      const last = parse(part[part.length - 1].key);
      g.push({ key: part[part.length - 1].key, label: `${last.getDate()} ${MONTHS[last.getMonth()].slice(0, 3)}`, v: part.reduce((a, b) => a + b.v, 0) });
    }
    buckets = g;
  }
  const total = buckets.reduce((s, b) => s + b.v, 0);
  return { total, data: buckets.map((b) => ({ label: b.label, key: b.key, value: Math.round(toDisplay(b.v) * 100) / 100 })) };
}
const Chips = ({ options, value, onChange, color, onColor, label }) => /* @__PURE__ */ React.createElement("div", { className: "scroll flex gap-2 overflow-x-auto -mx-1 px-1 py-0.5 mb-3", role: "group", "aria-label": label }, [null, ...options].map((o) => /* @__PURE__ */ React.createElement(
  "button",
  {
    key: o || "all",
    onClick: () => onChange(o),
    "aria-pressed": value === o,
    className: "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors",
    style: { background: value === o ? color : "transparent", color: value === o ? onColor : "var(--muted)", borderColor: value === o ? color : "var(--line)" }
  },
  o || "All"
)));
function useReady(delay) {
  const [r, setR] = useState(false);
  useEffect(() => {
    let t;
    const id = requestAnimationFrame(() => {
      t = setTimeout(() => setR(true), delay);
    });
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
    };
  }, []);
  return r;
}
function Stats({ txs, fmt, compact, toDisplay, sym, cloudProps }) {
  const chartsReady = useReady(60);
  const chartsReady2 = useReady(260);
  const [period, setPeriod] = useState("Monthly");
  const [offset, setOffset] = useState(0);
  const [spendCat, setSpendCat] = useState(null);
  const [earnCat, setEarnCat] = useState(null);
  const changePeriod = (p) => {
    setPeriod(p);
    setOffset(0);
  };
  const spendAll = useMemo(() => buildSeries(txs, period, "out", toDisplay, offset), [txs, period, toDisplay, offset]);
  const earnAll = useMemo(() => buildSeries(txs, period, "in", toDisplay, offset), [txs, period, toDisplay, offset]);
  const spend = useMemo(() => spendCat ? buildSeries(txs, period, "out", toDisplay, offset, spendCat) : spendAll, [txs, period, toDisplay, offset, spendCat, spendAll]);
  const earn = useMemo(() => earnCat ? buildSeries(txs, period, "in", toDisplay, offset, earnCat) : earnAll, [txs, period, toDisplay, offset, earnCat, earnAll]);
  const net = earnAll.total - spendAll.total;
  const locale = sym === "\u20B9" ? "en-IN" : "en-US";
  const tip = ({ active, payload }) => active && payload && payload.length ? /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl px-3 py-2 text-xs border", style: { background: "var(--surface-2)", borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement("p", { style: { color: "var(--muted)" } }, payload[0].payload.label), /* @__PURE__ */ React.createElement("p", { className: "num font-semibold text-sm" }, sym, Number(payload[0].payload.value).toLocaleString(locale, { maximumFractionDigits: 2 }))) : null;
  const common = { margin: { top: 12, right: 16, left: 0, bottom: 0 } };
  const xi = period === "Monthly" ? 1 : 0;
  const axis = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(R.CartesianGrid, { stroke: "#2a2a30", vertical: false }), /* @__PURE__ */ React.createElement(R.XAxis, { dataKey: "label", axisLine: false, tickLine: false, interval: xi, tick: { fill: "#8e8e98", fontSize: 11 }, tickMargin: 8 }), /* @__PURE__ */ React.createElement(R.YAxis, { axisLine: false, tickLine: false, tickFormatter: compact, width: 52, tick: { fill: "#8e8e98", fontSize: 11 } }));
  const peak = useMemo(() => {
    let best = null;
    spend.data.forEach((d) => {
      if (d.value > 0 && (!best || d.value > best.value)) best = d;
    });
    return best;
  }, [spend]);
  const topCats = useMemo(() => {
    const { start, endDay } = periodRange(period, offset);
    const s0 = iso(start), s1 = iso(endDay);
    const o = {};
    txs.filter((t) => t.type === "out" && t.date >= s0 && t.date <= s1).forEach((t) => o[t.category] = (o[t.category] || 0) + t.amount);
    const tot = Object.values(o).reduce((a, b) => a + b, 0);
    return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, v]) => [c, v, v / tot]);
  }, [txs, period, offset]);
  const unit = period === "Monthly" ? "in 3-day blocks" : period === "Weekly" ? "by day" : "by month";
  const empty = (d) => d.total === 0;
  const Empty = ({ text }) => /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 grid place-items-center pointer-events-none" }, /* @__PURE__ */ React.createElement("span", { className: "text-sm rounded-full px-3 py-1.5", style: { background: "var(--surface-2)", color: "var(--muted)" } }, text));
  return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-5 md:items-start" }, /* @__PURE__ */ React.createElement("div", { className: "flex p-1 rounded-[16px] md:col-span-2", style: { background: "#1c1c1f", border: "1px solid var(--line)" }, role: "group", "aria-label": "Timeframe" }, ["Weekly", "Monthly", "Yearly"].map((p) => /* @__PURE__ */ React.createElement("button", { key: p, onClick: () => changePeriod(p), "aria-pressed": period === p, className: "flex-1 py-2 rounded-[12px] text-sm font-medium transition-colors", style: { background: period === p ? "#4a4a50" : "transparent", color: period === p ? "#fff" : "#b4b4bc" } }, p))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 md:col-span-2" }, /* @__PURE__ */ React.createElement("button", { onClick: () => setOffset(offset + 1), "aria-label": "Earlier period", className: "h-10 w-10 grid place-items-center rounded-full border", style: { background: "var(--surface)", borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "left", size: 18 })), /* @__PURE__ */ React.createElement("div", { className: "text-center min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold num" }, rangeLabel(period, offset)), offset > 0 ? /* @__PURE__ */ React.createElement("button", { onClick: () => setOffset(0), className: "text-xs", style: { color: "var(--in)" } }, "Back to latest") : /* @__PURE__ */ React.createElement("p", { className: "text-xs", style: { color: "var(--muted)" } }, "Latest ", period === "Weekly" ? "7 days" : period === "Monthly" ? "30 days" : "12 months")), /* @__PURE__ */ React.createElement("button", { onClick: () => setOffset(Math.max(0, offset - 1)), disabled: offset === 0, "aria-label": "Later period", className: "h-10 w-10 grid place-items-center rounded-full border disabled:opacity-30", style: { background: "var(--surface)", borderColor: "var(--line)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "right", size: 18 }))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-2 md:col-span-2" }, [["Income", earnAll.total, "var(--in)", "+"], ["Expenses", spendAll.total, "var(--out)", "\u2212"], ["Net", Math.abs(net), net >= 0 ? "var(--in)" : "var(--out)", net >= 0 ? "+" : "\u2212"]].map(([l, v, col, sg]) => /* @__PURE__ */ React.createElement("div", { key: l, className: "rounded-[20px] p-3 min-w-0", style: { background: "var(--surface)", border: "1px solid var(--line)" } }, /* @__PURE__ */ React.createElement("p", { className: "text-[11px]", style: { color: "var(--muted)" } }, l), /* @__PURE__ */ React.createElement("p", { className: "num text-[15px] font-semibold mt-1 whitespace-nowrap", title: fmt(v), style: { color: col } }, sg, compact(toDisplay(v)))))), /* @__PURE__ */ React.createElement(Card, { className: "p-5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3 mb-3" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold", style: { fontFamily: "var(--font-display)" } }, "Spend trend"), /* @__PURE__ */ React.createElement("div", { className: "text-right min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "num text-xl font-bold break-words" }, /* @__PURE__ */ React.createElement(Amt, { v: fmt(spend.total) })), /* @__PURE__ */ React.createElement("p", { className: "text-[11px]", style: { color: "var(--muted)" } }, "Total spent", spendCat ? " \xB7 " + spendCat : ""))), /* @__PURE__ */ React.createElement(Chips, { options: OUT_CATS, value: spendCat, onChange: setSpendCat, color: "#ef4444", onColor: "#fff", label: "Filter spending by category" }), /* @__PURE__ */ React.createElement("div", { className: "glow-red relative", style: { height: 210 } }, !chartsReady ? /* @__PURE__ */ React.createElement("div", { className: "skeleton h-full w-full" }) : /* @__PURE__ */ React.createElement(R.ResponsiveContainer, { width: "100%", height: "100%" }, /* @__PURE__ */ React.createElement(R.AreaChart, { data: spend.data, ...common }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("linearGradient", { id: "gs", x1: "0", y1: "0", x2: "0", y2: "1" }, /* @__PURE__ */ React.createElement("stop", { offset: "0%", stopColor: "#ef4444", stopOpacity: ".5" }), /* @__PURE__ */ React.createElement("stop", { offset: "100%", stopColor: "#ef4444", stopOpacity: "0" }))), axis, peak && /* @__PURE__ */ React.createElement(R.ReferenceLine, { x: peak.label, stroke: "#ef4444", strokeDasharray: "3 3", strokeOpacity: 0.7 }), /* @__PURE__ */ React.createElement(R.Tooltip, { content: tip, cursor: { stroke: "#ef4444", strokeDasharray: "3 3" } }), /* @__PURE__ */ React.createElement(R.Area, { animationDuration: 450, type: "monotone", dataKey: "value", stroke: "#f87171", strokeWidth: 2.5, fill: "url(#gs)", activeDot: { r: 6, fill: "#161618", stroke: "#ef4444", strokeWidth: 3 } }), peak && /* @__PURE__ */ React.createElement(R.ReferenceDot, { x: peak.label, y: peak.value, r: 6, fill: "#161618", stroke: "#ef4444", strokeWidth: 3, ifOverflow: "extendDomain" }))), empty(spend) && /* @__PURE__ */ React.createElement(Empty, { text: "No spending in this period" })), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-2", style: { color: "var(--muted)" } }, "Expenses ", unit, ". Tap the chart to see a value.")), /* @__PURE__ */ React.createElement(Card, { className: "p-5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3 mb-3" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold", style: { fontFamily: "var(--font-display)" } }, "Earnings & income"), /* @__PURE__ */ React.createElement("div", { className: "text-right min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "num text-xl font-bold break-words" }, /* @__PURE__ */ React.createElement(Amt, { v: fmt(earn.total) })), /* @__PURE__ */ React.createElement("p", { className: "text-[11px]", style: { color: "var(--muted)" } }, "Total earned", earnCat ? " \xB7 " + earnCat : ""))), /* @__PURE__ */ React.createElement(Chips, { options: IN_CATS, value: earnCat, onChange: setEarnCat, color: "#22c55e", onColor: "#052e12", label: "Filter income by source" }), /* @__PURE__ */ React.createElement("div", { className: "glow-green relative", style: { height: 210 } }, !chartsReady2 ? /* @__PURE__ */ React.createElement("div", { className: "skeleton h-full w-full" }) : /* @__PURE__ */ React.createElement(R.ResponsiveContainer, { width: "100%", height: "100%" }, /* @__PURE__ */ React.createElement(R.ComposedChart, { data: earn.data, ...common }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("linearGradient", { id: "gb", x1: "0", y1: "0", x2: "0", y2: "1" }, /* @__PURE__ */ React.createElement("stop", { offset: "0%", stopColor: "#22c55e", stopOpacity: ".85" }), /* @__PURE__ */ React.createElement("stop", { offset: "100%", stopColor: "#14532d", stopOpacity: ".25" }))), axis, /* @__PURE__ */ React.createElement(R.Tooltip, { content: tip, cursor: { fill: "#ffffff0d" } }), /* @__PURE__ */ React.createElement(R.Bar, { animationDuration: 450, dataKey: "value", fill: "url(#gb)", radius: [5, 5, 0, 0], maxBarSize: 20 }), /* @__PURE__ */ React.createElement(R.Line, { animationDuration: 450, type: "monotone", dataKey: "value", stroke: "#4ade80", strokeWidth: 2.5, dot: false, activeDot: { r: 5, fill: "#161618", stroke: "#4ade80", strokeWidth: 2.5 } }))), empty(earn) && /* @__PURE__ */ React.createElement(Empty, { text: "No income in this period" })), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-2", style: { color: "var(--muted)" } }, "Income ", unit, ". Tap a bar to see a value.")), /* @__PURE__ */ React.createElement("section", { "aria-label": "Top expenses" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-3 px-1" }, /* @__PURE__ */ React.createElement("h2", { className: "text-base font-semibold", style: { fontFamily: "var(--font-display)" } }, "Top expenses"), /* @__PURE__ */ React.createElement("p", { className: "text-xs", style: { color: "var(--muted)" } }, "Tap to filter the spend chart")), topCats.length ? /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-2.5" }, topCats.map(([c, v, p]) => /* @__PURE__ */ React.createElement("button", { key: c, onClick: () => setSpendCat(spendCat === c ? null : c), "aria-pressed": spendCat === c, className: "text-left rounded-[20px] p-3 min-w-0 border transition-colors", style: { background: "var(--surface)", borderColor: spendCat === c ? CATS[c].color : "var(--line)" } }, /* @__PURE__ */ React.createElement("p", { className: "text-xs truncate flex items-center gap-1.5", style: { color: "var(--muted)" } }, /* @__PURE__ */ React.createElement("i", { className: "h-2 w-2 rounded-full shrink-0", style: { background: CATS[c].color } }), c), /* @__PURE__ */ React.createElement("p", { className: "num text-xl font-bold mt-1" }, Math.round(p * 100), "%"), /* @__PURE__ */ React.createElement("p", { className: "num text-[11px] mt-0.5 truncate", style: { color: "var(--muted)" } }, fmt(v)), /* @__PURE__ */ React.createElement("div", { className: "h-1 rounded-full mt-2", style: { background: "var(--surface-2)" } }, /* @__PURE__ */ React.createElement("div", { className: "h-1 rounded-full", style: { width: `${p * 100}%`, background: CATS[c].color } }))))) : /* @__PURE__ */ React.createElement("p", { className: "text-sm text-center py-6", style: { color: "var(--muted)" } }, "No expenses in this period.")), /* @__PURE__ */ React.createElement(Card, { className: "p-5" }, /* @__PURE__ */ React.createElement("h2", { className: "text-base font-semibold", style: { fontFamily: "var(--font-display)" } }, "Cloud backup"), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-1 mb-3", style: { color: "var(--muted)" } }, "Keep your transactions, balance and settings in your own private cloud space."), /* @__PURE__ */ React.createElement(CloudPanel, { ...cloudProps })));
}
function EditSheet({ editing, close, save, toDisplay, toInr, sym }) {
  const maxDisp = Math.floor(toDisplay(MAX_INR) * 100) / 100;
  const [f, setF] = useState(null);
  useEffect(() => {
    if (editing) setF({ ...editing, amountStr: String(Math.round(toDisplay(editing.amount) * 100) / 100) });
  }, [editing]);
  const submit = () => {
    const n = parseFloat(String(f.amountStr).replace(/,/g, ""));
    if (!(n > 0) || n > maxDisp) return;
    const { amountStr, ...rest } = f;
    save({ ...rest, amount: Math.round(toInr(n) * 100) / 100 });
    close();
  };
  const cats = f && f.type === "in" ? IN_CATS : OUT_CATS;
  const fld = "rounded-2xl px-4 py-3 text-sm outline-none w-full min-w-0";
  return /* @__PURE__ */ React.createElement(AnimatePresence, null, editing && f && /* @__PURE__ */ React.createElement(motion.div, { className: "fixed inset-0 z-50 flex items-end justify-center", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, style: { background: "rgba(0,0,0,.6)" }, onClick: close }, /* @__PURE__ */ React.createElement(
    motion.div,
    {
      role: "dialog",
      "aria-label": "Edit transaction",
      onClick: (e) => e.stopPropagation(),
      initial: { y: 60 },
      animate: { y: 0 },
      exit: { y: 60 },
      transition: { type: "spring", stiffness: 380, damping: 36 },
      className: "w-full max-w-md rounded-t-[28px] p-5 border-t",
      style: { background: "var(--surface)", borderColor: "var(--line)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 20px)" }
    },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-semibold", style: { fontFamily: "var(--font-display)" } }, "Edit transaction"), /* @__PURE__ */ React.createElement("button", { onClick: close, "aria-label": "Close", className: "p-2 rounded-full", style: { background: "var(--surface-2)" } }, /* @__PURE__ */ React.createElement(Icon, { name: "close", size: 16 }))),
    /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex p-1 rounded-full", style: { background: "var(--bg)" } }, [["out", "Expense"], ["in", "Income"]].map(([t, l]) => /* @__PURE__ */ React.createElement("button", { key: t, onClick: () => setF({ ...f, type: t, category: (t === "in" ? IN_CATS : OUT_CATS).includes(f.category) ? f.category : t === "in" ? "Salary" : "Food" }), className: "flex-1 py-2 rounded-full text-sm font-semibold", style: { background: f.type === t ? t === "in" ? "var(--in)" : "var(--out)" : "transparent", color: f.type === t ? t === "in" ? "#052e12" : "#fff" : "var(--muted)" } }, l))), /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-2 px-4 rounded-2xl", style: { background: "var(--bg)" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "var(--muted)" } }, sym), /* @__PURE__ */ React.createElement(AmountInput, { id: "e-amt", "aria-label": "Amount", max: maxDisp, inr: sym === "\u20B9", value: f.amountStr, onChange: (v) => setF({ ...f, amountStr: v }), className: "num bg-transparent py-3 text-xl outline-none flex-1 min-w-0" })), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("select", { id: "e-cat", "aria-label": "Category", value: f.category, onChange: (e) => setF({ ...f, category: e.target.value }), className: fld, style: { background: "var(--bg)", color: "var(--fg)" } }, cats.map((c) => /* @__PURE__ */ React.createElement("option", { key: c }, c))), /* @__PURE__ */ React.createElement("input", { id: "e-date", "aria-label": "Date", type: "date", value: f.date, max: todayIso(), onChange: (e) => e.target.value && setF({ ...f, date: e.target.value }), className: fld, style: { background: "var(--bg)", color: "var(--fg)" } })), /* @__PURE__ */ React.createElement("input", { id: "e-note", "aria-label": "Note", value: f.note, onChange: (e) => setF({ ...f, note: e.target.value }), placeholder: "Note", className: fld, style: { background: "var(--bg)", color: "var(--fg)" } }), /* @__PURE__ */ React.createElement("button", { onClick: submit, className: "rounded-full py-3.5 font-semibold", style: { background: "var(--fg)", color: "var(--fg-inv)" } }, "Save changes"))
  )));
}
ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App, null));
