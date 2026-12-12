import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function PublicEvent() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [answers, setAnswers] = useState({});
  const [ticketId, setTicketId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    api
      .get(`/events/public/${slug}`)
      .then((r) => {
        setEvent(r.data);
        if (r.data.tickets[0]) setTicketId(r.data.tickets[0]._id);
      })
      .catch((e) => setError(e.response?.data?.message || "Event not found"));
  }, [slug]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const { data } = await api.post(`/registrations/public/${slug}`, {
        ticketId,
        answers,
      });

      // Show successful registration message
      setSuccess(
        `Registration complete! Your registration ID is ${data.registrationId}`,
      );

      // Clear all previously entered answers
      setAnswers({});

      // Reset ticket selection to the first ticket category
      setTicketId(event.tickets[0]?._id || "");

      // Reset all visible form fields
      e.target.reset();
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  }

  if (!event) return <p>{error || "Loading event..."}</p>;
  const closed = !event.registrationOpen || event.remainingSeats <= 0;
  return (
    <article
      className="public-event"
      style={{ "--event-color": event.theme?.primaryColor || "#2457d6" }}
    >
      {event.banner && (
        <img className="hero-image" src={event.banner} alt={event.name} />
      )}
      <p className="eyebrow">{event.category}</p>
      <h1>{event.name}</h1>
      <p>
        {new Date(event.date).toLocaleDateString()} · {event.startTime} ·{" "}
        {event.venue}
      </p>
      <p>{event.description}</p>
      <p>
        <strong>{event.remainingSeats}</strong> seats remaining
      </p>
      {event.sections
        .filter((s) => s.visible)
        .map((s) => (
          <section className="panel" key={s._id}>
            <h2>{s.title}</h2>
            <p>{s.content}</p>
            {s.image && <img className="section-image" src={s.image} alt="" />}
          </section>
        ))}
      <section className="panel">
        <h2>Register for this event</h2>
        {closed ? (
          <p>Registration is currently closed.</p>
        ) : (
          <form onSubmit={submit}>
            <label>
              Ticket category
              <select
                required
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
              >
                {event.tickets.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} — {Math.max(0, t.quantity - t.registered)} seats
                    left
                  </option>
                ))}
              </select>
            </label>
            {event.formFields.map((field) => (
              <label key={field._id}>
                {field.label}
                {field.required ? " *" : ""}
                {field.type === "textarea" ? (
                  <textarea
                    required={field.required}
                    value={answers[field.name] || ""}
                    onChange={(e) =>
                      setAnswers({ ...answers, [field.name]: e.target.value })
                    }
                  />
                ) : ["dropdown", "radio"].includes(field.type) ? (
                  <select
                    required={field.required}
                    defaultValue=""
                    onChange={(e) =>
                      setAnswers({ ...answers, [field.name]: e.target.value })
                    }
                  >
                    <option value="">Choose...</option>
                    {field.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : field.type === "checkbox" ? (
                  <div>
                    {field.options.map((o) => (
                      <label className="inline-label" key={o}>
                        <input
                          type="checkbox"
                          onChange={(e) => {
                            const old = answers[field.name] || [];
                            setAnswers({
                              ...answers,
                              [field.name]: e.target.checked
                                ? [...old, o]
                                : old.filter((x) => x !== o),
                            });
                          }}
                        />
                        {o}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    type={
                      field.type === "phone"
                        ? "tel"
                        : field.type === "number"
                          ? "number"
                          : field.type === "date"
                            ? "date"
                            : field.type === "email"
                              ? "email"
                              : "text"
                    }
                    required={field.required}
                    value={answers[field.name] || ""}
                    onChange={(e) =>
                      setAnswers({ ...answers, [field.name]: e.target.value })
                    }
                  />
                )}
              </label>
            ))}
            {error && <p className="error">{error}</p>}
            {success && <p className="success">{success}</p>}
            <button>Complete free registration</button>
          </form>
        )}
      </section>
    </article>
  );
}
