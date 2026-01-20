-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES (Users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  name text,
  role text check (role in ('trainer', 'student')),
  avatar_url text,
  objective text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone" on profiles
  for select using (true);

create policy "Users can insert their own profile" on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- EXERCISES
create table public.exercises (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  video_url text,
  muscle_group text,
  type text,
  description text,
  created_by uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.exercises enable row level security;

-- Policies for Exercises
create policy "Exercises are viewable by everyone" on exercises
  for select using (true);

create policy "Trainers can create exercises" on exercises
  for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'trainer'
    )
  );

create policy "Trainers can update exercises" on exercises
  for update using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'trainer'
    )
  );

create policy "Trainers can delete exercises" on exercises
  for delete using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'trainer'
    )
  );

-- TRAINER_STUDENTS (Relationship)
create table public.trainer_students (
  id uuid default gen_random_uuid() primary key,
  trainer_id uuid references public.profiles(id) not null,
  student_id uuid references public.profiles(id) not null,
  status text check (status in ('active', 'inactive', 'pending')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(trainer_id, student_id)
);

alter table public.trainer_students enable row level security;

-- Policies for Trainer_Students
create policy "Trainers can view their students" on trainer_students
  for select using (auth.uid() = trainer_id);

create policy "Students can view their trainers" on trainer_students
  for select using (auth.uid() = student_id);

create policy "Trainers can add students" on trainer_students
  for insert with check (auth.uid() = trainer_id);

-- WORKOUTS (Daily Routine Header)
create table public.workouts (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) not null,
  trainer_id uuid references public.profiles(id) not null,
  day_of_week text not null, -- 'segunda', 'terca', etc.
  name text, -- e.g. "Treino A", "Leg Day"
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(student_id, day_of_week)
);

alter table public.workouts enable row level security;

-- Policies for Workouts
create policy "Trainers can view/edit workouts for their students" on workouts
  for all using (
    auth.uid() = trainer_id
  );

create policy "Students can view their own workouts" on workouts
  for select using (
    auth.uid() = student_id
  );

-- WORKOUT_ITEMS (Exercises within a workout)
create table public.workout_items (
  id uuid default gen_random_uuid() primary key,
  workout_id uuid references public.workouts(id) on delete cascade not null,
  exercise_id uuid references public.exercises(id) not null,
  sets integer default 3,
  reps integer default 12,
  rest_seconds integer default 60,
  notes text,
  position integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workout_items enable row level security;

-- Policies for Workout Items
create policy "Workout items accessible via workout parent" on workout_items
  for all using (
    exists (
      select 1 from public.workouts w
      where w.id = workout_items.workout_id
      and (w.trainer_id = auth.uid() or w.student_id = auth.uid())
    )
  );

-- TRIGGER to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'name', coalesce(new.raw_user_meta_data->>'role', 'student'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
