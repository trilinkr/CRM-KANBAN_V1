ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "additional_contacts" jsonb DEFAULT '[]'::jsonb NOT NULL;
