"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Ruler, ArrowLeft, ArrowRight, Trash2 } from "lucide-react";

type Measurement = {
  id: number;
  user_id: string;
  measurement_date: string;
  weight: number | null;
  height: number | null;
  chest: number | null;
  waist: number | null;
  hips: number | null;
  arms: number | null;
  thighs: number | null;
  created_at: string;
};

type FormState = {
  measurement_date: string;
  weight: string;
  height: string;
  chest: string;
  waist: string;
  hips: string;
  arms: string;
  thighs: string;
};

const emptyForm: FormState = {
  measurement_date: new Date().toISOString().split("T")[0],
  weight: "",
  height: "",
  chest: "",
  waist: "",
  hips: "",
  arms: "",
  thighs: "",
};

const fields: {
  key: keyof Omit<FormState, "measurement_date">;
  label: string;
  unit: string;
  placeholder: string;
}[] = [
  { key: "weight", label: "Weight", unit: "kg", placeholder: "70" },
  { key: "height", label: "Height", unit: "cm", placeholder: "170" },
  { key: "chest", label: "Chest", unit: "cm", placeholder: "90" },
  { key: "waist", label: "Waist", unit: "cm", placeholder: "75" },
  { key: "hips", label: "Hips", unit: "cm", placeholder: "95" },
  { key: "arms", label: "Arms", unit: "cm", placeholder: "30" },
  { key: "thighs", label: "Thighs", unit: "cm", placeholder: "50" },
];

