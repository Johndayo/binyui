import { useMemo, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { MissionSubmission } from "@/lib/missions";
import { getMissionDisplayType, getMissionTypeLabel } from "@/lib/mission-content";
import { missionSubmissionTypes } from "@/lib/missions";
import type { VolunteerSubmissionRow } from "@/lib/supabase";

type Period = "weekly" | "monthly";
type TimedSubmission = MissionSubmission & { created_at: string };

type AnalyticsProps = {
  missions: TimedSubmission[];
  volunteers: VolunteerSubmissionRow[];
  period: Period;
  onPeriodChange: (period: Period) => void;
  canViewVolunteers: boolean;
  missionsLoading: boolean;
  volunteersLoading: boolean;
  missionsError: string;
  volunteersError: string;
};

const periods: Period[] = ["weekly", "monthly"];
const statusColors = ["var(--warm)", "var(--primary)", "#7a8394"];

function bucketStart(value: Date, period: Period) {
  const date = new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
  if (period === "monthly") {
    date.setUTCDate(1);
  } else {
    date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  }
  return date;
}

function bucketKey(date: Date, period: Period) {
  const start = bucketStart(date, period);
  return period === "monthly" ? start.toISOString().slice(0, 7) : start.toISOString().slice(0, 10);
}

function buildTimeline(
  missions: readonly Pick<TimedSubmission, "created_at">[],
  volunteers: readonly Pick<VolunteerSubmissionRow, "created_at">[],
  period: Period,
) {
  const currentBucket = bucketStart(new Date(), period);
  const firstBucket = new Date(currentBucket);
  if (period === "monthly") firstBucket.setUTCMonth(firstBucket.getUTCMonth() - 11);
  else firstBucket.setUTCDate(firstBucket.getUTCDate() - 77);

  const buckets = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(firstBucket);
    if (period === "monthly") date.setUTCMonth(firstBucket.getUTCMonth() + index);
    else date.setUTCDate(firstBucket.getUTCDate() + index * 7);
    const key = bucketKey(date, period);
    return {
      key,
      label:
        period === "monthly"
          ? date.toLocaleDateString("en", { month: "short", year: "2-digit", timeZone: "UTC" })
          : date.toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" }),
      missions: 0,
      volunteers: 0,
    };
  });
  const bucketByKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  for (const mission of missions) {
    const bucket = bucketByKey.get(bucketKey(new Date(mission.created_at), period));
    if (bucket) bucket.missions += 1;
  }
  for (const volunteer of volunteers) {
    const bucket = bucketByKey.get(bucketKey(new Date(volunteer.created_at), period));
    if (bucket) bucket.volunteers += 1;
  }

  return buckets;
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="analytics-kpi">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function ChartPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="analytics-chart-panel">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export function AdminAnalytics({
  missions,
  volunteers,
  period,
  onPeriodChange,
  canViewVolunteers,
  missionsLoading,
  volunteersLoading,
  missionsError,
  volunteersError,
}: AnalyticsProps) {
  const timeline = useMemo(
    () => buildTimeline(missions, canViewVolunteers ? volunteers : [], period),
    [missions, volunteers, period, canViewVolunteers],
  );
  const submissionTypes = useMemo(
    () =>
      missionSubmissionTypes.map((type) => ({
        type: getMissionTypeLabel(type),
        count: missions.filter((mission) => getMissionDisplayType(mission) === type).length,
      })),
    [missions],
  );
  const statuses = useMemo(
    () =>
      (["pending", "approved", "rejected"] as const).map((status) => ({
        name: status,
        value: missions.filter((mission) => mission.status === status).length,
      })),
    [missions],
  );

  const totalValue = missionsLoading ? "…" : missionsError ? "Unavailable" : missions.length;
  const countByStatus = (status: MissionSubmission["status"]) =>
    missionsLoading
      ? "…"
      : missionsError
        ? "Unavailable"
        : missions.filter((m) => m.status === status).length;

  return (
    <section className="admin-analytics" aria-labelledby="analytics-heading">
      <div className="analytics-heading">
        <div>
          <span className="small-label">AT A GLANCE</span>
          <h2 id="analytics-heading">Analytics</h2>
        </div>
        <div className="analytics-period" aria-label="Analytics period">
          {periods.map((value) => (
            <button
              key={value}
              className={period === value ? "active" : ""}
              type="button"
              aria-pressed={period === value}
              onClick={() => onPeriodChange(value)}
            >
              {value === "weekly" ? "Weekly" : "Monthly"}
            </button>
          ))}
        </div>
      </div>

      {missionsError && (
        <p className="form-feedback" role="alert">
          {missionsError}
        </p>
      )}
      <div className="analytics-kpi-grid">
        <KpiCard label="Total missions / reports" value={totalValue} />
        <KpiCard label="Pending review" value={countByStatus("pending")} />
        <KpiCard label="Approved" value={countByStatus("approved")} />
        <KpiCard
          label="Total volunteers"
          value={
            !canViewVolunteers
              ? "Chairman only"
              : volunteersLoading
                ? "…"
                : volunteersError
                  ? "Unavailable"
                  : volunteers.length
          }
        />
      </div>

      <div className="analytics-charts">
        <ChartPanel
          title={`${period === "weekly" ? "Weekly" : "Monthly"} mission & report submissions`}
        >
          {missionsLoading ? (
            <p role="status">Loading mission analytics…</p>
          ) : missionsError ? null : missions.length === 0 ? (
            <p className="admin-empty">No mission submissions yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={timeline}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="missions"
                  name="Submissions"
                  stroke="var(--primary)"
                  fill="var(--primary)"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>

        <ChartPanel title="Submissions by type">
          {missionsLoading ? (
            <p role="status">Loading mission analytics…</p>
          ) : missionsError ? null : missions.length === 0 ? (
            <p className="admin-empty">No submissions to break down.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={submissionTypes}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" tick={{ fontSize: 10 }} interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Submissions"
                  fill="var(--primary)"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>

        <ChartPanel title="Submissions by status">
          {missionsLoading ? (
            <p role="status">Loading mission analytics…</p>
          ) : missionsError ? null : missions.length === 0 ? (
            <p className="admin-empty">No submissions to break down.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statuses} dataKey="value" nameKey="name" outerRadius={82} label>
                  {statuses.map((status, index) => (
                    <Cell key={status.name} fill={statusColors[index] ?? "var(--primary)"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>

        <ChartPanel title={`${period === "weekly" ? "Weekly" : "Monthly"} volunteer signups`}>
          {!canViewVolunteers ? (
            <p className="admin-empty">Volunteer analytics are available to the Chairman.</p>
          ) : volunteersLoading ? (
            <p role="status">Loading volunteer analytics…</p>
          ) : volunteersError ? (
            <p className="form-feedback" role="alert">
              {volunteersError}
            </p>
          ) : volunteers.length === 0 ? (
            <p className="admin-empty">No volunteer signups yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={timeline}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="volunteers"
                  name="Volunteers"
                  stroke="var(--warm)"
                  fill="var(--warm)"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>
      </div>
    </section>
  );
}
