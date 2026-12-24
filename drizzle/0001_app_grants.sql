-- สิทธิ์ของบัญชีที่เว็บใช้: เพิ่มใบสมัครได้ แต่อ่าน แก้ หรือลบข้อมูลผู้สมัครไม่ได้
GRANT USAGE ON SCHEMA public TO hackathon_app;
--> statement-breakpoint
GRANT INSERT ON TABLE teams, members TO hackathon_app;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE rate_limits TO hackathon_app;
