import {displayName} from '../src/online-name.js';

const dayMs=86400000;
const pageSize=20;
const chartDays=14;
export const checkpointMs=5*60*1000;

// Presence belongs to the hibernating socket attachments, never a database
// flag. A missing close event therefore cannot leave a player online forever.
// One browser with overlapping tabs spends time on campus only once.
export function createHistory(storage,states){
  const {sql}=storage;
  sql.exec(`CREATE TABLE IF NOT EXISTS visitors (
    number INTEGER PRIMARY KEY, profile TEXT UNIQUE NOT NULL, label TEXT NOT NULL,
    firstSeen INTEGER NOT NULL, lastSeen INTEGER NOT NULL,
    sessions INTEGER NOT NULL, played INTEGER NOT NULL
  )`);
  sql.exec('CREATE INDEX IF NOT EXISTS recent_visitors ON visitors(lastSeen DESC,number DESC)');
  sql.exec(`CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY, since INTEGER, players INTEGER DEFAULT 0,
    sessions INTEGER DEFAULT 0, played INTEGER DEFAULT 0,
    peak INTEGER DEFAULT 0, peakAt INTEGER
  )`);
  sql.exec(`CREATE TABLE IF NOT EXISTS daily_sessions (
    day INTEGER PRIMARY KEY, sessions INTEGER NOT NULL
  )`);

  function active(){
    const profiles=new Set();
    for(const state of states.values())if(state.counted)profiles.add(state.profile);
    return profiles;
  }

  function join(state,now){
    if(state.counted||!state.profile)return;
    const live=active(),label=displayName(state.id,state.name);
    if(live.has(state.profile)){
      sql.exec('UPDATE visitors SET label=? WHERE profile=?',label,state.profile);
    }else{
      const count=live.size+1;
      storage.transactionSync(()=>{
        const [row]=sql.exec(`INSERT INTO visitors(profile,label,firstSeen,lastSeen,sessions,played)
          VALUES(?,?,?,?,1,0) ON CONFLICT(profile) DO UPDATE SET label=excluded.label,
          lastSeen=excluded.lastSeen,sessions=visitors.sessions+1 RETURNING sessions`,
          state.profile,label,now,now).toArray();
        sql.exec(`INSERT INTO attendance(id,since,players,sessions,peak,peakAt) VALUES(1,?,1,1,?,?)
          ON CONFLICT(id) DO UPDATE SET players=players+?, sessions=sessions+1,
          peakAt=CASE WHEN excluded.peak>peak THEN excluded.peakAt ELSE peakAt END,
          peak=MAX(peak,excluded.peak)`,now,count,now,Number(row.sessions===1));
        sql.exec(`INSERT INTO daily_sessions(day,sessions) VALUES(?,1)
          ON CONFLICT(day) DO UPDATE SET sessions=sessions+1`,Math.floor(now/dayMs));
      });
    }
    state.counted=true;
    return live.size===0;
  }

  // lastSeen marks the end of the time already added to played. Reading
  // the unfinished interval in memory keeps refreshes from adding it twice.
  function settle(profiles,now){
    if(!profiles.size)return;
    storage.transactionSync(()=>{
      let total=0;
      for(const profile of profiles){
        const [row]=sql.exec('SELECT lastSeen FROM visitors WHERE profile=?',profile).toArray();
        if(!row||row.lastSeen>=now)continue;
        const elapsed=now-row.lastSeen;
        total+=elapsed;
        sql.exec('UPDATE visitors SET lastSeen=?,played=played+? WHERE profile=?',now,elapsed,profile);
      }
      if(total)sql.exec('UPDATE attendance SET played=played+? WHERE id=1',total);
    });
  }

  // The caller removes this socket from states before notifying history.
  function leave(state,now){
    if(!state.counted)return;
    state.counted=false;
    if(!active().has(state.profile))settle(new Set([state.profile]),now);
  }

  function checkpoint(now){
    const live=active();
    settle(live,now);
    return live.size>0;
  }

  function report(now,{page=1,search='',online=false}={}){
    const profiles=[...active()];
    // There are at most 20 sockets. Only placeholder counts, never values,
    // are interpolated. Storage identifiers never leave this module.
    const present=profiles.length?'profile IN ('+profiles.map(()=>'?').join(',')+')':'0';
    const [summary]=sql.exec(`SELECT since,players,sessions,played,peak,peakAt FROM attendance WHERE id=1`).toArray();
    const totals=summary??{since:null,players:0,sessions:0,played:0,peak:0,peakAt:null};
    if(profiles.length){
      const [pending]=sql.exec(`SELECT SUM(MAX(0,?-lastSeen)) AS elapsed FROM visitors WHERE ${present}`,now,...profiles).toArray();
      totals.played+=pending.elapsed??0;
    }
    // Fetch at most one room of live rows by key. Recent offline players
    // then come straight from the index without sorting every past visitor.
    const columns='number,label,firstSeen,lastSeen,sessions,played';
    const recent=' ORDER BY lastSeen DESC,number DESC';
    const filter=search?' AND instr(lower(label),lower(?))>0':'';
    const terms=search?[search]:[];
    const live=profiles.length?sql.exec(`SELECT ${columns} FROM visitors WHERE ${present}${filter}${recent}`,
      ...profiles,...terms).toArray():[];
    const matches=online?live.length:search?
      sql.exec('SELECT COUNT(*) AS n FROM visitors WHERE 1'+filter,...terms).toArray()[0].n:totals.players;
    const pages=Math.max(1,Math.ceil(matches/pageSize));
    page=Math.min(page,pages);
    const offset=(page-1)*pageSize;
    const players=live.slice(offset,offset+pageSize).map(row=>({
      ...row,online:true,lastSeen:now,played:row.played+Math.max(0,now-row.lastSeen)
    }));
    if(!online&&players.length<pageSize&&matches>live.length){
      const offline=sql.exec(`SELECT ${columns} FROM visitors WHERE NOT (${present})${filter}${recent} LIMIT ? OFFSET ?`,
        ...profiles,...terms,pageSize-players.length,Math.max(0,offset-live.length)).toArray();
      players.push(...offline.map(row=>({...row,online:false})));
    }
    const today=Math.floor(now/dayMs);
    const daily=sql.exec('SELECT day,sessions FROM daily_sessions WHERE day BETWEEN ? AND ?',
      today-chartDays+1,today).toArray();
    const days=Array.from({length:chartDays},(_,i)=>{
      const day=today-chartDays+1+i;
      return {date:day*dayMs,sessions:daily.find(row=>row.day===day)?.sessions??0};
    });
    return {now,totals:{...totals,online:profiles.length},days,players,page,pages,matches};
  }

  return {join,leave,checkpoint,report};
}
