-- Script SQL Individual • Aluno #10 (AutoVistoria 360)
-- Tema: Laudo Fotográfico de Locação e Sinistros
-- Cole no Supabase > SQL Editor > New query > Run

CREATE TABLE IF NOT EXISTS public.vistorias_veiculos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  placa_veiculo TEXT NOT NULL,
  avaria_detectada TEXT NOT NULL,
  foto_url TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.vistorias_veiculos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios autenticados visualizam vistorias_veiculos" ON public.vistorias_veiculos;
CREATE POLICY "Usuarios autenticados visualizam vistorias_veiculos"
  ON public.vistorias_veiculos FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Usuario insere proprio registro em vistorias_veiculos" ON public.vistorias_veiculos;
CREATE POLICY "Usuario insere proprio registro em vistorias_veiculos"
  ON public.vistorias_veiculos FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Bucket público para as fotos
INSERT INTO storage.buckets (id, name, public)
VALUES ('laudos-veiculos', 'laudos-veiculos', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas do Storage (necessárias para o upload funcionar)
DROP POLICY IF EXISTS "Upload autenticado em laudos-veiculos" ON storage.objects;
CREATE POLICY "Upload autenticado em laudos-veiculos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'laudos-veiculos');

DROP POLICY IF EXISTS "Leitura publica de laudos-veiculos" ON storage.objects;
CREATE POLICY "Leitura publica de laudos-veiculos"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'laudos-veiculos');
