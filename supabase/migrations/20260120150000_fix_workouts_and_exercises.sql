-- Migration to fix RLS for workouts and exercises
-- Ensures consistent behavior for trainers and students

-- 1. Refinar a função de criação de perfil (Trigger)
-- Garante que o nome e a função sejam capturados corretamente, se disponíveis
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'name', 'Usuário'), 
    COALESCE(new.raw_user_meta_data->>'role', 'student')
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    name = COALESCE(public.profiles.name, EXCLUDED.name);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Ajustar políticas da tabela 'exercises'
-- Permitir que todos os usuários autenticados vejam os exercícios
DROP POLICY IF EXISTS "Exercises are viewable by everyone" ON public.exercises;
CREATE POLICY "Exercises are viewable by all authenticated users" 
ON public.exercises 
FOR SELECT 
TO authenticated 
USING (true);

-- Criar exercícios (apenas treinadores)
DROP POLICY IF EXISTS "Trainers can create exercises" ON public.exercises;
CREATE POLICY "Trainers can create exercises" 
ON public.exercises 
FOR INSERT 
TO authenticated 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'trainer'
    )
    AND (created_by IS NULL OR created_by = auth.uid())
);

-- Atualizar/Deletar exercícios (apenas quem criou)
DROP POLICY IF EXISTS "Trainers can update exercises" ON public.exercises;
CREATE POLICY "Trainers can update their own exercises" 
ON public.exercises 
FOR UPDATE 
TO authenticated 
USING (created_by = auth.uid())
WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Trainers can delete exercises" ON public.exercises;
CREATE POLICY "Trainers can delete their own exercises" 
ON public.exercises 
FOR DELETE 
TO authenticated 
USING (created_by = auth.uid());


-- 3. Ajustar políticas da tabela 'workouts'
-- Apenas treinadores podem criar treinos, e somente para alunos vinculados
DROP POLICY IF EXISTS "Trainers can view/edit workouts for their students" ON public.workouts;
DROP POLICY IF EXISTS "Students can view their own workouts" ON public.workouts;

CREATE POLICY "Trainers can view their students' workouts" 
ON public.workouts 
FOR SELECT 
TO authenticated 
USING (auth.uid() = trainer_id);

CREATE POLICY "Students can view their own workouts" 
ON public.workouts 
FOR SELECT 
TO authenticated 
USING (auth.uid() = student_id);

CREATE POLICY "Trainers can create workouts for their students" 
ON public.workouts 
FOR INSERT 
TO authenticated 
WITH CHECK (
    auth.uid() = trainer_id 
    AND EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'trainer'
    )
    AND EXISTS (
        SELECT 1 FROM public.trainer_students 
        WHERE trainer_id = auth.uid() AND student_id = workouts.student_id
    )
);

CREATE POLICY "Trainers can manage their own workouts" 
ON public.workouts 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = trainer_id)
WITH CHECK (auth.uid() = trainer_id);

CREATE POLICY "Trainers can delete their own workouts" 
ON public.workouts 
FOR DELETE 
TO authenticated 
USING (auth.uid() = trainer_id);


-- 4. Ajustar políticas da tabela 'workout_items'
-- Segue a permissão do workout pai
DROP POLICY IF EXISTS "Workout items accessible via workout parent" ON public.workout_items;

CREATE POLICY "Workout items management" 
ON public.workout_items 
FOR ALL 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.workouts w
        WHERE w.id = workout_items.workout_id 
        AND (w.trainer_id = auth.uid() OR w.student_id = auth.uid())
    )
);
