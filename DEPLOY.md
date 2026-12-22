# Deploy (GitHub Actions → GHCR → ເຊີບເວີໃນວົງແລນ ເຄື່ອງດຽວກັບ SACDMS / Lottery / Lottery Online)

ໃຊ້ວິທີດຽວກັບ SACDMS, Lottery ແລະ Lottery Online: ເຊີບເວີຢູ່ໃນວົງແລນ **ບໍ່ມີ public IP** — GitHub ເຂົ້າໄປຫາເຊີບເວີບໍ່ໄດ້ ຈຶ່ງຕິດຕັ້ງ
**GitHub Actions self-hosted runner** ໄວ້ເທິງເຊີບເວີ ແລ້ວ runner ຕໍ່ "ອອກ" ໄປທີ່ GitHub ເພື່ອຮັບງານ deploy ເອງ.

runner ແຕ່ລະຕົວຜູກໄດ້ repo ດຽວ ຈຶ່ງຕິດຕັ້ງ **runner ແຍກ** ສຳລັບ repo ນີ້ໂດຍບໍ່ຊົນກັບລະບົບເດີມ:

| | SACDMS (ມີຢູ່ແລ້ວ) | Lottery (ມີຢູ່ແລ້ວ) | Lottery Online (ມີຢູ່ແລ້ວ) | Souksamai Store (ຕົວນີ້) |
| --- | --- | --- | --- | --- |
| ໂຟລເດີ deploy | `/opt/sacdms` | `/opt/lottery` | `/opt/lottery-online` | **`/opt/soukstore`** |
| runner | `/opt/actions-runner` · label `sacdms` | `/opt/actions-runner-lottery` · label `lottery` | `/opt/actions-runner-lottery-online` · label `lottery-online` | **`/opt/actions-runner-soukstore` · label `soukstore`** |
| user | `sacdms` | `lottery` | `lottery-online` | **`soukstore`** |
| ພອດ | 3001 (ແອັບ) · 9980 · 5555 | 3002 (ແອັບ) · 5556 (Studio) | 3020 (ແອັບ) · 5557 (Studio) | **3021** (ແອັບ) · **5558** (Prisma Studio) |
| container / volume / network | `sacdms-*` | `lottery-*` | `lottery-online-*` | **`soukstore-*`** |
| URL ຜ່ານໂດເມນ | `https://task-report.sdplao.com/...` | `https://task-report.sdplao.com/lty/` | `https://task-report.sdplao.com/lty-online/` | **`https://task-report.sdplao.com/soukstore/`** |

Docker ຕົວດຽວກັນ ແຕ່ບໍ່ມີຫຍັງໃຊ້ຮ່ວມກັນ — deploy / restart / ລຶບ ຝັ່ງໜຶ່ງບໍ່ກະທົບອີກຝັ່ງ.

ທຸກຄັ້ງທີ່ push ຂຶ້ນ `main` workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ຈະ:

1. **test** (ເທິງ GitHub) — `bun run typecheck` + `bun test`
2. **build** (ເທິງ GitHub) — build image ແລ້ວ push ໄປ GHCR (tag `latest` ແລະ `sha-xxxxxxx`)
   - `ghcr.io/khamta/wholesale-retailsalessystem` ຈາກ [`Dockerfile`](Dockerfile) — ໃຊ້ກັບ app / migrate / studio
3. **deploy** (ເທິງເຊີບເວີ ຜ່ານ runner) — ຄັດລອກ `docker-compose.prod.yml`, `docker/Caddyfile` ໄປທີ່ `/opt/soukstore`
   ແລ້ວ `docker compose pull && up -d` ດ້ວຍ image ຂອງ commit ນັ້ນ (migrate ກຽມຖານຂໍ້ມູນກ່ອນເວັບເລີ່ມ) ລໍຈົນແອັບຕອບທີ່ `/soukstore/login`

Pull request ລັນແຄ່ test + build (ບໍ່ push, ບໍ່ deploy) — ກົດ deploy ດ້ວຍມືໄດ້ທີ່ Actions → Build & Deploy → Run workflow.

## ຕັ້ງຄ່າຄັ້ງດຽວ

1. **ເອົາ token ຂອງ runner:** GitHub → repo `khamta/Wholesale-RetailSalesSystem` → Settings → Actions → Runners → **New self-hosted runner** → Linux
   ຄັດລອກຄ່າຫຼັງ `--token` ຈາກແຖວ `./config.sh ...` (ໃຊ້ໄດ້ພາຍໃນ 1 ຊົ່ວໂມງ)
