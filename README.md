# FitTrack

FitTrack is a full-stack fitness management web application built for the LIFT CLUB PK Software Development Internship (Assignment 3: Exercise Library, Workout Planner & Progress Tracker).

FitTrack brings exercise discovery, workout planning, performance recording, and body progress tracking together in one workspace.

## Features

- **Authentication** — User signup and login with secure session handling (Supabase Auth)
- **Exercise Library** — Browse 100+ exercises with search and filters (muscle group, difficulty, equipment, exercise type)
- **Workout Planner** — Create custom workouts, add exercises, and manage sets (reps, weight, rest time)
- **Progress Tracker** — Performance dashboard showing total workouts, completed sets, training volume, and weekly activity
- **Body Measurements** — Log and review weight, height, chest, waist, hips, arms, and thighs over time
- **Responsive Design** — Works across mobile, tablet, and desktop

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Icons | lucide-react |
| Backend / Database | Supabase (PostgreSQL, Auth, REST via Supabase client) |
| Version Control | Git & GitHub |

## Project Structure

```
FitTrack/
├── app/
│   ├── page.tsx                # Landing page
│   ├── login/                  # Login page
│   ├── signup/                 # Signup page
│   ├── exercises/
│   │   ├── page.tsx            # Exercise library (list + filters)
│   │   └── [id]/page.tsx       # Single exercise detail page
│   ├── workouts/
│   │   ├── page.tsx            # Workout list
│   │   ├── new/page.tsx        # Create a new workout
│   │   └── [id]/page.tsx       # Workout detail (exercises + sets)
│   ├── progress/page.tsx       # Performance dashboard
│   └── measurements/page.tsx   # Body measurement tracker
├── lib/
│   └── supabase.ts             # Supabase client setup
└── public/                     # Static assets
```

## Database Overview

FitTrack uses Supabase (PostgreSQL) with the following core tables:

- **exercises** — id, name, description, instructions, muscle_group, equipment, difficulty, exercise_type, image_url
- **workouts** — id, user_id, name, description, workout_date, duration, status
- **workout_exercises** — id, workout_id, exercise_id, order_index, notes
- **workout_sets** — id, workout_exercise_id, set_number, reps, weight, rest_seconds, completed
- **body_measurements** — id, user_id, measurement_date, weight, height, chest, waist, hips, arms, thighs

All tables use Row Level Security (RLS) so users can only access their own workout and measurement data.

## Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project (URL + public API key)

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Fasiha-Iqbal/FitTrack.git
   cd FitTrack
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_public_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Author

Designed & developed by **Fasiha Iqbal**
Built as part of the LIFT CLUB PK Software Development Internship.
