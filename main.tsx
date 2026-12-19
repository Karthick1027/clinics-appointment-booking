import { AnalyticsPreference } from "./Analytics";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Phone,
  Clock3,
  MapPin,
  CalendarDays,
  CalendarCheck,
  Stethoscope,
  HeartHandshake,
  Hospital,
  Menu,
  X,
  Plus,
  ZoomIn,
  Leaf,
} from "lucide-react";
import { c, now, validSlot, phonePattern } from "./clinic";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./style.css";

const nav = [
  ["Home", "/"],
  ["Treatments", "/treatments"],
  ["Doctors", "/doctors"],
  ["About Us", "/about"],
  ["Patient Guide", "/guide"],
  ["Contact", "/contact"],
];
const path = location.pathname.replace(/\/$/, "") || "/";
const [page, id] = path.slice(1).split("/");
const home = path === "/";
const service = c.services.find((s) => s.id === id);
const doctor = c.doctors.find((d) => d.id === id);
const title =
  service?.name ||
  doctor?.name ||
  nav.find((n) => n[1] === path)?.[0] ||
  (page === "book" ? "Book Appointment" : "Page not found");
document.title = (home ? c.tagline : title) + " | " + c.name;
for (const [selector, value] of [
  ['[property="og:title"]', document.title],
  ['[property="og:image"]', new URL(c.hero, location.href).href],
  ['[property="og:description"]', service?.text || doctor?.bio || c.about],
  [
    '[name="description"]',
    service?.text || doctor?.bio || title + " — " + c.about,
  ],
])
  document.querySelector(selector)?.setAttribute("content", value);
Object.entries(c.colors).forEach(([k, v]) =>
  document.documentElement.style.setProperty("--" + k, v),
);
const wa = (text = "") =>
  c.whatsapp
    ? "https://wa.me/" +
      c.whatsapp.replace(/\D/g, "") +
      "?text=" +
      encodeURIComponent(text)
    : "";
