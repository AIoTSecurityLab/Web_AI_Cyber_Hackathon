#!/usr/bin/env bash
# ติดตั้งและเปิดเว็บทั้งชุดด้วย Docker บน Kali, Ubuntu และ Debian
#   bash install.sh
# รันซ้ำได้: ไม่เขียนทับรหัสใน .env.server และไม่ลบข้อมูลในฐานข้อมูล
set -Eeuo pipefail
export LC_ALL=C.UTF-8

ENV_FILE=.env.server
VOLUME=hackathon-server_pgdata18
MIN_PASSWORD=12
NODE_IMAGE=node:24-alpine

if [ -t 1 ]; then B=$'\e[1m' G=$'\e[32m' Y=$'\e[33m' R=$'\e[31m' N=$'\e[0m'; else B='' G='' Y='' R='' N=''; fi
step() { printf '\n%s== %s%s\n' "$B" "$1" "$N"; }
ok()   { printf '  %s✓%s %s\n' "$G" "$N" "$1"; }
warn() { printf '  %s!%s %s\n' "$Y" "$N" "$1"; }
die()  { printf '\n  %s✗ %s%s\n' "$R" "$1" "$N" >&2; shift; for line in "$@"; do printf '    %s\n' "$line" >&2; done; exit 1; }
trap 'die "สคริปต์หยุดที่บรรทัด $LINENO" "ดูข้อความด้านบน แก้แล้วรันใหม่ได้ ข้อมูลเดิมไม่ถูกลบ"' ERR

# ask "คำถาม" y|n  ตัวหลังคือคำตอบเมื่อกด Enter เฉยๆ
ask() {
  local hint reply
  [ "$2" = y ] && hint="Y/n" || hint="y/N"
  while true; do
    read -r -p "  $1 [$hint] " reply || die "ไม่ได้รับคำตอบ"
    case "${reply:-$2}" in [yY]*) return 0 ;; [nN]*) return 1 ;; esac
  done
}

env_get() { sed -n "s/^$1=//p" "$ENV_FILE" | head -n 1; }

# แก้ค่าในไฟล์โดยไม่ส่งรหัสผ่านไปเป็น argument ของโปรแกรมอื่น
env_set() {
  local line text='' found=''
  while IFS= read -r line || [ -n "$line" ]; do
    if [[ "$line" == "$1="* ]]; then line="$1=$2"; found=1; fi
    text+="$line"$'\n'
  done < "$ENV_FILE"
  [ -n "$found" ] || text+="$1=$2"$'\n'
  printf '%s' "$text" > "$ENV_FILE"
}

compose() { "${DOCKER[@]}" compose -f compose.server.yml --env-file "$ENV_FILE" "$@"; }

cd "$(dirname "${BASH_SOURCE[0]}")"
[ -f compose.server.yml ] || { trap - ERR; die "ไม่พบ compose.server.yml" "ต้องรันสคริปต์นี้ในโฟลเดอร์โปรเจกต์"; }
[ -t 0 ] || die "ต้องรันใน Terminal เพราะมีคำถามให้ตอบ" "พิมพ์: bash install.sh"
if [ "$EUID" -eq 0 ]; then
  [ -z "${SUDO_USER:-}" ] || die "ไม่ต้องใส่ sudo นำหน้า" "พิมพ์: bash install.sh  (สคริปต์จะขอรหัสผ่านเองเมื่อจำเป็น)"
  SUDO=()
else
  command -v sudo >/dev/null || die "ไม่มีคำสั่ง sudo ในเครื่องนี้"
  SUDO=(sudo)
fi

# หน้าจอที่ไม่มีฟอนต์ไทยจะเห็นเป็นสี่เหลี่ยม จึงถามเป็นภาษาอังกฤษ
if [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ] && command -v fc-list >/dev/null && [ -z "$(fc-list :lang=th 2>/dev/null)" ]; then
  echo "  No Thai font found. This script and the website are in Thai."
  if ask "Install a Thai font (fonts-tlwg-loma-otf)?" y; then
    "${SUDO[@]}" apt-get update && "${SUDO[@]}" apt-get install -y fonts-tlwg-loma-otf
    echo "  Done. Close this terminal, open a new one, then run: bash install.sh"
    exit 0
  fi
fi

# ---------------------------------------------------------------- 1
step "1/6 เช็กเครื่อง"
problems=()

