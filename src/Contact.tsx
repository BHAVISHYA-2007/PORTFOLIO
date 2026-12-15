import { useState } from "react";
import { profile as p } from "./profile";
import { Heading } from "./motion";
import { ArrowUpRight, Download } from "lucide-react";
export function Social() {
  return (
    <div className="links">
      {Object.entries(p.social).map(([k, v]) => (
        <a key={k} href={v}>
          {k} ↗
        </a>
      ))}
    </div>
  );
}
export function Resume() {
  return (
    <a className="btn" href={p.resume} download="Bhavishya-Bhati.pdf">
      Résumé <Download size={19} />
    </a>
  );
}
export function Contact() {
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT;
  const [status, set] = useState("");
  return (
    <section id="contact" className="pair">
      <div>
        <Heading
          label="07 | Contact"
          title="Have an idea? Let’s build something."
        />
        <p>
          I’m always up for a conversation about technology, a new experiment or
          a collaboration.
        </p>
        <a className="email" href={"mailto:" + p.email}>
          {p.email} ↗
        </a>
        <Social />
        <Resume />
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            data = new FormData(form);
          const [name, email, subject, message] = [
            "name",
            "email",
            "subject",
            "message",
          ].map((k) => String(data.get(k)).trim());
          if (!name || !subject || !message)
            return set("Please fill out every field.");
          if (!endpoint) {
            location.href =
              "mailto:" +
              p.email +
              "?subject=" +
              encodeURIComponent(subject) +
              "&body=" +
              encodeURIComponent(message + "\n\n" + name + " · " + email);
            set(
              "Send the draft in your email app. If it didn’t open, use the email link.",
            );
            return;
          }
          set("Sending…");
          try {
            const response = await fetch(endpoint, {
              method: "POST",
              body: data,
              headers: { Accept: "application/json" },
              signal: AbortSignal.timeout(15000),
            });
            if (!response.ok) throw Error();
            form.reset();
            set("Message sent. Thank you!");
          } catch {
            set("Delivery failed. Please try again or email me directly.");
          }
        }}
      >
        {["Name", "Email", "Subject", "Message"].map((k) => (
          <label key={k}>
            {k}
            {k === "Message" ? (
              <textarea
                required
                name="message"
                rows={4}
                maxLength={endpoint ? 4000 : 1000}
              />
            ) : (
              <input
                required
                type={k === "Email" ? "email" : "text"}
                name={k.toLowerCase()}
                maxLength={150}
              />
            )}
          </label>
        ))}
        <button className="btn lime" disabled={status === "Sending…"}>
          {endpoint ? "Send message" : "Open email draft"} <ArrowUpRight />
        </button>
        <p role="status">{status}</p>
      </form>
    </section>
  );
}