function Whats() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M3.7 17.2A10 10 0 1 1 7 20.6L2 22z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8 6c-5 3 5 14 9 11l1-2-4-2-1 1q-2-1-3-3l1-1-2-4z"
      />
    </svg>
  );
}
function ContactLink({
  kind,
  children,
  className = "",
  message = "",
}: {
  kind: "Call" | "WhatsApp" | "Directions";
  children?: React.ReactNode;
  className?: string;
  message?: string;
}) {
  const href =
    kind === "Call"
      ? c.phone && "tel:" + c.phone.replace(/\s/g, "")
      : kind === "WhatsApp"
        ? wa(message)
        : c.map;
  return (
    <a
      className={className}
      href={href || "/contact?setup=" + kind}
      onClick={(e) => {
        if (!href) {
          e.preventDefault();
          (document.getElementById("notice") as HTMLDialogElement).showModal();
        }
      }}
    >
      {kind === "Call" ? (
        <Phone />
      ) : kind === "WhatsApp" ? (
        <Whats />
      ) : (
        <MapPin />
      )}
      {children || kind}
    </a>
  );
}
function Book({
  s = "",
  d = "",
  children = "Book Appointment",
}: {
  s?: string;
  d?: string;
  children?: React.ReactNode;
}) {
  return (
    <a
      className="btn"
      href={
        s ? "/book?" + new URLSearchParams({ service: s, doctor: d }) : "/book"
      }
    >
      <CalendarDays />
      {children}
    </a>
  );
}
function Logo() {
  return (
    <a className="logo" href="/">
      <img src={c.logo} alt="" />
      {c.name}
    </a>
  );
}
function Links() {
  return (
    <>
      {nav.map(([label, url]) => (
        <a
          key={url}
          href={url}
          aria-current={
            (url === "/" ? home : path.startsWith(url)) ? "page" : undefined
          }
        >
          {label}
        </a>
      ))}
    </>
  );
}
function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const scroll = () =>
      document.body.classList.toggle("scrolled", scrollY > 34);
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <>
      <div className="info">
        <div className="wrap row">
          <span>
            <Clock3 />
            {c.hours}
          </span>
          <span>
            <MapPin />
            {c.city}
          </span>
          <ContactLink kind="Call">{c.phone || "Call reception"}</ContactLink>
        </div>
      </div>
      <header>
        <div className="wrap row">
          <Logo />
          <nav>
            <Links />
          </nav>
          <ContactLink kind="WhatsApp" className="wa">
            <span>WhatsApp</span>
          </ContactLink>
          <Book />
          <button
            className="menu"
            aria-label="Open menu"
            onClick={() => menu.current?.showModal()}
          >
            <Menu />
          </button>
        </div>
      </header>
      <dialog ref={menu} className="drawer">
        <button aria-label="Close menu" onClick={() => menu.current?.close()}>
          <X />
        </button>
        <Links />
        <Book />
      </dialog>
      <dialog id="notice">
        <form method="dialog">
          <button aria-label="Close">
            <X />
          </button>
        </form>
        <h3>Demo clinic</h3>Live contact details and directions haven’t been
        added yet. You can try the appointment form with sample details.
      </dialog>
      <div className="dock">
        <ContactLink kind="Call" />
        <ContactLink kind="WhatsApp" />
        <Book />
      </div>
    </>
  );
}
function Hero() {
  return (
    <>
      <div className="hero">
        <img
          fetchPriority="high"
          src={c.hero}
          alt="Doctor listening to a patient"
        />
        <div className="wrap">
          <div className="eyebrow">
            <Leaf />
            {c.tagline}
          </div>
          <h1>
            Your Health
            <br />
            Deserves
            <br />
            <em>Thoughtful Care.</em>
          </h1>
          <p>
            Professional healthcare, compassionate doctors and personalised
            treatment for you and your family.
          </p>
          <div className="actions">
            <Book>Book an Appointment</Book>
            <ContactLink kind="Call" className="btn outline">
              Call the Clinic
            </ContactLink>
          </div>
          <a className="float" href="/book">
            <i>
              <CalendarCheck />
            </i>
            <span>
              <b>Appointment requests</b>Choose your preferred time
            </span>
            <ArrowUpRight />
          </a>
        </div>
      </div>
      <div className="trust wrap">
        {[Stethoscope, HeartHandshake, Hospital, CalendarCheck].map(
          (Icon, i) => (
            <div key={i}>
              <i>
                <Icon />
              </i>
              {
                [
                  "Experienced Doctors",
                  "Patient-Focused Care",
                  "Modern Facilities",
                  "Easy Booking",
                ][i]
              }
            </div>
          ),
        )}
      </div>
    </>
  );
}
function Section({
  label,
  heading,
  children,
  link,
  shade = false,
}: {
  label: string;
  heading: string;
  children: React.ReactNode;
  link?: string[];
  shade?: boolean;
}) {
  const H =
    home || page === "about" || heading === "Frequently Asked Questions"
      ? "h2"
      : "h1";
  return (
    <section className={shade ? "shade" : ""}>
      <div className="wrap">
        <div className="eyebrow">{label}</div>
        <div className="row heading">
          <H>{heading}</H>
          {link && (
            <a href={link[1]}>
              {link[0]}
              <ArrowRight />
            </a>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
function Cards({ profiles = false }) {
  return (
    <Section
      shade
      label={profiles ? "Our doctors · Demo profiles" : "Our treatments"}
      heading={profiles ? "Meet Your Doctors" : "Care for Every Need"}
      link={
        home
          ? profiles
            ? ["View all doctors", "/doctors"]
            : ["View all treatments", "/treatments"]
          : undefined
      }
    >
      <div className="grid">
        {(profiles ? c.doctors : c.services).map((item) => {
          const doc = "specialty" in item ? item : null;
          const url = (profiles ? "/doctors/" : "/treatments/") + item.id;
          return (
            <article key={item.id}>
              <a className="photo" href={url}>
                <img loading="lazy" src={item.image} alt={item.name} />
              </a>
              <div>
                <h3>
                  <a href={url}>
                    {item.name}
                    <ArrowUpRight />
                  </a>
                </h3>
                {doc ? (
                  <>
                    <b>{doc.specialty}</b>
                    <p>{doc.availability}</p>
                    <small>
                      Qualifications · {doc.qualifications}
                      <br />
                      Experience · {doc.experience}
                    </small>
                  </>
                ) : (
                  <p>{"text" in item && item.text}</p>
                )}
                <div className="actions">
                  <a href={url}>{doc ? "View profile" : "Learn more"}</a>
                  <Book s={doc?.service || item.id} d={doc?.id} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
function About() {
  const H = home ? "h2" : "h1";
  return (
    <section>
      <div className="wrap split">
        <img loading="lazy" src={c.facilities[0][1]} alt="Clinic reception" />
        <div>
          <div className="eyebrow">About {c.name}</div>
          <H>Care That Starts With Listening</H>
          <p>{c.about}</p>
          <p>{c.philosophy}</p>
          {home && (
            <a href="/about">
              Read more <ArrowRight />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
function Visit() {
  return (
    <Section label="Patient guide" heading="What to Expect at Your Visit">
      <div className="steps">
        {[
          "Book Your Visit",
          "Meet the Doctor",
          "Consultation & Exam",
          "Treatment Plan",
          "Follow-up Care",
        ].map((x, i) => (
          <div key={x}>
            <i>0{i + 1}</i>
            <b>{x}</b>
            <p>
              {
                [
                  "Request a time and wait for confirmation.",
                  "Check in and share your goals.",
                  "Discuss your concerns and any relevant reports.",
                  "Review options and agree on next steps.",
                  "Arrange a review if needed.",
                ][i]
              }
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
function Gallery() {
  const [index, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  return (
    <Section label="Facilities" heading="Inside Our Clinic">
      <div className="gallery">
        {c.facilities.map(([name, img], i) => (
          <button
            key={name}
            onClick={() => {
              set(i);
              ref.current?.showModal();
            }}
          >
            <img loading="lazy" src={img} alt="" />
            <span>
              {name}
              <ZoomIn />
            </span>
          </button>
        ))}
      </div>
      <dialog ref={ref} className="light">
        <button aria-label="Close gallery" onClick={() => ref.current?.close()}>
          <X />
        </button>
        <img src={c.facilities[index][1]} alt={c.facilities[index][0]} />
        {c.facilities[index][0]}
      </dialog>
    </Section>
  );
}
function Reviews() {
  return (
    <Section shade label="Sample testimonials" heading="Patient Stories">
      <div className="split">
        {c.reviews.map(([name, s, q]) => (
          <div key={name}>
            <h3>“{q}”</h3>
            {name} · {s}
          </div>
        ))}
      </div>
    </Section>
  );
}
function Contact() {
  return (
    <Section label={c.city + " · Demo location"} heading="Find Our Clinic">
      <div className="split">
        <div>
          <h3>{c.address || "Address to be supplied"}</h3>
          <p>{c.hours}</p>
          <ContactLink kind="Directions">Get directions</ContactLink>
        </div>
        <div>
          <p>
            Phone · {c.phone || "Not configured"}
            <br />
            WhatsApp · {c.whatsapp || "Not configured"}
          </p>
          <div className="actions">
            <ContactLink kind="Call" className="btn">
              Call now
            </ContactLink>
            <ContactLink kind="WhatsApp" className="btn outline" />
          </div>
        </div>
      </div>
    </Section>
  );
}
function FAQ() {
  return (
    <Section shade label="Patient guide" heading="Frequently Asked Questions">
      {c.faq.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus />
          </summary>
          <p>{a || c.hours}</p>
        </details>
      ))}
    </Section>
  );
}
function Booking() {
  const H = home ? "h2" : "h1";
  const params = new URLSearchParams(location.search);
  const [s, set] = useState(params.get("service") || ""),
    [status, update] = useState(""),
    [message, draft] = useState(""),
    [date, choose] = useState("");
  const pending = useRef(false);
  const done = status.startsWith("Request submitted");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current || done) return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    if (data.name.trim().length < 2) return update("Please enter your name.");
    if (!validSlot(data.date, data.time))
      return update("Please choose a future time during clinic hours.");
    draft(
      [
        "Appointment request",
        data.name,
        data.mobile,
        c.services.find((x) => x.id === s)?.name,
        c.doctors.find((x) => x.id === data.doctor)?.name || "Any doctor",
        date,
        data.time,
        c.booking.zone,
      ].join(" · "),
    );
    if (!c.booking.api)
      return update(
        c.whatsapp
          ? "Open WhatsApp below and send your request to the clinic."
          : "Booking is not configured.",
      );
    pending.current = true;
    update("Sending…");
    try {
      const res = await fetch(c.booking.api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      });
      if (res.status === 409)
        return update(
          "A request already exists for this number, department and time. This does not confirm your appointment.",
        );
      if (!res.ok) throw Error();
      const result = await res.json();
      if (!result.id) throw Error();
      update(
        "Request submitted · " +
          result.id +
          ". Your visit is not confirmed. This demo saves requests locally only.",
      );
    } catch {
      update(
        "Submission could not be verified. Please check with reception before retrying.",
      );
    } finally {
      pending.current = false;
    }
  }
  return (
    <section className="booking">
      <div className="wrap split">
        <div>
          <div className="eyebrow">Book an appointment</div>
          <H>Your Health Journey Starts Here.</H>
          <p>
            Choose your preferred date and time. The clinic must confirm your
            visit separately.
          </p>
          <p>
            {c.hours} · {c.booking.zone}
          </p>
        </div>
        <form
          onSubmit={submit}
          onChange={() => {
            draft("");
            update("");
          }}
        >
          <p>
            Portfolio demo · Use fictional details only. Requests are stored
            locally. * Required
          </p>
          <fieldset disabled={pending.current || done}>
            <label>
              Patient name *
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              Mobile number *
              <input
                type="tel"
                name="mobile"
                required
                pattern={phonePattern}
                title="7–15 digits, optional leading +"
                placeholder="+971…"
              />
            </label>
            <label>
              Email address
              <input name="email" type="email" maxLength={200} />
            </label>
            <label>
              Department *
              <select
                required
                name="service"
                value={s}
                onChange={(e) => set(e.target.value)}
              >
                <option value="">Select treatment</option>
                {c.services.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="wide">
              Preferred doctor
              <select
                name="doctor"
                key={s}
                defaultValue={params.get("doctor") || ""}
              >
                <option value="">Any doctor</option>
                {c.doctors
                  .filter((x) => x.service === s)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Preferred date *
              <input
                name="date"
                type="date"
                required
                min={now().slice(0, 10)}
                onChange={(e) => choose(e.target.value)}
              />
            </label>
            <label>
              Preferred time *
              <select name="time" required key={date}>
                <option value="">
                  {date && !c.booking.times.some((t) => validSlot(date, t))
                    ? "Choose another day"
                    : "Select time"}
                </option>
                {c.booking.times.map((t) => (
                  <option disabled={!!date && !validSlot(date, t)} key={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="wide">
              Message
              <textarea
                name="message"
                maxLength={500}
                placeholder="Scheduling preferences only"
              />
            </label>
            <button className="btn wide">
              {pending.current
                ? "Sending…"
                : done
                  ? "Request submitted"
                  : "Request appointment"}
              <ArrowRight />
            </button>
          </fieldset>
          <div role="status">{status}</div>
          {message && !done && !pending.current && c.whatsapp && (
            <ContactLink kind="WhatsApp" message={message}>
              Send via WhatsApp
            </ContactLink>
          )}
        </form>
      </div>
    </section>
  );
}
function Detail() {
  const item = page === "doctors" ? doctor : service;
  if (!item) return <a href="/">Page not found · Return home</a>;
  return (
    <section>
      <div className="wrap split">
        <img src={item.image} alt={item.name} />
        <div>
          <div className="eyebrow">
            {doctor ? "Demo doctor profile" : "Treatment"}
          </div>
          <h1>{item.name}</h1>
          {doctor && (
            <>
              <h3>{doctor.specialty}</h3>
              <p>{doctor.bio}</p>Qualifications · {doctor.qualifications}
              <br />
              Experience · {doctor.experience}
              <p>{doctor.availability}</p>
            </>
          )}
          {service && (
            <>
              <p>{service.detail}</p>
              {c.doctors
                .filter((d) => d.service === id)
                .map((d) => (
                  <p key={d.id}>
                    <a href={"/doctors/" + d.id}>
                      {d.name}
                      <ArrowUpRight />
                    </a>
                  </p>
                ))}
            </>
          )}
          <Book s={doctor?.service || id} d={doctor?.id} />
        </div>
      </div>
    </section>
  );
}
function App() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("enter");
          observer.unobserve(e.target);
        }
      }),
    );
    document.querySelectorAll("section").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Header />
      <main>
        {home ? (
          <>
            <Hero />
            <Cards />
            <About />
            <Visit />
            <Cards profiles />
            <Gallery />
            <Reviews />
            <Contact />
            <FAQ />
            <Booking />
          </>
        ) : id ? (
          <Detail />
        ) : page === "about" ? (
          <>
            <About />
            <Gallery />
            <Reviews />
          </>
        ) : page === "guide" ? (
          <>
            <Visit />
            <FAQ />
          </>
        ) : page === "contact" ? (
          <>
            <Contact />
            <FAQ />
          </>
        ) : page === "book" ? (
          <Booking />
        ) : page === "treatments" ? (
          <Cards />
        ) : page === "doctors" ? (
          <Cards profiles />
        ) : (
          <Detail />
        )}
      </main>
      <footer>
        <div className="wrap">
          <div className="grid">
            <div>
              <Logo />
              <p>{c.tagline}</p>
              {c.hours}
              <p>{c.address || c.city}</p>
            </div>
            <div>
              <b>Quick links</b>
              <Links />
            </div>
            <div>
              <b>Treatments</b>
              {c.services.map((x) => (
                <a key={x.id} href={"/treatments/" + x.id}>
                  {x.name}
                </a>
              ))}
              <ContactLink kind="Call">
                {c.phone || "Call reception"}
              </ContactLink>
              {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
              {Object.entries(c.social).map(([k, v]) => (
                <a key={k} href={v}>
                  {k}
                </a>
              ))}
            </div>
          </div>
          © {new Date().getFullYear()} {c.name} · Portfolio demo by SK TECH
          DIGITAL
          <AnalyticsPreference />
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
