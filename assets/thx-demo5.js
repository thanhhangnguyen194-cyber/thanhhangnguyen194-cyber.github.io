const yt = globalThis.__TH_JSX, l = yt.jsx, m = yt.jsxs;
yt.Fragment;
const f = globalThis.__TH_REACT;
f.Children;
f.Component;
f.Fragment;
f.Profiler;
f.PureComponent;
f.StrictMode;
f.Suspense;
f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
f.act;
f.cloneElement;
f.createContext;
f.createElement;
f.createFactory;
f.createRef;
f.forwardRef;
f.isValidElement;
f.lazy;
f.memo;
f.startTransition;
f.unstable_act;
f.useCallback;
f.useContext;
f.useDebugValue;
f.useDeferredValue;
const z = f.useEffect;
f.useId;
f.useImperativeHandle;
f.useInsertionEffect;
f.useLayoutEffect;
const mt = f.useMemo;
f.useReducer;
const Q = f.useRef, F = f.useState;
f.useSyncExternalStore;
f.useTransition;
f.version;
const Dt = 7 * 60 * 60 * 1e3, q = 6e4, Yt = 60 * q, Pt = 24 * Yt, ot = (t) => String(t).padStart(2, "0");
function wt(t = Date.now()) {
  const n = new Date(t + Dt);
  return {
    y: n.getUTCFullYear(),
    m: n.getUTCMonth() + 1,
    d: n.getUTCDate(),
    hh: n.getUTCHours(),
    mm: n.getUTCMinutes(),
    dow: n.getUTCDay()
  };
}
function Z(t = Date.now()) {
  const n = wt(t);
  return `${n.y}-${ot(n.m)}-${ot(n.d)}`;
}
function xt(t = Date.now()) {
  const n = wt(t);
  return `${ot(n.hh)}:${ot(n.mm)}`;
}
function Y(t, n = "00:00") {
  const [e, i, s] = t.split("-").map(Number), [o, a] = n.split(":").map(Number);
  return Date.UTC(e, i - 1, s, o || 0, a || 0) - Dt;
}
function kt(t, n) {
  return Z(Y(t, "12:00") + n * Pt);
}
function Vt(t) {
  return wt(Y(t, "12:00")).dow;
}
const at = {
  enabled: !0,
  goal: 1600,
  schedule: ["06:30", "08:00", "10:00", "11:30", "13:30", "15:30", "17:30", "19:30"],
  tone: "savage"
}, Tt = {
  gentle: "Dịu dàng",
  serious: "Nghiêm túc",
  tease: "Cà khịa",
  savage: "Mất dạy"
}, ct = 150, Xt = 30, rt = [0, 5, 10, 15, 20, 30, 45, 60], Kt = 13, Et = (t) => {
  var n;
  return {
    ...at,
    ...(t == null ? void 0 : t.water) ?? {},
    schedule: [...((n = t == null ? void 0 : t.water) == null ? void 0 : n.schedule) ?? at.schedule].sort()
  };
}, vt = (t) => ((t == null ? void 0 : t.logs) ?? []).reduce((n, e) => n + (e.ml || 0), 0);
function Qt(t, n, e) {
  let i = -1;
  return n.forEach((s, o) => {
    e >= Y(t, s) - Xt * q && (i = o);
  }), i;
}
function lt(t, n) {
  const e = n.map(() => 0);
  if (!t) return e;
  for (const i of t.logs ?? []) {
    const s = Qt(t.date, n, i.at);
    s >= 0 && (e[s] += i.ml || 0);
  }
  return e;
}
function Jt(t, n, e, i) {
  const s = lt(t ?? { date: n, logs: [] }, e.schedule), o = Nt(n, e.schedule, i);
  return e.schedule.map((a, h) => {
    var r;
    return s[h] >= ct ? "done" : (r = t == null ? void 0 : t.skipped) != null && r.includes(a) ? "skipped" : h === o ? "active" : h < o ? "missed" : "upcoming";
  });
}
function Nt(t, n, e) {
  let i = -1;
  return n.forEach((s, o) => {
    e >= Y(t, s) && (i = o);
  }), i;
}
function Lt(t, n) {
  if (!t) return 0;
  const e = lt(t, n.schedule).filter((s) => s >= ct).length, i = vt(t) >= n.goal ? 5 : 0;
  return Math.min(Kt, e + i);
}
function Zt(t, n, e, i, s = 10) {
  var U;
  if (!e.enabled) return null;
  const o = t ?? { date: n, logs: [] };
  if (vt(o) >= e.goal) return null;
  const a = Nt(n, e.schedule, i);
  if (a < 0) return null;
  const h = e.schedule[a];
  if ((U = o.skipped) != null && U.includes(h) || lt(o, e.schedule)[a] >= ct) return null;
  const r = Y(n, h), c = a + 1 < e.schedule.length ? Y(n, e.schedule[a + 1]) : Y(n, "23:59");
  if (i >= c) return null;
  if (o.snoozeUntil && o.snoozeUntil > r) {
    if (i < o.snoozeUntil) return null;
    if (i - o.snoozeUntil < s * q) {
      const D = Math.round((o.snoozeUntil - r) / q);
      return { key: `water_${n}_${a}_snz${o.snoozeUntil}`, slot: a, slotTime: h, step: tn(D), late: D, at: o.snoozeUntil };
    }
  }
  const g = (i - r) / q;
  let v = -1, T = -1;
  if (rt.forEach((D, W) => {
    D <= g && (v = D, T = W);
  }), g > 60) {
    const D = Math.floor((g - 60) / 15);
    v = 60 + D * 15, T = rt.length - 1 + D;
  }
  if (v < 0) return null;
  const L = r + v * q;
  return o.snoozeUntil && o.snoozeUntil > r && L < o.snoozeUntil || i - L > s * q ? null : { key: `water_${n}_${a}_${T}`, slot: a, slotTime: h, step: T, late: v, at: L };
}
const tn = (t) => {
  let n = 0;
  return rt.forEach((e, i) => {
    e <= t && (n = i);
  }), t > 60 ? rt.length - 1 + Math.floor((t - 60) / 15) : n;
}, Ct = [
  "Bạn ơi, uống 200ml nước nào!",
  "Bà định uống nước bằng niềm tin à?",
  "Có mỗi việc uống nước mà cũng trì hoãn. Hay lắm!",
  "Bạn ơi! Bỏ điện thoại xuống, cầm cốc nước lên!",
  "Bạn lo được cả núi việc mà không lo nổi cái cốc nước à?",
  "Alo? Sếp ơi, uống nước giùm cái!",
  "UỐNG NƯỚC!!! Tui nhắc mệt hơn bà uống nữa đó.",
  "Biệt thự thì muốn xây, 200ml nước thì không chịu uống. Chịu bà!"
], Bt = [
  "Uống nước đi má, có 200ml chứ có phải 200 triệu đâu.",
  "Bà tính sống bằng Wi-Fi với không khí hả?",
  "Đọc thông báo không làm cơ thể có thêm nước đâu nha.",
  "Cái cốc nước đứng chờ bà muốn hết thanh xuân rồi.",
  "Bớt cù nhây. Uống. Ngay.",
  "Làm 7749 cái web AI mà uống nước vẫn cần người nhắc.",
  "Người ta xây biệt thự bằng gạch, bà định xây bằng lời hứa à?",
  "Có thời gian lướt mạng mà không có 20 giây uống nước hả?",
  "Uống nước đi rồi muốn làm CEO, tỷ phú hay gì tính tiếp.",
  "Gấu còn biết tự đi uống nước đó bạn ơi!",
  "Da khô như sa mạc rồi còn ngồi đó lướt TikTok.",
  "Cây cảnh nhà bà còn được tưới đều hơn bà đó.",
  "Uống nước miễn phí mà bà làm như phải trả góp.",
  "Một ngụm thôi, tui có bắt bà uống cả cái hồ đâu.",
  "Bà mà là cái cây là héo từ tuần trước rồi.",
  "Chốt đơn cho khách nhanh lắm, chốt đơn cho bản thân thì chậm rì.",
  "Cái bình nước mua về để trưng hả bà?",
  "Thận của bà đang gõ cửa xin nước kìa.",
  "Đẹp thì đẹp rồi, uống nước nữa là hoàn hảo.",
  'Nói "tí nữa uống" lần thứ mấy rồi bà?',
  "Công việc chạy ổn, chỉ có bạn là đang cạn nước.",
  "Bà uống nước thì tui im. Deal?",
  "Đứng dậy, đi 5 bước, cầm cốc, uống. Xong. Dễ ợt.",
  "Nước lọc không có calo, không có drama, uống đi.",
  "Người đẹp mà thiếu nước là người đẹp héo đó nha.",
  "Bà nhìn thông báo 3 giây rồi, đủ thời gian uống 1 ngụm rồi đó.",
  "Uống nước thì 30 giây, cãi tui thì 30 phút. Chọn đi.",
  "Đi chợ được, đi lấy cốc nước không được à?",
  "Tui là thông báo thứ n rồi đó, nể tui chút đi.",
  "Bà khát mà bà không biết, tui biết giùm bà rồi đó.",
  'Ly nước kêu cứu: "Bạn ơi, nhìn em một lần thôi".',
  "Hôm nay bà định làm xương rồng hay làm người?",
  "Uống đi rồi tui thưởng gạch xây nhà cho.",
  "Có 1 viên gạch đang chờ bà ở cốc nước đó.",
  "Muốn xây biệt thự thì phải có sức, muốn có sức thì uống nước.",
  "Uống nước đi, lát nữa còn đi làm giàu.",
  "Tui không đi đâu hết, bà uống thì tui mới nghỉ.",
  "Cơ thể 60% là nước, bà đang cố xuống 50% hả?",
  "Uống nước không cần động lực, chỉ cần cái tay.",
  "Mắt nhìn màn hình, tay cầm cốc. Đa nhiệm đi bà.",
  "Bà mà không uống, tối nay tui đọc thông báo to hơn đó.",
  "Một ngụm cho da, một ngụm cho thận, một ngụm cho tui yên.",
  "Bà bận lắm hả? Uống nước mất 20 giây thôi mà.",
  "Đơn hàng có thể trễ, nước thì đừng trễ nữa.",
  "Uống đi bạn ơi, đừng để tui phải nhắc lần nữa.",
  "Nhìn cái cốc nước mà nó tủi thân dữ lắm.",
  "Đây không phải lời nhắc, đây là tối hậu thư.",
  "Uống nước là việc nhẹ nhất hôm nay rồi đó bà.",
  "Bà có biết cái cốc nước nó cô đơn cỡ nào không?",
  "Tưới cây, tưới hoa, giờ tới lượt tưới bà.",
  "Bà mà uống nước chăm như check đơn thì khỏe re.",
  "Cứ trì hoãn đi, tui có cả ngày để nhắc mà."
], Ot = [
  "Bạn ơi, tới giờ uống nước rồi nè 💧",
  "Nghỉ tay một chút, uống vài ngụm nước nha.",
  "Một cốc nước nhỏ cho cơ thể dễ chịu hơn nè.",
  "Uống nước xíu rồi làm tiếp nha người đẹp.",
  "Nhớ uống nước nha, chăm mình một chút nè.",
  "Cơ thể đang cần nước đó, uống một cốc nhé.",
  "Hít thở sâu, uống ngụm nước, rồi mình tiếp tục.",
  "Uống nước đều đặn là thương mình đó bạn."
], pt = [
  "Đến giờ uống nước: 150–200ml.",
  "Nhắc lại: bạn chưa uống nước theo lịch.",
  "Vui lòng uống 200ml nước và xác nhận.",
  "Lần uống nước này đã trễ. Hãy uống ngay.",
  "Chưa ghi nhận lần uống nước. Uống và bấm xác nhận.",
  "Duy trì lịch uống nước để đạt mục tiêu hôm nay."
], At = [
  "Ủa, cốc nước có làm gì bà đâu mà bà né nó dữ vậy?",
  "Uống nước đi, đừng để da nó giận.",
  "Tui biết bà bận, nhưng nước thì không chờ ai đâu nha.",
  'Bạn ơi, cơ thể đang ping bà: "thiếu nước!"',
  "Một ngụm thôi, không ai bắt bà uống cả xô đâu.",
  "Uống nước đi rồi muốn làm gì thì làm.",
  "Cái cốc đang nhìn bà đầy hy vọng kìa.",
  "Trễ lịch uống nước rồi đó nha, khéo bị cà khịa nặng hơn."
];
function St(t) {
  let n = 2166136261;
  for (let e = 0; e < t.length; e++) n = Math.imul(n ^ t.charCodeAt(e), 16777619);
  return n >>> 0;
}
function Ht(t, n, e) {
  const i = (o, a) => o[(St(e.slice(0, 10)) + a) % o.length], s = St(e) % 997;
  switch (t) {
    case "gentle":
      return i(Ot, s);
    case "serious":
      return n === 0 ? pt[0] : i(pt, s);
    case "tease":
      return n === 0 ? "Bạn ơi, uống 200ml nước nào!" : i(At, s);
    case "savage":
    default:
      return n < Ct.length ? Ct[n] : i(Bt, s);
  }
}
function nn(t, n, e) {
  if (n >= 1) return t === "savage" ? "Đủ nước rồi! Hôm nay tui tha cho bà 🎉" : "Đã đạt mục tiêu nước hôm nay 🎉";
  const i = Math.floor(e / (10 * q)), s = t === "gentle" ? Ot : t === "serious" ? pt : t === "tease" ? At : Bt;
  return s[i % s.length];
}
const en = "demo@example.com", Ut = (t) => ((t == null ? void 0 : t.email) ?? "").toLowerCase() === en, K = /* @__PURE__ */ new Map();
function _t(t, n, e) {
  const [i, s] = F(() => {
    var o;
    return n && ((o = K.get(n)) == null ? void 0 : o.days) || {};
  });
  return z(() => {
    if (!n || !e) return;
    let o = K.get(n);
    if (!o) {
      o = { n: 0, days: {}, listeners: /* @__PURE__ */ new Set() }, K.set(n, o);
      const a = o;
      a.off = t.onSnapshot(
        t.collection(t.db(), "users", n, "water"),
        (h) => {
          const r = {};
          h.docs.forEach((c) => {
            const g = c.data();
            r[c.id] = { date: c.id, logs: g.logs ?? [], skipped: g.skipped ?? [], snoozeUntil: g.snoozeUntil };
          }), a.days = r, a.listeners.forEach((c) => c(r));
        },
        () => {
        }
      );
    }
    return o.n++, o.listeners.add(s), s(o.days), () => {
      var h;
      const a = K.get(n);
      a && (a.listeners.delete(s), --a.n <= 0 && ((h = a.off) == null || h.call(a), K.delete(n)));
    };
  }, [t, n, e]), i;
}
const ht = (t, n) => {
  var e;
  return ((e = K.get(t)) == null ? void 0 : e.days[n]) ?? { date: n, logs: [], skipped: [] };
}, sn = () => Math.random().toString(36).slice(2, 10);
async function $t(t, n, e, i, s = Date.now()) {
  const o = ht(n, e);
  await t.setDoc(t.doc(t.db(), "users", n, "water", e), { date: e, logs: [...o.logs, { id: sn(), at: s, ml: i }], updatedAt: t.serverTimestamp() }, { merge: !0 });
}
async function on(t, n, e, i) {
  const s = ht(n, e);
  await t.setDoc(t.doc(t.db(), "users", n, "water", e), { date: e, logs: s.logs.filter((o) => o.id !== i), updatedAt: t.serverTimestamp() }, { merge: !0 });
}
async function zt(t, n, e, i = 5) {
  await t.setDoc(t.doc(t.db(), "users", n, "water", e), { date: e, snoozeUntil: Date.now() + i * 6e4, updatedAt: t.serverTimestamp() }, { merge: !0 });
}
async function an(t, n, e, i) {
  const s = ht(n, e);
  await t.setDoc(t.doc(t.db(), "users", n, "water", e), { date: e, skipped: [.../* @__PURE__ */ new Set([...s.skipped ?? [], i])], updatedAt: t.serverTimestamp() }, { merge: !0 });
}
const R = "#5B8DEF", I = "#A99BF0", G = "#3B3560", rn = `
@keyframes thw-wave{from{transform:translateX(0)}to{transform:translateX(-120px)}}
@keyframes thw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
@keyframes thw-pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}
@keyframes thw-fall{0%{transform:translateY(-20px) rotate(0);opacity:1}100%{transform:translateY(260px) rotate(540deg);opacity:0}}
@keyframes thw-bubble{0%{transform:translateY(0);opacity:.0}20%{opacity:.8}100%{transform:translateY(-90px);opacity:0}}
.thw-row{scrollbar-width:none;-webkit-overflow-scrolling:touch}.thw-row::-webkit-scrollbar{display:none}
.thw-btn{transition:transform .12s ease,box-shadow .2s ease}.thw-btn:active{transform:scale(.95)}
`;
function Ft(t = 3e4) {
  const [n, e] = F(Date.now());
  return z(() => {
    const i = setInterval(() => e(Date.now()), t), s = () => document.visibilityState === "visible" && e(Date.now());
    return document.addEventListener("visibilitychange", s), () => {
      clearInterval(i), document.removeEventListener("visibilitychange", s);
    };
  }, [t]), n;
}
function cn({ pct: t }) {
  const n = Math.max(0, Math.min(1, t)), e = 170 - 152 * n;
  return /* @__PURE__ */ m("svg", { viewBox: "0 0 120 180", width: "100%", style: { display: "block", maxWidth: 112, height: "auto", overflow: "visible", animation: "thw-bob 4s ease-in-out infinite" }, children: [
    /* @__PURE__ */ m("defs", { children: [
      /* @__PURE__ */ l("clipPath", { id: "thw-clip", children: /* @__PURE__ */ l("path", { d: "M14 12 L106 12 L96 166 Q95 174 86 174 L34 174 Q25 174 24 166 Z" }) }),
      /* @__PURE__ */ m("linearGradient", { id: "thw-water", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ l("stop", { offset: "0", stopColor: "#8EC5FF" }),
        /* @__PURE__ */ l("stop", { offset: "0.55", stopColor: R }),
        /* @__PURE__ */ l("stop", { offset: "1", stopColor: I })
      ] }),
      /* @__PURE__ */ m("linearGradient", { id: "thw-glass", x1: "0", y1: "0", x2: "1", y2: "0", children: [
        /* @__PURE__ */ l("stop", { offset: "0", stopColor: "#ffffff", stopOpacity: "0.85" }),
        /* @__PURE__ */ l("stop", { offset: "0.5", stopColor: "#ffffff", stopOpacity: "0.25" }),
        /* @__PURE__ */ l("stop", { offset: "1", stopColor: "#ffffff", stopOpacity: "0.7" })
      ] })
    ] }),
    /* @__PURE__ */ l("ellipse", { cx: "60", cy: "176", rx: "40", ry: "5", fill: "#7C6FD8", opacity: "0.12" }),
    /* @__PURE__ */ l("path", { d: "M14 12 L106 12 L96 166 Q95 174 86 174 L34 174 Q25 174 24 166 Z", fill: "url(#thw-glass)", opacity: "0.55" }),
    /* @__PURE__ */ l("g", { clipPath: "url(#thw-clip)", children: /* @__PURE__ */ m("g", { style: { transform: `translateY(${e}px)`, transition: "transform 1.1s cubic-bezier(.2,.8,.2,1)" }, children: [
      /* @__PURE__ */ l("g", { style: { animation: "thw-wave 3.2s linear infinite" }, children: /* @__PURE__ */ l("path", { d: "M0 6 Q15 0 30 6 T60 6 T90 6 T120 6 T150 6 T180 6 T210 6 T240 6 V200 H0 Z", fill: I, opacity: "0.45" }) }),
      /* @__PURE__ */ l("g", { style: { animation: "thw-wave 2.1s linear infinite reverse" }, children: /* @__PURE__ */ l("path", { d: "M-120 8 Q-105 2 -90 8 T-60 8 T-30 8 T0 8 T30 8 T60 8 T90 8 T120 8 T150 8 T180 8 T210 8 T240 8 V200 H-120 Z", fill: "url(#thw-water)", opacity: "0.92" }) }),
      n > 0.04 && [22, 48, 74, 92].map((i, s) => /* @__PURE__ */ l("circle", { cx: i, cy: 150 - e + 10, r: 2 + s % 2, fill: "#fff", opacity: "0.7", style: { animation: `thw-bubble ${2.4 + s * 0.5}s ${s * 0.7}s ease-in infinite` } }, i))
    ] }) }),
    /* @__PURE__ */ l("path", { d: "M14 12 L106 12 L96 166 Q95 174 86 174 L34 174 Q25 174 24 166 Z", fill: "none", stroke: "#ffffff", strokeWidth: "3" }),
    /* @__PURE__ */ l("path", { d: "M14 12 L106 12 L96 166 Q95 174 86 174 L34 174 Q25 174 24 166 Z", fill: "none", stroke: I, strokeOpacity: "0.45", strokeWidth: "1.2" }),
    /* @__PURE__ */ l("path", { d: "M24 22 L32 150", stroke: "#fff", strokeWidth: "5", strokeLinecap: "round", opacity: "0.65" }),
    /* @__PURE__ */ l("ellipse", { cx: "60", cy: "12", rx: "46", ry: "4", fill: "#fff", opacity: "0.6" })
  ] });
}
function ln() {
  const t = mt(
    () => Array.from({ length: 34 }, (n, e) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.6,
      dur: 1.4 + Math.random() * 1.2,
      color: ["#8EC5FF", I, "#FFC7E0", "#FFE08A", R][e % 5],
      size: 6 + Math.random() * 6
    })),
    []
  );
  return /* @__PURE__ */ l("div", { style: { position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", borderRadius: 28 }, children: t.map((n, e) => /* @__PURE__ */ l(
    "span",
    {
      style: { position: "absolute", top: 0, left: `${n.left}%`, width: n.size, height: n.size * 0.5, background: n.color, borderRadius: 2, animation: `thw-fall ${n.dur}s ${n.delay}s ease-in forwards` }
    },
    e
  )) });
}
const hn = {
  position: "relative",
  borderRadius: 28,
  padding: 18,
  background: "linear-gradient(145deg,rgba(255,255,255,.92),rgba(236,240,255,.85) 55%,rgba(240,233,255,.88))",
  border: "1px solid rgba(255,255,255,.9)",
  boxShadow: "0 10px 30px -12px rgba(91,141,239,.35), inset 0 1px 0 #fff",
  color: G,
  overflow: "hidden",
  minWidth: 0,
  maxWidth: "100%",
  boxSizing: "border-box"
}, J = (t) => ({
  flex: 1,
  minWidth: 0,
  minHeight: 52,
  borderRadius: 18,
  border: t ? "none" : "1px solid rgba(169,155,240,.45)",
  background: t ? `linear-gradient(135deg,#7FB3FF,${R} 55%,${I})` : "rgba(255,255,255,.75)",
  color: t ? "#fff" : G,
  fontWeight: 700,
  fontSize: 16,
  boxShadow: t ? "0 8px 18px -8px rgba(91,141,239,.7)" : "none",
  cursor: "pointer"
}), _ = (t, n, e = "transparent") => ({
  padding: "6px 10px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600,
  background: t,
  color: n,
  border: `1px solid ${e}`,
  cursor: "pointer",
  whiteSpace: "nowrap"
}), tt = { fontSize: 12, color: "#7A7598" };
function Bn({ store: t, user: n, fb: e, openSettings: i }) {
  const s = Ut(n), o = Et(t.settings), a = _t(e, n == null ? void 0 : n.uid, s), h = Ft(), r = Z(h), c = a[r] ?? { date: r, logs: [], skipped: [] }, g = vt(c), v = o.goal ? g / o.goal : 0, T = Jt(c, r, o, h), L = lt(c, o.schedule), U = Lt(c, o), [D, W] = F(null), [M, nt] = F(null), [et, p] = F(!1), [k, C] = F(!!i), [B, S] = F(!1), x = Q(null), w = Q(null);
  if (z(() => {
    var E;
    if (!s || (E = t.settings.water) != null && E.migratedHabit) return;
    const d = t.items.filter((b) => b.type === "habit" && b.kind === "water" && b.enabled);
    Promise.all(d.map((b) => t.patch(b.id, { enabled: !1 }))).then(() => t.saveSettings({ water: { ...o, ...t.settings.water, migratedHabit: !0 } })).catch(() => {
    });
  }, [s, t.items.length]), z(() => {
    x.current !== null && x.current < o.goal && g >= o.goal && (S(!0), t.toast({ kind: "success", text: "🎉 Đủ nước hôm nay rồi! +5 viên gạch thưởng" }), setTimeout(() => S(!1), 3200)), x.current = g;
  }, [g, o.goal]), z(() => {
    i && (C(!0), setTimeout(() => {
      var d;
      return (d = w.current) == null ? void 0 : d.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200));
  }, [i]), !s || !n) return null;
  const O = async (d) => {
    if (!d || d <= 0) return;
    if (d > 2e3) return t.toast({ kind: "error", text: "Một lần uống tối đa 2000ml thôi nha" });
    const E = g >= o.goal;
    try {
      await $t(e, n.uid, r, Math.round(d)), E || t.toast({ kind: "success", text: `💧 +${Math.round(d)}ml` });
    } catch {
      t.toast({ kind: "error", text: "Chưa lưu được, thử lại nha" });
    }
  }, j = o.tone, V = o.enabled ? nn(j, v, h) : "Nhắc uống nước đang tắt.", X = Math.max(0, o.goal - g);
  return /* @__PURE__ */ m("div", { ref: w, style: hn, children: [
    /* @__PURE__ */ l("style", { children: rn }),
    B && /* @__PURE__ */ l(ln, {}),
    /* @__PURE__ */ m("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }, children: [
      /* @__PURE__ */ l("div", { style: { fontWeight: 800, fontSize: 17 }, children: "💧 Uống nước" }),
      /* @__PURE__ */ m("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ m("span", { style: _("rgba(255,224,138,.35)", "#9A6B00"), title: "Gạch từ uống nước hôm nay (tối đa 13)", children: [
          "🧱 ",
          U,
          "/13"
        ] }),
        /* @__PURE__ */ l("button", { className: "thw-btn", "aria-label": "Cài đặt uống nước", onClick: () => C((d) => !d), style: { ..._("rgba(255,255,255,.8)", G, "rgba(169,155,240,.4)"), fontSize: 14 }, children: "⚙️" })
      ] })
    ] }),
    /* @__PURE__ */ m("div", { style: { display: "flex", gap: 14, alignItems: "center", minWidth: 0 }, children: [
      /* @__PURE__ */ l("div", { style: { flexShrink: 0, width: "min(112px, 30vw)" }, children: /* @__PURE__ */ l(cn, { pct: v }) }),
      /* @__PURE__ */ m("div", { style: { flex: 1, minWidth: 0 }, children: [
        /* @__PURE__ */ m("div", { style: { fontSize: 34, fontWeight: 800, lineHeight: 1.05, color: R, animation: g >= o.goal ? "thw-pop .5s ease" : void 0 }, children: [
          g,
          /* @__PURE__ */ m("span", { style: { fontSize: 15, fontWeight: 600, color: "#8C86B0" }, children: [
            " / ",
            o.goal,
            "ml"
          ] })
        ] }),
        /* @__PURE__ */ l("div", { style: { marginTop: 4, fontSize: 13, fontWeight: 600 }, children: g >= o.goal ? `Xong mục tiêu · ${Math.round(v * 100)}%` : `Còn ${X}ml · ${Math.round(v * 100)}%` }),
        /* @__PURE__ */ l("div", { style: { height: 8, borderRadius: 99, background: "rgba(169,155,240,.2)", marginTop: 8, overflow: "hidden" }, children: /* @__PURE__ */ l("div", { style: { width: `${Math.min(100, v * 100)}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg,#8EC5FF,${R},${I})`, transition: "width .8s ease" } }) }),
        /* @__PURE__ */ m("div", { style: { marginTop: 10, fontSize: 13.5, lineHeight: 1.4, fontStyle: "italic", color: "#5D5788" }, children: [
          "“",
          V,
          "”"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ m("div", { style: { display: "flex", gap: 10, marginTop: 14 }, children: [
      /* @__PURE__ */ l("button", { className: "thw-btn", style: J(!0), onClick: () => O(150), children: "+150ml" }),
      /* @__PURE__ */ l("button", { className: "thw-btn", style: J(!0), onClick: () => O(200), children: "+200ml" }),
      /* @__PURE__ */ l("button", { className: "thw-btn", style: J(!1), onClick: () => W(D === null ? "" : null), children: "Khác" })
    ] }),
    D !== null && /* @__PURE__ */ m(
      "form",
      {
        style: { display: "flex", gap: 8, marginTop: 10 },
        onSubmit: (d) => {
          d.preventDefault(), O(Number(D)), W(null);
        },
        children: [
          /* @__PURE__ */ l(
            "input",
            {
              autoFocus: !0,
              inputMode: "numeric",
              type: "number",
              min: 10,
              max: 2e3,
              placeholder: "Số ml, ví dụ 330",
              value: D,
              onChange: (d) => W(d.target.value),
              style: { flex: 1, minHeight: 44, borderRadius: 14, border: "1px solid rgba(169,155,240,.5)", padding: "0 14px", fontSize: 16, background: "#fff", color: G }
            }
          ),
          /* @__PURE__ */ l("button", { className: "thw-btn", type: "submit", style: { ...J(!0), flex: "none", padding: "0 18px", minHeight: 44 }, children: "Thêm" })
        ]
      }
    ),
    o.enabled && /* @__PURE__ */ m("div", { style: { marginTop: 14, minWidth: 0 }, children: [
      /* @__PURE__ */ m("div", { style: { ...tt, marginBottom: 6 }, children: [
        "Các cữ hôm nay (mỗi cữ ≥ ",
        ct,
        "ml = +1 viên)"
      ] }),
      /* @__PURE__ */ l(
        "div",
        {
          className: "thw-row",
          ref: (d) => {
            if (!d || d.dataset.s) return;
            d.dataset.s = "1";
            const E = T.indexOf("upcoming"), b = Math.max(0, E < 0 ? T.length - 1 : E - 1), A = d.children[b];
            A && (d.scrollLeft = Math.max(0, A.offsetLeft - d.clientWidth / 2 + A.clientWidth / 2));
          },
          style: { display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2, position: "relative", width: "100%", minWidth: 0 },
          children: o.schedule.map((d, E) => {
            const b = T[E], A = b === "done" ? _("rgba(91,141,239,.16)", R, "rgba(91,141,239,.35)") : b === "active" ? _(`linear-gradient(135deg,#7FB3FF,${I})`, "#fff") : b === "skipped" ? { ..._("rgba(0,0,0,.04)", "#A09CB8"), textDecoration: "line-through" } : b === "missed" ? _("rgba(255,199,224,.35)", "#B0567F") : _("rgba(255,255,255,.75)", "#7A7598", "rgba(169,155,240,.3)");
            return /* @__PURE__ */ m("button", { className: "thw-btn", style: { ...A, outline: M === E ? `2px solid ${I}` : "none" }, onClick: () => nt(M === E ? null : E), children: [
              b === "done" ? "✓ " : b === "skipped" ? "" : b === "active" ? "💧 " : "",
              d
            ] }, d);
          })
        }
      ),
      M !== null && o.schedule[M] && /* @__PURE__ */ m("div", { style: { display: "flex", gap: 8, alignItems: "center", marginTop: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ m("span", { style: tt, children: [
          "Cữ ",
          o.schedule[M],
          ": ",
          L[M],
          "ml"
        ] }),
        T[M] === "active" && /* @__PURE__ */ l(
          "button",
          {
            className: "thw-btn",
            style: _("rgba(255,255,255,.85)", G, "rgba(169,155,240,.4)"),
            onClick: () => zt(e, n.uid, r, 5).then(() => t.toast({ kind: "info", text: "Ok, 5 phút nữa nhắc lại 😤" })),
            children: "⏰ Nhắc lại sau 5 phút"
          }
        ),
        (T[M] === "active" || T[M] === "upcoming") && /* @__PURE__ */ l(
          "button",
          {
            className: "thw-btn",
            style: _("rgba(255,255,255,.85)", "#B0567F", "rgba(255,199,224,.8)"),
            onClick: () => {
              an(e, n.uid, r, o.schedule[M]), nt(null);
            },
            children: "Bỏ qua cữ này"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ m("button", { className: "thw-btn", onClick: () => p((d) => !d), style: { marginTop: 12, background: "none", border: "none", padding: 0, ...tt, fontWeight: 600, cursor: "pointer" }, children: [
      et ? "▾" : "▸",
      " Lịch sử (",
      c.logs.length,
      " lần hôm nay)"
    ] }),
    et && /* @__PURE__ */ l(un, { days: a, today: r, goal: o.goal, onRemove: (d) => on(e, n.uid, r, d), logs: c.logs }),
    k && /* @__PURE__ */ l(dn, { ws: o, onSave: (d) => t.saveSettings({ water: { ...t.settings.water, ...d } }).then(() => t.toast({ kind: "success", text: "Đã lưu cài đặt uống nước" })), onClose: () => C(!1) })
  ] });
}
function un({ logs: t, days: n, today: e, goal: i, onRemove: s }) {
  const o = Array.from({ length: 7 }, (a, h) => kt(e, h - 6));
  return /* @__PURE__ */ m("div", { style: { marginTop: 8 }, children: [
    t.length === 0 && /* @__PURE__ */ l("div", { style: tt, children: "Chưa uống giọt nào hôm nay…" }),
    [...t].sort((a, h) => h.at - a.at).map((a) => /* @__PURE__ */ m("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 2px", borderBottom: "1px solid rgba(169,155,240,.15)" }, children: [
      /* @__PURE__ */ m("span", { style: { fontSize: 14 }, children: [
        /* @__PURE__ */ m("b", { style: { color: R }, children: [
          a.ml,
          "ml"
        ] }),
        " ",
        /* @__PURE__ */ m("span", { style: tt, children: [
          "lúc ",
          xt(a.at)
        ] })
      ] }),
      /* @__PURE__ */ l(
        "button",
        {
          className: "thw-btn",
          "aria-label": "Xoá",
          onClick: () => confirm(`Xoá lần uống ${a.ml}ml lúc ${xt(a.at)}?`) && s(a.id),
          style: { background: "none", border: "none", color: "#B0567F", fontSize: 16, cursor: "pointer", padding: "2px 8px" },
          children: "✕"
        }
      )
    ] }, a.id)),
    /* @__PURE__ */ l("div", { style: { display: "flex", gap: 6, alignItems: "flex-end", height: 70, marginTop: 12 }, children: o.map((a) => {
      var c;
      const h = (((c = n[a]) == null ? void 0 : c.logs) ?? []).reduce((g, v) => g + (v.ml || 0), 0), r = Math.max(4, Math.min(1, h / i) * 52);
      return /* @__PURE__ */ m("div", { style: { flex: 1, textAlign: "center" }, children: [
        /* @__PURE__ */ l("div", { title: `${h}ml`, style: { height: r, borderRadius: 8, background: h >= i ? `linear-gradient(180deg,${I},${R})` : "rgba(91,141,239,.3)" } }),
        /* @__PURE__ */ l("div", { style: { fontSize: 10, color: "#8C86B0", marginTop: 3 }, children: a === e ? "Nay" : a.slice(8) })
      ] }, a);
    }) })
  ] });
}
function dn({ ws: t, onSave: n, onClose: e }) {
  const [i, s] = F(t), [o, a] = F(""), h = { minHeight: 40, borderRadius: 12, border: "1px solid rgba(169,155,240,.45)", padding: "0 10px", fontSize: 16, background: "#fff", color: G };
  return /* @__PURE__ */ m("div", { style: { marginTop: 14, padding: 14, borderRadius: 20, background: "rgba(255,255,255,.7)", border: "1px solid rgba(169,155,240,.3)" }, children: [
    /* @__PURE__ */ l("div", { style: { fontWeight: 800, marginBottom: 10 }, children: "Cài đặt uống nước" }),
    /* @__PURE__ */ m("label", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, fontSize: 14 }, children: [
      "Bật nhắc uống nước",
      /* @__PURE__ */ l("input", { type: "checkbox", checked: i.enabled, onChange: (r) => s({ ...i, enabled: r.target.checked }), style: { width: 22, height: 22, accentColor: R } })
    ] }),
    /* @__PURE__ */ m("label", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, fontSize: 14 }, children: [
      "Mục tiêu (ml/ngày)",
      /* @__PURE__ */ l("input", { type: "number", min: 500, max: 5e3, step: 100, value: i.goal, onChange: (r) => s({ ...i, goal: Number(r.target.value) || at.goal }), style: { ...h, width: 100 } })
    ] }),
    /* @__PURE__ */ l("div", { style: { fontSize: 14, marginBottom: 6 }, children: "Giờ nhắc" }),
    /* @__PURE__ */ l("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }, children: i.schedule.map((r) => /* @__PURE__ */ m("span", { style: { ..._("rgba(91,141,239,.12)", R), display: "inline-flex", gap: 6, alignItems: "center" }, children: [
      r,
      /* @__PURE__ */ l("b", { style: { cursor: "pointer", color: "#B0567F" }, onClick: () => s({ ...i, schedule: i.schedule.filter((c) => c !== r) }), children: "×" })
    ] }, r)) }),
    /* @__PURE__ */ m("div", { style: { display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ l("input", { type: "time", value: o, onChange: (r) => a(r.target.value), style: { ...h, flex: 1 } }),
      /* @__PURE__ */ l(
        "button",
        {
          className: "thw-btn",
          style: _("rgba(255,255,255,.9)", G, "rgba(169,155,240,.5)"),
          onClick: () => {
            /^\d\d:\d\d$/.test(o) && !i.schedule.includes(o) && s({ ...i, schedule: [...i.schedule, o].sort() }), a("");
          },
          children: "+ Thêm giờ"
        }
      ),
      /* @__PURE__ */ l("button", { className: "thw-btn", style: _("rgba(255,255,255,.9)", "#7A7598", "rgba(169,155,240,.3)"), onClick: () => s({ ...i, schedule: at.schedule }), children: "Mặc định" })
    ] }),
    /* @__PURE__ */ l("div", { style: { fontSize: 14, marginBottom: 6 }, children: "Giọng điệu nhắc" }),
    /* @__PURE__ */ l("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: Object.keys(Tt).map((r) => /* @__PURE__ */ l("button", { className: "thw-btn", onClick: () => s({ ...i, tone: r }), style: i.tone === r ? _(`linear-gradient(135deg,#7FB3FF,${I})`, "#fff") : _("rgba(255,255,255,.85)", G, "rgba(169,155,240,.4)"), children: Tt[r] }, r)) }),
    /* @__PURE__ */ m("div", { style: { ...tt, marginTop: 8, fontStyle: "italic" }, children: [
      "Ví dụ: “",
      Ht(i.tone, 3, "preview"),
      "”"
    ] }),
    /* @__PURE__ */ m("div", { style: { display: "flex", gap: 8, marginTop: 14 }, children: [
      /* @__PURE__ */ l("button", { className: "thw-btn", style: J(!0), disabled: !i.schedule.length, onClick: () => n(i).then(e), children: "Lưu" }),
      /* @__PURE__ */ l("button", { className: "thw-btn", style: J(!1), onClick: e, children: "Đóng" })
    ] })
  ] });
}
const gn = [
  { id: "land", level: 1, name: "Mảnh đất", desc: "Khu đất xanh để bắt đầu tổ ấm", streak: 1, bricks: 10, requires: [], focus: [0, 0, 0] },
  { id: "foundation", level: 2, name: "Nền móng", desc: "Móng bê tông vững chắc", streak: 2, bricks: 20, requires: ["land"], focus: [0, 0.2, 0] },
  { id: "wallFirst", level: 3, name: "Bức tường đầu tiên", desc: "Những hàng gạch đầu tiên", streak: 3, bricks: 30, requires: ["foundation"], focus: [0, 1.2, -2.5] },
  { id: "walls", level: 4, name: "Hoàn thiện tường", desc: "Khép kín bốn bức tường", streak: 4, bricks: 40, requires: ["wallFirst"], focus: [0, 1.3, 0] },
  { id: "door", level: 5, name: "Cửa chính", desc: "Cửa gỗ ấm áp đón bạn về nhà", streak: 5, bricks: 30, requires: ["walls"], focus: [0, 1, 3] },
  { id: "windows", level: 6, name: "Cửa sổ", desc: "Đón ánh sáng tự nhiên", streak: 6, bricks: 30, requires: ["door"], focus: [0, 1.4, 3] },
  { id: "roof", level: 7, name: "Mái nhà nhỏ", desc: "Hoàn thiện mái, bảo vệ tổ ấm", streak: 7, bricks: 50, requires: ["windows"], focus: [0, 3.4, 0] },
  { id: "interior", level: 8, name: "Nội thất", desc: "Trang trí không gian bên trong", streak: 14, bricks: 150, requires: ["roof"], focus: [0, 1, 1] },
  { id: "garden", level: 9, name: "Sân vườn", desc: "Cây xanh, lối đi và bồn cây", streak: 21, bricks: 200, requires: ["roof"], focus: [0, 0.5, 5] },
  { id: "homeDetails", level: 10, name: "Tổ ấm hoàn chỉnh", desc: "Mái hiên, đèn sân và hàng rào", streak: 30, bricks: 300, requires: ["interior", "garden"], focus: [0, 1, 4] },
  { id: "garage", level: 11, name: "Gara", desc: "Gara mái bằng bên hông nhà", streak: 45, bricks: 400, requires: ["homeDetails"], focus: [5.2, 1, -1] },
  { id: "floor2", level: 12, name: "Nhà hai tầng", desc: "Thêm tầng hai với ban công kính", streak: 60, bricks: 600, requires: ["homeDetails"], focus: [0, 4, 0] },
  { id: "villaWing", level: 13, name: "Biệt thự mini", desc: "Cánh nhà kính với sân thượng", streak: 90, bricks: 900, requires: ["floor2", "garage"], focus: [-5.2, 1.5, -1] },
  { id: "pool", level: 14, name: "Hồ bơi", desc: "Hồ bơi ngoài trời và ghế tắm nắng", streak: 120, bricks: 1e3, requires: ["villaWing"], focus: [4.5, 0.3, 5] },
  { id: "luxury", level: 15, name: "Biệt thự cao cấp", desc: "Giàn pergola gỗ và đèn sân vườn", streak: 180, bricks: 1500, requires: ["pool"], focus: [-5, 3, 1] },
  { id: "mansion", level: 16, name: "Dinh thự", desc: "Cánh nhà phía sau và sảnh cột", streak: 270, bricks: 2500, requires: ["luxury"], focus: [0, 2, -5] },
  { id: "dream", level: 17, name: "Dream House", desc: "Tháp ngắm cảnh và vườn trên mái", streak: 365, bricks: 4e3, requires: ["mansion"], focus: [0, 6, 0] }
], ut = Object.fromEntries(gn.map((t) => [t.id, t])), dt = {
  ticketsPerMonth: 4,
  defaultKeep: { water: !0, exercise: !1, sleep: !0 },
  days: {},
  vacations: []
}, Wt = 7, { floor: H, sin: N, PI: it } = Math;
function Rt(t, n, e) {
  const i = H((14 - n) / 12), s = e + 4800 - i, o = n + 12 * i - 3;
  let a = t + H((153 * o + 2) / 5) + 365 * s + H(s / 4) - H(s / 100) + H(s / 400) - 32045;
  return a < 2299161 && (a = t + H((153 * o + 2) / 5) + 365 * s + H(s / 4) - 32083), a;
}
function fn(t) {
  const n = t / 1236.85, e = n * n, i = e * n, s = it / 180;
  let o = 241502075933e-5 + 29.53058868 * t + 1178e-7 * e - 155e-9 * i;
  o += 33e-5 * N((166.56 + 132.87 * n - 9173e-6 * e) * s);
  const a = 359.2242 + 29.10535608 * t - 333e-7 * e - 347e-8 * i, h = 306.0253 + 385.81691806 * t + 0.0107306 * e + 1236e-8 * i, r = 21.2964 + 390.67050646 * t - 16528e-7 * e - 239e-8 * i;
  let c = (0.1734 - 393e-6 * n) * N(a * s) + 21e-4 * N(2 * s * a);
  c = c - 0.4068 * N(h * s) + 0.0161 * N(s * 2 * h), c = c - 4e-4 * N(s * 3 * h), c = c + 0.0104 * N(s * 2 * r) - 51e-4 * N(s * (a + h)), c = c - 74e-4 * N(s * (a - h)) + 4e-4 * N(s * (2 * r + a)), c = c - 4e-4 * N(s * (2 * r - a)) - 6e-4 * N(s * (2 * r + h)), c = c + 1e-3 * N(s * (2 * r - h)) + 5e-4 * N(s * (2 * h + a));
  const g = n < -11 ? 1e-3 + 839e-6 * n + 2261e-7 * e - 845e-8 * i - 81e-9 * n * i : -278e-6 + 265e-6 * n + 262e-6 * e;
  return o + c - g;
}
const P = (t) => H(fn(t) + 0.5 + Wt / 24);
function mn(t) {
  const n = (t - 2451545) / 36525, e = n * n, i = it / 180, s = 357.5291 + 35999.0503 * n - 1559e-7 * e - 48e-8 * n * e, o = 280.46645 + 36000.76983 * n + 3032e-7 * e;
  let a = (1.9146 - 4817e-6 * n - 14e-6 * e) * N(i * s);
  a = a + (0.019993 - 101e-6 * n) * N(i * 2 * s) + 29e-5 * N(i * 3 * s);
  let h = (o + a) * i;
  return h = h - it * 2 * H(h / (it * 2)), h;
}
const bt = (t) => H(mn(t - 0.5 - Wt / 24) / it * 6);
function gt(t) {
  const n = Rt(31, 12, t) - 2415021, e = H(n / 29.530588853);
  let i = P(e);
  return bt(i) >= 9 && (i = P(e - 1)), i;
}
function pn(t) {
  const n = H((t - 2415021076998695e-9) / 29.530588853 + 0.5);
  let e = 0, i = 1, s = bt(P(n + i));
  do
    e = s, i++, s = bt(P(n + i));
  while (s !== e && i < 14);
  return i - 1;
}
function bn(t, n, e) {
  const i = Rt(t, n, e), s = H((i - 2415021076998695e-9) / 29.530588853);
  let o = P(s + 1);
  o > i && (o = P(s));
  let a = gt(e), h = a, r;
  a >= o ? (r = e, a = gt(e - 1)) : (r = e + 1, h = gt(e + 1));
  const c = i - o + 1, g = H((o - a) / 29);
  let v = !1, T = g + 11;
  if (h - a > 365) {
    const U = pn(a);
    g >= U && (T = g + 10, g === U && (v = !0));
  }
  T > 12 && (T -= 12), T >= 11 && g < 4 && (r -= 1);
  const L = P(H((o - 2415021076998695e-9) / 29.530588853 + 0.5) + 1);
  return { day: c, month: T, year: r, leap: v, monthLength: L - o };
}
const st = /* @__PURE__ */ new Map();
function yn(t) {
  let n = st.get(t);
  if (!n) {
    const [e, i, s] = t.split("-").map(Number);
    n = bn(s, i, e), st.size > 2e3 && st.clear(), st.set(t, n);
  }
  return n;
}
function wn(t, n) {
  const e = yn(t);
  return n.some((i) => i === "last" ? e.day === e.monthLength : i === e.day);
}
function kn(t, n) {
  var e;
  return t.enabled ? (e = t.lunarDays) != null && e.length ? wn(n, t.lunarDays) : t.days.includes(Vt(n)) : !1;
}
function vn(t, n) {
  const e = t.log[n];
  return e ? t.kind === "water" ? (e.amount ?? 0) >= (t.goal ?? 2e3) : !!e.done : !1;
}
function It(t) {
  const n = t.rest;
  return n ? { ...dt, ...n, defaultKeep: { ...dt.defaultKeep, ...n.defaultKeep }, days: n.days ?? {}, vacations: n.vacations ?? [] } : dt;
}
function xn(t, n) {
  return It(t).vacations.find((e) => e.status === "active" && e.start <= n && n <= e.end) ?? null;
}
function Tn(t, n) {
  const e = It(t).days[n];
  return e && e.status === "active" ? e : null;
}
function Cn(t, n) {
  const e = xn(t, n);
  if (e) return { kind: "vacation", keep: e.keep, reason: e.reason, vacation: e };
  const i = Tn(t, n);
  return i ? { kind: "ticket", keep: i.keep, reason: i.reason, day: i } : null;
}
const Sn = (t, n) => !!Cn(t, n), Mn = [
  [7, 20],
  [14, 40],
  [30, 100],
  [60, 200],
  [100, 300]
];
function Dn(t) {
  var h;
  const n = t.items.filter((r) => r.type === "habit"), e = t.items.filter((r) => r.type === "task"), i = n.filter((r) => !(t.waterMode && r.kind === "water")), s = {};
  for (const r of e) {
    if (r.status !== "done" || !r.completedAt) continue;
    const c = Z(r.completedAt);
    s[c] = (s[c] ?? 0) + 1;
  }
  const o = {}, a = t.days ?? 120;
  for (let r = a; r >= 0; r--) {
    const c = kt(t.today, -r), g = i.filter((M) => kn(M, c) && M.createdAt <= En(c)), v = g.filter((M) => vn(M, c)).length, T = s[c] ?? 0, L = t.waterMode ? ((h = t.waterBricks) == null ? void 0 : h[c]) ?? 0 : 0, U = g.length > 0 && v === g.length, D = Math.min(10, T) + v + L + (!t.waterMode && U ? 5 : 0), W = g.length ? v * 2 >= g.length : T > 0 || L > 0;
    o[c] = { tasks: T, habitsDone: v, habitsScheduled: g.length, allHabits: U, water: L, earned: D, success: W, rest: Sn(t.settings, c) };
  }
  return o;
}
const En = (t) => Date.parse(`${t}T23:59:59+07:00`), Nn = (t) => Mn.filter(([n]) => t >= n).reduce((n, [, e]) => n + e, 0), jt = "thhouse:v1", ft = (t) => t.doc(t.db(), "shared", "house");
function Mt() {
  try {
    const t = JSON.parse(localStorage.getItem(jt) ?? "null");
    if (t && !(t.ledger ?? []).some((n) => n.source === "demo")) return t;
  } catch {
  }
  return null;
}
function On({ store: t, user: n, fb: e }) {
  const i = n == null ? void 0 : n.uid, s = Ut(n), o = Et(t.settings), a = _t(e, i, s), h = Ft(6e4), r = Z(h), [c, g] = F(null), [v, T] = F(!0), L = Q([]), U = Q(""), D = Q("");
  z(() => {
    if (i)
      return e.onSnapshot(
        ft(e),
        (p) => {
          T(p.exists()), g(p.exists() ? p.data() : {});
        },
        () => {
        }
      );
  }, [e, i]);
  const W = mt(() => {
    const p = {};
    if (s && o.enabled) for (const [k, C] of Object.entries(a)) p[k] = Lt(C, o);
    return p;
  }, [a, s, o.enabled, o.goal, o.schedule.join()]), M = mt(
    () => Dn({ items: t.items, settings: t.settings, waterBricks: W, waterMode: s && o.enabled, today: r }),
    [t.items, t.settings, W, s, o.enabled, r]
  );
  z(() => {
    var w, O, j, V, X, d, E;
    if (!i || !c) return;
    const p = {}, k = {}, C = {};
    for (const [b, A] of Object.entries(M))
      A.earned > (((O = (w = c.earned) == null ? void 0 : w[i]) == null ? void 0 : O[b]) ?? 0) && (p[b] = A.earned), A.success && !((V = (j = c.success) == null ? void 0 : j[i]) != null && V[b]) && (k[b] = 1), A.rest && !((d = (X = c.rest) == null ? void 0 : X[i]) != null && d[b]) && (C[b] = 1);
    const B = t.settings.name || (s ? "Bạn" : "Bạn"), S = {};
    if (Object.keys(p).length && (S.earned = { [i]: p }), Object.keys(k).length && (S.success = { [i]: k }), Object.keys(C).length && (S.rest = { [i]: C }), ((E = c.names) == null ? void 0 : E[i]) !== B && (S.names = { [i]: B }), !v && !c.built) {
      const b = Mt();
      S.built = ((b == null ? void 0 : b.built) ?? []).map((A) => ({ id: A.id, at: A.at, by: i })), S.startedAt = (b == null ? void 0 : b.startedAt) ?? Date.now();
    }
    if (!Object.keys(S).length) return;
    const x = JSON.stringify(S);
    x !== U.current && (U.current = x, e.setDoc(ft(e), { ...S, updatedAt: e.serverTimestamp() }, { merge: !0 }).catch(() => {
      U.current = "";
    }));
  }, [e, i, c, v, M, s, t.settings.name]), z(() => {
    if (!i) return;
    const p = (k) => {
      var x;
      const { id: C, at: B } = k.detail;
      L.current.push({ id: C, at: B, by: i });
      const S = ((x = nt.current) == null ? void 0 : x.built) ?? [];
      S.some((w) => w.id === C) || e.setDoc(ft(e), { built: [...S, { id: C, at: B, by: i }], updatedAt: e.serverTimestamp() }, { merge: !0 }).catch(() => {
      });
    };
    return window.addEventListener("thhouse:built", p), () => window.removeEventListener("thhouse:built", p);
  }, [e, i]);
  const nt = Q(c);
  nt.current = c, z(() => {
    var A;
    if (!i || !c) return;
    const p = { ...c.earned ?? {} };
    p[i] = { ...p[i] ?? {} };
    for (const [u, y] of Object.entries(M)) p[i][u] = Math.max(p[i][u] ?? 0, y.earned);
    const k = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set();
    for (const u of Object.values(c.success ?? {})) Object.keys(u).forEach((y) => k.add(y));
    for (const u of Object.values(c.rest ?? {})) Object.keys(u).forEach((y) => C.add(y));
    for (const [u, y] of Object.entries(M))
      y.success && k.add(u), y.rest && C.add(u);
    const B = [...k].sort()[0];
    let S = 0, x = 0;
    if (B)
      for (let u = B; u <= r; u = kt(u, 1))
        k.has(u) ? S++ : C.has(u) || u === r || (S = 0), x = Math.max(x, S);
    const w = [...c.built ?? []];
    L.current = L.current.filter((u) => !w.some((y) => y.id === u.id)), w.push(...L.current);
    const O = Object.entries(p).map(([u, y]) => {
      var $;
      return {
        uid: u,
        name: (($ = c.names) == null ? void 0 : $[u]) ?? (u === i ? t.settings.name : "Bạn"),
        bricks: Object.values(y).reduce((qt, Gt) => qt + Gt, 0),
        today: y[r] ?? 0
      };
    });
    window.__thHouseShared = { people: O };
    const j = O.reduce((u, y) => u + y.bricks, 0), V = w.reduce((u, y) => {
      var $;
      return u + ((($ = ut[y.id]) == null ? void 0 : $.bricks) ?? 0);
    }, 0), X = Nn(x), d = [
      ...O.flatMap(
        (u) => Object.entries(p[u.uid]).filter(([, y]) => y > 0).map(([y, $]) => ({ id: `e_${u.uid.slice(0, 5)}_${y}`, at: Date.parse(`${y}T21:00:00+07:00`), delta: $, source: "earn", note: `${u.name} góp ${$} viên` }))
      ),
      ...w.map((u) => {
        var y, $;
        return { id: `b_${u.id}`, at: u.at, delta: -(((y = ut[u.id]) == null ? void 0 : y.bricks) ?? 0), source: "build", ref: u.id, note: `Xây ${(($ = ut[u.id]) == null ? void 0 : $.name) ?? u.id}` };
      })
    ].sort((u, y) => u.at - y.at).slice(-80), E = {
      version: 1,
      bricks: Math.max(0, j + X - V),
      currentStreak: S,
      longestStreak: x,
      successDays: k.size,
      protectTickets: 0,
      built: w.map(({ id: u, at: y }) => ({ id: u, at: y })),
      ledger: d,
      startedAt: c.startedAt ?? ((A = Mt()) == null ? void 0 : A.startedAt) ?? Date.now(),
      shared: !0
    }, b = JSON.stringify({ ...E, ledger: d.length });
    if (b !== D.current) {
      D.current = b;
      try {
        localStorage.setItem(jt, JSON.stringify(E)), window.dispatchEvent(new Event("thhouse:sync"));
      } catch {
      }
    }
  }, [i, c, M, r, t.settings.name]), z(() => {
    var S;
    if (!i || !s) return;
    const p = (x) => {
      const w = Z();
      if (x === "w150" || x === "w200") {
        const O = x === "w150" ? 150 : 200;
        $t(e, i, w, O).then(() => t.toast({ kind: "success", text: `💧 Đã ghi +${O}ml` }));
      } else x === "wsnooze" && zt(e, i, w, 5).then(() => t.toast({ kind: "info", text: "⏰ 5 phút nữa nhắc tiếp, đừng hòng trốn" }));
      location.hash !== "#/life" && (location.hash = "#/life");
    }, C = new URLSearchParams(location.search).get("wa");
    C && (setTimeout(() => p(C), 1500), history.replaceState(null, "", location.pathname + location.hash));
    const B = (x) => {
      var O, j;
      const w = x.data;
      (w == null ? void 0 : w.type) === "water-action" && p(w.action), (w == null ? void 0 : w.type) === "water-push" && et((O = w.data) == null ? void 0 : O.key, (j = w.data) == null ? void 0 : j.body);
    };
    return (S = navigator.serviceWorker) == null || S.addEventListener("message", B), () => {
      var x;
      return (x = navigator.serviceWorker) == null ? void 0 : x.removeEventListener("message", B);
    };
  }, [e, i, s]);
  const et = (p, k) => {
    if (!p || !k) return;
    const C = JSON.parse(localStorage.getItem("thw:fired") ?? "[]");
    C.includes(p) || (localStorage.setItem("thw:fired", JSON.stringify([...C, p].slice(-40))), t.toast({ kind: "info", text: `💧 ${k}` }), t.settings.voice !== !1 && setTimeout(() => {
      var B;
      return (B = window.THV) == null ? void 0 : B.say(k);
    }, 600));
  };
  return z(() => {
    if (!i || !s || !o.enabled || document.visibilityState !== "visible") return;
    const p = Z(h), k = Zt(ht(i, p), p, o, h, 2);
    k && !Ln(t.settings.dnd, h) && et(k.key, Ht(o.tone, k.step, k.key));
  }, [h, a]), null;
}
function Ln(t, n) {
  if (!(t != null && t.enabled)) return !1;
  const e = new Date(n).toLocaleTimeString("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: !1 });
  return t.start <= t.end ? e >= t.start && e < t.end : e >= t.start || e < t.end;
}
export {
  On as HouseSync,
  Bn as WaterTracker
};
