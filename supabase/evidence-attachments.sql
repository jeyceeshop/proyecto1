-- Ejecutar después de schema.sql y evidence-subject.sql.
begin;

alter table public.evidences
  add column if not exists extra_files jsonb not null default '[]'::jsonb
  check (jsonb_typeof(extra_files) = 'array' and jsonb_array_length(extra_files) <= 9);

update storage.buckets set file_size_limit = 100000000
where id in ('evidencias-originales', 'evidencias-publicadas');

alter policy originals_insert on storage.objects with check (
  bucket_id = 'evidencias-originales'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and cardinality(storage.foldername(name)) = 1
  and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-[1-9])?$'
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()))
  and not exists (select 1 from public.evidences e where e.file_path = left(name, 73))
);

alter policy originals_delete on storage.objects using (
  bucket_id = 'evidencias-originales'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (select 1 from public.evidences e where e.file_path = left(name, 73))
);

create or replace view public.approved_evidences with (security_barrier = true) as
select e.id, e.title, e.unit, e.description, e.learning, p.full_name,
       e.file_type, e.id::text as file_path, e.extra_files
from public.evidences e join public.profiles p on p.id = e.student_id
where e.status = 'approved';

alter policy publication_insert on storage.objects with check (
  bucket_id = 'evidencias-publicadas' and (select public.is_evidence_coordinator())
  and exists (
    select 1 from public.evidences e
    where e.status = 'pending' and (
      e.id::text = name or exists (
        select 1 from generate_series(1, jsonb_array_length(e.extra_files)) as a(position)
        where name = e.id::text || '-' || a.position
      )
    )
  )
);

alter policy publication_read on storage.objects using (
  bucket_id = 'evidencias-publicadas'
  and exists (
    select 1 from public.approved_evidences e
    where e.file_path = name or exists (
      select 1 from generate_series(1, jsonb_array_length(e.extra_files)) as a(position)
      where name = e.file_path || '-' || a.position
    )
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
    (id, student_id, title, subject, unit, description, learning, file_path, file_type, file_name, extra_files)
  values
    (evidence_id, owner_id, btrim(evidence_title), evidence_subject, evidence_unit,
     btrim(evidence_description), btrim(evidence_learning), path,
     evidence_files->0->>'type', evidence_files->0->>'name', extras);
end;
$$;

revoke all on function public.submit_evidence_batch(uuid,text,text,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.submit_evidence_batch(uuid,text,text,text,text,text,jsonb) to authenticated;

create or replace function public.review_evidence(evidence_id uuid, expected_update timestamptz, decision text, reason text)
returns void language plpgsql security definer set search_path = ''
as $$
declare evidence public.evidences%rowtype;
begin
  if not public.is_evidence_coordinator() then raise exception 'Se requiere permiso de coordinación.'; end if;
  select * into evidence from public.evidences where id = evidence_id for update;
  if not found or evidence.updated_at is distinct from expected_update then
    raise exception 'La evidencia cambió. Actualiza la lista y vuelve a revisarla.';
  end if;

  if decision = 'approved' and evidence.status = 'pending' then
    if not exists (select 1 from storage.objects o where o.bucket_id = 'evidencias-publicadas'
      and o.name = evidence.id::text and o.metadata->>'mimetype' = evidence.file_type)
      or exists (
        select 1 from jsonb_array_elements(evidence.extra_files) with ordinality as a(file, position)
        where not exists (
          select 1 from storage.objects o where o.bucket_id = 'evidencias-publicadas'
            and o.name = evidence.id::text || '-' || a.position
            and o.metadata->>'mimetype' = a.file->>'type'
        )
      ) then
      raise exception 'La copia de publicación no está disponible.';
    end if;
  elsif decision = 'rejected' and evidence.status in ('pending','approved') then
    if coalesce(char_length(btrim(reason)), 0) not between 1 and 1000 then
      raise exception 'Escribe un motivo de 1 a 1000 caracteres.';
    end if;
  else
    raise exception 'La decisión no está disponible para este estado.';
  end if;
  update public.evidences set status = decision, updated_at = now(),
    rejection_reason = case when decision = 'rejected' then btrim(reason) end
  where id = evidence_id;
end;
$$;

commit;
