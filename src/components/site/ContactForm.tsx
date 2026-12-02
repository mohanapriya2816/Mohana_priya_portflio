"use client";

import { useActionState, useEffect, useState } from "react";
import { Send } from "lucide-react";
import { sendMessage, type ContactState } from "@/app/contact/actions";
import "./contact.css";

const initial: ContactState = { ok: false };

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(sendMessage, initial);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  useEffect(() => {
    if (state.ok) {
      setName("");
      setEmail("");
      setMessage("");
    }
  }, [state]);

  if (state.ok) {
    return (
      <p className="cf-ok">
        Thank you! Your message has been sent. I will read it and reply by email.
      </p>
    );
  }

  return (
    <form className="cf" action={formAction}>
      <label>
        Your name
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
      </label>
      <label>
        Your email
        <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} required />
      </label>
      <label>
        Message
        <textarea name="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} required />
        <span className="cf-count">{message.length} / 2000</span>
      </label>

      {/* Spam trap: hidden from people, visible to bots */}
      <div className="cf-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input type="hidden" name="t" value={startedAt} />

      <button disabled={pending}>
        <Send size={16} /> {pending ? "Sending..." : "Send message"}
      </button>
      {state.error && <p className="cf-err">{state.error}</p>}
    </form>
  );
}