2. **ຄັດລອກ [`docker/setup-server.sh`](docker/setup-server.sh) ຂຶ້ນເຊີບເວີ** (repo ເປັນ private — ໃຊ້ scp) ແລ້ວລັນ:

   ```bash
   scp docker/setup-server.sh <user>@<IP ເຊີບເວີ>:/tmp/     # ຈາກເຄື່ອງນີ້
   sudo bash /tmp/setup-server.sh --token <TOKEN>          # ເທິງເຊີບເວີ
   ```

   ສະຄຣິບຈະ: ຂ້າມການຕິດຕັ້ງ Docker (ມີຢູ່ແລ້ວ) → ກວດວ່າພອດ 3021/5558 ວ່າງ → ສ້າງ user `soukstore`
   → ສ້າງ `/opt/soukstore/.env` ພ້ອມສຸ່ມລະຫັດຜ່ານ DB / AUTH_SECRET → ຕິດຕັ້ງ runner ເປັນ service (ເປີດເອງຫຼັງ reboot)
   → ເປີດພອດໃນ ufw (ຖ້າໃຊ້) — ລັນຊ້ຳໄດ້ ບໍ່ຂຽນທັບ `.env` ເດີມ
3. **deploy ຄັ້ງແລກ:** GitHub → Actions → Build & Deploy → **Run workflow** (ຫຼື push ຂຶ້ນ `main`)
4. **ຍ້າຍຂໍ້ມູນຈາກເຄື່ອງນີ້** (ຖ້າຕ້ອງການ) — ເບິ່ງຫົວຂໍ້ຖັດໄປ ບໍ່ຍ້າຍ = ເລີ່ມຖານຂໍ້ມູນພ້ອມຂໍ້ມູນຕົວຢ່າງ + ບັນຊີແລກຈາກ `prisma/seed.ts`

ສຳເລັດແລ້ວ — ເຄື່ອງໃນວົງແລນເຂົ້າ `http://<IP ຂອງເຊີບເວີ>:3021/soukstore` ແລະ ຫຼັງຈາກນີ້ແຄ່ push ຂຶ້ນ `main` ກໍ deploy ເອງ.

ບໍ່ຕ້ອງຕັ້ງ secret ໃນ GitHub (ໃຊ້ `GITHUB_TOKEN` ຂອງ workflow) ຕັ້ງ **Variables** ໄດ້ຖ້າຕ້ອງການ (Settings → Secrets and variables → Actions):
`NEXT_PUBLIC_APP_URL` (ຄ່າເລີ່ມຕົ້ນ `https://task-report.sdplao.com/soukstore`), `NEXT_PUBLIC_APP_NAME`, `DEPLOY_PATH` (ຖ້າໃຊ້ `--dir` ອື່ນ).

## ຍ້າຍຂໍ້ມູນຈາກເຄື່ອງນີ້ໄປເຊີບເວີ

ເຮັດຫຼັງ deploy ຄັ້ງແລກສຳເລັດ (ຖານຂໍ້ມູນເທິງເຊີບເວີຖືກສ້າງແລ້ວ) — ຂໍ້ມູນເທິງເຊີບເວີຈະຖືກ **ແທນທີ່ທັງໝົດ**.

ເທິງເຄື່ອງນີ້ (PowerShell) — dump ໃນຕົວ container ແລ້ວ `docker cp` ອອກມາ (redirect `>` ຂອງ PowerShell ເຮັດໄຟລ໌ເສຍ):

```powershell
docker exec souksamai-postgres sh -c "pg_dump -U postgres --no-owner --no-acl souksamai_store | gzip > /tmp/soukstore.sql.gz"
docker cp souksamai-postgres:/tmp/soukstore.sql.gz .
scp soukstore.sql.gz <user>@<IP ເຊີບເວີ>:/tmp/
```

ເທິງເຊີບເວີ:

```bash
cd /opt/soukstore
C="sudo -u soukstore docker compose -f docker-compose.prod.yml"
$C stop app studio
$C exec -T db psql -U soukstore -d postgres -c "DROP DATABASE soukstore WITH (FORCE);" -c "CREATE DATABASE soukstore;"
gunzip -c /tmp/soukstore.sql.gz | $C exec -T db psql -q -U soukstore -d soukstore -v ON_ERROR_STOP=1
$C up -d
rm /tmp/soukstore.sql.gz
```

## ໂຄງສ້າງເທິງເຊີບເວີ

```
caddy :3021 ──► app:3000          APP_SITE http://:3021 (ທຸກ host)
      :5558 └─► studio:5555       Prisma Studio — basic auth (STUDIO_USER / STUDIO_PASSWORD ໃນ .env) ວົງແລນເທົ່ານັ້ນ
migrate (ລັນແລ້ວຈົບ) ──► db       prisma db push · ຂໍ້ມູນຕັ້ງຕົ້ນ/ບັນຊີແລກຈາກ prisma/seed.ts
app ──► db:5432                   (ທັງໝົດຢູ່ໃນ network soukstore-net)
runner (service) ──ອອກ──► github.com
```

