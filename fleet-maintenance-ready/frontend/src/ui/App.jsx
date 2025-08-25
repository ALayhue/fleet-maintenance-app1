import React, { useEffect, useMemo, useState } from "react";

const API = "/api";

async function jfetch(url, opts={}) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

function StatCard({label, value}) {
  return (
    <div className="rounded-2xl p-4 bg-white shadow-sm border">
      <div className="text-gray-500 text-sm">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  )
}

function Pill({children, tone="blue"}) {
  return <span className={`px-2 py-1 text-xs rounded-full bg-${tone}-100 text-${tone}-800`}>{children}</span>
}

function Header() {
  return (
    <header className="bg-white border-b">
      <div className="max-w-6xl mx-auto p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">🚛 Fleet Maintenance</h1>
        <nav className="flex gap-3 text-sm text-gray-600">
          <a href="#" className="hover:text-black">Dashboard</a>
          <a href="#equipment" className="hover:text-black">Equipment</a>
          <a href="#repairs" className="hover:text-black">Repairs</a>
        </nav>
      </div>
    </header>
  )
}

function EquipmentForm({initial, onSaved, onCancel}) {
  const [form, setForm] = useState(initial || {
    type: "truck", unit_id: "", vin: "", plate: "", status: "Active",
    mileage: 0, hours: 0, tire_location: "", tire_amount: "", last_service_date: "", next_service_date: "", notes: ""
  });
  const isEdit = !!(initial && initial.id);

  async function submit(e) {
    e.preventDefault();
    const body = JSON.stringify(form);
    const url = isEdit ? `${API}/equipment/${initial.id}` : `${API}/equipment`;
    const method = isEdit ? "PUT" : "POST";
    const saved = await jfetch(url, { method, body });
    onSaved?.(saved);
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <select className="input" value={form.type} onChange={e=>setForm({...form, type:e.target.value})}>
        <option value="truck">Truck</option>
        <option value="trailer">Trailer</option>
      </select>
      <input className="input" placeholder="Unit ID" value={form.unit_id} onChange={e=>setForm({...form, unit_id:e.target.value})} required />
      <input className="input" placeholder="VIN" value={form.vin} onChange={e=>setForm({...form, vin:e.target.value})} />
      <input className="input" placeholder="Plate" value={form.plate} onChange={e=>setForm({...form, plate:e.target.value})} />
      <select className="input" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
        <option>Active</option>
        <option>In Maintenance</option>
        <option>Needs Repair</option>
      </select>
      <input type="number" className="input" placeholder="Mileage" value={form.mileage} onChange={e=>setForm({...form, mileage:+e.target.value})} />
      <input type="number" className="input" placeholder="Hours" value={form.hours} onChange={e=>setForm({...form, hours:+e.target.value})} />
      <input className="input" placeholder="Tire Location" value={form.tire_location} onChange={e=>setForm({...form, tire_location:e.target.value})} />
      <input type="number" step="0.01" className="input" placeholder="Tire Amount ($)" value={form.tire_amount} onChange={e=>setForm({...form, tire_amount:e.target.value})} />
      <input type="date" className="input" placeholder="Last Service Date" value={form.last_service_date} onChange={e=>setForm({...form, last_service_date:e.target.value})} />
      <input type="date" className="input" placeholder="Next Service Date" value={form.next_service_date} onChange={e=>setForm({...form, next_service_date:e.target.value})} />
      <textarea className="input md:col-span-3" placeholder="Notes" value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})} />
      <div className="flex gap-2 md:col-span-3">
        <button className="btn-primary" type="submit">{isEdit ? "Save Changes" : "Add Equipment"}</button>
        <button className="btn" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

function RepairForm({equipment, onSaved}) {
  const [form, setForm] = useState({
    equipment_id: equipment?.id || "", date: new Date().toISOString().slice(0,10),
    category: "General", description: "", parts: "", cost: "", shop: "", driver_name: "", driver_signature: ""
  });

  async function submit(e) {
    e.preventDefault();
    const saved = await jfetch(`${API}/repairs`, { method: "POST", body: JSON.stringify(form) });
    onSaved?.(saved);
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <select className="input" value={form.equipment_id} onChange={e=>setForm({...form, equipment_id:+e.target.value})} required>
        <option value="">Select equipment</option>
        {equipment?.all?.map(eq => <option key={eq.id} value={eq.id}>{eq.unit_id} ({eq.type})</option>)}
      </select>
      <input type="date" className="input" value={form.date} onChange={e=>setForm({...form, date:e.target.value})} required />
      <input className="input" placeholder="Category" value={form.category} onChange={e=>setForm({...form, category:e.target.value})} />
      <input className="input md:col-span-2" placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
      <input className="input md:col-span-2" placeholder="Parts (comma separated)" value={form.parts} onChange={e=>setForm({...form, parts:e.target.value})} />
      <input type="number" step="0.01" className="input" placeholder="Cost ($)" value={form.cost} onChange={e=>setForm({...form, cost:e.target.value})} />
      <input className="input" placeholder="Shop" value={form.shop} onChange={e=>setForm({...form, shop:e.target.value})} />
      <input className="input" placeholder="Driver Name" value={form.driver_name} onChange={e=>setForm({...form, driver_name:e.target.value})} />
      <input className="input" placeholder="Driver Signature (typed name)" value={form.driver_signature} onChange={e=>setForm({...form, driver_signature:e.target.value})} />
      <div className="md:col-span-3">
        <button className="btn-primary" type="submit">Log Repair / Maintenance</button>
      </div>
    </form>
  )
}

