"use client";

import React from "react";

export interface AnalyticsOverview {
  status: string;
  timestamp: string;
  timezone: string;
  window_days: number;
  privacy: {
    raw_content_stored: boolean;
    pseudonymous_ids: boolean;
    staff_excluded: boolean;
  };
  north_star: {
    name: string;
    description: string;
    weekly_meaningful_students: number;
    previous_week_students: number;
    growth_pct: number | null;
    breakdown: {
      qa_answered_students: number;
      answer_accepted_students: number;
      plan_activity_students: number;
      two_way_chat_students: number;
    };
    weekly_trend: {
      week_start: string;
      week_end: string;
      label: string;
      meaningful_students: number;
    }[];
  };
  metrics: {
    registration_conversion: {
      rate_pct: number | null;
      verification_rate_pct: number | null;
      signup_started: number;
      signup_completed: number;
      college_verified: number;
    };
    activation_rate: {
      rate_pct: number | null;
      activated_students: number;
      eligible_students: number;
    };
    time_to_first_value: {
      median_minutes: number | null;
      avg_minutes: number | null;
      sample_size: number;
    };
    retention: {
      d1: { rate_pct: number | null; retained: number; eligible: number };
      d7: { rate_pct: number | null; retained: number; eligible: number };
      d30: { rate_pct: number | null; retained: number; eligible: number };
    };
    question_response_rate: {
      rate_pct: number | null;
      accept_rate_pct: number | null;
      questions_created: number;
      questions_answered: number;
      questions_accepted: number;
    };
    plan_completion_rate: {
      rate_pct: number | null;
      join_approval_rate_pct: number | null;
      plans_created: number;
      plan_join_requested: number;
      plan_join_approved: number;
      plans_completed: number;
    };
    organic_invite_conversion: {
      rate_pct: number | null;
      invites_opened: number;
      invite_signups: number;
      invite_verified: number;
    };
    active_contributor_ratio: {
      rate_pct: number | null;
      contributors: number;
      active_students: number;
    };
  };
  events: {
    event_name: string;
    label: string;
    count: number;
  }[];
  daily_snapshots: {
    day: string;
    dau: number;
    new_signups: number;
    verified_students: number;
    meaningful_students: number;
    questions_created: number;
    questions_answered: number;
    answers_accepted: number;
    plans_created: number;
    plans_completed: number;
    invites_opened: number;
    invite_conversions: number;
    contributors: number;
  }[];
}

