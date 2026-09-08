"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Plus, Calendar, Clock } from "lucide-react";

type Workout = {
  id: number;
  name: string;
  description: string | null;
  workout_date: string | null;
  duration: number | null;
  status: string | null;
};

export default function WorkoutsPage() {
  const router = useRouter();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadWorkouts() {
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
        router.push("/login");
        return;
      }

      const { data, error: workoutsError } = await supabase
        .from("workouts")
        .select(
          "id, name, description, workout_date, duration, status"
        )
        .eq("user_id", user.id)
        .order("workout_date", { ascending: false });

      if (workoutsError) {
        setError(workoutsError.message);
        setLoading(false);
        return;
      }

      setWorkouts((data as Workout[]) ?? []);
      setLoading(false);
    }

    loadWorkouts();
  }, [router]);

  return (
    <main className="relative min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />

      <div className="relative mx-auto max-w-5xl">
        <div className="flex animate-fade-in flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">
              FitTrack
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              My Workouts
            </h1>

            <p className="mt-3 text-slate-400">
              Create, manage, and track your workout plans.
            </p>
          </div>

          <button
            onClick={() => router.push("/workouts/new")}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            Create Workout
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-center">
            <p className="text-slate-400">
              Loading workouts...
            </p>
          </div>
        ) : workouts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-slate-900/70 p-10 text-center">
            <h2 className="text-xl font-semibold">
              No workouts yet
            </h2>

            <p className="mt-2 text-slate-400">
              Create your first workout to start planning.
            </p>

            <button
              onClick={() => router.push("/workouts/new")}
              className="mt-5 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Create Workout
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10 transition hover:-translate-y-1 hover:border-emerald-400/30"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {workout.name}
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      {workout.description ||
                        "No description provided."}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                      workout.status === "Completed"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {workout.status || "Planned"}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-950 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Date
                    </div>

                    <p className="mt-1 text-sm font-medium">
                      {workout.workout_date || "Not set"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-950 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      Duration
                    </div>

                    <p className="mt-1 text-sm font-medium">
                      {workout.duration !== null
                        ? `${workout.duration} min`
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    router.push(`/workouts/${workout.id}`)
                  }
                  className="mt-5 w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-emerald-400/50 hover:text-emerald-400"
                >
                  View Workout
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}