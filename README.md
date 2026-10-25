# PubSupervise (Pundra University of Science & Technology)

## Setup
1. Copy `.env.example` to `.env` and fill in: DATABASE_URL / DIRECT_URL (NeonDB), JWT_SECRET, SMTP_* (Gmail app password), MAIL_FROM, SEED_COORDINATOR_*, FACULTY_DEFAULT_EMAIL
2. `npm install`            (also generates the Prisma client)
3. `npx prisma db push`     (schema is `schema.prisma` in the project root)
4. `npm run db:seed`        (coordinator account + 100-entry faculty directory)
5. `npm run dev`            (runs `node server.js`: Next.js + Socket.io) then open http://localhost:3000

## Notes
- Coordinator login: username `coordinator` + SEED_COORDINATOR_PASSWORD. Faculty log in with the username emailed to them.
- File uploads (PDF, ZIP, Word, PowerPoint, PNG, JPG) up to 25 MB are stored in the database. Larger files: upload to Google Drive and paste the link.
- Faculty emails can be changed in the coordinator dashboard (single, all, or bulk).
- Real-time chat needs the custom server (`npm run dev` / `npm start`), so host on a Node server, not Vercel.
