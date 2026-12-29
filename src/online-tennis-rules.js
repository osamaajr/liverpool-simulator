// The order matches pingPongTables. Keep map and rendering modules out of
// the Worker, which only needs the small set of valid court identifiers.
export const tableNames=['Blue table','Grey table','Roxby courtyard'];
export const inputInterval=1000/15;
export const keepAlive=2000;
export const stale=4*keepAlive;
export const serveLimit=20000;
