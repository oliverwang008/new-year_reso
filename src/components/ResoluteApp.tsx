"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkle, Settings, Moon, Sun, Plus, Check, Flame, Feather, Star,
  BarChart3, Mail, Download, Trash2, Lock, LockOpen, Share2, CalendarCheck,
  Crown, LogOut, Lightbulb, ChevronLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Constellation from "@/components/Constellation";
import { CATEGORIES, CUES, TITLE_SUGGESTIONS, categoryById } from "@/lib/catalog";
import { TIERS, PRO_PERKS } from "@/lib/tiers";
import type { Plan, ResolutionWithCheckIns, Letter, TabId, WindowId } from "@/lib/types";
import {
  todayKey, toKey, parseKey, addDays, dayDiff, fmtDate, yearEndKey,
  currentStreak, longestStreak, windowRange, completion, nextMilestone,
} from "@/lib/stats";

const STEPS = ["title", "category", "keystone", "cue", "first", "letter"] as const;
type Step = (typeof STEPS)[number];
interface WizData { title: string; category: string; keystone: string; cue: string; first: boolean; firstTouched: boolean; letter: string; }

export default function ResoluteApp({
  userId, email, initialPlan,
}: { userId: string; email: string; initialPlan: Plan }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [resolutions, setResolutions] = useState<ResolutionWithCheckIns[]>([]);
  const [letter, setLetter] = useState<Letter | null>(null);
  const [plan, setPlan] = useState<Plan>(initialPlan);

  const [tab, setTab] = useState<TabId>("today");
  const [scope, setScope] = useState<string>("all");
  const [windowSel, setWindowSel] = useState<WindowId>("30");
  const [wiz, setWiz] = useState<{ step: number; data: WizData } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<"night" | "paper">("night");
  const [reduce, setReduce] = useState(false);

  const limits = TIERS[plan];

  // ---- load UI prefs + data ------------------------------------------------
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem("resolute.ui") || "{}");
      if (p.theme) setTheme(p.theme);
      if (p.reduce) setReduce(p.reduce);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const allowed = limits.themes.includes(theme) ? theme : "night";
    document.documentElement.setAttribute("data-theme", allowed);
    document.documentElement.classList.toggle("reduce", reduce);
    localStorage.setItem("resolute.ui", JSON.stringify({ theme: allowed, reduce }));
  }, [theme, reduce, limits.themes]);

  const load = useCallback(async () => {
    const [{ data: res }, { data: ci }, { data: ltr }] = await Promise.all([
      supabase.from("resolutions").select("*").eq("archived", false).order("created_at", { ascending: true }),
      // Explicit bound + order so stats never compute on a silently-truncated page.
      // 20k rows ≈ 55 years of daily check-ins across the max 5 resolutions.
      supabase.from("check_ins").select("resolution_id,day").order("day", { ascending: true }).range(0, 19999),
      supabase.from("letters").select("*").eq("user_id", userId).maybeSingle(),
    ]);
    const map = new Map<string, string[]>();
    (ci ?? []).forEach((r: { resolution_id: string; day: string }) => {
      const a = map.get(r.resolution_id) ?? [];
      a.push(r.day);
      map.set(r.resolution_id, a);
    });
    setResolutions((res ?? []).map((r) => ({ ...r, checkIns: (map.get(r.id) ?? []).slice().sort() })));
    setLetter(ltr ?? null);
    setLoading(false);
  }, [supabase, userId]);

  useEffect(() => { load(); }, [load]);

  // ---- mutations -----------------------------------------------------------
  const toggleCheckIn = useCallback(async (res: ResolutionWithCheckIns) => {
    const day = todayKey();
    const has = res.checkIns.includes(day);
    setResolutions((list) =>
      list.map((r) =>
        r.id === res.id
          ? { ...r, checkIns: has ? r.checkIns.filter((d) => d !== day) : [...r.checkIns, day].sort() }
          : r
      )
    );
    if (has) {
      await supabase.from("check_ins").delete().eq("resolution_id", res.id).eq("day", day);
    } else {
      await supabase.from("check_ins").insert({ user_id: userId, resolution_id: res.id, day });
    }
  }, [supabase, userId]);

  const createResolution = useCallback(async (d: WizData) => {
    const row = {
      user_id: userId,
      title: d.title.trim() || "My resolution",
      category: d.category || "move",
      keystone: d.keystone.trim() || "one small step",
      cue: d.cue.trim() || null,
      created: todayKey(),
      archived: false,
    };
    const { data: ins, error } = await supabase.from("resolutions").insert(row).select().single();
    if (error || !ins) { alert("Could not save: " + (error?.message ?? "unknown error")); return; }
    const newRes: ResolutionWithCheckIns = { ...ins, checkIns: [] };
    if (d.first) {
      const day = todayKey();
      await supabase.from("check_ins").insert({ user_id: userId, resolution_id: ins.id, day });
      newRes.checkIns = [day];
    }
    setResolutions((list) => [...list, newRes]);
    if (d.letter.trim() && !letter) {
      const row2: Letter = { user_id: userId, body: d.letter.trim(), sealed_until: yearEndKey() };
      const { data: l } = await supabase.from("letters").upsert(row2, { onConflict: "user_id" }).select().single();
      if (l) setLetter(l);
    }
  }, [supabase, userId, letter]);

  const changePlan = useCallback(async (p: Plan) => {
    setPlan(p);
    await supabase.from("profiles").upsert({ id: userId, plan: p });
    if (p === "free" && !TIERS.free.themes.includes(theme)) setTheme("night");
  }, [supabase, userId, theme]);

  const clearData = useCallback(async () => {
    if (!confirm("Delete all your resolutions, check-ins and letter? This cannot be undone.")) return;
    await supabase.from("resolutions").delete().eq("user_id", userId);
    await supabase.from("letters").delete().eq("user_id", userId);
    setResolutions([]); setLetter(null); setSettingsOpen(false); setTab("today");
  }, [supabase, userId]);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify({ resolutions, letter, plan }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resolute-data.json";
    a.click();
    // Defer revoke so the browser has read the blob before the URL is freed.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [resolutions, letter, plan]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }, [supabase, router]);

  // ---- wizard --------------------------------------------------------------
  const lastStepIdx = letter ? STEPS.indexOf("letter") : STEPS.length;
  const openWizard = () =>
    setWiz({ step: 0, data: { title: "", category: "", keystone: "", cue: "", first: false, firstTouched: false, letter: "" } });
  const closeWizard = () => setWiz(null);
  const wizNext = () => {
    if (!wiz) return;
    if (wiz.step < lastStepIdx - 1) setWiz({ ...wiz, step: wiz.step + 1 });
    else { createResolution(wiz.data); closeWizard(); setTab("today"); }
  };
  const setWizData = (patch: Partial<WizData>) => wiz && setWiz({ ...wiz, data: { ...wiz.data, ...patch } });

  const active = resolutions.filter((r) => !r.archived);

  // =========================================================================
  return (
    <div className="wrap">
      <header>
        <div className="brand"><Sparkle size={22} strokeWidth={1.5} /> Resolute</div>
        <div className="hbtns">
          <span className={`plan-badge ${plan === "pro" ? "pro" : ""}`}>{limits.label}</span>
          <button
            className="icon-btn"
            aria-label="Switch day or night theme"
            title={limits.themes.length > 1 ? "Day / night" : "Day theme is a Pro perk"}
            onClick={() => {
              if (limits.themes.length <= 1) { setSettingsOpen(true); return; }
              setTheme(theme === "night" ? "paper" : "night");
            }}
          >
            {theme === "night" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button className="icon-btn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
            <Settings size={17} />
          </button>
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="Main">
        {([["today", "Today", CalendarCheck], ["progress", "Progress", BarChart3], ["reflect", "Reflect", Feather]] as const).map(
          ([id, label, Icon]) => (
            <button
              key={id}
              className="tab"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id as TabId)}
            >
              <Icon size={17} /> <span className="lbl">{label}</span>
            </button>
          )
        )}
      </nav>

      <main role="tabpanel">
        {loading ? (
          <p className="muted center mt">Loading your sky…</p>
        ) : tab === "today" ? (
          <TodayView
            active={active}
            limits={limits}
            onCheck={toggleCheckIn}
            onNew={openWizard}
          />
        ) : tab === "progress" ? (
          <ProgressView
            active={active}
            scope={scope}
            setScope={setScope}
            windowSel={windowSel}
            setWindowSel={setWindowSel}
            limits={limits}
            onUpgrade={() => setSettingsOpen(true)}
          />
        ) : (
          <ReflectView
            resolutions={resolutions}
            letter={letter}
            onNew={openWizard}
            canShare={limits.canShare}
            onUpgrade={() => setSettingsOpen(true)}
          />
        )}
      </main>

      {wiz && (
        <Wizard
          wiz={wiz}
          lastStepIdx={lastStepIdx}
          setWizData={setWizData}
          onBack={() => setWiz({ ...wiz, step: wiz.step - 1 })}
          onNext={wizNext}
          onCancel={closeWizard}
        />
      )}

      {settingsOpen && (
        <SettingsSheet
          email={email}
          plan={plan}
          theme={theme}
          reduce={reduce}
          limits={limits}
          onTheme={(t) => setTheme(t)}
          onReduce={(v) => setReduce(v)}
          onPlan={changePlan}
          onExport={exportData}
          onClear={clearData}
          onSignOut={signOut}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}

/* ===================== TODAY ===================== */
function TodayView({
  active, limits, onCheck, onNew,
}: {
  active: ResolutionWithCheckIns[];
  limits: (typeof TIERS)[Plan];
  onCheck: (r: ResolutionWithCheckIns) => void;
  onNew: () => void;
}) {
  if (!active.length) {
    return (
      <section className="hero">
        <div className="eyebrow">New year, new orbit</div>
        <h1 className="display">
          Don&apos;t just set resolutions.<br />Build the <span className="it">system</span> that keeps them.
        </h1>
        <p>Turn one big hope into a tiny daily action, and watch your constellation grow.</p>
        <button className="btn btn-primary" onClick={onNew}><Plus size={17} /> Start your first resolution</button>
        <div className="meta">About 3 minutes · synced to your account</div>
        <div className="features">
          <span><Star size={15} /> a star for every day</span>
          <span><Feather size={15} /> forgiving streaks</span>
          <span><BarChart3 size={15} /> see your progress</span>
          <span><Mail size={15} /> a letter to future you</span>
        </div>
      </section>
    );
  }
  const atMax = active.length >= limits.maxResolutions;
  return (
    <>
      {active.map((r) => {
        const { streak, grace } = currentStreak(new Set(r.checkIns));
        const done = r.checkIns.includes(todayKey());
        const cat = categoryById(r.category);
        const CatIcon = cat.Icon;
        return (
          <article className={`card ${done ? "done" : ""}`} key={r.id}>
            <div className="card-head">
              <div>
                <div className="res-title">{r.title}</div>
                <div className="cat"><CatIcon size={13} /> {cat.name}{r.cue ? ` · ${r.cue}` : ""}</div>
              </div>
              <span className={`streak ${streak ? "" : "zero"}`}>
                <Flame size={14} /> <span className="num">{streak}</span> day{streak === 1 ? "" : "s"}
              </span>
            </div>
            <Constellation id={r.id} title={r.title} checkIns={r.checkIns} streak={streak} />
            <div className="today-row">
              <div className="today-label">Today · <b>{r.keystone}</b></div>
              <button
                className={`btn btn-sm ${done ? "btn-done" : "btn-primary"}`}
                onClick={() => onCheck(r)}
              >
                {done ? <><Check size={15} /> Done today</> : "Mark done"}
              </button>
            </div>
            {grace > 0 && (
              <div className="grace-note">
                <Feather size={14} />
                <span>A <b>grace day</b> kept your streak alive — one missed day won&apos;t undo your work.</span>
              </div>
            )}
          </article>
        );
      })}
      <button className="btn btn-ghost btn-block" onClick={onNew} disabled={atMax}>
        {atMax
          ? `You're at your ${limits.maxResolutions}-resolution limit${limits.label === "Free" ? " — upgrade for more" : ""}`
          : <><Plus size={17} /> Add another resolution</>}
      </button>
    </>
  );
}

/* ===================== PROGRESS ===================== */
function ProgressView({
  active, scope, setScope, windowSel, setWindowSel, limits, onUpgrade,
}: {
  active: ResolutionWithCheckIns[];
  scope: string; setScope: (s: string) => void;
  windowSel: WindowId; setWindowSel: (w: WindowId) => void;
  limits: (typeof TIERS)[Plan];
  onUpgrade: () => void;
}) {
  if (!active.length) {
    return (
      <div className="panel center">
        <p className="muted mt">No progress to show yet.</p>
        <p className="faint">Your first check-in starts the story — add a resolution on the Today tab.</p>
      </div>
    );
  }
  const effScope = scope === "all" || active.find((r) => r.id === scope) ? scope : "all";
  const set = new Set<string>();
  let created = todayKey();
  if (effScope === "all") {
    active.forEach((r) => r.checkIns.forEach((d) => set.add(d)));
    created = active.map((r) => r.created).sort()[0] ?? todayKey();
  } else {
    const r = active.find((x) => x.id === effScope)!;
    r.checkIns.forEach((d) => set.add(d));
    created = r.created;
  }

  const win: WindowId = limits.windows.includes(windowSel) ? windowSel : "30";
  const [ws, we] = windowRange(created, win);
  const cur = currentStreak(set);
  const lng = longestStreak(set);
  const rate = completion(set, ws, we);
  const ms = nextMilestone(cur.streak);
  const anyLabel = effScope === "all" ? "any resolution" : "this resolution";

  const WINDOWS: WindowId[] = ["7", "30", "365", "all"];
  const windowName = (w: WindowId) => (w === "7" ? "last 7 days" : w === "30" ? "last 30 days" : w === "365" ? "last 365 days" : "all time");
  const encourage = (s: number) =>
    s === 0 ? "Every streak starts with one day. Today's a good one."
      : s < 7 ? "The first week is the hardest — you're in it."
      : s < 30 ? "This is becoming who you are, not just what you do."
      : "Remarkable. Protect this streak.";

  return (
    <>
      <div className="toolbar">
        <select aria-label="Which resolution" value={effScope} onChange={(e) => setScope(e.target.value)}>
          <option value="all">All resolutions</option>
          {active.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
        <div className="seg" role="group" aria-label="Time window">
          {WINDOWS.map((w) => {
            const locked = !limits.windows.includes(w);
            return (
              <button
                key={w}
                className={locked ? "locked" : ""}
                aria-pressed={win === w}
                onClick={() => (locked ? onUpgrade() : setWindowSel(w))}
                title={locked ? "A Pro view" : undefined}
              >
                {w === "all" ? "All" : w === "365" ? "1y" : `${w}d`}{locked ? " 🔒" : ""}
              </button>
            );
          })}
        </div>
      </div>

      <div className="tiles">
        <div className="tile">
          <div className="k"><Flame size={13} /> Current streak</div>
          <div className="v ember num">{cur.streak}</div>
          <div className="u">day{cur.streak === 1 ? "" : "s"}{cur.grace ? ` · ${cur.grace} grace used` : ""}</div>
        </div>
        <div className="tile">
          <div className="k"><Star size={13} /> Longest streak</div>
          <div className="v num">{lng}</div>
          <div className="u">days, best ever</div>
        </div>
        <div className="tile">
          <div className="k"><BarChart3 size={13} /> Completion</div>
          <div className="v ok num">{rate}%</div>
          <div className="u">{windowName(win)}</div>
        </div>
      </div>

      <div className="panel">
        <h3>
          Consistency
          <span className="legend">
            <span><i style={{ background: "var(--bg-2)" }} />missed</span>
            <span><i style={{ background: "var(--ok)" }} />done ({anyLabel})</span>
          </span>
        </h3>
        <Heatmap set={set} />
      </div>

      <div className="panel">
        <h3>Weekly rhythm <span className="faint" style={{ fontWeight: 400 }}>last 12 weeks · days active per week</span></h3>
        <Sparkline set={set} />
      </div>

      {ms ? (
        <div className="milestone">
          <MilestoneRing streak={cur.streak} target={ms.target} />
          <div>
            Next milestone: <b>{ms.left} day{ms.left === 1 ? "" : "s"}</b> to a <b>{ms.target}-day streak</b>.<br />
            <span className="faint">{encourage(cur.streak)}</span>
          </div>
        </div>
      ) : (
        <div className="milestone"><div>You&apos;ve passed every milestone we had. <b>Keep going.</b></div></div>
      )}
    </>
  );
}

function MilestoneRing({ streak, target }: { streak: number; target: number }) {
  const C = 2 * Math.PI * 16;
  const off = C * (1 - Math.min(1, streak / target));
  return (
    <svg width={40} height={40} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: "none" }}>
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--line)" strokeWidth="4" />
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--star)" strokeWidth="4" strokeLinecap="round"
        strokeDasharray={C.toFixed(1)} strokeDashoffset={off.toFixed(1)} transform="rotate(-90 20 20)" />
    </svg>
  );
}

