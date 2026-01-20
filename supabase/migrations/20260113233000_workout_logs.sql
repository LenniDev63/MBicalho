create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade not null,
  workout_item_id uuid references public.workout_items(id) on delete cascade, -- for now/future tracking
  completed_at timestamptz default now() not null,
  created_at timestamptz default now() not null
);

alter table public.workout_logs enable row level security;

create policy "Students can view their own logs"
  on public.workout_logs for select
  using (auth.uid() = student_id);

create policy "Students can insert their own logs"
  on public.workout_logs for insert
  with check (auth.uid() = student_id);

create policy "Students can delete their own logs (toggle off)"
  on public.workout_logs for delete
  using (auth.uid() = student_id);

create index idx_workout_logs_student_date on public.workout_logs(student_id, created_at);
