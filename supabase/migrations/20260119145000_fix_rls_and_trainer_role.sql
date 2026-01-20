-- 1. Garantir que os usuários existentes que deveriam ser treinadores tenham o papel correto
UPDATE public.profiles 
SET role = 'trainer' 
WHERE email IN ('personal@teste.com', 'persona@teste.com') 
AND (role IS NULL OR role != 'trainer');

-- 2. Ajustar as políticas da tabela 'exercises'
-- Remover políticas antigas para evitar conflitos
DROP POLICY IF EXISTS "Trainers can create exercises" ON public.exercises;
DROP POLICY IF EXISTS "Trainers can update exercises" ON public.exercises;
DROP POLICY IF EXISTS "Trainers can delete exercises" ON public.exercises;

-- Criar novas políticas mais robustas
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
);

CREATE POLICY "Trainers can update exercises" 
ON public.exercises 
FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'trainer'
    )
);

CREATE POLICY "Trainers can delete exercises" 
ON public.exercises 
FOR DELETE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'trainer'
    )
);

-- 3. Garantir que a tabela trainer_students permita inserção pelo personal
DROP POLICY IF EXISTS "Trainers can add students" ON public.trainer_students;

CREATE POLICY "Trainers can add students" 
ON public.trainer_students 
FOR INSERT 
TO authenticated 
WITH CHECK (
    auth.uid() = trainer_id 
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'trainer'
    )
);