function Heatmap({ set }: { set: Set<string> }) {
  // The grid spans ~53 weeks and overflows horizontally. Open it scrolled to
  // the most recent day (right edge) so today's check-ins are visible, instead
  // of landing on a year ago where everything is empty.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [set]);

  const end = todayKey();
  // Begin at whichever is closer to today: 6 months ago, or Jan 1 of this year
  // (when resolutions begin). Early in the year Jan 1 wins; later, 6 months does.
  const now = parseKey(end);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
  const jan1 = new Date(now.getFullYear(), 0, 1);
  const begin = sixMonthsAgo > jan1 ? sixMonthsAgo : jan1;
  // Align to the preceding Sunday so rows read as weekdays.
  let start = toKey(begin);
  start = addDays(start, -parseKey(start).getDay());

  const cells: ReactElement[] = [];
  const months: { w: number; m: string }[] = [];
  let cur = start, lastMonth = -1, week = 0, total = 0;
  while (dayDiff(cur, end) >= -6) {
    const d = parseKey(cur);
    if (d.getDay() === 0) {
      if (d.getMonth() !== lastMonth) {
        months.push({ w: week, m: d.toLocaleDateString(undefined, { month: "short" }) });
        lastMonth = d.getMonth();
      }
      week++;
    }
    // dayDiff(cur, end) = end − cur, so it is NEGATIVE only when cur is after
    // today. A day is "future" (dim, uncounted) only then — past days stay lit.
    const future = dayDiff(cur, end) < 0;
    const done = set.has(cur);
    if (done && !future) total++;
    cells.push(
      <div key={cur}
        className={`cell ${done ? "l1" : ""} ${future ? "future" : ""}`}
        title={`${fmtDate(cur)}${done ? " · done" : ""}`}
        aria-label={`${fmtDate(cur)}${done ? ", done" : ", no activity"}`}
      />
    );
    cur = addDays(cur, 1);
  }
  return (
    <>
      <div className="cal-scroll" ref={scrollRef}>
        <div className="cal-months">
          {months.map((mo, i) => {
            const next = months[i + 1] ? months[i + 1].w : week;
            const span = Math.max(1, next - mo.w);
            return <span key={i} style={{ width: span * 15 }}>{mo.m}</span>;
          })}
        </div>
        <div className="cal">{cells}</div>
      </div>
      <p className="faint" style={{ margin: "10px 0 0", fontSize: 12 }}>
        {total} active day{total === 1 ? "" : "s"} since{" "}
        {begin.toLocaleDateString(undefined, { month: "short", day: "numeric" })}.
      </p>
    </>
  );
}

