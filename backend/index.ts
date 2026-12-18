import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "app",
  password: process.env.DB_PASSWORD || "secret",
  database: process.env.DB_NAME || "mydb",
  waitForConnections: true,
  connectionLimit: 10,
  allowPublicKeyRetrieval: true,
});

// Healthcheck del backend y conectividad con MySQL primaria
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (err) {
    console.error("Healthcheck fallido:", err);
    res.status(503).json({ status: "error" });
  }
});

// 1. LEER TODOS (GET /api/contact_requests)
app.get("/api/contact_requests", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM contact_requests ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener los registros" });
  }
});

// 2. LEER UNO POR ID (GET /api/contact_requests/:id)
app.get("/api/contact_requests/:id", async (req, res) => {
  try {
    const [rows]: any = await pool.query(
      "SELECT * FROM contact_requests WHERE id = ?",
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al buscar el registro" });
  }
});

// 3. CREAR (POST /api/contact_requests)
app.post("/api/contact_requests", async (req, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";

    if (!name || !email) {
      return res.status(400).json({ error: "name y email son obligatorios" });
    }

    const [result]: any = await pool.query(
      "INSERT INTO contact_requests (name, email) VALUES (?, ?)",
      [name, email]
    );
    const [newRows]: any = await pool.query(
      "SELECT * FROM contact_requests WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json(newRows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear el registro" });
  }
});

// 4. ACTUALIZAR (PUT /api/contact_requests/:id)
app.put("/api/contact_requests/:id", async (req, res) => {
  try {
    const hasName = req.body?.name !== undefined;
    const hasEmail = req.body?.email !== undefined;

    if (!hasName && !hasEmail) {
      return res
        .status(400)
        .json({ error: "Debe enviar al menos name o email para actualizar" });
    }

    const [existingRows]: any = await pool.query(
      "SELECT * FROM contact_requests WHERE id = ?",
      [req.params.id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }

    const existing = existingRows[0];
    const nextName = hasName ? String(req.body.name).trim() : existing.name;
    const nextEmail = hasEmail ? String(req.body.email).trim() : existing.email;

    if (!nextName || !nextEmail) {
      return res
        .status(400)
        .json({ error: "name y email no pueden estar vacios" });
    }

    await pool.query(
      "UPDATE contact_requests SET name = ?, email = ? WHERE id = ?",
      [nextName, nextEmail, req.params.id]
    );

    const [updatedRows]: any = await pool.query(
      "SELECT * FROM contact_requests WHERE id = ?",
      [req.params.id]
    );
    res.json(updatedRows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar el registro" });
  }
});

// 5. ELIMINAR (DELETE /api/contact_requests/:id)
app.delete("/api/contact_requests/:id", async (req, res) => {
  try {
    const [result]: any = await pool.query(
      "DELETE FROM contact_requests WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Registro no encontrado" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar el registro" });
  }
});

const PORT = Number(process.env.PORT) || 8080;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend corriendo en http://0.0.0.0:${PORT}`);
});
