import { useState, useEffect } from "react";

// ─── PERSISTENT STORAGE HELPERS ───────────────────────────────────────────────
const STORAGE_KEYS = {
  appointments: "barber_appointments",
  services: "barber_services",
  settings: "barber_settings",
};

async function loadData(key, fallback) {
  try {
    const r = await window.storage.get(key);
    return r ? JSON.parse(r.value) : fallback;
  } catch {
    return fallback;
  }
}

async function saveData(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value));
  } catch (e) {
    console.error("Storage error:", e);
  }
}

// ─── DEFAULTS ─────────────────────────────────────────────────────────────────
const DEFAULT_SERVICES = [
  { id: "1", name: "Corte Clásico", duration: 30, price: 2500, icon: "✂️" },
  { id: "2", name: "Barba", duration: 20, price: 1500, icon: "🪒" },
  { id: "3", name: "Corte + Barba", duration: 50, price: 3500, icon: "💈" },
  { id: "4", name: "Personalizado", duration: 60, price: 4500, icon: "⭐" },
];

const DEFAULT_SETTINGS = {
  whatsapp: "",
  barberName: "La Barbería",
  openTime: "09:00",
  closeTime: "20:00",
  slotMinutes: 30,
};

const TIME_SLOTS = [
  "09:00","09:30","10:00","10:30","11:00","11:30",
  "12:00","12:30","13:00","13:30","14:00","14:30",
  "15:00","15:30","16:00","16:30","17:00","17:30",
  "18:00","18:30","19:00","19:30",
];

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  return `${d} ${months[parseInt(m) - 1]} ${y}`;
}

