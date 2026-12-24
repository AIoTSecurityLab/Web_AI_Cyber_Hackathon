-- สิทธิ์ในตาราง ถ้าเพิ่มตารางใหม่ ต้องเพิ่ม migration ให้สิทธิ์ด้วย
GRANT INSERT ON TABLE teams, members, submissions TO hackathon_app;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE rate_limits TO hackathon_app;
--> statement-breakpoint
GRANT SELECT ON TABLE teams, members, submissions TO hackathon_reader;
