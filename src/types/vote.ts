export type TeamVote = {
  teamCode: string
  teamName: string
  voteCount: number
}

/** Supabase team_votes 테이블의 한 행 */
export type TeamVoteRow = {
  team_code: string
  team_name: string
  vote_count: number
}
