-- 응원 팀 투표 테이블
--
-- 실행 방법: Supabase 대시보드 > SQL Editor 에 이 파일 내용을 붙여넣고 Run
--
-- 설계 의도 (협업 규칙 8번: 누구나 접근 가능한 구조에서는 수정/삭제를 신중하게)
--   - 조회(select)만 누구에게나 허용한다.
--   - insert / update / delete 정책은 아예 만들지 않는다.
--     => 브라우저에서 표 수를 마음대로 바꾸거나 지울 수 없다.
--   - 투표는 아래 vote_for_team() 함수로만 가능하다. 미리 등록된 10개 팀만 +1 된다.
--   - 개인정보는 저장하지 않는다. 누가 투표했는지는 기록하지 않는다.

create table if not exists public.team_votes (
  team_code  text primary key,
  team_name  text not null,
  vote_count integer not null default 0
);

insert into public.team_votes (team_code, team_name) values
  ('HH', '한화'),
  ('HT', 'KIA'),
  ('KT', 'KT'),
  ('LG', 'LG'),
  ('LT', '롯데'),
  ('NC', 'NC'),
  ('OB', '두산'),
  ('SK', 'SSG'),
  ('SS', '삼성'),
  ('WO', '키움')
on conflict (team_code) do nothing;

alter table public.team_votes enable row level security;

-- 득표 현황 조회는 누구나 가능
drop policy if exists "team_votes_select" on public.team_votes;
create policy "team_votes_select"
  on public.team_votes
  for select
  to anon, authenticated
  using (true);

-- 투표 함수
--   p_team_code      : 이번에 투표할 팀
--   p_previous_code  : 이 브라우저가 직전에 투표했던 팀 (있으면 1 빼서 옮긴다)
--
-- 팀 코드가 목록에 없으면 예외를 던진다. 함수 전체가 하나의 트랜잭션이라
-- 이 경우 앞에서 뺀 표도 함께 되돌아간다.
drop function if exists public.vote_for_team(text);

create or replace function public.vote_for_team(
  p_team_code text,
  p_previous_code text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if p_previous_code is not null and p_previous_code <> p_team_code then
    update public.team_votes
       set vote_count = greatest(vote_count - 1, 0)
     where team_code = p_previous_code;
  end if;

  update public.team_votes
     set vote_count = vote_count + 1
   where team_code = p_team_code
  returning vote_count into v_count;

  if v_count is null then
    raise exception '등록되지 않은 팀 코드입니다: %', p_team_code;
  end if;

  return v_count;
end;
$$;

revoke all on function public.vote_for_team(text, text) from public;
grant execute on function public.vote_for_team(text, text) to anon, authenticated;
