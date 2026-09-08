"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Search } from "lucide-react";

type Exercise = {
  id: number;
  name: string;
  description: string | null;
  instructions: string | null;
  muscle_group: string | null;
  equipment: string | null;
  difficulty: string | null;
  exercise_type: string | null;
};

type FilterSelectProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

const ALL = "All";

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState(ALL);
  const [difficulty, setDifficulty] = useState(ALL);
  const [equipment, setEquipment] = useState(ALL);
  const [type, setType] = useState(ALL);

  const loadExercises = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: supabaseError } = await supabase
        .from("exercises")
        .select(
          "id, name, description, instructions, muscle_group, equipment, difficulty, exercise_type"
        )
        .order("name", { ascending: true });

      if (supabaseError) {
        throw new Error(supabaseError.message);
      }

      const validExercises: Exercise[] = (data ?? [])
        .filter(
          (exercise): exercise is Exercise =>
            exercise !== null &&
            typeof exercise.id === "number" &&
            typeof exercise.name === "string"
        )
        .map((exercise) => ({
          id: exercise.id,
          name: exercise.name,
          description: exercise.description ?? null,
          instructions: exercise.instructions ?? null,
          muscle_group: exercise.muscle_group ?? null,
          equipment: exercise.equipment ?? null,
          difficulty: exercise.difficulty ?? null,
          exercise_type: exercise.exercise_type ?? null,
        }));

      setExercises(validExercises);
    } catch (err) {
      console.error("Error loading exercises:", err);
      setExercises([]);

      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while loading exercises."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  const muscleGroups = useMemo(
    () => getFilterOptions(exercises, "muscle_group"),
    [exercises]
  );

  const difficulties = useMemo(
    () => getFilterOptions(exercises, "difficulty"),
    [exercises]
  );

  const equipmentList = useMemo(
    () => getFilterOptions(exercises, "equipment"),
    [exercises]
  );

  const exerciseTypes = useMemo(
    () => getFilterOptions(exercises, "exercise_type"),
    [exercises]
  );

  const filteredExercises = useMemo(() => {
    const query = normalize(search);

    return exercises.filter((exercise) => {
      const name = normalize(exercise.name);
      const description = normalize(exercise.description);
      const muscleGroup = normalize(exercise.muscle_group);

      const matchesSearch =
        query.length === 0 ||
        name.includes(query) ||
        description.includes(query) ||
        muscleGroup.includes(query);

      const matchesMuscle =
        muscle === ALL || exercise.muscle_group === muscle;

      const matchesDifficulty =
        difficulty === ALL || exercise.difficulty === difficulty;

      const matchesEquipment =
        equipment === ALL || exercise.equipment === equipment;

      const matchesType =
        type === ALL || exercise.exercise_type === type;

      return (
        matchesSearch &&
        matchesMuscle &&
        matchesDifficulty &&
        matchesEquipment &&
        matchesType
      );
    });
  }, [
    exercises,
    search,
    muscle,
    difficulty,
    equipment,
    type,
  ]);

  const clearFilters = useCallback(() => {
    setSearch("");
    setMuscle(ALL);
    setDifficulty(ALL);
    setEquipment(ALL);
    setType(ALL);
  }, []);

  const addToWorkout = useCallback((exerciseId: number) => {
    if (!Number.isFinite(exerciseId)) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const workoutId = params.get("workout");

    if (workoutId && workoutId.trim()) {
      window.location.assign(
        `/workouts/${encodeURIComponent(
          workoutId
        )}?addExercise=${encodeURIComponent(String(exerciseId))}`
      );
    } else {
      window.location.assign("/workouts");
    }
  }, []);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={loadExercises}
      />
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 xl:px-10">
        {/* Header */}
        <header className="mb-7 animate-fade-in sm:mb-9">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400 sm:text-sm">
            FitTrack
          </p>

          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 max-w-3xl">
              <h1 className="break-words text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Exercise Library
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
                Discover exercises, explore movements, and find the right
                exercises for your training goals.
              </p>
            </div>

            <div className="w-full shrink-0 rounded-2xl border border-white/10 bg-slate-900/70 px-5 py-4 shadow-lg shadow-black/10 sm:w-fit">
              <p className="text-xs text-slate-500">
                Available Exercises
              </p>

              <p className="mt-1 text-2xl font-bold text-emerald-400">
                {exercises.length}
              </p>
            </div>
          </div>
        </header>

        {/* Filters */}
        <section
          aria-label="Exercise filters"
          className="mb-7 rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-xl shadow-black/10 sm:p-5 lg:p-6"
        >
          {/* Search */}
          <div>
            <label
              htmlFor="exercise-search"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Search exercises
            </label>

            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="exercise-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by exercise, muscle group..."
                autoComplete="off"
                spellCheck={false}
                className="min-h-12 w-full rounded-xl border border-white/10 bg-slate-950 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 sm:text-base"
              />
            </div>
          </div>

          {/* Responsive filter grid */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <FilterSelect
              label="Muscle Group"
              value={muscle}
              options={muscleGroups}
              onChange={setMuscle}
            />

            <FilterSelect
              label="Difficulty"
              value={difficulty}
              options={difficulties}
              onChange={setDifficulty}
            />

            <FilterSelect
              label="Equipment"
              value={equipment}
              options={equipmentList}
              onChange={setEquipment}
            />

            <FilterSelect
              label="Exercise Type"
              value={type}
              options={exerciseTypes}
              onChange={setType}
            />
          </div>

          {/* Results */}
          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p
              className="text-sm text-slate-400"
              aria-live="polite"
            >
              Showing{" "}
              <span className="font-semibold text-white">
                {filteredExercises.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {exercises.length}
              </span>{" "}
              exercises
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="min-h-11 w-full rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:w-auto"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* Exercise Cards */}
        {filteredExercises.length === 0 ? (
          <EmptyState onReset={clearFilters} />
        ) : (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {filteredExercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                onAdd={addToWorkout}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function normalize(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

function getFilterOptions(
  exercises: Exercise[],
  key:
    | "muscle_group"
    | "difficulty"
    | "equipment"
    | "exercise_type"
): string[] {
  const values = exercises
    .map((exercise) => exercise[key])
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0
    )
    .map((value) => value.trim());

  const uniqueValues = Array.from(new Set(values)).sort((a, b) =>
    a.localeCompare(b)
  );

  return [ALL, ...uniqueValues];
}

/* -------------------------------------------------------------------------- */
/* Loading                                                                    */
/* -------------------------------------------------------------------------- */

function LoadingState() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-slate-950 px-4 text-white">
      <div className="flex flex-col items-center justify-center">
        <div
          className="mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-emerald-400"
          role="status"
          aria-label="Loading exercises"
        />

        <p className="text-sm text-slate-400 sm:text-base">
          Loading exercises...
        </p>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* Error                                                                      */
/* -------------------------------------------------------------------------- */

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl">
        <div
          role="alert"
          className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 sm:p-8"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400 sm:text-sm">
            FitTrack
          </p>

          <h1 className="mt-2 text-xl font-bold sm:text-2xl">
            Unable to load exercises
          </h1>

          <p className="mt-3 break-words text-sm leading-6 text-red-300">
            {message}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-6 min-h-11 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/50"
          >
            Try Again
          </button>
        </div>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty State                                                                */
/* -------------------------------------------------------------------------- */

function EmptyState({
  onReset,
}: {
  onReset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-center sm:p-12">
      <div
        aria-hidden="true"
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-800"
      >
        <Search className="h-6 w-6 text-emerald-400" />
      </div>

      <h2 className="mt-5 text-xl font-semibold">
        No exercises found
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Try changing your search or filters.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-6 min-h-11 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
      >
        Reset Filters
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Exercise Card                                                              */
/* -------------------------------------------------------------------------- */

function ExerciseCard({
  exercise,
  onAdd,
}: {
  exercise: Exercise;
  onAdd: (exerciseId: number) => void;
}) {
  return (
    <article className="group flex min-w-0 h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 p-5 transition duration-200 hover:-translate-y-1 hover:border-emerald-400/40 hover:shadow-2xl hover:shadow-emerald-500/10 sm:p-6">
      {/* Card Header */}
      <div className="flex min-w-0 items-start justify-between gap-3">
        <span className="max-w-[48%] truncate rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
          {exercise.difficulty || "Unknown"}
        </span>

        <span className="max-w-[48%] truncate rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
          {exercise.exercise_type || "General"}
        </span>
      </div>

      {/* Card Content */}
      <div className="mt-5 min-w-0 flex-1">
        <h2 className="break-words text-xl font-semibold leading-tight transition group-hover:text-emerald-400">
          {exercise.name}
        </h2>

        <p className="mt-3 break-words text-sm leading-6 text-slate-400">
          {exercise.description ||
            "No description available for this exercise."}
        </p>

        <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
          <div className="flex min-w-0 items-start justify-between gap-4">
            <span className="shrink-0 text-slate-500">
              Muscle
            </span>

            <span className="min-w-0 break-words text-right font-medium text-slate-200">
              {exercise.muscle_group || "Not specified"}
            </span>
          </div>

          <div className="flex min-w-0 items-start justify-between gap-4">
            <span className="shrink-0 text-slate-500">
              Equipment
            </span>

            <span className="min-w-0 break-words text-right font-medium text-slate-200">
              {exercise.equipment || "Not specified"}
            </span>
          </div>
        </div>
      </div>

      {/* Action */}
      <button
        type="button"
        onClick={() => onAdd(exercise.id)}
        className="mt-6 min-h-11 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 active:scale-[0.99]"
      >
        Add to Workout
      </button>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom Filter Dropdown                                                     */
/* -------------------------------------------------------------------------- */

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedLabel = value === ALL ? `All ${label}` : value;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative min-w-0"
    >
      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>

      {/* Dropdown Button */}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-left text-base font-medium text-white outline-none transition hover:border-white/20 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
      >
        <span className="min-w-0 truncate">
          {selectedLabel}
        </span>

        <svg
          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Custom Options */}
      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-slate-900 p-1.5 shadow-2xl shadow-black/40"
        >
          {options.map((option) => {
            const selected = option === value;

            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`flex min-h-11 w-full items-center rounded-lg px-3 py-2.5 text-left text-base transition ${
                  selected
                    ? "bg-emerald-500/15 font-semibold text-emerald-400"
                    : "text-slate-200 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className="min-w-0 break-words">
                  {option === ALL
                    ? `All ${label}`
                    : option}
                </span>

                {selected && (
                  <svg
                    className="ml-auto h-5 w-5 shrink-0 text-emerald-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3.25-3.25a1 1 0 111.414-1.414l2.543 2.543 6.543-6.543a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}