-- Limpia GTIDs locales de inicializacion y configura la replicacion GTID contra mysql-primary
RESET MASTER;

CHANGE REPLICATION SOURCE TO
  SOURCE_HOST='mysql-primary',
  SOURCE_PORT=3306,
  SOURCE_USER='replicator',
  SOURCE_PASSWORD='rep_secret',
  SOURCE_AUTO_POSITION=1,
  GET_SOURCE_PUBLIC_KEY=1;

-- Activa modo solo lectura persistente para el arranque definitivo del servidor
SET PERSIST read_only = ON;
SET PERSIST super_read_only = ON;
