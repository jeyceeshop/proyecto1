-- Ejecutar después de schema.sql, también en instalaciones existentes.
begin;

-- El portal original se creó para Habilidades Digitales.
alter table public.evidences
  add column if not exists subject text not null default 'habilidades-digitales'
  check (subject in ('matematica', 'redaccion-de-informe', 'ingles', 'habilidades-digitales'));

-- Las firmas anteriores siguen disponibles para clientes que aún estén abiertos.
create or replace function public.submit_evidence(
  evidence_id uuid, evidence_title text, evidence_unit text,
  evidence_description text, evidence_learning text, original_name text, mime_type text, evidence_subject text
) returns void language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  path text := owner_id::text || '/' || evidence_id::text;
begin
  if owner_id is null or not exists (
    select 1 from storage.objects o where o.bucket_id = 'evidencias-originales'
      and o.name = path and o.metadata->>'mimetype' = mime_type
  ) then
    raise exception 'El archivo original no está disponible.';
  end if;
  insert into public.evidences
    (id, student_id, title, unit, subject, description, learning, file_path, file_type, file_name)
  values
    (evidence_id, owner_id, btrim(evidence_title), evidence_unit, evidence_subject, btrim(evidence_description),
     btrim(evidence_learning), path, mime_type, original_name)
  on conflict (id) do nothing;
end;
$$;

create or replace function public.edit_evidence(
  evidence_id uuid, evidence_title text, evidence_unit text,
  evidence_description text, evidence_learning text, evidence_subject text
) returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.evidences
  set title = btrim(evidence_title), unit = evidence_unit, subject = evidence_subject,
      description = btrim(evidence_description),
      learning = btrim(evidence_learning), status = 'pending', rejection_reason = null, updated_at = now()
  where id = evidence_id and student_id = auth.uid() and status in ('pending','rejected');
  if not found then raise exception 'La evidencia ya no está disponible para edición.'; end if;
end;
$$;

revoke all on function public.submit_evidence(uuid,text,text,text,text,text,text,text),
  public.edit_evidence(uuid,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_evidence(uuid,text,text,text,text,text,text,text),
  public.edit_evidence(uuid,text,text,text,text,text) to authenticated;

commit;
