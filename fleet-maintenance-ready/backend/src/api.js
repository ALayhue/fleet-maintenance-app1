import { Router } from "express";

export default function api(db) {
  const r = Router();

  // Health
  r.get("/health", (req, res) => res.json({ ok: true }));

  // -------- Equipment --------
  r.get("/equipment", (req, res) => {
    const stmt = db.prepare("SELECT * FROM equipment ORDER BY unit_id");
    res.json(stmt.all());
  });

  r.post("/equipment", (req, res) => {
    const {
      type, unit_id, vin = null, plate = null, status = "Active",
      mileage = 0, hours = 0, tire_location = null, tire_amount = null,
      last_service_date = null, next_service_date = null, notes = null
    } = req.body || {};

    if (!type || !unit_id) return res.status(400).json({ error: "type and unit_id are required" });

    try {
      const stmt = db.prepare(`
        INSERT INTO equipment (type, unit_id, vin, plate, status, mileage, hours, tire_location, tire_amount, last_service_date, next_service_date, notes)
        VALUES (@type, @unit_id, @vin, @plate, @status, @mileage, @hours, @tire_location, @tire_amount, @last_service_date, @next_service_date, @notes)
      `);
      const info = stmt.run({ type, unit_id, vin, plate, status, mileage, hours, tire_location, tire_amount, last_service_date, next_service_date, notes });
      const row = db.prepare("SELECT * FROM equipment WHERE id = ?").get(info.lastInsertRowid);
      res.status(201).json(row);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  r.put("/equipment/:id", (req, res) => {
    const id = Number(req.params.id);
    const current = db.prepare("SELECT * FROM equipment WHERE id = ?").get(id);
    if (!current) return res.status(404).json({ error: "Not found" });

    const merged = { ...current, ...req.body };
    const stmt = db.prepare(`
      UPDATE equipment
      SET type=@type, unit_id=@unit_id, vin=@vin, plate=@plate, status=@status,
          mileage=@mileage, hours=@hours, tire_location=@tire_location, tire_amount=@tire_amount,
          last_service_date=@last_service_date, next_service_date=@next_service_date, notes=@notes
      WHERE id = @id
    `);
    stmt.run({ ...merged, id });
    const row = db.prepare("SELECT * FROM equipment WHERE id = ?").get(id);
    res.json(row);
  });

  r.delete("/equipment/:id", (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare("DELETE FROM equipment WHERE id = ?").run(id);
    res.json({ deleted: info.changes });
  });

  // -------- Repairs --------
  r.get("/repairs", (req, res) => {
    const stmt = db.prepare(`
      SELECT repairs.*, equipment.unit_id, equipment.type
      FROM repairs
      JOIN equipment ON repairs.equipment_id = equipment.id
      ORDER BY date DESC, id DESC
    `);
    res.json(stmt.all());
  });

  r.get("/equipment/:id/repairs", (req, res) => {
    const id = Number(req.params.id);
    const stmt = db.prepare(`
      SELECT * FROM repairs
      WHERE equipment_id = ?
      ORDER BY date DESC, id DESC
    `);
    res.json(stmt.all(id));
  });

  r.post("/repairs", (req, res) => {
    const { equipment_id, date, category = null, description = null, parts = null, cost = 0, shop = null, driver_name = null, driver_signature = null } = req.body || {};
    if (!equipment_id || !date) return res.status(400).json({ error: "equipment_id and date are required" });

    try {
      const stmt = db.prepare(`
        INSERT INTO repairs (equipment_id, date, category, description, parts, cost, shop, driver_name, driver_signature)
        VALUES (@equipment_id, @date, @category, @description, @parts, @cost, @shop, @driver_name, @driver_signature)
      `);
      const info = stmt.run({ equipment_id, date, category, description, parts, cost, shop, driver_name, driver_signature });
      const row = db.prepare("SELECT * FROM repairs WHERE id = ?").get(info.lastInsertRowid);
      res.status(201).json(row);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  r.put("/repairs/:id", (req, res) => {
    const id = Number(req.params.id);
    const current = db.prepare("SELECT * FROM repairs WHERE id = ?").get(id);
    if (!current) return res.status(404).json({ error: "Not found" });
    const merged = { ...current, ...req.body };
    const stmt = db.prepare(`
      UPDATE repairs
      SET equipment_id=@equipment_id, date=@date, category=@category, description=@description,
          parts=@parts, cost=@cost, shop=@shop, driver_name=@driver_name, driver_signature=@driver_signature
      WHERE id=@id
    `);
    stmt.run({ ...merged, id });
    const row = db.prepare("SELECT * FROM repairs WHERE id = ?").get(id);
    res.json(row);
  });

  r.delete("/repairs/:id", (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare("DELETE FROM repairs WHERE id = ?").run(id);
    res.json({ deleted: info.changes });
  });

  // -------- Simple stats --------
  r.get("/stats/summary", (req, res) => {
    const totalEq = db.prepare("SELECT COUNT(*) as c FROM equipment").get().c;
    const totalTrucks = db.prepare("SELECT COUNT(*) as c FROM equipment WHERE type='truck'").get().c;
    const totalTrailers = db.prepare("SELECT COUNT(*) as c FROM equipment WHERE type='trailer'").get().c;
    const upcoming = db.prepare(`
      SELECT * FROM equipment
      WHERE next_service_date IS NOT NULL
      ORDER BY next_service_date ASC
      LIMIT 10
    `).all();
    const recentRepairs = db.prepare(`
      SELECT repairs.*, equipment.unit_id
      FROM repairs JOIN equipment ON equipment.id = repairs.equipment_id
      ORDER BY repairs.date DESC, repairs.id DESC
      LIMIT 10
    `).all();
    res.json({ totalEq, totalTrucks, totalTrailers, upcoming, recentRepairs });
  });

  return r;
}
