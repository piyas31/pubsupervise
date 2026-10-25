// Custom Next.js server with Socket.io (real-time chat + notifications)
const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");
const { jwtVerify } = require("jose");
const { encrypt } = require("./lib/crypto");
const dev = !process.argv.includes("--prod");
const app = next({ dev });
const handle = app.getRequestHandler();
app.prepare().then(() => {
  const { PrismaClient } = require("@prisma/client");
  const prisma = new PrismaClient();
  const server = createServer((req, res) => handle(req, res));
  const io = new Server(server);
  globalThis.io = io;
  const key = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");
  io.use(async (socket, cb) => {
    try {
      const m = /pub_session=([^;]+)/.exec(
        socket.handshake.headers.cookie || "",
      );
      const { payload } = await jwtVerify(m[1], key);
      const u = await prisma.user.findUnique({ where: { id: payload.uid } });
      if (!u || u.status !== "ACTIVE") throw new Error("inactive");
      socket.user = u;
      cb();
    } catch {
      cb(new Error("unauthorized"));
    }
  });
  // Private chat: only team members and the assigned supervisor
  const access = async (u, groupId) => {
    const g = await prisma.projectGroup.findUnique({
      where: { id: String(groupId) },
      include: { members: true },
    });
    return g &&
      (g.supervisorId === u.id || g.members.some((m) => m.userId === u.id))
      ? g
      : null;
  };
  io.on("connection", (socket) => {
    socket.join("user:" + socket.user.id);
    socket.on("join-group", async (gid) => {
      if (await access(socket.user, gid)) socket.join("group:" + gid);
    });
    socket.on("send", async ({ groupId, body }) => {
      const text = String(body || "")
        .trim()
        .slice(0, 2000);
      const g = text && (await access(socket.user, groupId));
      if (!g) return;
      const msg = await prisma.message.create({
        data: { groupId: g.id, senderId: socket.user.id, body: encrypt(text) },
        include: { sender: { select: { id: true, name: true } } },
      });
      io.to("group:" + g.id).emit("message", { ...msg, body: text });
      const others = [g.supervisorId, ...g.members.map((m) => m.userId)].filter(
        (x) => x && x !== socket.user.id,
      );
      for (const id of others) {
        const message = `New message in ${g.title}`;
        await prisma.notification.create({ data: { userId: id, message } });
        io.to("user:" + id).emit("notification", { message });
      }
    });
  });
  const port = Number(process.env.PORT || 3000);
  server.listen(port, () =>
    console.log(`PubSupervise ready on http://localhost:${port}`),
  );
});
