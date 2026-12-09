-- La Roulotte sur fredericbarbey.com : table des consultations (projet Supabase sites-frederic-barbey).
-- Accès réservé au serveur (clé secrète) : RLS activé sans aucune règle publique.
CREATE TABLE IF NOT EXISTS public.astro_consultations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  user_id uuid,
  email text NOT NULL,
  buyer_kind text NOT NULL DEFAULT 'visiteur',
  consultation_type text NOT NULL,
  amount_cents integer NOT NULL,
  input jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending_payment',
  stripe_session_id text,
  paid_at timestamptz,
  chart jsonb,
  report jsonb,
  attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_error text,
  ai_cost_usd numeric NOT NULL DEFAULT 0,
  ready_at timestamptz,
  source text NOT NULL DEFAULT 'live',
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '1 year'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  offered boolean NOT NULL DEFAULT false,
  offered_month text,
  promo_code text,
  CONSTRAINT astro_consultations_status_check CHECK (status IN ('pending_payment','paid','generating','ready','failed')),
  CONSTRAINT astro_consultations_source_check CHECK (source IN ('live','test'))
);
CREATE INDEX IF NOT EXISTS astro_consultations_status_idx ON public.astro_consultations (status, paid_at);
CREATE INDEX IF NOT EXISTS astro_consultations_email_idx ON public.astro_consultations (lower(email));
ALTER TABLE public.astro_consultations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.astro_consultations FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.astro_consultations_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;
DROP TRIGGER IF EXISTS astro_consultations_touch ON public.astro_consultations;
CREATE TRIGGER astro_consultations_touch BEFORE UPDATE ON public.astro_consultations
  FOR EACH ROW EXECUTE FUNCTION public.astro_consultations_touch();
