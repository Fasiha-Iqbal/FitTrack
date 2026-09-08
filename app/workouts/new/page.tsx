"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft } from "lucide-react";

export default function NewWorkoutPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [workoutDate, setWorkoutDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [duration, setDuration] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function createWorkout(event: React.FormEvent) {
    event.preventDefault();

    setSaving(true);
    setError("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      setError(userError.message);
      setSaving(false);
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    if (!name.trim()) {
      setError("Please enter a workout name.");
      setSaving(false);
      return;
    }

    const { data, error: insertError } = await supabase
      .from("workouts")
      .insert({
        user_id: user.id,
        name: name.trim(),
        description: description.trim() || null,
        workout_date: workoutDate || null,
        duration: duration === "" ? null : Number(duration),
        status: "Planned",
      })
      .select(
        "id, name, description, workout_date, duration, status, user_id"
      )
      .single();

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    if (!data) {
      setError("Workout could not be created.");
      setSaving(false);
      return;
    }

    router.push(`/workouts/${data.id}`);
  }

  return (
    <main className="relative min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />

      <div className="relative mx-auto max-w-3xl animate-fade-in">
        <button
          type="button"
          onClick={() => router.push("/workouts")}
          className="mb-8 inline-flex items-center gap-2 text-sm text-emerald-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workouts
        </button>

        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">
          FitTrack
        </p>

        <h1 className="text-4xl font-bold tracking-tight">
          Create Workout
        </h1>

        <p className="mt-3 text-slate-400">
          Create a workout plan and start organizing your exercises.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <form
          onSubmit={createWorkout}
          className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10"
        >
          <div className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="text-sm font-medium text-slate-300"
              >
                Workout Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="e.g. Chest & Triceps"
                required
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="text-sm font-medium text-slate-300"
              >
                Description
              </label>

              <textarea
                id="description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Describe your workout..."
                rows={4}
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="workoutDate"
                  className="text-sm font-medium text-slate-300"
                >
                  Workout Date
                </label>

                <input
                  id="workoutDate"
                  type="date"
                  value={workoutDate}
                  onChange={(event) =>
                    setWorkoutDate(event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="duration"
                  className="text-sm font-medium text-slate-300"
                >
                  Duration (minutes)
                </label>

                <input
                  id="duration"
                  type="number"
                  min="1"
                  step="1"
                  value={duration}
                  onChange={(event) =>
                    setDuration(event.target.value)
                  }
                  placeholder="60"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Optional. Enter the planned workout duration.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {saving ? "Creating..." : "Create Workout"}
              </button>

              <button
                type="button"
                onClick={() => router.push("/workouts")}
                className="rounded-xl border border-white/10 px-6 py-3 font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}