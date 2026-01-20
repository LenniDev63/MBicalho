import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

// Types
export interface Exercise {
    id: string;
    name: string;
    muscle_group: string;
    type: string;
    video_url: string;
    description: string;
}

export interface WorkoutItem {
    id?: string;
    exercise_id: string;
    sets: number;
    reps: number;
    rest_seconds: number;
    notes: string;
    position: number;
    exercise?: Exercise; // Joined data
}

export interface Workout {
    id: string;
    day_of_week: string;
    name: string;
    student_id: string;
    workout_items: WorkoutItem[];
}

interface WorkoutWithDetails extends Workout {
    workout_items: (WorkoutItem & {
        exercise: Exercise;
    })[];
}

interface TrainerStudentResponse {
    status: 'active' | 'expiring' | 'inactive';
    student: {
        id: string;
        name: string;
        email: string;
        objective: string;
        avatar_url: string;
    };
}

interface WorkoutLogResponse {
    workout_item_id: string;
}

// Hooks

export function useExercises() {
    return useQuery({
        queryKey: ['exercises'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('exercises')
                .select('*')
                .order('name');

            if (error) throw error;
            return data as Exercise[];
        }
    });
}

export function useCreateExercise() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (exercise: Omit<Exercise, 'id'>) => {
            // Get current user to set created_by
            const { data: { user } } = await supabase.auth.getUser();

            const { data, error } = await supabase
                .from('exercises')
                .insert([{ ...exercise, created_by: user?.id }])
                .select()
                .single();

            if (error) {
                console.error('Create exercise error details:', error);
                throw error;
            }
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['exercises'] });
        }
    });
}

export function useUpdateExercise() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (exercise: Partial<Exercise> & { id: string }) => {
            const { data, error } = await supabase
                .from('exercises')
                .update(exercise)
                .eq('id', exercise.id)
                .select()
                .single();

            if (error) {
                console.error('Update exercise error details:', error);
                throw error;
            }
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['exercises'] });
        }
    });
}

export function useStudentWorkouts(studentId: string) {
    return useQuery({
        queryKey: ['workouts', studentId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('workouts')
                .select(`
          *,
          workout_items (
            *,
            exercise:exercises (*)
          )
        `)
                .eq('student_id', studentId);

            if (error) throw error;
            if (error) throw error;
            return data as unknown as WorkoutWithDetails[]; // Type assertion needed due to join complexity
        },
        enabled: !!studentId
    });
}


interface CreateWorkoutItemInput extends Partial<WorkoutItem> {
    exerciseId?: string;
    rest?: number;
}

export function useSaveWorkout() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: async ({
            studentId,
            dayOfWeek,
            items
        }: {
            studentId: string,
            dayOfWeek: string,
            items: CreateWorkoutItemInput[]
        }) => {
            if (!user) throw new Error('Usuario não autenticado');

            // 1. Upsert Workout Header
            // We use Upsert on (student_id, day_of_week) unique constraint
            const { data: workout, error: workoutError } = await supabase
                .from('workouts')
                .upsert({
                    student_id: studentId,
                    trainer_id: user.id,
                    day_of_week: dayOfWeek, // 'segunda', 'terca'...
                    updated_at: new Date().toISOString()
                }, { onConflict: 'student_id, day_of_week' })
                .select()
                .single();

            if (workoutError) throw workoutError;

            // 2. Manage Items
            // Strategy: Delete all existing items for this workout and re-insert
            // This is simple and prevents duplication or ordering issues.

            // A. Delete existing
            await supabase
                .from('workout_items')
                .delete()
                .eq('workout_id', workout.id);

            // B. Insert new
            if (items.length > 0) {
                const itemsToInsert = items.map((item, index) => ({
                    workout_id: workout.id,
                    exercise_id: item.exerciseId || item.exercise_id, // handle both cases
                    sets: item.sets,
                    reps: item.reps,
                    rest_seconds: item.rest || item.rest_seconds,
                    notes: item.notes,
                    position: index
                }));

                const { error: itemsError } = await supabase
                    .from('workout_items')
                    .insert(itemsToInsert);

                if (itemsError) throw itemsError;
            }

            return workout;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workouts', variables.studentId] });
        }
    });
}
// Student Hooks

export interface Student {
    id: string;
    name: string;
    email: string;
    objective: string;
    status: 'active' | 'expiring' | 'inactive';
    lastWorkout?: string;
    nextSession?: string;
    avatar?: string;
}

export function useStudents() {
    const { user } = useAuth();

    return useQuery({
        queryKey: ['students', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('trainer_students')
                .select(`
                  status,
                  student:student_id (
                    id,
                    name,
                    email,
                    objective,
                    avatar_url
                  )
                `)
                .eq('trainer_id', user?.id);

            if (error) throw error;

            if (error) throw error;

            return data?.map((item: unknown) => {
                const typedItem = item as TrainerStudentResponse;
                return {
                    id: typedItem.student.id,
                    name: typedItem.student.name || 'Sem nome',
                    email: typedItem.student.email,
                    objective: typedItem.student.objective || 'Não definido',
                    status: typedItem.status,
                    avatar: typedItem.student.avatar_url,
                    nextSession: undefined,
                    lastWorkout: undefined
                };
            }) as Student[];
        },
        enabled: !!user
    });
}

export function useInviteStudent() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: async (data: { name: string, email: string, objective: string, notes: string }) => {
            const { data: result, error } = await supabase.functions.invoke('invite-student', {
                body: data
            });

            if (error) throw new Error(error.message || 'Erro ao convidar aluno');
            return result;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students', user?.id] });
        }
    });
}

export function useDeleteStudent() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: async (studentId: string) => {
            const { error } = await supabase
                .from('trainer_students')
                .delete()
                .eq('student_id', studentId)
                .eq('trainer_id', user?.id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students', user?.id] });
        }
    });
}

// Workout Log Hooks

export function useWorkoutLogs(studentId: string | undefined) {
    return useQuery({
        queryKey: ['workout_logs', studentId],
        queryFn: async () => {
            if (!studentId) return [];

            // For simplicity, we fetch all completed workout_item IDs for this user
            // In a real app, this would be filtered by date
            const { data, error } = await supabase
                .from('workout_logs')
                .select('workout_item_id')
                .eq('student_id', studentId);

            if (error) throw error;
            return data.map((log: { workout_item_id: string }) => log.workout_item_id);
        },
        enabled: !!studentId
    });
}

export function useToggleWorkoutLog() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: async ({ itemId, completed }: { itemId: string, completed: boolean }) => {
            if (!user) throw new Error('Usuario não autenticado');

            if (completed) {
                const { error } = await supabase
                    .from('workout_logs')
                    .insert({
                        student_id: user.id,
                        workout_item_id: itemId,
                        completed_at: new Date().toISOString()
                    });
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('workout_logs')
                    .delete()
                    .eq('student_id', user.id)
                    .eq('workout_item_id', itemId);
                if (error) throw error;
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workout_logs', user?.id] });
        }
    });
}
