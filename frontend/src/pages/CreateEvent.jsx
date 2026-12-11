import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function CreateEvent() {
  const [form, setForm] = useState({
    name:"", description:"", category:"", date:"", startTime:"", endTime:"",
    venue:"", mode:"offline", organizerName:"", contactEmail:"", banner:"",
    maxRegistrations:100, tickets:[{name:"General",quantity:100}]
  });
  const [error,setError] = useState("");
  const navigate = useNavigate();
  function change(e) { setForm({...form,[e.target.name]:e.target.value}); }
  async function submit(e) {
    e.preventDefault(); setError("");
    try {
      const {data}=await api.post("/events", {...form,maxRegistrations:Number(form.maxRegistrations)});
      navigate(`/events/${data._id}/builder`);
    } catch(err) { setError(err.response?.data?.message || "Could not create event"); }
  }
  return <section className="panel">
    <p className="eyebrow">STEP 1 OF 2</p><h1>Create event</h1>
    <form onSubmit={submit} className="form-grid">
      <label className="full">Event name<input name="name" required value={form.name} onChange={change}/></label>
      <label className="full">Description<textarea name="description" value={form.description} onChange={change}/></label>
      <label>Category<input name="category" value={form.category} onChange={change} placeholder="Technology"/></label>
      <label>Date<input type="date" name="date" required value={form.date} onChange={change}/></label>
      <label>Start time<input type="time" name="startTime" value={form.startTime} onChange={change}/></label>
      <label>End time<input type="time" name="endTime" value={form.endTime} onChange={change}/></label>
      <label>Event mode<select name="mode" value={form.mode} onChange={change}><option value="offline">Offline</option><option value="online">Online</option></select></label>
      <label>Venue / meeting link<input name="venue" value={form.venue} onChange={change}/></label>
      <label>Organizer name<input name="organizerName" value={form.organizerName} onChange={change}/></label>
      <label>Contact email<input type="email" name="contactEmail" value={form.contactEmail} onChange={change}/></label>
      <label className="full">Banner image URL<input name="banner" value={form.banner} onChange={change} placeholder="https://..."/></label>
      <label>Maximum registrations<input type="number" min="1" name="maxRegistrations" value={form.maxRegistrations} onChange={change}/></label>
      {error && <p className="error full">{error}</p>}
      <div className="full"><button>Create and continue to page builder</button></div>
    </form>
  </section>;
}