# shellcheck source=/dev/null
. /etc/os-release
case "${ID:-}" in
  kali)   DOCKER_REPO=debian; CODENAME=trixie ;; # Kali ไม่มีชุดของตัวเอง ใช้ของ Debian ตัวนิ่งล่าสุดตามคู่มือ Kali
  debian) DOCKER_REPO=debian; CODENAME=${VERSION_CODENAME:-} ;;
  ubuntu) DOCKER_REPO=ubuntu; CODENAME=${VERSION_CODENAME:-} ;;
  *) die "ยังไม่รองรับ ${PRETTY_NAME:-ระบบนี้}" "สคริปต์นี้ใช้ได้กับ Kali, Ubuntu และ Debian" ;;
esac
ok "ระบบ: ${PRETTY_NAME}"

ARCH=$(dpkg --print-architecture)
case "$ARCH" in amd64 | arm64) ok "CPU: $ARCH" ;; *) problems+=("CPU แบบ $ARCH ไม่รองรับ ต้องเป็น 64 บิต (amd64 หรือ arm64)") ;; esac

ram=$(awk '/^MemTotal/ {print int($2 / 1024)}' /proc/meminfo)
if [ "$ram" -lt 1700 ]; then problems+=("RAM มี ${ram} MB ต้องมีอย่างน้อย 2 GB (แนะนำ 4 GB) ถ้าเป็น VMware: ปิดเครื่อง > Settings > Memory")
elif [ "$ram" -lt 3500 ]; then warn "RAM: ${ram} MB ใช้ได้ แต่แนะนำ 4 GB ขั้นสร้างเว็บอาจช้า"
else ok "RAM: ${ram} MB"; fi

HAS_DOCKER=''
DOCKER=("${SUDO[@]}" docker)
if command -v docker >/dev/null; then
  if [[ "$(docker --version 2>/dev/null)" == *[Pp]odman* ]]; then die "คำสั่ง docker ในเครื่องนี้คือ Podman" "ถอนแพ็กเกจ podman-docker ก่อน แล้วรันใหม่"; fi
  HAS_DOCKER=1
  # ใช้ sudo เฉพาะเมื่อจำเป็น
  if docker info >/dev/null 2>&1; then DOCKER=(docker); fi
fi

BUILT=''
if [ -n "$HAS_DOCKER" ] && "${DOCKER[@]}" image inspect hackathon-web >/dev/null 2>&1; then BUILT=1; fi
[ -n "$BUILT" ] && need=3 || need=10
free=$(df -Pk /var/lib | awk 'NR==2 {print int($4 / 1048576)}')
if [ "$free" -lt "$need" ]; then problems+=("ที่ว่างเหลือ ${free} GB ต้องมีอย่างน้อย ${need} GB"); else ok "ที่ว่าง: ${free} GB"; fi

