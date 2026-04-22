-- Add tech_stack column to projects table
-- Values: 'vanilla' (default), 'react', 'vue', 'svelte'
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS tech_stack TEXT DEFAULT 'vanilla';

-- Also add updated_by_agent and updated_at to project_files if not present
ALTER TABLE project_files
ADD COLUMN IF NOT EXISTS updated_by_agent TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
