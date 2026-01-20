-- Create Conversations Table
-- This table links a trainer and a student, ensuring unique pair.
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid references auth.users(id) on delete cascade not null,
  student_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(trainer_id, student_id)
);

-- Create Messages Table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  read boolean default false not null,
  created_at timestamptz default now() not null
);

-- Enable RLS
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Policies for Conversations
-- Trainer can view conversations where they are the trainer
create policy "Trainer can view their own conversations"
  on public.conversations for select
  using (auth.uid() = trainer_id);

-- Student can view conversations where they are the student
create policy "Student can view their own conversations"
  on public.conversations for select
  using (auth.uid() = student_id);

-- Policies for Messages
-- Users can view messages of conversations they belong to
create policy "Users can view messages of their conversations"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.trainer_id = auth.uid() or c.student_id = auth.uid())
    )
  );

-- Users can insert messages if they belong to the conversation AND are the sender
create policy "Users can insert messages to their conversations"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.trainer_id = auth.uid() or c.student_id = auth.uid())
    )
  );

-- Indexes for performance
create index idx_conversations_trainer on public.conversations(trainer_id);
create index idx_conversations_student on public.conversations(student_id);
create index idx_messages_conversation_created on public.messages(conversation_id, created_at asc);
create index idx_messages_unread on public.messages(conversation_id, read) where read = false;

-- Add Replica Identity for Realtime (Important for DELETE/UPDATE events if needed, but mainly for INSERTs usually default is fine)
alter table public.messages replica identity full;
