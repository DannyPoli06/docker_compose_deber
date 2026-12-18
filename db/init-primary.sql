-- Crea el usuario de replicacion en el nodo primario sin registrarlo en el binlog
SET sql_log_bin = 0;

CREATE USER IF NOT EXISTS 'replicator'@'%' IDENTIFIED WITH mysql_native_password BY 'rep_secret';
GRANT REPLICATION SLAVE ON *.* TO 'replicator'@'%';
FLUSH PRIVILEGES;

SET sql_log_bin = 1;