ຂໍ້ມູນຢູ່ທີ່: volume `soukstore-pgdata` (ຖານຂໍ້ມູນ)

## ເຂົ້າຜ່ານໂດເມນ (HTTPS)

ເໝືອນ SACDMS, Lottery ແລະ Lottery Online: ໃຫ້ເຊີບເວີທີ່ມີໂດເມນ/ໃບຮັບຮອງເຮັດ HTTPS ແລ້ວສົ່ງຕໍ່ມາທີ່ `http://<IP>:3021` (ຖ້າຢູ່ຄົນລະວົງ ຕ້ອງ port-forward
ພອດໃໝ່ທີ່ router ດ້ວຍ ເຊັ່ນ `30014 → 3021` ຕໍ່ຈາກ `30011 → 3001` ຂອງ SACDMS, `30012 → 3002` ຂອງ Lottery ແລະ `30013 → 3020` ຂອງ Lottery Online)
ແລ້ວຕັ້ງ `TRUSTED_PROXIES="<IP ຂອງເຊີບເວີນັ້ນ>"` ໃນ `/opt/soukstore/.env`
ແລະ GitHub variable `NEXT_PUBLIC_APP_URL` ເປັນ `https://task-report.sdplao.com/soukstore`.

ແອັບນີ້ຕັ້ງ `basePath: "/soukstore"` ([`src/config/base-path.ts`](src/config/base-path.ts)) ເພື່ອລັນໃຕ້ path `/soukstore/` ເທິງໂດເມນດຽວກັບລະບົບອື່ນ
(ເຂົ້າທີ່ `https://task-report.sdplao.com/soukstore/` — ເຂົ້າທີ່ຮາກ `/` ເທິງພອດ 3021 ໂດຍຕົງກໍຈະ redirect ໄປ `/soukstore` ໃຫ້ເອງ).

ຕົວຢ່າງ IIS URL Rewrite (ສົ່ງຕໍ່ `/soukstore/*` ໄປທີ່ເຊີບເວີໂດຍຄົງ prefix `/soukstore/` ໄວ້):

```xml
<rule name="SoukstoreSlash" stopProcessing="true">
  <match url="^soukstore$" />
  <action type="Redirect" url="/soukstore/" redirectType="Permanent" />
</rule>
<rule name="Soukstore" stopProcessing="true">
  <match url="^soukstore/(.*)" />
  <serverVariables>
    <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
    <set name="HTTP_X_FORWARDED_PROTO" value="https" />
  </serverVariables>
  <action type="Rewrite" url="http://202.137.134.89:30014/soukstore/{R:1}" />
</rule>
```

## ງານປະຈຳ

```bash
cd /opt/soukstore
C="sudo -u soukstore docker compose -f docker-compose.prod.yml"
$C ps
$C logs -f app
systemctl status 'actions.runner.khamta-Wholesale-RetailSalesSystem.*'

# rollback: Actions → ເລືອກ run ຂອງ commit ທີ່ຕ້ອງການ → Re-run jobs

# ອັບເດດ Caddy / Postgres ເປັນຄັ້ງຄາວ (deploy ດຶງສະເພາະ image ຂອງເຮົາ)
$C pull caddy db && $C up -d caddy db
# postgres: ອັບເດດສະເພາະ minor (17.x) ຕາມ tag 17-alpine — ຫ້າມປ່ຽນ major ໂດຍບໍ່ dump/restore

# backup
$C exec -T db pg_dump -U soukstore soukstore | gzip > soukstore-$(date +%F).sql.gz
```

## ຂໍ້ຄວນຮູ້

- ໃນວົງແລນໃຊ້ **HTTP ທຳມະດາ** — ບໍ່ເຂົ້າລະຫັດ ເໝາະກັບເຄືອຂ່າຍພາຍໃນທີ່ໄວ້ໃຈໄດ້
- self-hosted runner ລັນໂຄ້ດຈາກ workflow ຂອງ repo ນີ້ເທິງເຊີບເວີ — **ປອດໄພເພາະ repo ເປັນ private**
  ຫ້າມປ່ຽນ repo ເປັນ public ຂະນະທີ່ runner ຍັງຜູກຢູ່ (PR ຈາກ fork ຈະສັ່ງງານເທິງເຊີບເວີໄດ້)
- user `soukstore` ຢູ່ໃນກຸ່ມ `docker` = ມີສິດເທົ່າ root ເທິງເຄື່ອງ (ເໝືອນ user `sacdms`, `lottery` ແລະ `lottery-online`)
