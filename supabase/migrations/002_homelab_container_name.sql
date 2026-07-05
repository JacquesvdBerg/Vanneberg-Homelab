ALTER TABLE homelab_services
  ADD COLUMN IF NOT EXISTS container_name text;
