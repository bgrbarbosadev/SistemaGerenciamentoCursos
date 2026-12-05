export const TAMANHO_MAXIMO = 1024 ** 3;
export const NOME = /^backup-\d{8}-\d{6}\.bin$/;
/** O que um backup pode gravar no armazenamento: anexos e assinaturas, nada mais. */
export const CHAVE_NO_BACKUP = /^([0-9a-f-]{36}|assinaturas\/(coordenacao|pastor)\.(png|jpg))$/;
