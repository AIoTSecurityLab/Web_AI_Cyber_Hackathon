-- รันครั้งเดียวตอนสร้างฐานข้อมูลใหม่: สร้างบัญชีสิทธิ์ต่ำให้เว็บใช้
\getenv app_password APP_DB_PASSWORD
CREATE ROLE hackathon_app LOGIN PASSWORD :'app_password';