export default function MeasurementsPage() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    loadMeasurements();
  }, []);

  async function loadMeasurements() {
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

    const { data, error: measurementsError } = await supabase
      .from("body_measurements")
      .select("*")
      .eq("user_id", user.id)
      .order("measurement_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (measurementsError) {
      setError(measurementsError.message);
      setLoading(false);
      return;
    }

    setMeasurements(data ?? []);
    setLoading(false);
  }

  function updateField(field: keyof FormState, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  }

  function validateForm() {
    if (!form.measurement_date) {
      return "Please select a measurement date.";
    }

    const values = [
      ["Weight", form.weight],
      ["Height", form.height],
      ["Chest", form.chest],
      ["Waist", form.waist],
      ["Hips", form.hips],
      ["Arms", form.arms],
      ["Thighs", form.thighs],
    ];

    const hasAnyValue = values.some(([, value]) => value.trim() !== "");

    if (!hasAnyValue) {
      return "Please enter at least one measurement.";
    }

    for (const [label, value] of values) {
      if (value.trim() === "") continue;

      const number = Number(value);

      if (!Number.isFinite(number)) {
        return `${label} must be a valid number.`;
      }

      if (number <= 0) {
        return `${label} must be greater than 0.`;
      }
    }

    return "";
  }

  async function addMeasurement(event: React.FormEvent) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        setError(userError.message);
        return;
      }

      if (!user) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      const { error: insertError } = await supabase
        .from("body_measurements")
        .insert({
          user_id: user.id,
          measurement_date: form.measurement_date,
          weight: form.weight.trim() === "" ? null : Number(form.weight),
          height: form.height.trim() === "" ? null : Number(form.height),
          chest: form.chest.trim() === "" ? null : Number(form.chest),
          waist: form.waist.trim() === "" ? null : Number(form.waist),
          hips: form.hips.trim() === "" ? null : Number(form.hips),
          arms: form.arms.trim() === "" ? null : Number(form.arms),
          thighs: form.thighs.trim() === "" ? null : Number(form.thighs),
        });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setForm({
        ...emptyForm,
        measurement_date: new Date().toISOString().split("T")[0],
      });

      setSuccess("Measurement saved successfully.");

      await loadMeasurements();
    } catch {
      setError("Something went wrong while saving the measurement.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMeasurement(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this measurement record? This action cannot be undone."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      const { error: deleteError } = await supabase
        .from("body_measurements")
        .delete()
        .eq("id", id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      setMeasurements((previous) =>
        previous.filter((measurement) => measurement.id !== id)
      );

      setSuccess("Measurement deleted successfully.");
    } catch {
      setError("Something went wrong while deleting the measurement.");
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(date: string) {
    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <div className="animate-pulse">
            <div className="h-4 w-20 rounded bg-slate-900" />
            <div className="mt-4 h-10 w-72 rounded bg-slate-900" />
            <div className="mt-3 h-5 w-full max-w-xl rounded bg-slate-900/70" />

            <div className="mt-10 h-96 rounded-2xl bg-slate-900/70" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-10">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.10),transparent_35%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => (window.location.href = "/progress")}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Progress
        </button>

        <div className="animate-fade-in">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
            FitTrack
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Body Measurements
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            Track your body measurements and monitor your progress over time.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
          >
            ✓ {success}
          </div>
        )}

        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10 sm:p-6">
          <div>
            <h2 className="text-xl font-semibold">Add Measurement</h2>

            <p className="mt-1 text-sm text-slate-400">
              Enter the measurements you want to record.
            </p>
          </div>

          <form onSubmit={addMeasurement} className="mt-6 space-y-6">
            <div>
              <label
                htmlFor="measurement_date"
                className="text-sm font-medium text-slate-300"
              >
                Measurement Date
              </label>

              <input
                id="measurement_date"
                type="date"
                value={form.measurement_date}
                max={new Date().toISOString().split("T")[0]}
                onChange={(event) =>
                  updateField("measurement_date", event.target.value)
                }
                required
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={field.key}
                    className="text-sm font-medium text-slate-300"
                  >
                    {field.label} ({field.unit})
                  </label>

                  <input
                    id={field.key}
                    type="number"
                    min="0"
                    step="0.1"
                    value={form[field.key]}
                    onChange={(event) =>
                      updateField(field.key, event.target.value)
                    }
                    placeholder={field.placeholder}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-6 py-3.5 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
            >
              {saving ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                  Saving...
                </>
              ) : (
                "Save Measurement"
              )}
            </button>
          </form>
        </section>

        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Measurement History</h2>

              <p className="mt-1 text-sm text-slate-400">
                {measurements.length === 0
                  ? "No measurements recorded yet."
                  : `${measurements.length} ${
                      measurements.length === 1 ? "record" : "records"
                    } saved`}
              </p>
            </div>
          </div>

          {measurements.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-10 text-center">
              <Ruler className="mx-auto h-10 w-10 text-emerald-400" />

              <p className="mt-4 font-medium text-slate-300">
                No measurements yet
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Add your first measurement above to start tracking your
                body progress.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {measurements.map((measurement) => (
                <div
                  key={measurement.id}
                  className="rounded-xl border border-white/10 bg-slate-950 p-4 transition hover:border-emerald-400/30 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-emerald-400">
                        {formatDate(measurement.measurement_date)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Body measurement record
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteMeasurement(measurement.id)}
                      disabled={deletingId === measurement.id}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      {deletingId === measurement.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <MeasurementValue label="Weight" value={measurement.weight} unit="kg" />
                    <MeasurementValue label="Height" value={measurement.height} unit="cm" />
                    <MeasurementValue label="Chest" value={measurement.chest} unit="cm" />
                    <MeasurementValue label="Waist" value={measurement.waist} unit="cm" />
                    <MeasurementValue label="Hips" value={measurement.hips} unit="cm" />
                    <MeasurementValue label="Arms" value={measurement.arms} unit="cm" />
                    <MeasurementValue label="Thighs" value={measurement.thighs} unit="cm" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 flex flex-col gap-3 pb-8 sm:flex-row">
          <button
            type="button"
            onClick={() => (window.location.href = "/progress")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-emerald-400/30 hover:bg-slate-900 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Progress Dashboard
          </button>

          <button
            type="button"
            onClick={() => (window.location.href = "/workouts")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-emerald-400/30 hover:bg-slate-900 hover:text-white"
          >
            View Workouts
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}

function MeasurementValue({
  label,
  value,
  unit,
}: {
  label: string;
  value: number | null;
  unit: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-2 font-semibold text-slate-100">
        {value !== null ? `${value} ${unit}` : "Not set"}
      </p>
    </div>
  );
}