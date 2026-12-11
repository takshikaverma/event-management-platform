import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

const blankField = () => ({ label: "", name: "", type: "text", required: false, options: [] });
const blankSection = () => ({ title: "", type: "content", content: "", image: "", visible: true });

export default function Builder() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { api.get(`/events/${id}`).then(r => setEvent(r.data)).catch(e => setError(e.response?.data?.message || "Could not load event")); }, [id]);
  if (!event) return <p>{error || "Loading event..."}</p>;

  function update(key, value) { setEvent({ ...event, [key]: value }); }
  function updateField(index, key, value) {
    const fields = [...event.formFields]; fields[index] = { ...fields[index], [key]: value };
    update("formFields", fields);
  }
  function updateSection(index, key, value) {
    const sections = [...event.sections]; sections[index] = { ...sections[index], [key]: value };
    update("sections", sections);
  }
  function updateTicket(index, key, value) {
    const tickets = [...event.tickets]; tickets[index] = { ...tickets[index], [key]: value };
    update("tickets", tickets);
  }
  async function save(status) {
    setError(""); setMessage("");
    try {
      const { data } = await api.put(`/events/${id}`, event);
      if (status) await api.patch(`/events/${id}/publish`, { status });
      const refreshed = status ? { ...data, status } : data;
      setEvent(refreshed); setMessage(status === "published" ? "Event published successfully!" : "Changes saved.");
    } catch (e) { setError(e.response?.data?.message || "Could not save changes"); }
  }
  return <div className="builder">
    <div className="page-heading"><div><p className="eyebrow">STEP 2 OF 2</p><h1>Event page builder</h1><p>{event.name}</p></div><Link to="/dashboard">Back to dashboard</Link></div>
    <section className="panel">
      <h2>Landing page content</h2>
      <label>Event description<textarea value={event.description || ""} onChange={e => update("description", e.target.value)} /></label>
      <label>Banner image URL<input value={event.banner || ""} onChange={e => update("banner", e.target.value)} /></label>
      <label>Primary color<input type="color" value={event.theme?.primaryColor || "#2457d6"} onChange={e => update("theme", { ...event.theme, primaryColor: e.target.value })} /></label>
      <h3>Page sections</h3>
      {event.sections.map((section, i) => <div className="builder-item" key={section._id || i}>
        <label>Section title<input value={section.title} onChange={e => updateSection(i, "title", e.target.value)} /></label>
        <label>Content<textarea value={section.content} onChange={e => updateSection(i, "content", e.target.value)} /></label>
        <label>Image URL<input value={section.image || ""} onChange={e => updateSection(i, "image", e.target.value)} /></label>
        <div className="actions"><button type="button" className="secondary" disabled={i === 0} onClick={() => { const a = [...event.sections];[a[i - 1], a[i]] = [a[i], a[i - 1]]; update("sections", a); }}>Move up</button><button type="button" className="secondary" onClick={() => update("sections", event.sections.filter((_, n) => n !== i))}>Remove</button></div>
      </div>)}
      <button type="button" className="secondary" onClick={() => update("sections", [...event.sections, blankSection()])}>+ Add section</button>
    </section>

    <section className="panel">
      <h2>Dynamic registration form</h2>
      <p className="muted">Add the information you want attendees to submit.</p>
      {event.formFields.map((field, i) => <div className="builder-item" key={field._id || i}>
        <label>Field label<input value={field.label} onChange={e => updateField(i, "label", e.target.value)} /></label>
        <label>Field key<input value={field.name} onChange={e => updateField(i, "name", e.target.value.replace(/\W/g, ""))} /></label>
        <label>Type<select value={field.type} onChange={e => updateField(i, "type", e.target.value)}>
          {["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date"].map(t => <option key={t}>{t}</option>)}
        </select></label>
        {["dropdown", "radio", "checkbox"].includes(field.type) && <label>Options (comma separated)<input value={(field.options || []).join(",")} onChange={e => updateField(i, "options", e.target.value.split(",").map(x => x.trim()).filter(Boolean))} /></label>}
        <label className="inline-label"><input type="checkbox" checked={field.required} onChange={e => updateField(i, "required", e.target.checked)} /> Required field</label>
        <button type="button" className="secondary" onClick={() => update("formFields", event.formFields.filter((_, n) => n !== i))}>Remove field</button>
      </div>)}
      <button type="button" className="secondary" onClick={() => update("formFields", [...event.formFields, blankField()])}>+ Add form field</button>
    </section>

    <section className="panel">
      <h2>Ticket categories & capacity</h2>
      <label>Maximum event registrations<input type="number" min="1" value={event.maxRegistrations} onChange={e => update("maxRegistrations", Number(e.target.value))} /></label>
      {event.tickets.map((ticket, i) => <div className="ticket-row" key={ticket._id || i}>
        <label>Category name<input value={ticket.name} onChange={e => updateTicket(i, "name", e.target.value)} /></label>
        <label>Quantity<input type="number" min="1" value={ticket.quantity} onChange={e => updateTicket(i, "quantity", Number(e.target.value))} /></label>
        <button type="button" className="secondary" onClick={() => update("tickets", event.tickets.filter((_, n) => n !== i))}>Remove</button>
      </div>)}
      <button type="button" className="secondary" onClick={() => update("tickets", [...event.tickets, { name: "", quantity: 25 }])}>+ Add ticket category</button>
    </section>

    <section className="panel">
      <h2>Preview</h2>
      <div className="preview" style={{ "--event-color": event.theme?.primaryColor || "#2457d6" }}>
        {event.banner && <img src={event.banner} alt="Event banner" />}
        <h2>{event.name}</h2><p>{event.description}</p>
        <p>{new Date(event.date).toLocaleDateString()} · {event.venue}</p>
        {event.sections.filter(s => s.visible).map((s, i) => <div key={i}><h3>{s.title}</h3><p>{s.content}</p>{s.image && <img src={s.image} alt="" />}</div>)}
        <button type="button">Register for event</button>
      </div>
    </section>
    {error && <p className="error">{error}</p>}{message && <p className="success">{message}</p>}
    <div className="sticky-actions"><button onClick={() => save()}>Save changes</button><button onClick={() => save("published")}>Publish event</button></div>
  </div>;
}
