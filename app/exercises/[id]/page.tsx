"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Dumbbell, Plus } from "lucide-react";

type Exercise = {
  id: number;
  name: string;
  description: string | null;
  instructions: string | null;
  muscle_group: string | null;
  equipment: string | null;
  difficulty: string | null;
  exercise_type: string | null;
  image_url: string | null;
};

export default function ExerciseDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchExercise() {
      if (!id) {
        setError("Exercise ID is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("exercises")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setError("Unable to load this exercise.");
        setLoading(false);
        return;
      }

      setExercise(data);
      setLoading(false);
    }

    fetchExercise();
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="flex flex-col items-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-emerald-400" />
          <p className="mt-4 text-slate-400">Loading exercise...</p>
        </div>
      </main>
    );
  }

  if (error || !exercise) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/exercises"
            className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Exercise Library
          </Link>

          <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
            <h1 className="text-xl font-semibold">Exercise not found</h1>
            <p className="mt-2 text-slate-400">
              We couldn&apos;t find the exercise you&apos;re looking for.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />

      <div className="relative mx-auto max-w-5xl animate-fade-in">
        <Link
          href="/exercises"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Exercise Library
        </Link>

        <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl shadow-black/20">
          <div className="grid md:grid-cols-2">
            <div className="flex min-h-[320px] items-center justify-center bg-slate-800/50 p-8">
              {exercise.image_url ? (
                <img
                  src={exercise.image_url}
                  alt={exercise.name}
                  className="h-full max-h-[420px] w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-72 w-full items-center justify-center rounded-2xl bg-slate-800">
                  <Dumbbell className="h-16 w-16 text-emerald-400/60" />
                </div>
              )}
            </div>

            <div className="p-8 md:p-10">
              <div className="flex flex-wrap gap-2">
                {exercise.difficulty && (
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                    {exercise.difficulty}
                  </span>
                )}

                {exercise.exercise_type && (
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                    {exercise.exercise_type}
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
                {exercise.name}
              </h1>

              <p className="mt-4 leading-7 text-slate-400">
                {exercise.description ||
                  "A great exercise to add to your training routine."}
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-slate-950 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Muscle
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    {exercise.muscle_group || "—"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Equipment
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    {exercise.equipment || "—"}
                  </p>
                </div>
              </div>

              <button className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400">
                <Plus className="h-4 w-4" />
                Add to Workout
              </button>
            </div>
          </div>

          <div className="border-t border-white/10 p-8 md:p-10">
            <h2 className="text-2xl font-bold">How to Perform</h2>

            <div className="mt-5 whitespace-pre-line leading-8 text-slate-400">
              {exercise.instructions ||
                "Instructions for this exercise will be available soon."}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}