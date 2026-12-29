# Deploy no servidor JCB

Assunção: servidor Linux (Ubuntu 22.04+/Debian 12) com Docker Engine + Compose v2, 4 vCPU, 8 GB RAM, 80 GB disco, portas 80/443 abertas, DNS de `jcbrentacar.com`, `www`, `supabase.` e `studio.` apontados para o IP. Ajustar se o servidor for diferente.

## 1. Preparar o servidor (uma vez)

```bash
sudo apt update && sudo apt install -y ca-certificates curl git ufw
curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker $USER
sudo ufw allow 22 && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
docker network create jcb
```

## 2. Supabase self-hosted (uma vez)

```bash
git clone --depth 1 https://github.com/supabase/supabase /opt/supabase
cp -r /opt/supabase/docker /opt/jcb-supabase && cd /opt/jcb-supabase
cp .env.example .env
# Gerar segredos: POSTGRES_PASSWORD, JWT_SECRET (≥32 chars), ANON_KEY e SERVICE_ROLE_KEY
# (a partir do JWT_SECRET — ver https://supabase.com/docs/guides/self-hosting/docker#generate-api-keys),
# DASHBOARD_PASSWORD, SITE_URL=https://jcbrentacar.com, API_EXTERNAL_URL=https://supabase.jcbrentacar.com
# Ligar os serviços à rede partilhada: acrescentar em docker-compose.yml, a cada serviço, `networks: [jcb]`
# e no fim `networks: { jcb: { external: true } }`.
docker compose up -d
```

Extensões necessárias (`btree_gist`, `pg_cron`, `pg_net`, `pgcrypto`) já vêm na imagem `supabase/postgres`; `pg_cron` precisa de `shared_preload_libraries` (já configurado) e `cron.database_name = postgres`.

## 3. Aplicar migrações e seed

Antes de aplicar no servidor, o mesmo conjunto corre em local/CI com `scripts/db-local.sh reset && scripts/db-local.sh test` (Postgres 16 + shims de `supabase/test/00-shims-local.sql`). No Supabase real NÃO aplicar os shims. Acrescentar ao `.env` do Supabase self-hosted: `PGRST_DB_SCHEMAS=public,core,b2b,rfq,mart`.

```bash
cd /opt/jcb-rent-a-car            # clone deste repositório
for f in supabase/migrations/*.sql; do
  docker exec -i supabase-db psql -U postgres -d postgres -v ON_ERROR_STOP=1 < "$f"
done
docker exec -i supabase-db psql -U postgres -d postgres < supabase/seed/seed.sql
```

Alternativa com a CLI: `supabase db push --db-url "$DATABASE_URL"`.

## 4. Aplicação

```bash
cd /opt/jcb-rent-a-car
cp .env.example .env && nano .env     # chaves do passo 2 + integrações
cd deploy && docker compose up -d --build
docker compose logs -f app           # primeira vez: confirmar "Listening on 0.0.0.0:3000"
```

Atualizar: `git pull && docker compose up -d --build`.

## 5. Backups e monitorização

- Base de dados: `docker exec supabase-db pg_dump -U postgres -Fc postgres > /backups/jcb-$(date +%F).dump` em cron diário (03:00); guardar 30 dias + cópia fora do servidor (S3/Backblaze).
- Storage: volume `/opt/jcb-supabase/volumes/storage` incluído no mesmo backup.
- Uptime: healthcheck do compose + alerta externo (UptimeRobot ou equivalente) em `https://jcbrentacar.com`.
- Erros: Sentry (DSN em `.env`) — Tarefa 0 do backlog.
- Edge Functions: neste stack são _server functions_ do TanStack Start dentro do contentor `app`; o serviço `functions` do Supabase pode ficar desligado. Jobs agendados correm por `pg_cron` + `pg_net` a chamar endpoints internos de `app` (`http://app:3000/api/jobs/<nome>` com token `CRON_SECRET`).

## 6. Caso se opte pelo Supabase cloud

Só mudam as variáveis `VITE_SUPABASE_URL`, `*_KEY` e `DATABASE_URL`; o passo 2 desaparece e o `Caddyfile` perde os blocos `supabase.` e `studio.`.