fetcher=''
command -v curl >/dev/null && fetcher=1
if [ -n "$fetcher" ]; then
  hosts=(https://registry-1.docker.io/v2/ https://registry.npmjs.org/ https://challenges.cloudflare.com/)
  [ -n "$HAS_DOCKER" ] || hosts+=(https://download.docker.com/)
  blocked=()
  for url in "${hosts[@]}"; do curl -s -o /dev/null --connect-timeout 10 --max-time 20 "$url" || blocked+=("$(cut -d/ -f3 <<<"$url")"); done
  if [ ${#blocked[@]} -gt 0 ]; then problems+=("ต่อไปที่ ${blocked[*]} ไม่ได้ เช็กอินเทอร์เน็ต เวลาเครื่อง หรือไฟร์วอลล์"); else ok "อินเทอร์เน็ต: ต่อได้"; fi

  # VM ที่พักเครื่องไว้มักเวลาเพี้ยน ทำให้ apt และช่วงวันรับสมัครผิด
  # ปลายทางอาจไม่ส่งเวลามา จึงเช็กเฉพาะเมื่อได้ค่า
  seen=$(curl -sI --max-time 15 https://registry.npmjs.org/ | tr -d '\r' | sed -n 's/^[Dd]ate: //p' | head -n 1 || true)
  if [ -n "$seen" ] && there=$(date -d "$seen" +%s 2>/dev/null); then
    drift=$(($(date +%s) - there))
    if [ "${drift#-}" -gt 300 ]; then problems+=("เวลาเครื่องผิดไป $((${drift#-} / 60)) นาที แก้ด้วย: sudo timedatectl set-ntp true"); fi
  fi
fi

if [ ${#problems[@]} -gt 0 ]; then die "ยังติดตั้งไม่ได้ แก้ก่อนแล้วรันใหม่ (ยังไม่ได้ติดตั้งอะไร)" "${problems[@]/#/- }"; fi

web_port=3000 admin_port=4000
if [ -f "$ENV_FILE" ]; then
  web_port=$(env_get WEB_PORT); web_port=${web_port:-3000}
  admin_port=$(env_get ADMIN_PORT); admin_port=${admin_port:-4000}
fi

busy() { [ -n "$(ss -Hltn "sport = :$1" 2>/dev/null)" ]; }

# พอร์ตที่เว็บของเราเปิดอยู่เองไม่นับว่าชน  (พอร์ต, service)
mine() {
  [ -n "$HAS_DOCKER" ] && [ -n "$("${DOCKER[@]}" ps -q --filter label=com.docker.compose.project=hackathon-server \
    --filter "label=com.docker.compose.service=$2" --filter "publish=$1" 2>/dev/null)" ]
}

owner_of() {
  local name=''
  [ -z "$HAS_DOCKER" ] || name=$("${DOCKER[@]}" ps --filter "publish=$1" --format '{{.Names}}' 2>/dev/null | head -n 1 || true)
  if [ -n "$name" ]; then echo "Docker container ชื่อ $name"; return; fi
  name=$("${SUDO[@]}" ss -Hltnp "sport = :$1" 2>/dev/null | sed -n 's/.*users:(("\([^"]*\)",pid=\([0-9]*\).*/\1 (pid \2)/p' | head -n 1 || true)
  echo "${name:-โปรแกรมอื่น}"
}

# ถ้าพอร์ตมีคนใช้ เสนอพอร์ตว่างตัวถัดไป ผลอยู่ในตัวแปร PORT  (ชื่อ, service, พอร์ต, พอร์ตที่อีกตัวจองไว้)
pick_port() {
  local p=$3
  PORT=$p
  if [ "$p" != "$4" ] && { mine "$p" "$2" || ! busy "$p"; }; then ok "พอร์ต$1 $p: ใช้ได้"; return; fi
  if [ "$p" = "$4" ]; then warn "พอร์ต$1 $p ซ้ำกับพอร์ตเว็บ"; else warn "พอร์ต$1 $p มี $(owner_of "$p") ใช้อยู่"; fi
  # 4045 เป็นพอร์ตที่เบราว์เซอร์ไม่ยอมเปิด
  while p=$((p + 1)); [ "$p" = "$4" ] || [ "$p" = 4045 ] || busy "$p"; do :; done
  ask "ใช้พอร์ต $p แทนไหม (โปรแกรมเดิมไม่ถูกปิด)" y ||
    die "ยังติดตั้งไม่ได้ เพราะพอร์ต $PORT ไม่ว่าง" "ปิดโปรแกรมที่ใช้พอร์ตนี้ แล้วรันใหม่"
  PORT=$p
}

pick_port "เว็บ" web "$web_port" ""
if [ "$PORT" != "$web_port" ] && [ -f "$ENV_FILE" ]; then warn "ถ้ามี reverse proxy ต้องแก้ให้ชี้มาที่พอร์ต $PORT"; fi
web_port=$PORT
pick_port "แอดมิน" admin "$admin_port" "$web_port"
admin_port=$PORT

# ---------------------------------------------------------------- 2
step "2/6 Docker"
apt_stop() { die "ติดตั้ง Docker ไม่สำเร็จ" "ดูข้อความจาก apt ด้านบน สคริปต์ไม่ได้ถอนโปรแกรมเดิมในเครื่อง" "$@"; }
if [ -z "$HAS_DOCKER" ]; then
  echo "  ยังไม่มี Docker จะติดตั้งจาก download.docker.com (ชุด $DOCKER_REPO $CODENAME)"
  ask "ติดตั้ง Docker ตอนนี้ไหม" y || die "ต้องมี Docker จึงจะทำต่อได้"
  "${SUDO[@]}" apt-get update || apt_stop
  "${SUDO[@]}" apt-get install -y --no-remove ca-certificates curl || apt_stop
  "${SUDO[@]}" install -m 0755 -d /etc/apt/keyrings
  "${SUDO[@]}" curl -fsSL "https://download.docker.com/linux/$DOCKER_REPO/gpg" -o /etc/apt/keyrings/docker.asc || apt_stop
  "${SUDO[@]}" chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$ARCH signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$DOCKER_REPO $CODENAME stable" |
    "${SUDO[@]}" tee /etc/apt/sources.list.d/docker.list >/dev/null
  "${SUDO[@]}" apt-get update || apt_stop
  # --no-remove: ถ้าต้องถอนแพ็กเกจเดิมถึงจะลงได้ ให้หยุด ไม่ฝืน
  "${SUDO[@]}" apt-get install -y --no-remove docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin ||
    apt_stop "บน Kali ลองทางเลือกนี้: sudo apt install docker.io docker-compose docker-buildx แล้วรันสคริปต์ใหม่"
fi

"${DOCKER[@]}" info >/dev/null 2>&1 || "${SUDO[@]}" systemctl enable --now docker || true
for _ in $(seq 15); do "${DOCKER[@]}" info >/dev/null 2>&1 && break; sleep 2; done
"${DOCKER[@]}" info >/dev/null 2>&1 || die "Docker ยังไม่ทำงาน" "ดูสาเหตุ: sudo systemctl status docker"
if command -v systemctl >/dev/null; then "${SUDO[@]}" systemctl enable docker >/dev/null 2>&1 || warn "ตั้งให้ Docker เริ่มพร้อมเครื่องไม่ได้ หลังรีบูตต้องเปิดเอง"; fi

for plugin in compose buildx; do
  "${DOCKER[@]}" "$plugin" version >/dev/null 2>&1 && continue
  die "มี Docker แล้ว แต่ไม่มี docker $plugin" "ลงเพิ่มก่อนแล้วรันใหม่ ชื่อแพ็กเกจขึ้นกับว่าลง Docker มาแบบไหน" \
    "- ลงจาก Docker เอง:  sudo apt install docker-$plugin-plugin" \
    "- ลงแบบ docker.io บน Kali/Debian:  sudo apt install docker-$plugin" \
    "- ลงแบบ docker.io บน Ubuntu:  sudo apt install docker-compose-v2 docker-buildx"
done
ok "$("${DOCKER[@]}" --version)"
ok "Docker Compose $("${DOCKER[@]}" compose version --short)"

# ---------------------------------------------------------------- 3
step "3/6 ตั้งค่า"
opens=$(sed -n 's/.*opensAt: "\([^"]*\)".*/\1/p' content/schedule.js)
before_open=''
if [ "$(date +%s)" -lt "$(date -d "$opens" +%s)" ]; then before_open=1; fi

if [ -f "$ENV_FILE" ] && grep -q '^DB_SUPERUSER_PASSWORD=.' "$ENV_FILE"; then
  ok "ใช้ค่าเดิมใน $ENV_FILE"
else
  # มีฐานข้อมูลเดิมแต่ไม่มีไฟล์รหัส ถ้าสุ่มใหม่ รหัสจะไม่ตรงกัน
  if "${DOCKER[@]}" volume inspect "$VOLUME" >/dev/null 2>&1; then
    die "พบฐานข้อมูลเดิม แต่ไม่พบรหัสใน $ENV_FILE" "เอาไฟล์ $ENV_FILE เดิมมาวางในโฟลเดอร์นี้ แล้วรันใหม่" \
      "ถ้าเป็นข้อมูลทดลองและไม่ต้องการแล้ว ลบเองด้วยคำสั่งนี้ (กู้คืนไม่ได้):" "sudo docker rm -f \$(sudo docker ps -aq --filter label=com.docker.compose.project=hackathon-server)" "sudo docker volume rm $VOLUME"
  fi
  "${DOCKER[@]}" run --rm -v "$PWD:/app" -w /app "$NODE_IMAGE" node scripts/setup-env.js --server >/dev/null
  ok "สร้าง $ENV_FILE และสุ่มรหัสฐานข้อมูลแล้ว"

  if [ -n "$before_open" ] && ask "เปิดโหมดทดลอง เพื่อลองสมัครก่อนวันเปิดรับไหม" y; then env_set REGISTRATION_TEST true; fi
  echo "  ปกติเปิดเว็บได้จากในเครื่องนี้เท่านั้น"
  if ask "ให้เครื่องอื่นในวงเดียวกันเปิดเว็บได้ด้วยไหม เช่น Windows ที่รัน VMware (หน้าแอดมินไม่เปิดให้)" n; then env_set WEB_BIND 0.0.0.0; fi
fi

if [[ "$(env_get ADMIN_PASSWORD)" =~ ^(\'\'|\"\")?$ ]]; then
  echo "  ตั้งรหัสหน้าแอดมิน อย่างน้อย $MIN_PASSWORD ตัว ห้ามมีเครื่องหมาย ' และ \\ (พิมพ์แล้วจะไม่แสดงบนจอ)"
  while true; do
    read -r -s -p "  รหัส: " password || die "ไม่ได้รับรหัส"; echo
    if [ ${#password} -lt $MIN_PASSWORD ]; then warn "สั้นไป มี ${#password} ตัว ต้องมีอย่างน้อย $MIN_PASSWORD"; continue; fi
    if [[ "$password" == *[\'\\]* || "$password" == *[[:cntrl:]]* ]]; then warn "มีเครื่องหมายที่ใช้ไม่ได้"; continue; fi
    read -r -s -p "  พิมพ์อีกครั้ง: " again || die "ไม่ได้รับรหัส"; echo
    [ "$password" = "$again" ] && break
    warn "สองครั้งไม่ตรงกัน ลองใหม่"
  done
  env_set ADMIN_PASSWORD "'$password'"
  unset password again
  ok "ตั้งรหัสหน้าแอดมินแล้ว"
fi

env_set WEB_PORT "$web_port"
env_set ADMIN_PORT "$admin_port"

# ---------------------------------------------------------------- 4
step "4/6 สร้างและเปิดเว็บ"
echo "  ครั้งแรกใช้เวลาหลายนาที"
compose up -d --build || {
  echo; compose logs --no-color --tail 30 migrate db || true
  die "เปิดเว็บไม่สำเร็จ" "ดูข้อความด้านบน ถ้าพบคำว่า password authentication failed แปลว่า $ENV_FILE ไม่ตรงกับฐานข้อมูลเดิม"
}
compose up -d admin || die "เปิดหน้าแอดมินไม่สำเร็จ"

# ---------------------------------------------------------------- 5
step "5/6 ตรวจผล"
command -v curl >/dev/null || "${SUDO[@]}" apt-get install -y --no-remove curl
page() { curl -fsS --noproxy '*' --max-time 10 "$1" 2>/dev/null; }
wait_for() { # ชื่อ, service, url
  for _ in $(seq 45); do
    if page "$3" >/dev/null; then ok "$1: เปิดได้"; return 0; fi
    sleep 2
  done
  echo; compose logs --no-color --tail 30 "$2" || true
  die "$1 ไม่ตอบ" "ดู log ด้านบน"
}
wait_for "หน้าสมัคร" web "http://127.0.0.1:$web_port/register"
wait_for "หน้าแอดมิน" admin "http://127.0.0.1:$admin_port/login"

testing=$(env_get REGISTRATION_TEST)
html=$(page "http://127.0.0.1:$web_port/register")
if [[ "$html" == *'id="rf"'* ]]; then ok "ฟอร์มสมัคร: เปิดอยู่"; else warn "ฟอร์มสมัคร: ปิดอยู่ เพราะไม่อยู่ในช่วงรับสมัครและไม่ได้เปิดโหมดทดลอง"; fi
hostname_set=$(env_get TURNSTILE_HOSTNAME)
if [ -z "$before_open" ] && [ -z "$hostname_set" ]; then
  warn "ถึงวันเปิดรับแล้ว แต่ยังไม่ได้ตั้งคีย์ Turnstile จริง จะส่งใบสมัครไม่ได้ ดู DEPLOY.md"
fi

# ---------------------------------------------------------------- 6
step "6/6 เสร็จแล้ว"
echo "  เว็บ         http://localhost:$web_port"
echo "  หน้าสมัคร     http://localhost:$web_port/register"
if [ "$(env_get WEB_BIND)" = 0.0.0.0 ]; then
  address=$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -n 1)
  [ -z "$address" ] || echo "  จากเครื่องอื่น  http://$address:$web_port"
fi
echo "  หน้าแอดมิน    http://localhost:$admin_port  (เปิดได้เฉพาะในเครื่องนี้)"
c="${DOCKER[*]} compose -f compose.server.yml --env-file $ENV_FILE"
cat <<END

  ${B}คำสั่งที่ใช้ต่อ${N} (พิมพ์ในโฟลเดอร์นี้)
  หยุด (ข้อมูลยังอยู่)   $c --profile admin down
  เปิดใหม่ / อัปเดต     git pull แล้ว bash install.sh
  ดู log               $c logs web

  หลังรีบูต เว็บกลับมาเอง ส่วนหน้าแอดมินให้รัน bash install.sh อีกครั้ง
  เก็บไฟล์ $ENV_FILE ไว้ให้ดี ห้ามส่งให้คนอื่น
END
if [ "$testing" != true ] || [ -n "$hostname_set" ]; then
  echo "  ถ้าจะรับสมัครจริง ต้องตั้งคีย์ Turnstile, HTTPS และสำรองข้อมูลก่อน ดู DEPLOY.md"
else
  echo "  ตอนนี้เป็นโหมดทดลอง ใช้รับสมัครจริงยังไม่ได้ ดู DEPLOY.md"
fi
