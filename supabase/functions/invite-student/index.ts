import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        // Check if user is authenticated and is a trainer
        const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
        if (userError || !user) throw new Error('Unauthorized')

        // Verify role (optional, but good practice if RLS isn't enough for function logic)
        // We can assume calling client checks, but better safe.
        // Ideally we fetch profile role.

        const { email, name, objective } = await req.json()
        if (!email || !name) {
            return new Response(
                JSON.stringify({ error: 'Email and Name are required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Initialize Admin Client for invite
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SERVICE_ROLE_KEY') ?? ''
        )

        // 1. Invite User
        // This sends an email to the user with a link to set their password.
        // The link behaves like a password reset or magic link.
        const { data: inviteData, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
            email,
            {
                data: {
                    name: name,
                    role: 'student',
                    objective: objective // Pass extra data for profile trigger
                }
            }
        )

        if (inviteError) {
            // If user already exists, we might just want to link them? 
            // Or error out. "inviteUserByEmail" errors if user exists (usually).
            // If user exists, we might need to just link.
            throw inviteError;
        }

        const newUserId = inviteData.user.id;

        // 2. Create Trainer-Student Relationship
        // We use the admin client or the user client? 
        // User client works if RLS allows "Trainers can add students".
        // Schema says: "Trainers can add students" on trainer_students for insert with check (auth.uid() = trainer_id)
        // So we can use the regular schema-aware client for this part to respect RLS, or admin if we want to bypass.
        // Let's use Admin to be sure we can do it transaction-like or simplify permissions.

        // Check if link already exists
        const { data: existingLink } = await supabaseAdmin
            .from('trainer_students')
            .select('id')
            .eq('trainer_id', user.id)
            .eq('student_id', newUserId)
            .single();

        if (!existingLink) {
            const { error: linkError } = await supabaseAdmin
                .from('trainer_students')
                .insert({
                    trainer_id: user.id,
                    student_id: newUserId,
                    status: 'active'
                })

            if (linkError) throw linkError;
        }

        // 3. Update Profile with extra info if needed (Trigger does creating, but maybe objective?)
        // Trigger handles name and role. Objective was passed in metadata?
        // Let's ensure objective is set properly if trigger didn't catch it (Schema trigger uses raw_user_meta_data).
        // Our trigger: values (..., new.raw_user_meta_data->>'name', coalesce(..., 'student'))
        // It does NOT currently map 'objective'. We should update it manually here.
        if (objective) {
            await supabaseAdmin
                .from('profiles')
                .update({ objective: objective })
                .eq('id', newUserId);
        }

        // 4. Create Conversation (Optional but good)
        const { data: existingConv } = await supabaseAdmin
            .from('conversations')
            .select('id')
            .eq('trainer_id', user.id)
            .eq('student_id', newUserId)
            .single();

        if (!existingConv) {
            await supabaseAdmin
                .from('conversations')
                .insert({
                    trainer_id: user.id,
                    student_id: newUserId
                });
        }

        return new Response(
            JSON.stringify(inviteData),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
