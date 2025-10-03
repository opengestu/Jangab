-- Migration: Create feedback table for user feedback system
-- Date: 2025-09-01

-- Create feedback table
CREATE TABLE IF NOT EXISTS public.feedback (
    id SERIAL PRIMARY KEY,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    user_email TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
    admin_notes TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON public.feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON public.feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON public.feedback(user_id);

-- Enable RLS (Row Level Security)
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Policies for feedback table
-- Allow everyone to insert feedback (anonymous users can submit feedback)
CREATE POLICY "Anyone can submit feedback" ON public.feedback
    FOR INSERT WITH CHECK (true);

-- Allow users to view their own feedback
CREATE POLICY "Users can view their own feedback" ON public.feedback
    FOR SELECT USING (
        auth.uid() = user_id OR 
        user_id IS NULL
    );

-- Admin policy: allow admins to view all feedback (simplified - no auth.users dependency)
CREATE POLICY "Admins can view all feedback" ON public.feedback
    FOR ALL USING (
        auth.email() LIKE '%@janglab.admin'
    );

-- Admin policy: allow admins to update feedback (simplified - no auth.users dependency)
CREATE POLICY "Admins can update feedback" ON public.feedback
    FOR UPDATE USING (
        auth.email() LIKE '%@janglab.admin'
    );

-- Grant permissions
GRANT ALL ON public.feedback TO authenticated;
GRANT ALL ON public.feedback TO anon;
GRANT USAGE, SELECT ON SEQUENCE feedback_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE feedback_id_seq TO anon;

-- Insert a test feedback to verify the table works
INSERT INTO public.feedback (message, user_email, status) 
VALUES ('Test feedback - system initialized', 'system@janglab.admin', 'reviewed');
