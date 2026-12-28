CREATE TABLE public.contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  location_id text NOT NULL DEFAULT 'santo-tirso',
  kind text NOT NULL CHECK (kind IN ('contacto', 'com_condutor', 'longa_duracao')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX contact_requests_created_at_idx ON public.contact_requests (created_at DESC);
GRANT ALL ON public.contact_requests TO service_role;
REVOKE ALL ON public.contact_requests FROM anon, authenticated;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;