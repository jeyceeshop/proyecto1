-- Ejecutar después de evidence-attachments.sql desde el SQL Editor de Supabase.
begin;

alter table public.evidences
  add column if not exists published_from_original boolean not null default false;

create or replace view public.approved_evidences with (security_barrier = true) as
select e.id, e.title, e.unit, e.description, e.learning, p.full_name,
       e.file_type, e.id::text as file_path, e.extra_files,
       case when e.published_from_original then e.file_path end as original_public_path
from public.evidences e join public.profiles p on p.id = e.student_id
where e.status = 'approved';

-- Solo se pueden firmar o leer objetos que pertenezcan a una publicación visible.
-- Los archivos de cargas incompletas y los envíos retirados quedan privados.
drop policy if exists published_originals_read on storage.objects;
create policy published_originals_read on storage.objects for select to anon, authenticated
using (
  bucket_id = 'evidencias-originales'
  and exists (
    select 1 from public.approved_evidences e
    where e.original_public_path = left(storage.objects.name, 73)
      and (storage.objects.name = e.original_public_path or exists (
        select 1 from generate_series(1, jsonb_array_length(e.extra_files)) as a(position)
        where storage.objects.name = e.original_public_path || '-' || a.position
      ))
  )
);

create or replace function public.submit_evidence_batch(
  evidence_id uuid, evidence_title text, evidence_subject text, evidence_unit text,
  evidence_description text, evidence_learning text, evidence_files jsonb
) returns void language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  path text := owner_id::text || '/' || evidence_id::text;
  attachment jsonb;
  extras jsonb := '[]'::jsonb;
  attachment_path text;
  attachment_size bigint;
  total_size bigint := 0;
  attachment_index integer := 0;
begin
  if owner_id is null or jsonb_typeof(evidence_files) is distinct from 'array' then
    raise exception 'Se requiere una sesión y una lista de archivos.';
  end if;
  if jsonb_array_length(evidence_files) not between 1 and 10 then
    raise exception 'Agrega entre 1 y 10 archivos.';
  end if;

  for attachment in select value from jsonb_array_elements(evidence_files) loop
    if coalesce(char_length(attachment->>'name'), 0) not between 1 and 255
      or coalesce(attachment->>'type', '') not in ('application/pdf','image/jpeg','image/png','image/webp') then
      raise exception 'El nombre o tipo de archivo no es válido.';
    end if;
    attachment_path := path || case when attachment_index = 0 then '' else '-' || attachment_index end;
    select (o.metadata->>'size')::bigint into attachment_size
      from storage.objects o where o.bucket_id = 'evidencias-originales'
        and o.name = attachment_path and o.metadata->>'mimetype' = attachment->>'type'
      for share;
    if attachment_size is null or attachment_size < 1 then
      raise exception 'No se encontró uno de los archivos originales.';
    end if;
    total_size := total_size + attachment_size;
    if total_size > 100000000 then
      raise exception 'El envío supera el máximo de 100 MB.';
    end if;
    if attachment_index > 0 then
      extras := extras || jsonb_build_object('name', attachment->>'name', 'type', attachment->>'type');
    end if;
    attachment_index := attachment_index + 1;
  end loop;

  insert into public.evidences
    (id, student_id, title, subject, unit, description, learning, file_path, file_type, file_name, extra_files, status, published_from_original)
  values
    (evidence_id, owner_id, btrim(evidence_title), evidence_subject, evidence_unit,
     btrim(evidence_description), btrim(evidence_learning), path,
     evidence_files->0->>'type', evidence_files->0->>'name', extras, 'approved', true);
end;
$$;

-- Publicar únicamente el trabajo pendiente identificado por estudiante y materia,
-- siempre que exista un solo candidato y estén disponibles todos sus archivos.
with candidatos as (
  select e.id, count(*) over () as total
  from public.evidences e
  where e.student_id = (
    select (array_agg(p.id))[1]
    from public.profiles p
    where p.full_name = 'Rolando Guerrero'
    having count(*) = 1
  )
    and e.subject = 'habilidades-digitales' and e.status = 'pending'
)
update public.evidences e
set status = 'approved', published_from_original = true, updated_at = now()
from candidatos c
where e.id = c.id and c.total = 1 and e.status = 'pending'
  and exists (select 1 from storage.objects o
    where o.bucket_id = 'evidencias-originales' and o.name = e.file_path
      and o.metadata->>'mimetype' = e.file_type)
  and not exists (
    select 1 from jsonb_array_elements(e.extra_files) with ordinality as a(file, position)
    where not exists (select 1 from storage.objects o
      where o.bucket_id = 'evidencias-originales' and o.name = e.file_path || '-' || a.position
        and o.metadata->>'mimetype' = a.file->>'type')
  );

notify pgrst, 'reload schema';
commit;