// ─── STATUS CONFIG ─────────────────────────────────────────────────────────────
const STATUS = {
  pending:   { label: "Pendiente",   color: "#F59E0B", bg: "rgba(245,158,11,0.12)" },
  confirmed: { label: "Confirmado",  color: "#10B981", bg: "rgba(16,185,129,0.12)" },
  cancelled: { label: "Cancelado",   color: "#EF4444", bg: "rgba(239,68,68,0.12)" },
  noshow:    { label: "No asistió",  color: "#8B5CF6", bg: "rgba(139,92,246,0.12)" },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [view, setView] = useState("home"); // home | book | admin
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [appts, svcs, setts] = await Promise.all([
        loadData(STORAGE_KEYS.appointments, []),
        loadData(STORAGE_KEYS.services, DEFAULT_SERVICES),
        loadData(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
      ]);
      setAppointments(appts);
      setServices(svcs);
      setSettings(setts);
      setLoaded(true);
    })();
  }, []);

  const saveAppointments = async (data) => {
    setAppointments(data);
    await saveData(STORAGE_KEYS.appointments, data);
  };
  const saveServices = async (data) => {
    setServices(data);
    await saveData(STORAGE_KEYS.services, data);
  };
  const saveSettings = async (data) => {
    setSettings(data);
    await saveData(STORAGE_KEYS.settings, data);
  };

  if (!loaded) return (
    <div style={S.loader}>
      <div style={S.loaderSpinner} />
      <p style={{ color: "#C8A96E", marginTop: 16, fontFamily: "'Playfair Display', serif" }}>Cargando...</p>
    </div>
  );

  return (
    <div style={S.root}>
      <style>{CSS}</style>
      {view === "home" && (
        <HomeView
          settings={settings}
          onBook={() => setView("book")}
          onAdmin={() => setView("admin")}
        />
      )}
      {view === "book" && (
        <BookingView
          services={services}
          appointments={appointments}
          settings={settings}
          onBack={() => setView("home")}
          onConfirm={saveAppointments}
        />
      )}
      {view === "admin" && (
        <AdminView
          appointments={appointments}
          services={services}
          settings={settings}
          onUpdateAppointments={saveAppointments}
          onUpdateServices={saveServices}
          onUpdateSettings={saveSettings}
          onBack={() => setView("home")}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOME VIEW
// ═══════════════════════════════════════════════════════════════════════════════
function HomeView({ settings, onBook, onAdmin }) {
  return (
    <div style={S.homeWrap}>
      {/* Header strip */}
      <div style={S.homeHeader}>
        <div style={S.poleIcon}>💈</div>
        <h1 style={S.homeName}>{settings.barberName || "La Barbería"}</h1>
        <p style={S.homeTagline}>Precisión. Estilo. Confianza.</p>
      </div>

      {/* Scissor divider */}
      <div style={S.divider}><span style={S.dividerLine}/><span style={S.dividerIcon}>✂️</span><span style={S.dividerLine}/></div>

      <div style={S.homeCards}>
        <button className="card-btn" style={S.cardBtn} onClick={onBook}>
          <span style={S.cardIcon}>📅</span>
          <span style={S.cardTitle}>Reservar Turno</span>
          <span style={S.cardSub}>Elige servicio, fecha y hora</span>
          <span style={S.cardArrow}>→</span>
        </button>
        <button className="card-btn" style={{...S.cardBtn, ...S.cardBtnAlt}} onClick={onAdmin}>
          <span style={S.cardIcon}>⚙️</span>
          <span style={S.cardTitle}>Panel del Barbero</span>
          <span style={S.cardSub}>Gestionar turnos y servicios</span>
          <span style={S.cardArrow}>→</span>
        </button>
      </div>

      <p style={S.homeFooter}>Sistema de Gestión Profesional</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// BOOKING VIEW — 4 steps
// ═══════════════════════════════════════════════════════════════════════════════
function BookingView({ services, appointments, settings, onBack, onConfirm }) {
  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  const [bookingId, setBookingId] = useState("");

  const takenSlots = appointments
    .filter(a => a.date === date && a.status !== "cancelled")
    .map(a => a.time);

  const handleConfirm = async () => {
    const id = "B" + Date.now().toString(36).toUpperCase();
    const newAppt = {
      id,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      date,
      time,
      clientName: name.trim(),
      clientPhone: phone.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    await onConfirm([...appointments, newAppt]);
    setBookingId(id);

    // WhatsApp notification
    if (settings.whatsapp) {
      const msg = encodeURIComponent(
        `🔔 *Nuevo Turno* | ID: ${id}\n📋 Servicio: ${service.name}\n👤 Cliente: ${name}\n📱 WhatsApp: ${phone}\n📅 Fecha: ${formatDate(date)} a las ${time}\n💵 Precio: $${service.price.toLocaleString()}`
      );
      window.open(`https://wa.me/${settings.whatsapp.replace(/\D/g,"")}?text=${msg}`, "_blank");
    }
    setDone(true);
  };

  const today = getTodayStr();

  if (done) return (
    <div style={S.wrap}>
      <TopBar title="Reserva Confirmada" onBack={onBack} />
      <div style={S.successCard}>
        <div style={S.successCheck}>✓</div>
        <h2 style={S.successTitle}>¡Turno Reservado!</h2>
        <p style={S.successId}>ID: <strong>{bookingId}</strong></p>
        <div style={S.successDetails}>
          <Row label="Servicio" val={service.name} />
          <Row label="Fecha" val={formatDate(date)} />
          <Row label="Hora" val={time} />
          <Row label="Cliente" val={name} />
        </div>
        <div style={S.warningBox}>
          <span style={{fontSize:20}}>⚠️</span>
          <p style={S.warningText}>Recordá que si no asistís, el turno igualmente se cobra por respeto al tiempo de tu barbero.</p>
        </div>
        <button style={S.btnPrimary} onClick={onBack}>Volver al Inicio</button>
      </div>
    </div>
  );

  const steps = ["Servicio","Fecha","Horario","Confirmar"];

  return (
    <div style={S.wrap}>
      <TopBar title="Reservar Turno" onBack={onBack} />

      {/* Step indicator */}
      <div style={S.stepRow}>
        {steps.map((s, i) => (
          <div key={i} style={S.stepItem}>
            <div style={{
              ...S.stepDot,
              background: step > i+1 ? "#C8A96E" : step === i+1 ? "#C8A96E" : "transparent",
              border: step >= i+1 ? "2px solid #C8A96E" : "2px solid #444",
              color: step >= i+1 ? (step > i+1 ? "#1A1208" : "#1A1208") : "#666",
            }}>
              {step > i+1 ? "✓" : i+1}
            </div>
            <span style={{ fontSize: 10, color: step >= i+1 ? "#C8A96E" : "#555", marginTop: 4 }}>{s}</span>
          </div>
        ))}
      </div>

      <div style={S.stepContent}>
        {/* STEP 1 — Service */}
        {step === 1 && (
          <div>
            <h3 style={S.stepTitle}>¿Qué servicio querés?</h3>
            <div style={S.serviceGrid}>
              {services.map(sv => (
                <button
                  key={sv.id}
                  className="service-card"
                  style={{
                    ...S.serviceCard,
                    border: service?.id === sv.id ? "2px solid #C8A96E" : "2px solid #2A2A2A",
                    background: service?.id === sv.id ? "rgba(200,169,110,0.08)" : "#1C1C1C",
                  }}
                  onClick={() => setService(sv)}
                >
                  <span style={{ fontSize: 32 }}>{sv.icon}</span>
                  <span style={S.svName}>{sv.name}</span>
                  <span style={S.svDur}>{sv.duration} min</span>
                  <span style={S.svPrice}>${sv.price.toLocaleString()}</span>
                </button>
              ))}
            </div>
            <button style={{ ...S.btnPrimary, opacity: service ? 1 : 0.4 }}
              disabled={!service} onClick={() => setStep(2)}>
              Continuar →
            </button>
          </div>
        )}

        {/* STEP 2 — Date */}
        {step === 2 && (
          <div>
            <h3 style={S.stepTitle}>¿Qué día te viene bien?</h3>
            <input
              type="date"
              min={today}
              value={date}
              onChange={e => { setDate(e.target.value); setTime(""); }}
              style={S.dateInput}
            />
            <div style={S.navRow}>
              <button style={S.btnSecondary} onClick={() => setStep(1)}>← Atrás</button>
              <button style={{ ...S.btnPrimary, opacity: date ? 1 : 0.4 }}
                disabled={!date} onClick={() => setStep(3)}>
                Continuar →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — Time */}
        {step === 3 && (
          <div>
            <h3 style={S.stepTitle}>Elegí un horario</h3>
            <p style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>{formatDate(date)}</p>
            <div style={S.timeGrid}>
              {TIME_SLOTS.map(slot => {
                const taken = takenSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    disabled={taken}
                    onClick={() => setTime(slot)}
                    style={{
                      ...S.timeSlot,
                      opacity: taken ? 0.35 : 1,
                      cursor: taken ? "not-allowed" : "pointer",
                      background: time === slot ? "#C8A96E" : taken ? "#1A1A1A" : "#222",
                      color: time === slot ? "#1A1208" : taken ? "#555" : "#CCC",
                      border: time === slot ? "2px solid #C8A96E" : "2px solid transparent",
                      fontWeight: time === slot ? 700 : 400,
                    }}
                  >
                    {slot}
                    {taken && <span style={{ fontSize: 9, display: "block", color: "#555" }}>Ocupado</span>}
                  </button>
                );
              })}
            </div>
            <div style={S.navRow}>
              <button style={S.btnSecondary} onClick={() => setStep(2)}>← Atrás</button>
              <button style={{ ...S.btnPrimary, opacity: time ? 1 : 0.4 }}
                disabled={!time} onClick={() => setStep(4)}>
                Continuar →
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 — Confirm */}
        {step === 4 && (
          <div>
            <h3 style={S.stepTitle}>Confirmar turno</h3>
            <div style={S.summaryBox}>
              <Row label="Servicio" val={`${service.icon} ${service.name}`} />
              <Row label="Fecha" val={formatDate(date)} />
              <Row label="Hora" val={time} />
              <Row label="Precio" val={`$${service.price.toLocaleString()}`} gold />
            </div>

            <input
              placeholder="Tu nombre completo *"
              value={name}
              onChange={e => setName(e.target.value)}
              style={S.input}
            />
            <input
              placeholder="WhatsApp (ej: +5491123456789) *"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              style={S.input}
            />

            <div style={S.warningBox}>
              <span style={{ fontSize: 18 }}>⚠️</span>
              <p style={S.warningText}>
                <strong>Importante:</strong> Si no asistís a tu turno, igualmente se cobrará. Esto es por respeto al tiempo del barbero.
              </p>
            </div>

            <div style={S.navRow}>
              <button style={S.btnSecondary} onClick={() => setStep(3)}>← Atrás</button>
              <button
                style={{ ...S.btnPrimary, opacity: name.trim() && phone.trim() ? 1 : 0.4 }}
                disabled={!name.trim() || !phone.trim()}
                onClick={handleConfirm}
              >
                Confirmar Turno ✓
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN VIEW
// ═══════════════════════════════════════════════════════════════════════════════
function AdminView({ appointments, services, settings, onUpdateAppointments, onUpdateServices, onUpdateSettings, onBack }) {
  const [tab, setTab] = useState("appointments"); // appointments | services | settings
  const [adminPin, setAdminPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const PIN = "1234";

  if (!unlocked) return (
    <div style={S.wrap}>
      <TopBar title="Panel del Barbero" onBack={onBack} />
      <div style={S.pinCard}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔐</div>
        <h3 style={{ color: "#C8A96E", fontFamily: "'Playfair Display',serif", marginBottom: 8 }}>Acceso Restringido</h3>
        <p style={{ color: "#888", fontSize: 13, marginBottom: 20 }}>PIN por defecto: 1234</p>
        <input
          type="password"
          maxLength={6}
          placeholder="Ingresá el PIN"
          value={adminPin}
          onChange={e => setAdminPin(e.target.value)}
          style={S.input}
        />
        <button style={S.btnPrimary} onClick={() => adminPin === PIN ? setUnlocked(true) : alert("PIN incorrecto")}>
          Ingresar
        </button>
      </div>
    </div>
  );

  const tabs = [
    { id: "appointments", label: "Turnos", icon: "📅" },
    { id: "services", label: "Servicios", icon: "💈" },
    { id: "settings", label: "Config", icon: "⚙️" },
  ];

  return (
    <div style={S.wrap}>
      <TopBar title="Panel del Barbero" onBack={onBack} />
      <div style={S.tabRow}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              ...S.tabBtn,
              borderBottom: tab === t.id ? "2px solid #C8A96E" : "2px solid transparent",
              color: tab === t.id ? "#C8A96E" : "#777",
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "appointments" && (
        <AppointmentsTab
          appointments={appointments}
          services={services}
          onUpdate={onUpdateAppointments}
          settings={settings}
        />
      )}
      {tab === "services" && (
        <ServicesTab services={services} onUpdate={onUpdateServices} />
      )}
      {tab === "settings" && (
        <SettingsTab settings={settings} onUpdate={onUpdateSettings} />
      )}
    </div>
  );
}

// ─── APPOINTMENTS TAB ──────────────────────────────────────────────────────────
function AppointmentsTab({ appointments, onUpdate }) {
  const [filter, setFilter] = useState("all");

  const filtered = appointments
    .filter(a => filter === "all" || a.status === filter)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const updateStatus = async (id, status) => {
    const updated = appointments.map(a => a.id === id ? { ...a, status } : a);
    await onUpdate(updated);
  };

  const sendWhatsApp = (appt) => {
    if (!appt.clientPhone) return;
    const msg = encodeURIComponent(`Hola ${appt.clientName}! Te confirmo tu turno para el ${formatDate(appt.date)} a las ${appt.time}. ✂️`);
    window.open(`https://wa.me/${appt.clientPhone.replace(/\D/g,"")}?text=${msg}`, "_blank");
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === "pending").length,
    confirmed: appointments.filter(a => a.status === "confirmed").length,
    noshow: appointments.filter(a => a.status === "noshow").length,
  };

  return (
    <div style={{ padding: "0 16px 80px" }}>
      {/* Stats */}
      <div style={S.statsRow}>
        {[
          { label: "Total", val: stats.total, color: "#C8A96E" },
          { label: "Pendientes", val: stats.pending, color: "#F59E0B" },
          { label: "Confirmados", val: stats.confirmed, color: "#10B981" },
          { label: "No asistió", val: stats.noshow, color: "#8B5CF6" },
        ].map(s => (
          <div key={s.label} style={{ ...S.statCard, borderColor: s.color }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.val}</span>
            <span style={{ fontSize: 11, color: "#888" }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={S.filterRow}>
        {["all","pending","confirmed","cancelled","noshow"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              ...S.filterBtn,
              background: filter === f ? "#C8A96E" : "#222",
              color: filter === f ? "#1A1208" : "#888",
            }}>
            {f === "all" ? "Todos" : STATUS[f]?.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", color: "#555", padding: 40 }}>
          <p style={{ fontSize: 32 }}>📭</p>
          <p>No hay turnos {filter !== "all" ? "con este estado" : "aún"}</p>
        </div>
      )}

      {filtered.map(appt => (
        <div key={appt.id} style={S.apptCard}>
          <div style={S.apptHeader}>
            <span style={{ color: "#C8A96E", fontWeight: 700, fontSize: 13 }}>{appt.id}</span>
            <span style={{
              ...S.badge,
              color: STATUS[appt.status]?.color,
              background: STATUS[appt.status]?.bg,
            }}>
              {STATUS[appt.status]?.label}
            </span>
          </div>
          <p style={S.apptName}>{appt.clientName}</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
            <span style={S.apptMeta}>📅 {formatDate(appt.date)}</span>
            <span style={S.apptMeta}>🕐 {appt.time}</span>
            <span style={S.apptMeta}>💈 {appt.serviceName}</span>
            <span style={{ ...S.apptMeta, color: "#C8A96E" }}>💵 ${appt.servicePrice?.toLocaleString()}</span>
          </div>
          {appt.clientPhone && (
            <p style={{ ...S.apptMeta, marginBottom: 12 }}>📱 {appt.clientPhone}</p>
          )}
          <div style={S.apptActions}>
            {appt.status === "pending" && (
              <button style={S.actionBtn} onClick={() => updateStatus(appt.id, "confirmed")}>
                ✓ Confirmar
              </button>
            )}
            {appt.clientPhone && (
              <button style={{ ...S.actionBtn, background: "rgba(37,211,102,0.12)", color: "#25D366" }}
                onClick={() => sendWhatsApp(appt)}>
                💬 WhatsApp
              </button>
            )}
            <button style={{ ...S.actionBtn, background: "rgba(239,68,68,0.1)", color: "#EF4444" }}
              onClick={() => updateStatus(appt.id, "cancelled")}>
              ✕ Cancelar
            </button>
            <button style={{ ...S.actionBtn, background: "rgba(139,92,246,0.1)", color: "#8B5CF6" }}
              onClick={() => updateStatus(appt.id, "noshow")}>
              👻 No asistió
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── SERVICES TAB ──────────────────────────────────────────────────────────────
function ServicesTab({ services, onUpdate }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", duration: 30, price: 0, icon: "✂️" });

  const icons = ["✂️","🪒","💈","⭐","💆","🧴","🧖","👑"];

  const openNew = () => { setForm({ name: "", duration: 30, price: 0, icon: "✂️" }); setEditing("new"); };
  const openEdit = (sv) => { setForm({ ...sv }); setEditing(sv.id); };

  const save = async () => {
    let updated;
    if (editing === "new") {
      updated = [...services, { ...form, id: Date.now().toString(), price: Number(form.price), duration: Number(form.duration) }];
    } else {
      updated = services.map(s => s.id === editing ? { ...form, id: s.id, price: Number(form.price), duration: Number(form.duration) } : s);
    }
    await onUpdate(updated);
    setEditing(null);
  };

  const remove = async (id) => {
    if (!confirm("¿Eliminar servicio?")) return;
    await onUpdate(services.filter(s => s.id !== id));
  };

  return (
    <div style={{ padding: "0 16px 80px" }}>
      <button style={{ ...S.btnPrimary, marginBottom: 16 }} onClick={openNew}>+ Nuevo Servicio</button>

      {editing && (
        <div style={S.formCard}>
          <h4 style={{ color: "#C8A96E", marginBottom: 12 }}>{editing === "new" ? "Nuevo Servicio" : "Editar Servicio"}</h4>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {icons.map(ic => (
              <button key={ic} onClick={() => setForm(f => ({ ...f, icon: ic }))}
                style={{ fontSize: 24, background: form.icon === ic ? "rgba(200,169,110,0.2)" : "transparent",
                  border: form.icon === ic ? "1px solid #C8A96E" : "1px solid #333", borderRadius: 8, padding: "4px 8px", cursor: "pointer" }}>
                {ic}
              </button>
            ))}
          </div>
          <input placeholder="Nombre del servicio" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={S.input} />
          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" placeholder="Duración (min)" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} style={{ ...S.input, flex: 1 }} />
            <input type="number" placeholder="Precio ($)" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} style={{ ...S.input, flex: 1 }} />
          </div>
          <div style={S.navRow}>
            <button style={S.btnSecondary} onClick={() => setEditing(null)}>Cancelar</button>
            <button style={S.btnPrimary} onClick={save}>Guardar</button>
          </div>
        </div>
      )}

      {services.map(sv => (
        <div key={sv.id} style={S.apptCard}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 32 }}>{sv.icon}</span>
            <div style={{ flex: 1 }}>
              <p style={{ color: "#EEE", fontWeight: 600, marginBottom: 2 }}>{sv.name}</p>
              <p style={{ color: "#888", fontSize: 13 }}>{sv.duration} min · <span style={{ color: "#C8A96E" }}>${sv.price.toLocaleString()}</span></p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => openEdit(sv)} style={{ ...S.actionBtn, padding: "6px 12px" }}>✏️</button>
              <button onClick={() => remove(sv.id)} style={{ ...S.actionBtn, padding: "6px 12px", color: "#EF4444", background: "rgba(239,68,68,0.1)" }}>🗑️</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── SETTINGS TAB ──────────────────────────────────────────────────────────────
function SettingsTab({ settings, onUpdate }) {
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await onUpdate(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ padding: "0 16px 80px" }}>
      <div style={S.formCard}>
        <h4 style={{ color: "#C8A96E", marginBottom: 16 }}>📱 Configuración del Negocio</h4>
        <label style={S.label}>Nombre de la Barbería</label>
        <input value={form.barberName} onChange={e => setForm(f => ({ ...f, barberName: e.target.value }))} style={S.input} />
        <label style={S.label}>WhatsApp para recibir confirmaciones</label>
        <input placeholder="+5491123456789" value={form.whatsapp} onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))} style={S.input} />
        <p style={{ color: "#666", fontSize: 12, marginTop: -10, marginBottom: 16 }}>
          Incluí el código de país (ej: +54 para Argentina)
        </p>
        <button style={S.btnPrimary} onClick={save}>
          {saved ? "✓ Guardado!" : "Guardar Configuración"}
        </button>
      </div>

      <div style={S.formCard}>
        <h4 style={{ color: "#C8A96E", marginBottom: 12 }}>🔐 PIN de Acceso</h4>
        <p style={{ color: "#888", fontSize: 13 }}>El PIN actual es <strong style={{ color: "#C8A96E" }}>1234</strong>. Para cambiarlo, modificá el código fuente.</p>
      </div>
    </div>
  );
}

// ─── HELPERS ───────────────────────────────────────────────────────────────────
function TopBar({ title, onBack }) {
  return (
    <div style={S.topBar}>
      <button onClick={onBack} style={S.backBtn}>← Volver</button>
      <span style={S.topTitle}>{title}</span>
      <span style={{ width: 70 }} />
    </div>
  );
}

function Row({ label, val, gold }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #2A2A2A" }}>
      <span style={{ color: "#888", fontSize: 14 }}>{label}</span>
      <span style={{ color: gold ? "#C8A96E" : "#EEE", fontWeight: gold ? 700 : 400, fontSize: 14 }}>{val}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════════
const S = {
  root: { minHeight: "100vh", background: "#111111", fontFamily: "'DM Sans', sans-serif", color: "#EEE" },
  loader: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#111" },
  loaderSpinner: { width: 40, height: 40, border: "3px solid #333", borderTop: "3px solid #C8A96E", borderRadius: "50%", animation: "spin 0.8s linear infinite" },

  // HOME
  homeWrap: { display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 24px 60px", minHeight: "100vh" },
  homeHeader: { textAlign: "center", marginBottom: 8 },
  poleIcon: { fontSize: 56, marginBottom: 8 },
  homeName: { fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 700, color: "#C8A96E", margin: 0, letterSpacing: "0.02em" },
  homeTagline: { color: "#777", fontSize: 14, letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 6 },
  divider: { display: "flex", alignItems: "center", gap: 12, width: "100%", maxWidth: 340, margin: "24px 0" },
  dividerLine: { flex: 1, height: 1, background: "#2A2A2A" },
  dividerIcon: { fontSize: 18, color: "#C8A96E" },
  homeCards: { display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 340 },
  cardBtn: { display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "20px 24px", borderRadius: 16, background: "#1C1C1C", border: "1px solid #2A2A2A", cursor: "pointer", textAlign: "left", position: "relative", transition: "all 0.2s" },
  cardBtnAlt: { background: "#161208", border: "1px solid #3A2E1A" },
  cardIcon: { fontSize: 28, marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: 700, color: "#EEE", fontFamily: "'Playfair Display', serif" },
  cardSub: { fontSize: 13, color: "#777", marginTop: 4 },
  cardArrow: { position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", color: "#C8A96E", fontSize: 20 },
  homeFooter: { color: "#333", fontSize: 11, marginTop: 40, letterSpacing: "0.1em", textTransform: "uppercase" },

  // GENERIC
  wrap: { maxWidth: 480, margin: "0 auto", minHeight: "100vh" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", borderBottom: "1px solid #1F1F1F", background: "#111", position: "sticky", top: 0, zIndex: 10 },
  backBtn: { background: "none", border: "none", color: "#C8A96E", cursor: "pointer", fontSize: 14, fontFamily: "'DM Sans', sans-serif" },
  topTitle: { color: "#EEE", fontWeight: 600, fontSize: 15, fontFamily: "'Playfair Display', serif" },

  // STEPS
  stepRow: { display: "flex", justifyContent: "space-between", padding: "16px 20px", background: "#141414", borderBottom: "1px solid #1F1F1F" },
  stepItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 2 },
  stepDot: { width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 },
  stepContent: { padding: "24px 16px 80px" },
  stepTitle: { fontFamily: "'Playfair Display', serif", color: "#C8A96E", fontSize: 20, marginBottom: 20 },

  // SERVICES GRID
  serviceGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 },
  serviceCard: { borderRadius: 12, padding: "16px 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", transition: "all 0.2s" },
  svName: { fontSize: 14, fontWeight: 600, color: "#EEE", textAlign: "center" },
  svDur: { fontSize: 12, color: "#777" },
  svPrice: { fontSize: 15, fontWeight: 700, color: "#C8A96E" },

  // DATE
  dateInput: { width: "100%", padding: "14px", background: "#1C1C1C", border: "1px solid #2A2A2A", borderRadius: 10, color: "#EEE", fontSize: 16, marginBottom: 20, boxSizing: "border-box", colorScheme: "dark" },

  // TIME GRID
  timeGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 },
  timeSlot: { padding: "10px 4px", borderRadius: 8, fontSize: 13, border: "none", transition: "all 0.15s", fontFamily: "'DM Sans', sans-serif" },

  // FORM
  input: { width: "100%", padding: "12px 14px", background: "#1C1C1C", border: "1px solid #2A2A2A", borderRadius: 10, color: "#EEE", fontSize: 14, marginBottom: 12, boxSizing: "border-box", outline: "none", fontFamily: "'DM Sans', sans-serif" },
  label: { display: "block", color: "#888", fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" },

  // BUTTONS
  btnPrimary: { width: "100%", padding: "14px", background: "#C8A96E", color: "#1A1208", borderRadius: 10, border: "none", fontWeight: 700, fontSize: 15, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "opacity 0.2s" },
  btnSecondary: { padding: "12px 20px", background: "#1C1C1C", color: "#AAA", borderRadius: 10, border: "1px solid #2A2A2A", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" },
  navRow: { display: "flex", gap: 10, marginTop: 8 },

  // SUMMARY / WARNING
  summaryBox: { background: "#1A1A1A", borderRadius: 12, padding: "4px 16px", marginBottom: 16, border: "1px solid #2A2A2A" },
  warningBox: { display: "flex", gap: 12, alignItems: "flex-start", background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 10, padding: "12px", marginBottom: 16 },
  warningText: { color: "#D4A054", fontSize: 13, lineHeight: 1.5, margin: 0 },

  // SUCCESS
  successCard: { margin: 20, background: "#1A1A1A", borderRadius: 16, padding: 24, border: "1px solid #2A2A2A" },
  successCheck: { width: 60, height: 60, borderRadius: "50%", background: "rgba(16,185,129,0.15)", border: "2px solid #10B981", color: "#10B981", fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  successTitle: { fontFamily: "'Playfair Display', serif", color: "#C8A96E", textAlign: "center", marginBottom: 4 },
  successId: { textAlign: "center", color: "#888", fontSize: 13, marginBottom: 16 },
  successDetails: { background: "#111", borderRadius: 10, padding: "4px 16px", marginBottom: 16 },

  // ADMIN
  pinCard: { margin: 40, background: "#1A1A1A", borderRadius: 16, padding: 32, textAlign: "center", border: "1px solid #2A2A2A" },
  tabRow: { display: "flex", borderBottom: "1px solid #1F1F1F", background: "#141414" },
  tabBtn: { flex: 1, padding: "14px 0", background: "none", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, padding: "16px 0" },
  statCard: { background: "#1A1A1A", borderRadius: 10, padding: "12px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, border: "1px solid" },
  filterRow: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 },
  filterBtn: { padding: "6px 12px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" },
  apptCard: { background: "#1A1A1A", borderRadius: 12, padding: 16, marginBottom: 10, border: "1px solid #252525" },
  apptHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  apptName: { fontSize: 16, fontWeight: 700, color: "#EEE", marginBottom: 6 },
  apptMeta: { fontSize: 13, color: "#888" },
  apptActions: { display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 },
  actionBtn: { padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: "rgba(200,169,110,0.1)", color: "#C8A96E", fontFamily: "'DM Sans', sans-serif" },
  badge: { padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 },
  formCard: { background: "#1A1A1A", borderRadius: 12, padding: 20, marginBottom: 12, border: "1px solid #252525" },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;600;700&display=swap');
  * { box-sizing: border-box; }
  body { margin: 0; background: #111; }
  input[type=date]::-webkit-calendar-picker-indicator { filter: invert(0.6); }
  @keyframes spin { to { transform: rotate(360deg); } }
  .card-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(200,169,110,0.1) !important; }
  .service-card:hover { transform: scale(1.02); }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
`;
