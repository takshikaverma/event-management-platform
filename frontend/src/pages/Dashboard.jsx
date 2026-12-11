import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/events").then(r => setEvents(r.data)).catch(e => setError(e.response?.data?.message || "Could not load events")); }, []);
  const active = events.filter(e => e.status === "published").length;
  return <div>
    <div className="page-heading"><div><p className="eyebrow">ORGANIZATION WORKSPACE</p><h1>Dashboard</h1><p>Manage your events and registrations.</p></div><Link className="button" to="/events/new">+ Create event</Link></div>
    <div className="stats">
      <article><span>Total events</span><strong>{events.length}</strong></article>
      <article><span>Published events</span><strong>{active}</strong></article>
      <article><span>Registrations</span><strong>See event details</strong></article>
    </div>
    <h2>Your events</h2>
    {error && <p className="error">{error}</p>}
    {events.length === 0 ? <div className="empty">No events yet. Create your first event.</div> :
      <div className="event-grid">{events.map(event => <article className="event-card" key={event._id}>
        {event.banner && <img src={event.banner} alt="" />}
        <div className="event-card-body"><span className={`status ${event.status}`}>{event.status}</span><h3>{event.name}</h3><p>{new Date(event.date).toLocaleDateString()} · {event.venue || event.mode}</p>
          <div className="actions"><Link to={`/events/${event._id}/builder`}>Edit / Build page</Link><Link to={`/events/${event._id}/participants`}>Participants</Link>{event.status === "published" && <Link to={`/event/${event.slug}`} target="_blank">Public page ↗</Link>}</div>
        </div>
      </article>)}</div>}
  </div>;
}