const fmtPct = (v: number | null) => (v === null || v === undefined ? "—" : `${v}%`);
const fmtMins = (v: number | null) => {
  if (v === null || v === undefined) return "—";
  if (v < 60) return `${v}m`;
  const h = Math.floor(v / 60);
  const m = Math.round(v % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
};

export function AnalyticsPanel({
  data,
  windowDays,
  onChangeWindow,
  onRunRollup,
  rollingUp,
}: {
  data: AnalyticsOverview | null;
  windowDays: number;
  onChangeWindow: (days: number) => void;
  onRunRollup: () => void;
  rollingUp: boolean;
}) {
  if (!data) {
    return <p className="text-sm text-gray-400">Loading product analytics…</p>;
  }

  const { north_star, metrics, events, daily_snapshots, privacy } = data;
  const maxTrend = Math.max(1, ...north_star.weekly_trend.map((w) => w.meaningful_students));

  return (
    <section className="space-y-6">
      {/* Controls & Privacy Guarantee */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-gray-900/70 p-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">Product &amp; Community Data Engineering</p>
          <p className="text-xs text-gray-400">
            {privacy.raw_content_stored ? "Stores content" : "Zero raw message content stored"} •{" "}
            {privacy.pseudonymous_ids ? "Pseudonymous HMAC actor IDs" : "Raw IDs"} •{" "}
            {privacy.staff_excluded ? "Staff accounts excluded" : "Includes staff"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[7, 14, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => onChangeWindow(d)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs ${
                windowDays === d
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-200"
                  : "border-gray-700 text-gray-300 hover:bg-gray-800"
              }`}
            >
              {d}d
            </button>
          ))}
          <button
            onClick={onRunRollup}
            disabled={rollingUp}
            className="rounded-lg border border-emerald-600/60 bg-emerald-950/50 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-900/60 disabled:opacity-40"
          >
            {rollingUp ? "Running SQL rollup…" : "Run Daily Rollup"}
          </button>
        </div>
      </div>

      {/* Primary North Star Metric */}
      <div className="rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-950/40 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1">
            <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
              PRIMARY METRIC (NORTH STAR)
            </span>
            <h2 className="text-xl font-bold text-white">{north_star.name}</h2>
            <p className="text-xs text-gray-400">{north_star.description}</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold text-emerald-400">{north_star.weekly_meaningful_students}</p>
            <p className="text-xs text-gray-400 mt-1">
              Prev 7d: {north_star.previous_week_students}
              {north_star.growth_pct !== null && (
                <span className={north_star.growth_pct >= 0 ? " text-emerald-400" : " text-rose-400"}>
                  {" "}({north_star.growth_pct >= 0 ? `+${north_star.growth_pct}%` : `${north_star.growth_pct}%`})
                </span>
              )}
            </p>
          </div>
        </div>

        {/* 4 Qualifying Meaningful Interaction Buckets */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {[
            ["Q&A Useful Answers", north_star.breakdown.qa_answered_students],
            ["Accepted Solutions", north_star.breakdown.answer_accepted_students],
            ["Plan Join / Completed", north_star.breakdown.plan_activity_students],
            ["Two-Way Exchanges", north_star.breakdown.two_way_chat_students],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-gray-800 bg-gray-950/70 p-3">
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-lg font-semibold text-white mt-1">{val}</p>
            </div>
          ))}
        </div>

        {/* 8-Week Trend */}
        <div className="pt-2">
          <p className="text-xs text-gray-400 mb-2">8-Week Rolling Trend (Distinct Students / Week)</p>
          <div className="grid grid-cols-8 gap-2 items-end h-24">
            {north_star.weekly_trend.map((w) => {
              const pct = Math.max(8, Math.round((w.meaningful_students / maxTrend) * 100));
              return (
                <div key={w.week_end} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[10px] text-gray-300 font-mono">{w.meaningful_students}</span>
                  <div
                    className="w-full rounded-t bg-indigo-500/80"
                    style={{ height: `${pct}%` }}
                    title={`${w.week_start} → ${w.week_end}: ${w.meaningful_students} students`}
                  />
                  <span className="text-[10px] text-gray-500 truncate max-w-full">{w.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Core 10 Product & Community Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Registration Conversion</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtPct(metrics.registration_conversion.rate_pct)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {metrics.registration_conversion.signup_completed} / {metrics.registration_conversion.signup_started} started •{" "}
            {metrics.registration_conversion.college_verified} verified ({fmtPct(metrics.registration_conversion.verification_rate_pct)})
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Activation Rate</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtPct(metrics.activation_rate.rate_pct)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {metrics.activation_rate.activated_students} / {metrics.activation_rate.eligible_students} reached 1st meaningful interaction
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Time to First Value</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtMins(metrics.time_to_first_value.median_minutes)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            Avg: {fmtMins(metrics.time_to_first_value.avg_minutes)} (n={metrics.time_to_first_value.sample_size})
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">D1 / D7 / D30 Retention</p>
          <p className="text-lg font-semibold text-white mt-1">
            {fmtPct(metrics.retention.d1.rate_pct)} / {fmtPct(metrics.retention.d7.rate_pct)} / {fmtPct(metrics.retention.d30.rate_pct)}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            D1: {metrics.retention.d1.retained}/{metrics.retention.d1.eligible} • D7: {metrics.retention.d7.retained}/{metrics.retention.d7.eligible} • D30: {metrics.retention.d30.retained}/{metrics.retention.d30.eligible}
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Question Response Rate</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtPct(metrics.question_response_rate.rate_pct)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {metrics.question_response_rate.questions_answered} / {metrics.question_response_rate.questions_created} answered •{" "}
            {fmtPct(metrics.question_response_rate.accept_rate_pct)} accepted
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Plan Completion Rate</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtPct(metrics.plan_completion_rate.rate_pct)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {metrics.plan_completion_rate.plans_completed} / {metrics.plan_completion_rate.plans_created} completed •{" "}
            Join approval: {fmtPct(metrics.plan_completion_rate.join_approval_rate_pct)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Organic Invite Conversion</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtPct(metrics.organic_invite_conversion.rate_pct)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {metrics.organic_invite_conversion.invite_signups} signups ({metrics.organic_invite_conversion.invite_verified} verified) / {metrics.organic_invite_conversion.invites_opened} opened
          </p>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <p className="text-xs text-gray-400">Active Contributor Ratio</p>
          <p className="text-2xl font-semibold text-white mt-1">{fmtPct(metrics.active_contributor_ratio.rate_pct)}</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {metrics.active_contributor_ratio.contributors} contributors / {metrics.active_contributor_ratio.active_students} active students
          </p>
        </div>
      </div>

      {/* 17 Tracked Events Breakdown */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Tracked Event Stream (Last {windowDays} Days)</h3>
          <span className="text-xs text-gray-400">{events.length} canonical events</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {events.map((ev) => (
            <div key={ev.event_name} className="rounded-lg border border-gray-800 bg-gray-950 p-3">
              <p className="text-[11px] font-mono text-indigo-300 truncate" title={ev.event_name}>{ev.event_name}</p>
              <p className="text-xl font-semibold text-white mt-1">{ev.count}</p>
              <p className="text-[10px] text-gray-500 truncate">{ev.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Daily SQL Rollup Snapshots */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 space-y-3 overflow-x-auto">
        <h3 className="text-sm font-semibold text-white">Scheduled Daily Rollup Snapshots</h3>
        {daily_snapshots.length === 0 ? (
          <p className="text-xs text-gray-400">
            No daily snapshots rolled up yet. Click &ldquo;Run Daily Rollup&rdquo; above or schedule{" "}
            <code className="text-gray-300">python manage.py rollup_analytics</code>.
          </p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="text-gray-400 border-b border-gray-800">
              <tr>
                <th className="py-2 pr-3">Day (IST)</th>
                <th className="py-2 pr-3">DAU</th>
                <th className="py-2 pr-3">Signups</th>
                <th className="py-2 pr-3">Verified</th>
                <th className="py-2 pr-3">Meaningful</th>
                <th className="py-2 pr-3">Q&amp;A</th>
                <th className="py-2 pr-3">Plans</th>
                <th className="py-2 pr-3">Invites</th>
                <th className="py-2">Contributors</th>
              </tr>
            </thead>
            <tbody>
              {daily_snapshots.map((s) => (
                <tr key={s.day} className="border-t border-gray-800/80 text-gray-200">
                  <td className="py-2 pr-3 font-mono">{s.day}</td>
                  <td className="py-2 pr-3">{s.dau}</td>
                  <td className="py-2 pr-3">{s.new_signups}</td>
                  <td className="py-2 pr-3">{s.verified_students}</td>
                  <td className="py-2 pr-3 font-semibold text-emerald-400">{s.meaningful_students}</td>
                  <td className="py-2 pr-3">{s.questions_answered}/{s.questions_created}</td>
                  <td className="py-2 pr-3">{s.plans_completed}/{s.plans_created}</td>
                  <td className="py-2 pr-3">{s.invite_conversions}/{s.invites_opened}</td>
                  <td className="py-2">{s.contributors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
