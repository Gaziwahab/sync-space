-- React Framework Mode: add extra project columns and component registry
-- This migration supports the React build workspace features

-- Store the last active file for better UX on revisit
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS last_active_file TEXT DEFAULT NULL;

-- Store extra Sandpack dependencies detected by the AI Code Generator
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS sandpack_deps JSONB DEFAULT NULL;

-- React component registry for future "regenerate single component" feature
CREATE TABLE IF NOT EXISTS react_components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  component_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  component_type TEXT CHECK (component_type IN ('page','layout','shared','hook','util')),
  last_generated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE react_components ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own components"
  ON react_components FOR ALL
  USING (project_id IN (SELECT id FROM projects WHERE user_id = auth.uid()));
