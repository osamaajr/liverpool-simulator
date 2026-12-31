import {boards,countsWins} from '../src/online-boards.js';

// This is the only durable game data. Scores are written at the end of a
// validated match, never on individual moves, and read on demand.
export async function profileId(key){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}

export function createLeaderboards(sql){
  sql.exec(`CREATE TABLE IF NOT EXISTS scores (
    board TEXT NOT NULL, player TEXT NOT NULL, guest TEXT NOT NULL,
    points INTEGER NOT NULL, PRIMARY KEY(board, player)
  )`);
  // Store times as negative milliseconds so every board uses the same index.
  sql.exec('CREATE INDEX IF NOT EXISTS leaders ON scores(board,points DESC,guest)');
  function record(board,player,guest,score){
    if(!boards.has(board)||!player||!Number.isFinite(score)||score<1||score>3600000)return;
    const wins=countsWins(board);
    if(wins&&score!==1)return;
    sql.exec(`INSERT INTO scores(board,player,guest,points) VALUES(?,?,?,?)
      ON CONFLICT(board,player) DO UPDATE SET
        guest=excluded.guest,
        points=CASE WHEN excluded.points>0 THEN scores.points+1 ELSE excluded.points END
      WHERE excluded.points>0 OR excluded.points>scores.points`,
      board,player,guest,wins?1:-Math.round(score));
  }
  function read(board,player){
    if(!boards.has(board)||!player)return;
    const leaders=sql.exec(`SELECT guest,ABS(points) AS score,player=? AS mine
      FROM scores WHERE board=? ORDER BY points DESC,guest LIMIT 10`,player,board).toArray();
    const personal=leaders.find(row=>row.mine)?.score??
      sql.exec('SELECT ABS(points) AS score FROM scores WHERE board=? AND player=?',board,player).toArray()[0]?.score;
    return {board,leaders,personal};
  }
  return {record,read};
}
