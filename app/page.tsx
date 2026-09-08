"use client";

import Link from "next/link";
import { Dumbbell, Calendar, TrendingUp, BarChart3, Search, ClipboardList, Zap, Trophy } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const features = [
  {
    title: "Exercise Library",
    description:
      "Explore exercises with muscle groups, equipment, difficulty levels, and detailed instructions.",
    icon: Dumbbell,
    href: "/exercises",
  },
  {
    title: "Workout Planner",
    description:
      "Create personalized workouts, add exercises, and manage sets, reps, weight, and rest.",
    icon: Calendar,
    href: "/workouts",
  },
  {
    title: "Progress Tracking",
    description:
      "Record workouts, body weight, measurements, and performance over time.",
    icon: TrendingUp,
    href: "/progress",
  },
  {
    title: "Performance Dashboard",
    description:
      "Understand your training through statistics, trends, and meaningful progress insights.",
    icon: BarChart3,
    href: "/progress",
  },
];

const stats = [
  { value: "100+", label: "Exercises" },
  { value: "4", label: "Core Modules" },
  { value: "Custom", label: "Workout Plans" },
  { value: "Real-time", label: "Progress Tracking" },
];

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Find exercises by muscle group, equipment, and difficulty.",
    icon: Search,
  },
  {
    number: "02",
    title: "Plan",
    description:
      "Create workouts and organize the exercises for your training session.",
    icon: ClipboardList,
  },
  {
    number: "03",
    title: "Train",
    description:
      "Record sets, reps, weight, rest time, and completion.",
    icon: Dumbbell,
  },
  {
    number: "04",
    title: "Track",
    description:
      "Save workout performance, body weight, and measurements.",
    icon: BarChart3,
  },
  {
    number: "05",
    title: "Improve",
    description:
      "Use your history and trends to make better training decisions.",
    icon: Zap,
  },
];
const performanceItems = [
  {
    title: "Workout Performance",
    description:
      "Record sets, reps, weight, rest, and completion for every exercise.",
  },
  {
    title: "Body Progress",
    description:
      "Track body weight and measurements throughout your fitness journey.",
  },
  {
    title: "Training Insights",
    description:
      "Understand consistency and performance trends using your recorded history.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* NAVBAR */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/95 shadow-lg shadow-black/10 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-xl 
            shadow-xl shadow-emerald-500/30 hover:shadow-emerald-400/40">
              ⚡
            </div>

            <span className="text-xl font-bold tracking-tight">
              Fit<span className="text-emerald-400">Track</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            <a
              href="#features"
              className="transition hover:text-emerald-400"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="transition hover:text-emerald-400"
            >
              How It Works
            </a>

            <a
              href="#performance"
              className="transition hover:text-emerald-400"
            >
              Performance
            </a>

            <a
              href="#about"
              className="transition hover:text-emerald-400"
            >
              About
            </a>
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-3 sm:flex">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Log in
            </Link>

            <Link
              href="/signup"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xl transition hover:bg-white/10 sm:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="border-t border-white/10 bg-slate-950 px-6 py-5 shadow-xl sm:hidden">
            <div className="flex flex-col gap-2">
              <a
                href="#features"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Features
              </a>

              <a
                href="#how-it-works"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                How It Works
              </a>

              <a
                href="#performance"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Performance
              </a>

              <a
                href="#about"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                About
              </a>

              <div className="my-2 border-t border-white/10" />

              <Link
                href="/login"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Log in
              </Link>

              <Link
                href="/signup"
                onClick={closeMenu}
                className="mt-1 rounded-lg bg-emerald-500 px-4 py-3 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* NAVBAR OFFSET */}
      <div className="h-20" />

      {/* HERO */}
      
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_60%,transparent_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_35%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.10),transparent_30%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_35%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.10),transparent_30%)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Your fitness journey, organized.
            </div>

            <h1 className="max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Plan. Train.
              <span className="block bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
                Track. Improve.
                </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
              FitTrack brings your exercises, workouts, training performance,
              and fitness progress together in one simple workspace.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/signup"
                className="rounded-xl bg-emerald-500 px-7 py-3.5 text-center font-semibold text-slate-950  shadow-xl shadow-emerald-500/30 hover:shadow-emerald-400/40 transition hover:-translate-y-0.5 hover:bg-emerald-400"
              >
                Start Tracking →
              </Link>

              <Link
                href="/exercises"
                className="rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-center font-semibold transition hover:bg-white/10"
              >
                Explore Exercises
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
              <span>✓ Responsive</span>
              <span>✓ Personalized</span>
              <span>✓ Data-driven</span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-emerald-500/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="mb-6 overflow-hidden rounded-2xl border border-white/10">
            <Image
            src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80"
            alt="Person training in a gym"
            width={800}
            height={300}
            className="h-40 w-full object-cover opacity-90"
            />
            </div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">
                    Dashboard Preview
                  </p>

                  <h2 className="mt-1 text-xl font-semibold">
                    Performance Overview
                  </h2>
                </div>

                <span className="rounded-lg bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                  Preview
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  ["12", "Workouts"],
                  ["8.4k", "Total Volume"],
                  ["74.2 kg", "Current Weight"],
                  ["5", "Personal Records"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/5 bg-slate-800/70 p-4"
                  >
                    <p className="text-2xl font-bold">{value}</p>

                    <p className="mt-1 text-xs text-slate-500">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-white/5 bg-slate-800/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    Weekly Activity
                  </p>

                  <span className="text-xs text-slate-500">
                    Example
                  </span>
                </div>

                <div className="mt-6 flex h-32 items-end gap-3">
                  {[42, 65, 48, 82, 58, 92, 72].map(
                    (height, index) => (
                      <div
                        key={index}
                        className="flex flex-1 flex-col items-center gap-2"
                      >
                        <div
                          className="w-full rounded-t-lg bg-emerald-400/80"
                          style={{ height: `${height}%` }}
                        />

                        <span className="text-[10px] text-slate-600">
                          {["M", "T", "W", "T", "F", "S", "S"][index]}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-slate-600">
                Sample data — your real data will appear in the dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-white/10 bg-slate-900/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/10 px-6 py-8 sm:grid-cols-4 sm:divide-y-0 lg:px-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="px-5 py-4 text-center"
            >
              <p className="text-2xl font-bold text-emerald-400 sm:text-3xl">
                {stat.value}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="scroll-mt-24 mx-auto max-w-7xl px-6 py-28 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            Everything you need
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Your complete fitness workspace.
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-400">
            Discover exercises, build workouts, record performance, and
            understand your progress in one place.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in">
          {features.map((feature) => (
            <Link
              key={feature.title}
              href={feature.href}
              className="group rounded-2xl border border-white/10 bg-slate-900/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-slate-900 hover:shadow-2xl hover:shadow-emerald-500/10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/10">
              <feature.icon className="h-6 w-6 text-emerald-400" />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                {feature.description}
              </p>

              <div className="mt-5 text-sm font-medium text-emerald-400 transition group-hover:translate-x-1">
                Explore →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-white/10 bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              Simple workflow
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              From your first exercise to measurable progress.
            </h2>

            <p className="mt-5 text-lg leading-8 text-slate-400">
              Follow a simple five-step journey from discovering exercises
              to understanding your training progress.
            </p>
          </div>
          <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-5 animate-fade-in">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 transition hover:-translate-y-1 hover:border-emerald-400/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-400">
                    {step.number}
                  </span>
                  <step.icon className="h-6 w-6 text-emerald-400" />
                </div>

                <h3 className="mt-6 text-xl font-semibold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PERFORMANCE */}
      <section
        id="performance"
        className="scroll-mt-24 mx-auto max-w-7xl px-6 py-28 lg:px-8"
      >
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              Performance tracking
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              Turn your training data into useful insights.
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-400">
              FitTrack is designed to transform your workout history,
              body measurements, and training records into a clear view
              of your progress.
            </p>

            <div className="mt-8 space-y-5">
              {performanceItems.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-4"
                >
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-sm text-emerald-400">
                    ✓
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/progress"
              className="mt-9 inline-flex rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-emerald-400"
            >
              View Progress →
            </Link>
          </div>

          {/* Performance Preview */}
          <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  Dashboard Preview
                </p>

                <h3 className="mt-1 text-xl font-semibold">
                  Training Overview
                </h3>
              </div>

              <span className="rounded-lg bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-400">
                Example
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-800 p-5">
                <p className="text-xs text-slate-500">
                  Completed Workouts
                </p>

                <p className="mt-2 text-3xl font-bold">
                  12
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Example
                </p>
              </div>

              <div className="rounded-2xl bg-slate-800 p-5">
                <p className="text-xs text-slate-500">
                  Total Volume
                </p>

                <p className="mt-2 text-3xl font-bold">
                  8.4k
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Example
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-800 p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  Weekly Activity
                </p>

                <span className="text-xs text-slate-500">
                  Sample
                </span>
              </div>

              <div className="mt-7 flex h-40 items-end gap-3">
                {[35, 52, 44, 72, 58, 88, 68].map(
                  (height, index) => (
                    <div
                      key={index}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div
                        className="w-full rounded-t-lg bg-emerald-400/80"
                        style={{ height: `${height}%` }}
                      />

                      <span className="text-[10px] text-slate-600">
                        {["M", "T", "W", "T", "F", "S", "S"][index]}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-slate-600">
              Real user data will be connected to this dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
<section className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
  <div className="mx-auto max-w-2xl text-center">
    <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
      What users say
    </p>
    <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
      Trusted by people building better habits.
    </h2>
  </div>

  <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
    {[
      { name: "Ahmed R.", text: "FitTrack made it so easy to see my progress week over week. The dashboard is genuinely motivating.", role: "Gym enthusiast" },
      { name: "Sara K.", text: "I finally have all my workouts and measurements in one place instead of scattered notes.", role: "Fitness beginner" },
      { name: "Bilal H.", text: "Clean interface, easy to plan workouts, and tracking progress actually keeps me consistent.", role: "Personal trainer" },
    ].map((t) => (
      <div key={t.name} className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <div className="flex gap-1 text-emerald-400">
          {"★★★★★"}
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-400">"{t.text}"</p>
        <p className="mt-5 font-semibold">{t.name}</p>
        <p className="text-xs text-slate-500">{t.role}</p>
      </div>
    ))}
  </div>
</section>

      {/* ABOUT */}
      <section
        id="about"
        className="scroll-mt-24 border-y border-white/10 bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              About FitTrack
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              One place for your entire fitness journey.
            </h2>

            <p className="mt-6 text-lg leading-8 text-slate-400">
              FitTrack is a fitness management platform built to bring
              exercise discovery, workout planning, performance recording,
              and progress tracking together in one organized workspace.
            </p>
          </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in">
            {[
              [
                "Personalized",
                "Build workouts around your own training goals.",
              ],
              [
                "Organized",
                "Keep exercises, workouts, sets, and progress together.",
              ],
              [
                "Trackable",
                "Record performance and body progress over time.",
              ],
              [
                "Data-driven",
                "Use your training history to make better decisions.",
              ],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-slate-950/60 p-6 text-center transition hover:-translate-y-1 hover:border-emerald-400/30"
              >
                <h3 className="text-lg font-semibold">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-5xl px-6 py-28 text-center">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-emerald-400/5 px-6 py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.12),transparent_60%)]" />

          <div className="relative">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              Start your journey
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Make every workout count.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-slate-400">
              Create your account, build your first workout, and start
              tracking your fitness journey with FitTrack.
            </p>

            <Link
              href="/signup"
              className="mt-8 inline-flex rounded-xl bg-emerald-500 px-8 py-3.5 font-semibold text-slate-950 shadow-xl shadow-emerald-500/30 hover:shadow-emerald-400/40 transition hover:-translate-y-0.5 hover:bg-emerald-400"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
          <div className="flex flex-col justify-between gap-8 sm:flex-row">
            <div>
              <Link
                href="/"
                className="flex items-center gap-3"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-lg text-slate-950">
                  ⚡
                </div>

                <span className="text-lg font-bold">
                  Fit<span className="text-emerald-400">Track</span>
                </span>
              </Link>

              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
                Plan your workouts, track your performance, and build a
                clearer picture of your fitness journey.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
              <Link
                href="/exercises"
                className="transition hover:text-white"
              >
                Exercises
              </Link>

              <Link
                href="/workouts"
                className="transition hover:text-white"
              >
                Workouts
              </Link>

              <Link
                href="/progress"
                className="transition hover:text-white"
              >
                Progress
              </Link>

              <a
                href="#performance"
                className="transition hover:text-white"
              >
                Performance
              </a>

              <a
                href="#about"
                className="transition hover:text-white"
              >
                About
              </a>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <div className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <p>
                © 2026{" "}
                <span className="text-slate-400">
                  FitTrack
                </span>
                . Built for better training.
              </p>
              <p className="mt-1 text-slate-500">
                Designed & developed by{" "}
                <span className="font-medium text-emerald-400">Fasiha Iqbal</span>
              </p>

              <p>
                Plan. Train. Track. Improve.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
