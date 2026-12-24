# สร้าง image 2 แบบ
#   web    ตัวเว็บ มีเฉพาะไฟล์ที่ต้องใช้รัน
#   tools  สร้างตาราง ดูรายชื่อ ส่งออก CSV (เปิดเฉพาะตอนสั่ง)
FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
ENV BUILD_STANDALONE=true
RUN npm run build

FROM deps AS tools
COPY drizzle.config.js ./
COPY db ./db
COPY drizzle ./drizzle
COPY lib ./lib
COPY content ./content
COPY scripts ./scripts
COPY admin ./admin
RUN mkdir exports && chown node:node exports
USER node
CMD ["npm", "run", "db:show"]

FROM base AS web
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
# ไม่รันด้วย root
USER node
EXPOSE 3000
CMD ["node", "server.js"]