function Sparkline({ set }: { set: Set<string> }) {
  const end = todayKey();
  const weeks = 12;
  const bars: number[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    let c = 0;
    for (let i = 0; i < 7; i++) if (set.has(addDays(end, -(w * 7 + i)))) c++;
    bars.push(c);
  }
  return (
    <>
      <div className="spark" role="img" aria-label={`Weekly consistency, last 12 weeks: ${bars.join(", ")} days`}>
        {bars.map((c, i) => (
          <div key={i} className={`bar ${c === 0 ? "empty" : ""}`}
            style={{ height: `${Math.max(6, (c / 7) * 100)}%` }}
            title={`${c}/7 days`} aria-label={`Week ${i + 1}: ${c} of 7 days`} />
        ))}
      </div>
      <div className="spark-x"><span>12 wk ago</span><span /><span /><span>now</span></div>
    </>
  );
}

/* ===================== REFLECT ===================== */
function ReflectView({
  resolutions, letter, onNew, canShare, onUpgrade,
}: {
  resolutions: ResolutionWithCheckIns[];
  letter: Letter | null;
  onNew: () => void;
  canShare: boolean;
  onUpgrade: () => void;
}) {
  const total = resolutions.reduce((s, r) => s + r.checkIns.length, 0);
  let best = 0, bestTitle = "—";
  resolutions.forEach((r) => { const l = longestStreak(new Set(r.checkIns)); if (l > best) { best = l; bestTitle = r.title; } });
  // Honor the letter's stored unseal date, so a letter from a prior year opens on time.
  const sealed = !!letter?.sealed_until && dayDiff(todayKey(), letter.sealed_until) > 0;

  return (
    <>
      <article className={`card letter ${sealed ? "sealed" : ""}`}>
        <div className="res-title" style={{ fontSize: 19, display: "flex", gap: 9, alignItems: "center" }}>
          <Mail size={18} /> A letter to your future self
        </div>
        {letter ? (
          <>
            <p className="body mt" style={{ fontFamily: "var(--font-disp)", fontSize: 17, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {letter.body}
            </p>
            {sealed ? (
              <div className="seal"><Lock size={15} /> Sealed until Dec 31. Come back then to read it with fresh eyes.</div>
            ) : (
              <div className="seal" style={{ color: "var(--ok)" }}><LockOpen size={15} /> The year has turned — this is your letter, unsealed.</div>
            )}
          </>
        ) : (
          <>
            <p className="muted mt">You haven&apos;t written one yet. Start a resolution and you&apos;ll be invited to write a note to the person you&apos;ll be on December 31.</p>
            <button className="btn btn-ghost btn-sm mt" onClick={onNew}><Feather size={15} /> Write my letter</button>
          </>
        )}
      </article>

      <article className="card">
        <div className="res-title" style={{ fontSize: 19 }}>Your year, so far</div>
        <div className="recap-stats mt">
          <div><div className="v num">{total}</div><div className="k">check-ins</div></div>
          <div><div className="v num">{best}</div><div className="k">best streak</div></div>
          <div><div className="v num">{resolutions.length}</div><div className="k">active goals</div></div>
        </div>
        <p className="faint center" style={{ marginTop: 14 }}>Most consistent: <b style={{ color: "var(--muted)" }}>{bestTitle}</b></p>
        <button
          className="btn btn-ghost btn-block mt"
          onClick={() => (canShare ? alert("A shareable recap image would be generated here (FR-10).") : onUpgrade())}
        >
          <Share2 size={16} /> {canShare ? "Create a shareable recap card" : "Shareable recap card (Pro)"}
        </button>
      </article>
    </>
  );
}

/* ===================== WIZARD ===================== */
function Wizard({
  wiz, lastStepIdx, setWizData, onBack, onNext, onCancel,
}: {
  wiz: { step: number; data: WizData };
  lastStepIdx: number;
  setWizData: (p: Partial<WizData>) => void;
  onBack: () => void;
  onNext: () => void;
  onCancel: () => void;
}) {
  const step: Step = STEPS[wiz.step];
  const d = wiz.data;
  const cat = d.category ? categoryById(d.category) : null;
  const isLast = wiz.step >= lastStepIdx - 1;
  const canNext = step === "category" ? !!d.category : true;

  useEffect(() => {
    const el = document.getElementById("wiz-input") as HTMLInputElement | null;
    if (el) el.focus();
  }, [wiz.step]);

  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Create a resolution">
        <div className="dots">
          {STEPS.slice(0, lastStepIdx).map((_, i) => <i key={i} className={i <= wiz.step ? "on" : ""} />)}
        </div>

        {step === "title" && (
          <>
            <span className="step-k">Your aspiration</span>
            <h2>What do you want this year to make room for?</h2>
            <p className="sub">Say it however feels true — we&apos;ll shrink it to something you can do today.</p>
            <input id="wiz-input" type="text" value={d.title} placeholder="e.g. Get stronger"
              onChange={(e) => setWizData({ title: e.target.value })} />
            <div className="chips">
              {TITLE_SUGGESTIONS.map((s) => (
                <button key={s} className="chip" onClick={() => setWizData({ title: s })}>{s}</button>
              ))}
            </div>
          </>
        )}

        {step === "category" && (
          <>
            <span className="step-k">Shape</span>
            <h2>Which part of life is this?</h2>
            <p className="sub">It sets your starter actions. You can edit everything next.</p>
            <div className="cats">
              {CATEGORIES.map((c) => {
                const Icon = c.Icon;
                return (
                  <button key={c.id} className="cat-opt" aria-pressed={d.category === c.id}
                    onClick={() => setWizData({ category: c.id, keystone: d.keystone || c.templates[0] })}>
                    <Icon size={22} strokeWidth={1.6} />
                    <span className="n">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === "keystone" && (
          <>
            <span className="step-k">The keystone habit</span>
            <h2>What is the one tiny action?</h2>
            <p className="sub">Small enough that a bad day can&apos;t stop it. That&apos;s the whole trick.</p>
            <input id="wiz-input" type="text" value={d.keystone} placeholder="e.g. Do 5 push-ups"
              onChange={(e) => setWizData({ keystone: e.target.value })} />
            <div className="chips">
              {(cat ?? CATEGORIES[0]).templates.map((t) => (
                <button key={t} className="chip" onClick={() => setWizData({ keystone: t })}>{t}</button>
              ))}
            </div>
          </>
        )}

        {step === "cue" && (
          <>
            <span className="step-k">The cue</span>
            <h2>When will it happen?</h2>
            <p className="sub">Anchor it to something you already do — that&apos;s your reminder.</p>
            <input id="wiz-input" type="text" value={d.cue} placeholder="e.g. after morning coffee"
              onChange={(e) => setWizData({ cue: e.target.value })} />
            <div className="chips">
              {CUES.map((t) => <button key={t} className="chip" onClick={() => setWizData({ cue: t })}>{t}</button>)}
            </div>
          </>
        )}

        {step === "first" && (
          <>
            <span className="step-k">Begin now</span>
            <h2>Can you do it once, right now?</h2>
            <p className="sub">&ldquo;{d.keystone || "your action"}&rdquo; — starting today beats starting someday.</p>
            <div className="chips" style={{ marginTop: 4 }}>
              <button className="chip" aria-pressed={d.first && d.firstTouched}
                onClick={() => setWizData({ first: true, firstTouched: true })}>
                <Check size={14} style={{ verticalAlign: -2, marginRight: 4 }} /> I&apos;ll do it today — light my first star
              </button>
              <button className="chip" aria-pressed={!d.first && d.firstTouched}
                onClick={() => setWizData({ first: false, firstTouched: true })}>
                Not yet, set it up only
              </button>
            </div>
          </>
        )}

        {step === "letter" && (
          <>
            <span className="step-k">Close the loop</span>
            <h2>Write a note to December-you</h2>
            <p className="sub">We&apos;ll seal it and bring it back on Dec 31. Skip if you&apos;d rather — it won&apos;t block anything.</p>
            <textarea id="wiz-input" value={d.letter} placeholder="Dear future me, by the end of this year I hope…"
              onChange={(e) => setWizData({ letter: e.target.value })} />
          </>
        )}

        <div className="wiz-foot">
          {wiz.step > 0
            ? <button className="btn btn-ghost btn-sm" onClick={onBack}><ChevronLeft size={15} /> Back</button>
            : <button className="skip" onClick={onCancel}>Cancel</button>}
          <div className="row" style={{ gap: 10 }}>
            {step === "letter" && <button className="skip" onClick={onNext}>Skip</button>}
            <button className="btn btn-primary btn-sm" onClick={onNext} disabled={!canNext}>
              {isLast ? "Create resolution" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== SETTINGS + UPGRADE ===================== */
function SettingsSheet({
  email, plan, theme, reduce, limits,
  onTheme, onReduce, onPlan, onExport, onClear, onSignOut, onClose,
}: {
  email: string; plan: Plan; theme: "night" | "paper"; reduce: boolean;
  limits: (typeof TIERS)[Plan];
  onTheme: (t: "night" | "paper") => void;
  onReduce: (v: boolean) => void;
  onPlan: (p: Plan) => void;
  onExport: () => void;
  onClear: () => void;
  onSignOut: () => void;
  onClose: () => void;
}) {
  const proThemes = limits.themes.length > 1;
  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Settings">
        <h2 style={{ fontSize: 22 }}>Settings</h2>
        <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>
          Signed in as {email} · <span className={`plan-badge ${plan === "pro" ? "pro" : ""}`}>{limits.label}</span>
        </p>

        {plan === "free" ? (
          <div className="panel" style={{ marginTop: 18, borderColor: "rgba(244,197,107,.3)" }}>
            <div className="res-title" style={{ fontSize: 18, display: "flex", gap: 9, alignItems: "center" }}>
              <Crown size={18} /> Go Pro
            </div>
            <ul className="perks">
              {PRO_PERKS.map((p) => <li key={p}><Check size={16} /> {p}</li>)}
            </ul>
            <button className="btn btn-primary btn-block mt" onClick={() => onPlan("pro")}>
              <Crown size={16} /> Upgrade to Pro — free in this demo
            </button>
            <p className="faint" style={{ fontSize: 12, marginTop: 8 }}>
              No payment is wired up (by design). This flips your plan flag so you can try Pro features.
            </p>
          </div>
        ) : (
          <div className="panel" style={{ marginTop: 18 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span><Crown size={16} style={{ verticalAlign: -3 }} /> You&apos;re on Pro. Thank you.</span>
              <button className="skip" onClick={() => onPlan("free")}>Switch to Free</button>
            </div>
          </div>
        )}

        <label className="fld">Appearance</label>
        <div className="chips">
          <button className="chip" aria-pressed={theme === "night"} onClick={() => onTheme("night")}>
            <Moon size={14} style={{ verticalAlign: -2, marginRight: 5 }} /> Night
          </button>
          <button className="chip" aria-pressed={theme === "paper"}
            onClick={() => (proThemes ? onTheme("paper") : onPlan("pro"))}>
            <Sun size={14} style={{ verticalAlign: -2, marginRight: 5 }} /> Day{proThemes ? "" : " 🔒"}
          </button>
        </div>

        <label className="fld">Motion</label>
        <div className="chips">
          <button className="chip" aria-pressed={!reduce} onClick={() => onReduce(false)}>Full animation</button>
          <button className="chip" aria-pressed={reduce} onClick={() => onReduce(true)}>Reduced motion</button>
        </div>

        <hr className="sep" />
        <label className="fld">Your data</label>
        <div className="row">
          <button className="btn btn-ghost btn-sm" onClick={() => (limits.canExport ? onExport() : onPlan("pro"))}>
            <Download size={15} /> Export JSON{limits.canExport ? "" : " (Pro)"}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onClear} style={{ color: "var(--ember)", borderColor: "rgba(245,130,89,.3)" }}>
            <Trash2 size={15} /> Clear everything
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onSignOut}><LogOut size={15} /> Sign out</button>
        </div>

        <div className="wiz-foot"><span /><button className="btn btn-primary btn-sm" onClick={onClose}>Done</button></div>
      </div>
    </div>
  );
}
