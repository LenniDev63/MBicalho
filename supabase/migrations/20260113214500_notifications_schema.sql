-- Create Notification Type Enum
create type public.notification_type as enum (
  -- Trainer Types
  'new_student', 
  'workout_started', 
  'workout_completed', 
  'student_inactive',
  'workout_adjustment', 
  'comment', 
  'error',
  -- Student Types
  'new_workout', 
  'workout_reminder', 
  'workout_updated', 
  'workout_feedback',
  'milestone', 
  'new_exercise', 
  'streak',
  -- System
  'system_alert'
);

-- Create Notifications Table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type public.notification_type not null,
  title text not null,
  message text not null,
  data jsonb default '{}'::jsonb not null,
  read boolean default false not null,
  created_at timestamptz default now() not null,
  expires_at timestamptz
);

-- Enable RLS
alter table public.notifications enable row level security;

-- Policies
create policy "Users can view their own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "Users can update their own notifications (mark as read)"
  on public.notifications for update
  using (auth.uid() = user_id);

-- Allow authenticated users to insert notifications (e.g. Trainer creates notification for Student)
-- Ideally this would be handled by Database Triggers or Edge Functions for security, 
-- but for this App architecture we allow the client to create notifications for other users (e.g. Trainer -> Student).
create policy "Authenticated users can insert notifications"
  on public.notifications for insert
  with check (auth.role() = 'authenticated');

-- Indexes
create index idx_notifications_user_created 
  on public.notifications(user_id, created_at desc);

create index idx_notifications_user_read 
  on public.notifications(user_id, read);

-- Add Notification Settings to Profiles
alter table public.profiles 
  add column if not exists notification_settings jsonb default '{}'::jsonb;
