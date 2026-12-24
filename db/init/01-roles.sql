-- รันครั้งเดียวตอนสร้างฐานข้อมูลใหม่ (โดย Docker) สร้างบัญชีแยกตามหน้าที่
-- owner  สร้างและแก้ตาราง ลบข้อมูลตามกำหนด
-- app    เว็บใช้: เพิ่มใบสมัครได้ อ่าน แก้ ลบไม่ได้
-- reader ส่งออกรายชื่อ: อ่านอย่างเดียว
\set ON_ERROR_STOP on
\getenv owner_password DB_OWNER_PASSWORD
\getenv app_password DB_APP_PASSWORD
\getenv reader_password DB_READER_PASSWORD

CREATE ROLE hackathon_owner LOGIN PASSWORD :'owner_password';
CREATE ROLE hackathon_app LOGIN PASSWORD :'app_password' CONNECTION LIMIT 20;
CREATE ROLE hackathon_reader LOGIN PASSWORD :'reader_password' CONNECTION LIMIT 3;

ALTER DATABASE hackathon OWNER TO hackathon_owner;
REVOKE ALL ON DATABASE hackathon FROM PUBLIC;
REVOKE ALL ON DATABASE postgres FROM PUBLIC;
GRANT CONNECT ON DATABASE hackathon TO hackathon_app, hackathon_reader;

ALTER ROLE hackathon_app SET statement_timeout = '5s';
ALTER ROLE hackathon_app SET lock_timeout = '3s';
ALTER ROLE hackathon_app SET idle_in_transaction_session_timeout = '10s';
ALTER ROLE hackathon_reader SET default_transaction_read_only = on;

\connect hackathon
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO hackathon_app, hackathon_reader;
