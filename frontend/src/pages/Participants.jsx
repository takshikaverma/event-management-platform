import React, { useEffect,useState } from "react";
import { useParams,Link } from "react-router-dom";
import api from "../services/api";

export default function Participants() {
  const {id}=useParams();
  const [rows,setRows]=useState([]);
  const [query,setQuery]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{api.get(`/events/${id}/participants`).then(r=>setRows(r.data)).catch(e=>setError(e.response?.data?.message||"Could not load participants"));},[id]);
  const filtered=rows.filter(r=>[r.attendeeName,r.attendeeEmail,r.attendeePhone].join(" ").toLowerCase().includes(query.toLowerCase()));
  async function exportCSV() {
    try {
      const response=await api.get(`/registrations/${id}/export`,{responseType:"blob"});
      const url=URL.createObjectURL(response.data);const a=document.createElement("a");
      a.href=url;a.download="participants.csv";a.click();URL.revokeObjectURL(url);
    } catch {setError("Could not export CSV");}
  }
  return <section><div className="page-heading">
    <div>
    <h1>Participants</h1>
    <p>{rows.length} registrations</p>
    </div>
    <button onClick={exportCSV}>Export CSV</button>
    </div>
    <input placeholder="Search name, email or phone" value={query} onChange={e=>setQuery(e.target.value)}/>
    {error&&<p className="error">{error}</p>}
    <div className="table-wrap"><table><thead><tr><th>Registration ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Registered</th></tr></thead>
      <tbody>{filtered.map(r=>
      <tr key={r._id}>
      <td>{r.registrationId}</td>
      <td>{r.attendeeName}</td><td>{r.attendeeEmail}</td>
      <td>{r.attendeePhone}</td>
      <td>{new Date(r.createdAt).toLocaleString()}</td></tr>)}</tbody>
    </table></div><p><Link to="/dashboard">← Dashboard</Link></p>
  </section>;
}
