# Configuração do Banco de Dados Supabase

Este documento contém as instruções para configurar o banco de dados do Supabase para o projeto Fit Coach Hub.

## Opção 1: Usando Supabase CLI (Recomendado)

Se você tiver a CLI do Supabase configurada, apenas navegue até a pasta do projeto e rode:

```bash
supabase db push
```

Isso aplicará todas as migrações na pasta `supabase/migrations` na ordem correta.

## Opção 2: SQL Editor (Painel do Supabase)

Se preferir usar o painel do Supabase, copie e cole o conteúdo dos arquivos SQL na ordem abaixo no **SQL Editor** e execute-os.

### 1. Schema Inicial (`20260113193300_initial_schema.sql`)

Cria as tabelas básicas (`profiles`, `exercises`, `workouts`, etc) e configura RLS básico.

```sql
-- Habilita extensão UUID
create extension if not exists "uuid-ossp";

-- PROFILES (Usuários)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  name text,
  role text check (role in ('trainer', 'student')),
  avatar_url text,
  objective text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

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
create policy "Exercises are viewable by everyone" on exercises for select using (true);
create policy "Trainers can create exercises" on exercises for insert with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'trainer')
);
create policy "Trainers can update exercises" on exercises for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'trainer')
);
create policy "Trainers can delete exercises" on exercises for delete using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'trainer')
);

-- TRAINER_STUDENTS
create table public.trainer_students (
  id uuid default gen_random_uuid() primary key,
  trainer_id uuid references public.profiles(id) not null,
  student_id uuid references public.profiles(id) not null,
  status text check (status in ('active', 'inactive', 'pending')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(trainer_id, student_id)
);

alter table public.trainer_students enable row level security;
create policy "Trainers can view their students" on trainer_students for select using (auth.uid() = trainer_id);
create policy "Students can view their trainers" on trainer_students for select using (auth.uid() = student_id);
create policy "Trainers can add students" on trainer_students for insert with check (auth.uid() = trainer_id);

-- WORKOUTS
create table public.workouts (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) not null,
  trainer_id uuid references public.profiles(id) not null,
  day_of_week text not null,
  name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(student_id, day_of_week)
);

alter table public.workouts enable row level security;
create policy "Trainers can view/edit workouts for their students" on workouts for all using (auth.uid() = trainer_id);
create policy "Students can view their own workouts" on workouts for select using (auth.uid() = student_id);

-- WORKOUT_ITEMS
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
create policy "Workout items accessible via workout parent" on workout_items for all using (
    exists (
      select 1 from public.workouts w
      where w.id = workout_items.workout_id
      and (w.trainer_id = auth.uid() or w.student_id = auth.uid())
    )
);

-- TRIGGER para novos usuários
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
```

### 2. Notificações (`20260113214500_notifications_schema.sql`)

Cria o sistema de notificações.

```sql
create type public.notification_type as enum (
  'new_student', 'workout_started', 'workout_completed', 'student_inactive',
  'workout_adjustment', 'comment', 'error',
  'new_workout', 'workout_reminder', 'workout_updated', 'workout_feedback',
  'milestone', 'new_exercise', 'streak',
  'system_alert'
);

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

alter table public.notifications enable row level security;
create policy "Users can view their own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can update their own notifications (mark as read)" on public.notifications for update using (auth.uid() = user_id);
create policy "Authenticated users can insert notifications" on public.notifications for insert with check (auth.role() = 'authenticated');

create index idx_notifications_user_created on public.notifications(user_id, created_at desc);
create index idx_notifications_user_read on public.notifications(user_id, read);

alter table public.profiles add column if not exists notification_settings jsonb default '{}'::jsonb;
```

### 3. Chat (`20260113220000_chat_schema.sql`)

Cria as tabelas do chat em realtime.

```sql
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid references auth.users(id) on delete cascade not null,
  student_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(trainer_id, student_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  read boolean default false not null,
  created_at timestamptz default now() not null
);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "Trainer can view their own conversations" on public.conversations for select using (auth.uid() = trainer_id);
create policy "Student can view their own conversations" on public.conversations for select using (auth.uid() = student_id);

create policy "Users can view messages of their conversations" on public.messages for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.trainer_id = auth.uid() or c.student_id = auth.uid())
    )
);
create policy "Users can insert messages to their conversations" on public.messages for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.trainer_id = auth.uid() or c.student_id = auth.uid())
    )
);

create index idx_conversations_trainer on public.conversations(trainer_id);
create index idx_conversations_student on public.conversations(student_id);
create index idx_messages_conversation_created on public.messages(conversation_id, created_at asc);
create index idx_messages_unread on public.messages(conversation_id, read) where read = false;
alter table public.messages replica identity full;
```

### 4. Correções de Integridade (`20260113230000_fixes.sql`)

Garante a integridade dos dados ao aceitar convites e deletar usuários.

```sql
-- Atualiza função para salvar 'objective' do aluno convidado
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, role, objective)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'name', 
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    new.raw_user_meta_data->>'objective'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Adiciona exclusão em cascata (Cascade Delete) para evitar erros
alter table public.trainer_students drop constraint if exists trainer_students_trainer_id_fkey, add constraint trainer_students_trainer_id_fkey foreign key (trainer_id) references public.profiles(id) on delete cascade;
alter table public.trainer_students drop constraint if exists trainer_students_student_id_fkey, add constraint trainer_students_student_id_fkey foreign key (student_id) references public.profiles(id) on delete cascade;

alter table public.workouts drop constraint if exists workouts_trainer_id_fkey, add constraint workouts_trainer_id_fkey foreign key (trainer_id) references public.profiles(id) on delete cascade;
alter table public.workouts drop constraint if exists workouts_student_id_fkey, add constraint workouts_student_id_fkey foreign key (student_id) references public.profiles(id) on delete cascade;

alter table public.exercises drop constraint if exists exercises_created_by_fkey, add constraint exercises_created_by_fkey foreign key (created_by) references public.profiles(id) on delete cascade;

### 5. Histórico de Treinos (`20260113233000_workout_logs.sql`)

Cria tabela para rastrear conclusão de exercícios pelos alunos.

```sql
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade not null,
  workout_item_id uuid references public.workout_items(id) on delete cascade,
  created_at timestamptz default now() not null
);

alter table public.workout_logs enable row level security;

create policy "Students can view their own logs" on public.workout_logs for select using (auth.uid() = student_id);
create policy "Students can insert their own logs" on public.workout_logs for insert with check (auth.uid() = student_id);
create policy "Students can delete their own logs" on public.workout_logs for delete using (auth.uid() = student_id);

create index idx_workout_logs_student_date on public.workout_logs(student_id, created_at);
```
```
