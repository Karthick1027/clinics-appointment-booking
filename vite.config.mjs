import { c, validSlot, phonePattern } from "./clinic.ts";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
function setup(server) {
  server.middlewares.use("/api/requests", async (req, res) => {
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json"
    ) {
      res.writeHead(405).end();
      return;
    }
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 5000) {
          res.writeHead(413).end();
          return;
        }
      }
      const data = JSON.parse(body);
      const fields = [
        "name",
        "mobile",
        "email",
        "service",
        "doctor",
        "date",
        "time",
        "message",
      ];
      if (
        Object.keys(data).length !== fields.length ||
        !fields.every(
          (k) => typeof data[k] === "string" && data[k].length <= 500,
        )
      )
        throw new Error();
      const { name, mobile, email, service, doctor, date, time } = data;
      if (
        name.trim().length < 2 ||
        !new RegExp("^" + phonePattern + "$").test(mobile) ||
        (email && !/^[^@\s]+@[^@\s]+$/.test(email)) ||
        !validSlot(date, time) ||
        !c.services.some((s) => s.id === service) ||
        (doctor &&
          !c.doctors.some((d) => d.service === service && d.id === doctor))
      )
        throw new Error();
      const id = createHash("sha256")
        .update(JSON.stringify([mobile, service, date, time]))
        .digest("hex")
        .slice(0, 16);
      await mkdir(".requests", { recursive: true });
      await writeFile(
        ".requests/" + id + ".json",
        JSON.stringify({ ...data, id, received: new Date() }),
        { flag: "wx", mode: 0o600 },
      );
      res
        .writeHead(201, { "Content-Type": "application/json" })
        .end(JSON.stringify({ id }));
    } catch (e) {
      res.writeHead(e.code === "EEXIST" ? 409 : e.code ? 500 : 400).end();
    }
  });
}
export default {
  server: {
    fs: {
      deny: ["**/.requests/**", ".env", ".env.*", "*.{crt,pem}", "**/.git/**"],
    },
  },
  plugins: [
    { name: "requests", configureServer: setup, configurePreviewServer: setup },
  ],
};
