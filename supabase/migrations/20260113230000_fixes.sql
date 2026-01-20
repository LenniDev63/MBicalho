-- Update handle_new_user to capture 'objective' from metadata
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

-- Add Cascade Deletes to relationships to prevent errors when deleting users

-- trainer_students
alter table public.trainer_students
  drop constraint if exists trainer_students_trainer_id_fkey,
  add constraint trainer_students_trainer_id_fkey
    foreign key (trainer_id) references public.profiles(id) on delete cascade;

alter table public.trainer_students
  drop constraint if exists trainer_students_student_id_fkey,
  add constraint trainer_students_student_id_fkey
    foreign key (student_id) references public.profiles(id) on delete cascade;

-- workouts
alter table public.workouts
  drop constraint if exists workouts_trainer_id_fkey,
  add constraint workouts_trainer_id_fkey
    foreign key (trainer_id) references public.profiles(id) on delete cascade;

alter table public.workouts
  drop constraint if exists workouts_student_id_fkey,
  add constraint workouts_student_id_fkey
    foreign key (student_id) references public.profiles(id) on delete cascade;

-- exercises (created_by)
alter table public.exercises
  drop constraint if exists exercises_created_by_fkey,
  add constraint exercises_created_by_fkey
    foreign key (created_by) references public.profiles(id) on delete cascade;
