"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Plus, CheckCircle2 } from "lucide-react";

type Workout = {
  id: number;
  name: string;
  description: string | null;
  workout_date: string | null;
  duration: number | null;
  status: string | null;
  user_id: string;
};

type Exercise = {
  id: number;
  name: string;
  description: string | null;
  muscle_group: string | null;
  equipment: string | null;
  difficulty: string | null;
};

type WorkoutExerciseRow = {
  id: number;
  workout_id: number;
  exercise_id: number;
  order_index: number;
  notes: string | null;
};

type WorkoutExercise = {
  id: number;
  workout_id: number;
  exercise_id: number;
  order_index: number;
  notes: string | null;
  exercise: Exercise | null;
};

type WorkoutSet = {
  id: number;
  workout_exercise_id: number;
  set_number: number;
  reps: number | null;
  weight: number | null;
  rest_seconds: number | null;
  completed: boolean;
};

export default function WorkoutDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const workoutId = params?.id ? String(params.id) : "";
  const exerciseId = searchParams.get("addExercise");

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [workoutExercises, setWorkoutExercises] = useState<
    WorkoutExercise[]
  >([]);
  const [sets, setSets] = useState<Record<number, WorkoutSet[]>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadWorkout() {
      setLoading(true);
      setError("");

      const workoutNumber = Number(workoutId);

      if (!Number.isInteger(workoutNumber) || workoutNumber <= 0) {
        if (isMounted) {
          setError("Invalid workout ID.");
          setLoading(false);
        }
        return;
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (userError) {
        setError(userError.message);
        setLoading(false);
        return;
      }

      if (!user) {
        router.push("/login");
        return;
      }

      const { data: workoutData, error: workoutError } = await supabase
        .from("workouts")
        .select(
          "id, name, description, workout_date, duration, status, user_id"
        )
        .eq("id", workoutNumber)
        .eq("user_id", user.id)
        .single();

      if (!isMounted) return;

      if (workoutError) {
        setError(workoutError.message);
        setLoading(false);
        return;
      }

      if (!workoutData) {
        setError("Workout not found.");
        setLoading(false);
        return;
      }

      setWorkout(workoutData as Workout);

      // ---------------------------------------------------------
      // Add exercise from Exercise Library
      // ---------------------------------------------------------
      if (exerciseId) {
        const selectedExerciseId = Number(exerciseId);

        if (
          !Number.isInteger(selectedExerciseId) ||
          selectedExerciseId <= 0
        ) {
          setError("Invalid exercise ID.");
          setLoading(false);
          return;
        }

        const { data: exerciseExists, error: exerciseExistsError } =
          await supabase
            .from("exercises")
            .select("id")
            .eq("id", selectedExerciseId)
            .maybeSingle();

        if (!isMounted) return;

        if (exerciseExistsError) {
          setError(exerciseExistsError.message);
          setLoading(false);
          return;
        }

        if (!exerciseExists) {
          setError("Selected exercise was not found.");
          setLoading(false);
          return;
        }

        const { data: existingExercise, error: existingExerciseError } =
          await supabase
            .from("workout_exercises")
            .select("id, order_index")
            .eq("workout_id", workoutNumber)
            .eq("exercise_id", selectedExerciseId)
            .maybeSingle();

        if (!isMounted) return;

        if (existingExerciseError) {
          setError(existingExerciseError.message);
          setLoading(false);
          return;
        }

        if (!existingExercise) {
          const { data: lastExercise, error: lastExerciseError } =
            await supabase
              .from("workout_exercises")
              .select("order_index")
              .eq("workout_id", workoutNumber)
              .order("order_index", { ascending: false })
              .limit(1)
              .maybeSingle();

          if (!isMounted) return;

          if (lastExerciseError) {
            setError(lastExerciseError.message);
            setLoading(false);
            return;
          }

          const nextOrderIndex =
            lastExercise?.order_index !== undefined
              ? lastExercise.order_index + 1
              : 0;

          const { error: insertError } = await supabase
            .from("workout_exercises")
            .insert({
              workout_id: workoutNumber,
              exercise_id: selectedExerciseId,
              order_index: nextOrderIndex,
            });

          if (!isMounted) return;

          if (insertError && insertError.code !== "23505") {
            setError(insertError.message);
            setLoading(false);
            return;
          }
        }

        router.replace(`/workouts/${workoutId}`);
        return;
      }

      // ---------------------------------------------------------
      // Load workout exercises
      // ---------------------------------------------------------
      const {
        data: workoutExerciseRows,
        error: workoutExerciseError,
      } = await supabase
        .from("workout_exercises")
        .select("id, workout_id, exercise_id, order_index, notes")
        .eq("workout_id", workoutNumber)
        .order("order_index", { ascending: true });

      if (!isMounted) return;

      if (workoutExerciseError) {
        setError(workoutExerciseError.message);
        setLoading(false);
        return;
      }

      const rows: WorkoutExerciseRow[] =
        (workoutExerciseRows as WorkoutExerciseRow[] | null) ?? [];

      if (rows.length === 0) {
        setWorkoutExercises([]);
        setSets({});
        setLoading(false);
        return;
      }

      // ---------------------------------------------------------
      // Load exercise information
      // ---------------------------------------------------------
      const exerciseIds = rows.map((row) => row.exercise_id);

      const { data: exerciseRows, error: exerciseError } = await supabase
        .from("exercises")
        .select(
          "id, name, description, muscle_group, equipment, difficulty"
        )
        .in("id", exerciseIds);

      if (!isMounted) return;

      if (exerciseError) {
        setError(exerciseError.message);
        setLoading(false);
        return;
      }

      const exercises: Exercise[] =
        (exerciseRows as Exercise[] | null) ?? [];

      const combinedExercises: WorkoutExercise[] = rows.map((row) => ({
        id: row.id,
        workout_id: row.workout_id,
        exercise_id: row.exercise_id,
        order_index: row.order_index,
        notes: row.notes,
        exercise:
          exercises.find(
            (exercise) => exercise.id === row.exercise_id
          ) ?? null,
      }));

      if (!isMounted) return;

      setWorkoutExercises(combinedExercises);

      // ---------------------------------------------------------
      // Load workout sets
      // ---------------------------------------------------------
      const workoutExerciseIds = rows.map((row) => row.id);

      const { data: setRows, error: setsError } = await supabase
        .from("workout_sets")
        .select(
          "id, workout_exercise_id, set_number, reps, weight, rest_seconds, completed"
        )
        .in("workout_exercise_id", workoutExerciseIds)
        .order("set_number", { ascending: true });

      if (!isMounted) return;

      if (setsError) {
        setError(setsError.message);
        setLoading(false);
        return;
      }

      const groupedSets: Record<number, WorkoutSet[]> = {};

      ((setRows as WorkoutSet[] | null) ?? []).forEach((set) => {
        if (!groupedSets[set.workout_exercise_id]) {
          groupedSets[set.workout_exercise_id] = [];
        }

        groupedSets[set.workout_exercise_id].push(set);
      });

      setSets(groupedSets);
      setLoading(false);
    }

    if (workoutId) {
      loadWorkout();
    }

    return () => {
      isMounted = false;
    };
  }, [workoutId, router, exerciseId]);

  // ---------------------------------------------------------
  // Add Set
  // ---------------------------------------------------------
  async function addSet(workoutExerciseId: number) {
    if (actionLoading) return;

    setError("");
    setActionLoading(`add-set-${workoutExerciseId}`);

    const currentSets = sets[workoutExerciseId] ?? [];

    const nextSetNumber =
      currentSets.length > 0
        ? Math.max(...currentSets.map((set) => set.set_number)) + 1
        : 1;

    const { data, error: insertError } = await supabase
      .from("workout_sets")
      .insert({
        workout_exercise_id: workoutExerciseId,
        set_number: nextSetNumber,
        reps: null,
        weight: null,
        rest_seconds: null,
        completed: false,
      })
      .select(
        "id, workout_exercise_id, set_number, reps, weight, rest_seconds, completed"
      )
      .single();

    if (insertError) {
      setError(insertError.message);
      setActionLoading("");
      return;
    }

    if (!data) {
      setError("The new set could not be loaded.");
      setActionLoading("");
      return;
    }

    const newSet = data as WorkoutSet;

    setSets((previous) => ({
      ...previous,
      [workoutExerciseId]: [
        ...(previous[workoutExerciseId] ?? []),
        newSet,
      ],
    }));

    setActionLoading("");
  }

  // ---------------------------------------------------------
  // Update Set
  // ---------------------------------------------------------
  async function updateSet(
    workoutExerciseId: number,
    setId: number,
    field:
      | "reps"
      | "weight"
      | "rest_seconds"
      | "completed",
    value: number | boolean | null
  ) {
    setError("");

    const { error: updateError } = await supabase
      .from("workout_sets")
      .update({
        [field]: value,
      })
      .eq("id", setId)
      .eq("workout_exercise_id", workoutExerciseId);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSets((previous) => ({
      ...previous,
      [workoutExerciseId]: (previous[workoutExerciseId] ?? []).map(
        (set) =>
          set.id === setId
            ? {
                ...set,
                [field]: value,
              }
            : set
      ),
    }));
  }

  // ---------------------------------------------------------
  // Delete Set
  // ---------------------------------------------------------
  async function deleteSet(
    workoutExerciseId: number,
    setId: number
  ) {
    if (actionLoading) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this set?"
    );

    if (!confirmed) return;

    setError("");
    setActionLoading(`delete-set-${setId}`);

    const currentSets = sets[workoutExerciseId] ?? [];

    const { error: deleteError } = await supabase
      .from("workout_sets")
      .delete()
      .eq("id", setId)
      .eq("workout_exercise_id", workoutExerciseId);

    if (deleteError) {
      setError(deleteError.message);
      setActionLoading("");
      return;
    }

    const remainingSets = currentSets
      .filter((set) => set.id !== setId)
      .sort((a, b) => a.set_number - b.set_number);

    const renumberedSets: WorkoutSet[] = remainingSets.map(
      (set, index) => ({
        ...set,
        set_number: index + 1,
      })
    );

    for (const set of renumberedSets) {
      const { error: renumberError } = await supabase
        .from("workout_sets")
        .update({
          set_number: set.set_number,
        })
        .eq("id", set.id)
        .eq("workout_exercise_id", workoutExerciseId);

      if (renumberError) {
        setError(renumberError.message);
        setActionLoading("");
        return;
      }
    }

    setSets((previous) => ({
      ...previous,
      [workoutExerciseId]: renumberedSets,
    }));

    setActionLoading("");
  }

  // ---------------------------------------------------------
  // Delete Exercise
  // ---------------------------------------------------------
  async function deleteExercise(workoutExerciseId: number) {
    if (actionLoading) return;

    const exerciseItem = workoutExercises.find(
      (item) => item.id === workoutExerciseId
    );

    const exerciseName =
      exerciseItem?.exercise?.name || "this exercise";

    const confirmed = window.confirm(
      `Are you sure you want to remove "${exerciseName}" from this workout?\n\nIts sets will also be deleted.`
    );

    if (!confirmed) return;

    setError("");
    setActionLoading(`delete-exercise-${workoutExerciseId}`);

    // First delete all sets belonging to this workout exercise
    const { error: setsDeleteError } = await supabase
      .from("workout_sets")
      .delete()
      .eq("workout_exercise_id", workoutExerciseId);

    if (setsDeleteError) {
      setError(setsDeleteError.message);
      setActionLoading("");
      return;
    }

    // Then delete the workout exercise itself
    const { error: exerciseDeleteError } = await supabase
      .from("workout_exercises")
      .delete()
      .eq("id", workoutExerciseId)
      .eq("workout_id", workout?.id);

    if (exerciseDeleteError) {
      setError(exerciseDeleteError.message);
      setActionLoading("");
      return;
    }

    // Remove it locally
    const remainingExercises = workoutExercises
      .filter((item) => item.id !== workoutExerciseId)
      .map((item, index) => ({
        ...item,
        order_index: index,
      }));

    // Keep database order_index clean
    for (const item of remainingExercises) {
      const { error: orderError } = await supabase
        .from("workout_exercises")
        .update({
          order_index: item.order_index,
        })
        .eq("id", item.id)
        .eq("workout_id", workout?.id);

      if (orderError) {
        setError(orderError.message);
        setActionLoading("");
        return;
      }
    }

    setWorkoutExercises(remainingExercises);

    setSets((previous) => {
      const updated = { ...previous };
      delete updated[workoutExerciseId];
      return updated;
    });

    setActionLoading("");
  }

  // ---------------------------------------------------------
  // Complete Workout
  // ---------------------------------------------------------
  async function completeWorkout() {
    if (!workout || workout.status === "Completed") {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to mark this workout as completed?"
    );

    if (!confirmed) return;

    setError("");
    setActionLoading("complete-workout");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      setError(userError.message);
      setActionLoading("");
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    const { error: updateError } = await supabase
      .from("workouts")
      .update({
        status: "Completed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", workout.id)
      .eq("user_id", user.id);

    if (updateError) {
      setError(updateError.message);
      setActionLoading("");
      return;
    }

    setWorkout((previous) =>
      previous
        ? {
            ...previous,
            status: "Completed",
          }
        : previous
    );

    setActionLoading("");
  }

  // ---------------------------------------------------------
  // Loading
  // ---------------------------------------------------------
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-slate-400">Loading workout...</p>
        </div>
      </main>
    );
  }

  // ---------------------------------------------------------
  // Workout not found
  // ---------------------------------------------------------
  if (!workout) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold">
            Workout not found
          </h1>

          <p className="mt-3 text-red-400">
            {error || "This workout could not be found."}
          </p>

          <button
            onClick={() => router.push("/workouts")}
            className="mt-6 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
          >
            Back to Workouts
          </button>
        </div>
      </main>
    );
  }

  const completedSetsCount = Object.values(sets)
    .flat()
    .filter((set) => set.completed).length;

  const totalSetsCount = Object.values(sets).flat().length;

  return (
    <main className="relative min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />

      <div className="relative mx-auto max-w-5xl">

        {/* Back */}
        <button
          onClick={() => router.push("/workouts")}
          className="mb-8 inline-flex items-center gap-2 text-sm text-emerald-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workouts
        </button>

        {/* Header */}
        <div className="flex animate-fade-in flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">
              FitTrack
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              {workout.name}
            </h1>

            <p className="mt-4 text-slate-400">
              {workout.description || "No description provided."}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
              workout.status === "Completed"
                ? "bg-emerald-500/10 text-emerald-400"
                : workout.status === "In Progress"
                ? "bg-blue-500/10 text-blue-400"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            {workout.status || "Planned"}
          </span>
        </div>

        {/* Workout information */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
            <p className="text-sm text-slate-500">Date</p>

            <p className="mt-2 font-semibold">
              {workout.workout_date || "Not set"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
            <p className="text-sm text-slate-500">Duration</p>

            <p className="mt-2 font-semibold">
              {workout.duration !== null
                ? `${workout.duration} min`
                : "Not set"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
            <p className="text-sm text-slate-500">
              Set Progress
            </p>

            <p className="mt-2 font-semibold">
              {completedSetsCount} / {totalSetsCount} completed
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Exercises */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Exercises
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {workoutExercises.length} exercise
                {workoutExercises.length !== 1 ? "s" : ""} added
              </p>
            </div>

            <button
              onClick={() =>
                router.push(`/exercises?workout=${workout.id}`)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              Add Exercise
            </button>
          </div>

          {workoutExercises.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-slate-400">
                No exercises added to this workout yet.
              </p>

              <button
                onClick={() =>
                  router.push(`/exercises?workout=${workout.id}`)
                }
                className="mt-4 text-sm font-medium text-emerald-400 hover:text-emerald-300"
              >
                Browse Exercise Library →
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {workoutExercises.map((item, index) => {
                const exercise = item.exercise;
                const exerciseSets = sets[item.id] ?? [];

                const completedExerciseSets = exerciseSets.filter(
                  (set) => set.completed
                ).length;

                const isDeleting =
                  actionLoading === `delete-exercise-${item.id}`;

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-slate-950 p-5"
                  >
                    {/* Exercise header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                          Exercise {index + 1}
                        </p>

                        <h3 className="mt-1 text-lg font-semibold">
                          {exercise?.name || "Exercise"}
                        </h3>

                        <p className="mt-2 text-sm text-slate-400">
                          {exercise?.description ||
                            "No description provided."}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() =>
                          deleteExercise(item.id)
                        }
                        className="w-fit text-sm text-red-400 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDeleting
                          ? "Removing..."
                          : "Remove Exercise"}
                      </button>
                    </div>

                    {/* Exercise details */}
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      {exercise?.muscle_group && (
                        <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                          Muscle: {exercise.muscle_group}
                        </span>
                      )}

                      {exercise?.equipment && (
                        <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                          Equipment: {exercise.equipment}
                        </span>
                      )}

                      {exercise?.difficulty && (
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-400">
                          {exercise.difficulty}
                        </span>
                      )}
                    </div>

                    {/* View exercise */}
                    <button
                      onClick={() =>
                        router.push(
                          `/exercises/${item.exercise_id}`
                        )
                      }
                      className="mt-5 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400/50 hover:text-emerald-400"
                    >
                      View Exercise
                    </button>

                    {/* Sets */}
                    <div className="mt-6 border-t border-white/10 pt-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h4 className="font-semibold">
                            Sets
                          </h4>

                          <p className="mt-1 text-xs text-slate-500">
                            {completedExerciseSets} of{" "}
                            {exerciseSets.length} completed
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            addSet(item.id)
                          }
                          disabled={
                            actionLoading ===
                            `add-set-${item.id}`
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500 px-4 py-2 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {actionLoading ===
                          `add-set-${item.id}`
                            ? "Adding..."
                            : "Add Set"}
                        </button>
                      </div>

                      {exerciseSets.length === 0 ? (
                        <div className="mt-4 rounded-lg border border-dashed border-white/10 p-5 text-center">
                          <p className="text-sm text-slate-500">
                            No sets added yet.
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            Add a set to record reps, weight and rest.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 space-y-3">
                          {exerciseSets.map((set) => (
                            <div
                              key={set.id}
                              className="rounded-lg border border-white/10 bg-slate-900/70 p-4"
                            >
                              <div className="grid gap-3 sm:grid-cols-4">
                                {/* Set */}
                                <div>
                                  <label className="text-xs text-slate-500">
                                    Set
                                  </label>

                                  <p className="mt-2 font-semibold">
                                    {set.set_number}
                                  </p>
                                </div>

                                {/* Reps */}
                                <div>
                                  <label
                                    htmlFor={`reps-${set.id}`}
                                    className="text-xs text-slate-500"
                                  >
                                    Reps
                                  </label>

                                  <input
                                    id={`reps-${set.id}`}
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={set.reps ?? ""}
                                    onChange={(event) =>
                                      updateSet(
                                        item.id,
                                        set.id,
                                        "reps",
                                        event.target.value === ""
                                          ? null
                                          : Number(event.target.value)
                                      )
                                    }
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
                                    placeholder="10"
                                  />
                                </div>

                                {/* Weight */}
                                <div>
                                  <label
                                    htmlFor={`weight-${set.id}`}
                                    className="text-xs text-slate-500"
                                  >
                                    Weight (kg)
                                  </label>

                                  <input
                                    id={`weight-${set.id}`}
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={set.weight ?? ""}
                                    onChange={(event) =>
                                      updateSet(
                                        item.id,
                                        set.id,
                                        "weight",
                                        event.target.value === ""
                                          ? null
                                          : Number(event.target.value)
                                      )
                                    }
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
                                    placeholder="20"
                                  />
                                </div>

                                {/* Rest */}
                                <div>
                                  <label
                                    htmlFor={`rest-${set.id}`}
                                    className="text-xs text-slate-500"
                                  >
                                    Rest (sec)
                                  </label>

                                  <input
                                    id={`rest-${set.id}`}
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={set.rest_seconds ?? ""}
                                    onChange={(event) =>
                                      updateSet(
                                        item.id,
                                        set.id,
                                        "rest_seconds",
                                        event.target.value === ""
                                          ? null
                                          : Number(event.target.value)
                                      )
                                    }
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
                                    placeholder="60"
                                  />
                                </div>
                              </div>

                              {/* Complete / Delete */}
                              <div className="mt-4 flex items-center justify-between gap-4">
                                <label
                                  htmlFor={`completed-${set.id}`}
                                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-400"
                                >
                                  <input
                                    id={`completed-${set.id}`}
                                    type="checkbox"
                                    checked={set.completed}
                                    onChange={(event) =>
                                      updateSet(
                                        item.id,
                                        set.id,
                                        "completed",
                                        event.target.checked
                                      )
                                    }
                                    className="h-4 w-4 accent-emerald-500"
                                  />

                                  <span
                                    className={
                                      set.completed
                                        ? "flex items-center gap-1 text-emerald-400"
                                        : ""
                                    }
                                  >
                                    {set.completed && (
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                    )}
                                    {set.completed
                                      ? "Completed"
                                      : "Mark complete"}
                                  </span>
                                </label>

                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteSet(
                                      item.id,
                                      set.id
                                    )
                                  }
                                  disabled={
                                    actionLoading ===
                                    `delete-set-${set.id}`
                                  }
                                  className="text-sm text-red-400 transition hover:text-red-300 disabled:opacity-50"
                                >
                                  {actionLoading ===
                                  `delete-set-${set.id}`
                                    ? "Deleting..."
                                    : "Delete"}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Complete Workout */}
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={() => router.push("/workouts")}
            className="rounded-xl border border-white/10 px-6 py-3 font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
          >
            Back to Workouts
          </button>

          <button
            onClick={completeWorkout}
            disabled={
              workout.status === "Completed" ||
              actionLoading === "complete-workout"
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {actionLoading === "complete-workout" ? (
              "Completing..."
            ) : workout.status === "Completed" ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Workout Completed
              </>
            ) : (
              "Complete Workout"
            )}
          </button>
        </div>
      </div>
    </main>
  );
}