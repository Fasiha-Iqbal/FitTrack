"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Dumbbell, CheckCircle2, Flame, BarChart3, TrendingUp } from "lucide-react";

type Workout = {
  id: number;
  name: string;
  workout_date: string | null;
  status: string | null;
};

type WorkoutExercise = {
  id: number;
  workout_id: number;
};

type WorkoutSet = {
  id: number;
  workout_exercise_id: number;
  reps: number | null;
  weight: number | null;
  completed: boolean;
};

type Measurement = {
  id: number;
  measurement_date: string;
  weight: number | null;
  height: number | null;
  chest: number | null;
  waist: number | null;
  hips: number | null;
  arms: number | null;
  thighs: number | null;
};

const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

function formatDate(date: string | null) {
  if (!date) return "No date";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLastSevenDates() {
  const dates: string[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    dates.push(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(date.getDate()).padStart(2, "0")}`
    );
  }

  return dates;
}

export default function ProgressPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [workoutExercises, setWorkoutExercises] = useState 
  <
    WorkoutExercise[]
  >([]);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProgress() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        setError(userError.message);
        setLoading(false);
        return;
      }

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data: workoutData, error: workoutError } = await supabase
        .from("workouts")
        .select("id, name, workout_date, status")
        .eq("user_id", user.id)
        .order("workout_date", { ascending: false });

      if (workoutError) {
        setError(workoutError.message);
        setLoading(false);
        return;
      }

      const workoutRows = workoutData ?? [];
      setWorkouts(workoutRows);

      const workoutIds = workoutRows.map((workout) => workout.id);

      let workoutExerciseRows: WorkoutExercise[] = [];

      if (workoutIds.length > 0) {
        const { data, error: workoutExerciseError } = await supabase
          .from("workout_exercises")
          .select("id, workout_id")
          .in("workout_id", workoutIds);

        if (workoutExerciseError) {
          setError(workoutExerciseError.message);
          setLoading(false);
          return;
        }

        workoutExerciseRows = data ?? [];
      }

      setWorkoutExercises(workoutExerciseRows);

      const workoutExerciseIds = workoutExerciseRows.map(
        (item) => item.id
      );

      let setRows: WorkoutSet[] = [];

      if (workoutExerciseIds.length > 0) {
        const { data, error: setsError } = await supabase
          .from("workout_sets")
          .select(
            "id, workout_exercise_id, reps, weight, completed"
          )
          .in("workout_exercise_id", workoutExerciseIds);

        if (setsError) {
          setError(setsError.message);
          setLoading(false);
          return;
        }

        setRows = data ?? [];
      }

      setSets(setRows);

      const { data: measurementData, error: measurementError } =
        await supabase
          .from("body_measurements")
          .select(
            "id, measurement_date, weight, height, chest, waist, hips, arms, thighs"
          )
          .eq("user_id", user.id)
          .order("measurement_date", { ascending: false });

      if (measurementError) {
        setError(measurementError.message);
        setLoading(false);
        return;
      }

      setMeasurements(measurementData ?? []);
      setLoading(false);
    }

    loadProgress();
  }, []);

  const completedWorkouts = useMemo(
    () =>
      workouts.filter(
        (workout) => workout.status?.toLowerCase() === "completed"
      ).length,
    [workouts]
  );

  const plannedWorkouts = useMemo(
    () =>
      workouts.filter(
        (workout) => workout.status?.toLowerCase() === "planned"
      ).length,
    [workouts]
  );

  const completedSets = useMemo(
    () => sets.filter((set) => set.completed).length,
    [sets]
  );

  const totalVolume = useMemo(
    () =>
      sets.reduce((total, set) => {
        if (!set.completed) return total;

        return (
          total +
          (Number(set.reps) || 0) * (Number(set.weight) || 0)
        );
      }, 0),
    [sets]
  );

  const latestMeasurement = measurements[0] ?? null;
  const previousMeasurement = measurements[1] ?? null;

  const weightChange =
    latestMeasurement?.weight != null &&
    previousMeasurement?.weight != null
      ? latestMeasurement.weight - previousMeasurement.weight
      : null;

  const lastSevenDates = useMemo(() => getLastSevenDates(), []);

  const weeklyActivity = useMemo(() => {
    return lastSevenDates.map((date) => {
      return workouts.filter(
        (workout) =>
          workout.status?.toLowerCase() === "completed" &&
          workout.workout_date === date
      ).length;
    });
  }, [lastSevenDates, workouts]);

  const maxActivity = Math.max(...weeklyActivity, 1);

  const workoutExerciseCount = workoutExercises.length;

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-5 w-32 rounded bg-slate-900" />
            <div className="mt-4 h-10 w-72 rounded bg-slate-900" />
            <div className="mt-3 h-5 w-full max-w-xl rounded bg-slate-900/70" />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 rounded-2xl bg-slate-900/70"
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex animate-fade-in flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
              FitTrack
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Performance Dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Monitor your workouts, training volume, completed sets,
              activity, and body progress in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/workouts"
              className="rounded-xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-emerald-400/30 hover:text-emerald-400"
            >
              ← Workouts
            </Link>

            <Link
              href="/measurements"
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400"
            >
              Add Measurement
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <p className="font-semibold">Unable to load progress data</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {/* Main Stats */}
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Workouts</p>
              <Dumbbell className="h-5 w-5 text-emerald-400" />
            </div>

            <p className="mt-3 text-3xl font-bold">
              {workouts.length}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              All workouts in your account
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Completed Workouts
              </p>
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            </div>

            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {completedWorkouts}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {plannedWorkouts} planned
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Completed Sets</p>
              <Flame className="h-5 w-5 text-emerald-400" />
            </div>

            <p className="mt-3 text-3xl font-bold">
              {completedSets}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Across {workoutExerciseCount} workout exercises
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Volume</p>
              <BarChart3 className="h-5 w-5 text-emerald-400" />
            </div>

            <p className="mt-3 text-3xl font-bold">
              {totalVolume.toLocaleString()} kg
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Completed sets only
            </p>
          </div>
        </section>

        {/* Activity + Weight */}
        <section className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* Weekly Activity */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Weekly Activity
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Completed workouts over the last 7 days.
                </p>
              </div>

              <span className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                Live
              </span>
            </div>

            <div className="mt-8 flex h-48 items-end gap-2 sm:gap-4">
              {weeklyActivity.map((activity, index) => {
                const height =
                  activity === 0
                    ? 4
                    : Math.max(
                        12,
                        (activity / maxActivity) * 100
                      );

                return (
                  <div
                    key={`${lastSevenDates[index]}-${index}`}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs text-slate-500">
                      {activity}
                    </span>

                    <div className="flex h-32 w-full items-end">
                      <div
                        className="w-full rounded-t-lg bg-emerald-500/80 transition hover:bg-emerald-400"
                        style={{
                          height: `${height}%`,
                        }}
                      />
                    </div>

                    <span className="text-xs text-slate-500">
                      {dayLabels[index]}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="mt-5 text-xs text-slate-600">
              Data is calculated from your completed workouts.
            </p>
          </div>

          {/* Weight Progress */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  Weight Progress
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Your latest body-weight record.
                </p>
              </div>

              <Link
                href="/measurements"
                className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
              >
                Manage →
              </Link>
            </div>

            {!latestMeasurement ? (
              <div className="mt-8 rounded-xl border border-dashed border-white/10 p-8 text-center">
                <p className="text-slate-400">
                  No weight records yet.
                </p>

                <Link
                  href="/measurements"
                  className="mt-4 inline-flex rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950"
                >
                  Add First Measurement
                </Link>
              </div>
            ) : (
              <div className="mt-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-4xl font-bold">
                      {latestMeasurement.weight ?? "—"}
                      <span className="ml-1 text-base font-normal text-slate-500">
                        kg
                      </span>
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Recorded{" "}
                      {formatDate(
                        latestMeasurement.measurement_date
                      )}
                    </p>
                  </div>

                  {weightChange !== null && (
                    <div
                      className={`rounded-xl px-4 py-3 text-right ${
                        weightChange > 0
                          ? "bg-amber-500/10 text-amber-400"
                          : weightChange < 0
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      <p className="text-xs">Change</p>

                      <p className="mt-1 font-semibold">
                        {weightChange > 0 ? "+" : ""}
                        {weightChange.toFixed(1)} kg
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 rounded-xl bg-slate-950 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      Measurement history
                    </span>

                    <span className="text-slate-400">
                      {measurements.length} record
                      {measurements.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {measurements
                      .slice(0, 6)
                      .reverse()
                      .map((measurement) => (
                        <div
                          key={measurement.id}
                          className="min-w-[90px] rounded-lg border border-white/10 bg-slate-900/70 p-3"
                        >
                          <p className="text-sm font-semibold">
                            {measurement.weight ?? "—"} kg
                          </p>

                          <p className="mt-1 text-[10px] text-slate-600">
                            {formatDate(
                              measurement.measurement_date
                            )}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Body Measurements */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Latest Body Measurements
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Your most recent body progress record.
              </p>
            </div>

            <Link
              href="/measurements"
              className="w-fit rounded-xl border border-emerald-500 px-4 py-2 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500 hover:text-slate-950"
            >
              View All Measurements
            </Link>
          </div>

          {!latestMeasurement ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-slate-500">
                No body measurements recorded yet.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Weight", latestMeasurement.weight, "kg"],
                  ["Height", latestMeasurement.height, "cm"],
                  ["Chest", latestMeasurement.chest, "cm"],
                  ["Waist", latestMeasurement.waist, "cm"],
                  ["Hips", latestMeasurement.hips, "cm"],
                  ["Arms", latestMeasurement.arms, "cm"],
                  ["Thighs", latestMeasurement.thighs, "cm"],
                ].map(([label, value, unit]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-slate-950 p-4"
                  >
                    <p className="text-xs text-slate-500">
                      {label}
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {value ?? "—"}
                      <span className="ml-1 text-xs font-normal text-slate-600">
                        {unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-slate-600">
                Latest measurement:{" "}
                {formatDate(latestMeasurement.measurement_date)}
              </p>
            </>
          )}
        </section>

        {/* Workout History */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Workout History
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Your recent training activity.
              </p>
            </div>

            <Link
              href="/workouts"
              className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
            >
              View Workouts →
            </Link>
          </div>

          {workouts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-slate-500">
                No workouts recorded yet.
              </p>

              <Link
                href="/workouts"
                className="mt-4 inline-flex rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950"
              >
                Create Workout
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {workouts.slice(0, 10).map((workout) => (
                <Link
                  key={workout.id}
                  href={`/workouts/${workout.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-950 p-4 transition hover:border-emerald-400/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="font-semibold">
                      {workout.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(workout.workout_date)}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                      workout.status?.toLowerCase() ===
                      "completed"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : workout.status?.toLowerCase() ===
                          "planned"
                        ? "bg-blue-500/10 text-blue-400"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {workout.status || "Planned"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Measurement History */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Measurement History
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Review your body measurements over time.
              </p>
            </div>

            <span className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-400">
              {measurements.length} record
              {measurements.length === 1 ? "" : "s"}
            </span>
          </div>

          {measurements.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-slate-500">
                No measurement history available.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-slate-500">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Weight</th>
                    <th className="px-4 py-3">Chest</th>
                    <th className="px-4 py-3">Waist</th>
                    <th className="px-4 py-3">Hips</th>
                    <th className="px-4 py-3">Arms</th>
                    <th className="px-4 py-3">Thighs</th>
                  </tr>
                </thead>

                <tbody>
                  {measurements.map((measurement) => (
                    <tr
                      key={measurement.id}
                      className="border-b border-white/10 last:border-0"
                    >
                      <td className="px-4 py-4">
                        {formatDate(
                          measurement.measurement_date
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {measurement.weight ?? "—"} kg
                      </td>

                      <td className="px-4 py-4">
                        {measurement.chest ?? "—"} cm
                      </td>

                      <td className="px-4 py-4">
                        {measurement.waist ?? "—"} cm
                      </td>

                      <td className="px-4 py-4">
                        {measurement.hips ?? "—"} cm
                      </td>

                      <td className="px-4 py-4">
                        {measurement.arms ?? "—"} cm
                      </td>

                      <td className="px-4 py-4">
                        {measurement.thighs ?? "—"} cm
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Empty State / Completion Hint */}
        {workouts.length === 0 && measurements.length === 0 && (
          <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-8 text-center">
            <TrendingUp className="mx-auto h-10 w-10 text-emerald-400" />

            <h2 className="mt-4 text-xl font-semibold">
              Start building your progress history
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-400">
              Create a workout and record your body measurements.
              Your real statistics and progress will automatically
              appear here.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/workouts"
                className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Create Workout
              </Link>

              <Link
                href="/measurements"
                className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-emerald-400/30"
              >
                Add Measurement
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}