function Table({columns, rows, onEdit, onDelete}) {
  return (
    <div className="overflow-auto border rounded-xl bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map(c => <th key={c.key} className="text-left px-3 py-2 font-medium text-gray-600">{c.label}</th>)}
            {(onEdit || onDelete) && <th className="px-3 py-2 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r,i) => (
            <tr key={i} className="border-t">
              {columns.map(c => <td key={c.key} className="px-3 py-2">{c.render ? c.render(r[c.key], r) : r[c.key]}</td>)}
              {(onEdit || onDelete) && (
                <td className="px-3 py-2 text-right">
                  {onEdit && <button className="btn mr-2" onClick={() => onEdit(r)}>Edit</button>}
                  {onDelete && <button className="btn-danger" onClick={() => onDelete(r)}>Delete</button>}
                </td>
              )}
            </tr>
          ))}
          {!rows.length && <tr><td className="px-3 py-6 text-center text-gray-500" colSpan={columns.length+1}>No data</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export default function App() {
  const [summary, setSummary] = useState({});
  const [equipment, setEquipment] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [showEqForm, setShowEqForm] = useState(false);
  const [editing, setEditing] = useState(null);

  async function load() {
    const [sum, eq, rep] = await Promise.all([
      jfetch(`${API}/stats/summary`),
      jfetch(`${API}/equipment`),
      jfetch(`${API}/repairs`)
    ]);
    setSummary(sum);
    setEquipment(eq);
    setRepairs(rep);
  }

  useEffect(() => { load() }, []);

  const eqColumns = [
    { key: "unit_id", label: "Unit ID" },
    { key: "type", label: "Type" },
    { key: "status", label: "Status", render: (v)=> <span className="px-2 py-1 rounded-full bg-gray-100">{v}</span> },
    { key: "vin", label: "VIN" },
    { key: "plate", label: "Plate" },
    { key: "mileage", label: "Mileage" },
    { key: "tire_location", label: "Tire Location" },
    { key: "tire_amount", label: "Tire $" },
    { key: "next_service_date", label: "Next Service" },
  ];

  const repColumns = [
    { key: "date", label: "Date" },
    { key: "unit_id", label: "Unit" },
    { key: "category", label: "Category" },
    { key: "description", label: "Description" },
    { key: "parts", label: "Parts" },
    { key: "cost", label: "Cost $" },
    { key: "shop", label: "Shop" },
    { key: "driver_name", label: "Driver" },
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-6xl mx-auto p-4 space-y-8">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Total Equipment" value={summary.totalEq ?? 0} />
          <StatCard label="Trucks" value={summary.totalTrucks ?? 0} />
          <StatCard label="Trailers" value={summary.totalTrailers ?? 0} />
          <StatCard label="Recent Repairs" value={summary.recentRepairs?.length ?? 0} />
        </section>

        <section id="equipment" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Equipment</h2>
            <button className="btn-primary" onClick={()=>{ setEditing(null); setShowEqForm(true); }}>Add Equipment</button>
          </div>
          {showEqForm && (
            <div className="p-4 bg-white border rounded-2xl">
              <EquipmentForm
                initial={editing}
                onSaved={()=>{ setShowEqForm(false); setEditing(null); load(); }}
                onCancel={()=>{ setShowEqForm(false); setEditing(null); }}
              />
            </div>
          )}
          <Table
            columns={eqColumns}
            rows={equipment}
            onEdit={(row)=>{ setEditing(row); setShowEqForm(true); }}
            onDelete={async (row)=>{ await jfetch(`${API}/equipment/${row.id}`, { method: "DELETE" }); load(); }}
          />
        </section>

        <section id="repairs" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Repairs & Maintenance</h2>
          </div>
          <div className="p-4 bg-white border rounded-2xl">
            <RepairForm equipment={{ id: "", all: equipment }} onSaved={load} />
          </div>
          <Table columns={repColumns} rows={repairs} />
        </section>
      </main>

      <style>{`
        .input { @apply border rounded-xl px-3 py-2 bg-white; }
        .btn { @apply border rounded-xl px-3 py-2 bg-white hover:bg-gray-50; }
        .btn-primary { @apply bg-sky-500 text-white rounded-xl px-4 py-2 hover:bg-sky-600; }
        .btn-danger { @apply bg-red-500 text-white rounded-xl px-3 py-2 hover:bg-red-600; }
      `}</style>
    </div>
  )
}
