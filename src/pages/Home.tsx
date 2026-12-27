import * as Accordion from "@radix-ui/react-accordion";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tabs from "@radix-ui/react-tabs";
import { useEffect, useRef, useState } from "react";
import "../App.css";
import { HeroProduct } from "@/components/HeroProduct";
import { LeadDialog, type LeadKind } from "@/components/LeadDialog";
import { MagneticButton } from "@/components/MagneticButton";
import { VoiceStudio } from "@/components/VoiceStudio";
import { asset } from "@/lib/assets";

const navItems = [
  { label: "Product", href: "#product" },
  { label: "Circles", href: "#circles" },
  { label: "For teams", href: "#teams" },
  { label: "Pricing", href: "#pricing" },
];

const plans = [
  {
    name: "Free",
    price: "€0",
    cadence: "per month",
    features: ["Up to 15 circle members", "Unlimited reminders", "Digital e-cards", "Pay-per-item gifts"],
  },
  {
    name: "Momento Plus",
    price: "€4.99",
    cadence: "per month",
    features: ["Unlimited circle members", "Voice-to-text audio cards", "2 physical cards each year", "10% bundle discount"],
  },
  {
    name: "Momento Family",
    price: "€9.99",
    cadence: "per month",
    features: ["Up to 6 family managers", "Shared calendar", "6 physical cards each year", "Free shipping perks"],
  },
  {
    name: "Momento Teams",
    price: "€3.50",
    cadence: "per seat / month",
    features: ["Full HR portal, minimum 10 seats", "€60 tax-cap tracking", "Consolidated invoicing", "Branded cards"],
  },
];

const faqs = [
  {
    question: "Does everyone in my circle need an account?",
    answer: "No. You can share a QR code or WhatsApp link. Recipients can add their dates, dietary preferences and delivery address on the web without downloading an app or creating an account.",
  },
  {
    question: "What happens to a voice wish?",
    answer: "A sender records up to 15 seconds on the web. Momento transcribes the message for the card, then uses the same card format for a digital e-card and a print file with a scannable audio seal.",
  },
  {
    question: "How does Momento handle delivery timing?",
    answer: "The Timing-Wheel Engine calculates shipping cutoffs for services such as Deutsche Post and DHL Kleinpaket, then alerts the sender with lead time before the occasion.",
  },
  {
    question: "What can I send with a card?",
    answer: "The curated catalog covers national-brand chocolate gifts from wholesale distributors. Local artisan florists, bakeries and custom cakes are part of the planned second phase.",
  },
  {
    question: "Does the HR calculator estimate savings?",
    answer: "No. It multiplies your selected headcount by the €60 per-occasion allowance. It does not estimate employer savings, because those depend on circumstances not supplied here.",
  },
  {
    question: "How is recipient data protected?",
    answer: "Momento’s specification includes a DSGVO Consent Vault, an append-only audit trail, erasure through crypto-shredding, PostgreSQL row-level security and hosting in Frankfurt.",
  },
];

function TapNav() {
  const [active, setActive] = useState("#product");
  const navRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const nav = navRef.current;
      const indicator = indicatorRef.current;
      const link = nav?.querySelector<HTMLAnchorElement>(`a[href="${active}"]`);
      if (!nav || !indicator || !link) return;
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    update();
    const observer = new ResizeObserver(update);
    if (navRef.current) observer.observe(navRef.current);
    return () => observer.disconnect();
  }, [active]);

  return (
    <div className="tap-nav" ref={navRef}>
      <span className="tap-nav-indicator" ref={indicatorRef} aria-hidden="true" />
      {navItems.map((item) => (
        <a key={item.href} href={item.href} onClick={() => setActive(item.href)} aria-current={active === item.href ? "location" : undefined}>
          {item.label}
        </a>
      ))}
    </div>
  );
}

type HomeProps = Record<string, never>;

export default function Home(_props: HomeProps) {
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadKind, setLeadKind] = useState<LeadKind>("personal");
  const [selectedPlan, setSelectedPlan] = useState("Free");
  const [employees, setEmployees] = useState(50);
  const [productTab, setProductTab] = useState("record");
  const [productDirection, setProductDirection] = useState("forward");

  const openLead = (kind: LeadKind, plan = "Free") => {
    setLeadKind(kind);
    setSelectedPlan(plan);
    setLeadOpen(true);
  };

  const changeProductTab = (value: string) => {
    const order = ["record", "transcribe", "print"];
    setProductDirection(order.indexOf(value) >= order.indexOf(productTab) ? "forward" : "backward");
    setProductTab(value);
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <a className="wordmark" href="#top" aria-label="Momento home">momento</a>
        <TapNav />
        <button type="button" className="header-cta" onClick={() => openLead("personal")}>Start a circle</button>
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <button type="button" className="menu-trigger">Menu</button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="dialog-overlay" />
            <Dialog.Content className="mobile-menu">
              <Dialog.Title>Navigation</Dialog.Title>
              <Dialog.Description className="sr-only">Main navigation</Dialog.Description>
              <Dialog.Close className="dialog-close">Close</Dialog.Close>
              <nav aria-label="Mobile navigation">
                {navItems.map((item) => (
                  <Dialog.Close asChild key={item.href}><a href={item.href}>{item.label}</a></Dialog.Close>
                ))}
                <Dialog.Close asChild><a href="#faq">FAQ</a></Dialog.Close>
              </nav>
              <Dialog.Close asChild>
                <button type="button" className="mobile-menu-cta" onClick={() => openLead("personal")}>Start a circle</button>
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <p className="hero-preface">Calendars remind. Florists ship. Momento preserves</p>
          <h1 id="hero-title" className="hero-title">
            <span>Human</span>
            <span>connection.</span>
          </h1>
          <HeroProduct />
          <div className="hero-copy">
            <p>The memory vault for dates, preferences and voice wishes, with printed audio cards and national-brand gifts delivered to their door.</p>
            <span>Berlin-born. For friends, families and People Ops.</span>
          </div>
          <div className="hero-dock" aria-label="Primary actions">
            <button type="button" className="dock-primary" onClick={() => openLead("personal")}>Start your personal circle</button>
            <a className="dock-secondary" href="#teams">Explore HR automation</a>
          </div>
        </section>

        <section className="intro-statement" aria-labelledby="intro-title">
          <h2 id="intro-title">The relationship memory engine.</h2>
          <div className="intro-copy">
            <p>Keep the occasion, the details and the gesture connected. Momento brings your memory graph, preference vault and physical fulfillment into one flow.</p>
            <div className="capability-line" aria-label="Key capabilities">
              <span>No recipient account</span>
              <span>Voice-to-print cards</span>
              <span>Curated physical gifts</span>
            </div>
          </div>
        </section>

        <section className="product-section" id="product" aria-labelledby="product-title">
          <div className="product-heading">
            <h2 id="product-title">A voice they can keep.</h2>
            <p>One recording becomes a written message, a digital card and a printed keepsake with the original voice wish inside.</p>
          </div>
          <div className="product-grid">
            <div className="product-studio">
              <Tabs.Root value={productTab} onValueChange={changeProductTab} className={`product-tabs ${productDirection}`}>
                <Tabs.List className="product-tab-list" aria-label="Voice card process">
                  <Tabs.Trigger value="record">Record</Tabs.Trigger>
                  <Tabs.Trigger value="transcribe">Transcribe</Tabs.Trigger>
                  <Tabs.Trigger value="print">Print & ship</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="record" className="product-tab-panel">
                  <h3>Say it in fifteen seconds.</h3>
                  <p>Record a voice wish on the web canvas. Try the browser preview here before sending.</p>
                  <VoiceStudio />
                </Tabs.Content>
                <Tabs.Content value="transcribe" className="product-tab-panel">
                  <h3>The message, set down clearly.</h3>
                  <p>Integrated transcription turns the voice note into clean card text while preserving the original recording for playback.</p>
                  <div className="transcription-specimen" aria-label="Card text preview">
                    <span>VOICE NOTE / 00:15</span>
                    <p>Your words become the message inside the card.</p>
                    <div className="specimen-rule" />
                    <small>Original audio stays attached to the audio seal.</small>
                  </div>
                </Tabs.Content>
                <Tabs.Content value="print" className="product-tab-panel">
                  <h3>From screen to paper.</h3>
                  <p>The same card format creates a digital e-card and a CMYK print PDF. An embossed audio seal lets the recipient scan and hear the recording.</p>
                  <div className="print-specimen">
                    <span>Digital e-card</span>
                    <span>CMYK print file</span>
                    <span>Embossed audio seal</span>
                  </div>
                </Tabs.Content>
              </Tabs.Root>
            </div>
            <figure className="editorial-figure">
              <img
                src={asset("images/momento-editorial-1536.webp")}
                srcSet={`${asset("images/momento-editorial-768.webp")} 768w, ${asset("images/momento-editorial-1536.webp")} 1536w`}
                sizes="(max-width: 900px) 100vw, 58vw"
                width="1536"
                height="1024"
                loading="lazy"
                decoding="async"
                alt="Embossed audio card and wrapped chocolate arranged on a petrol studio surface"
              />
              <figcaption>Paper, voice and a gift chosen to fit the person.</figcaption>
            </figure>
          </div>
        </section>

        <section className="circle-section" id="circles" aria-labelledby="circle-title">
          <div className="circle-heading">
            <h2 id="circle-title">A circle without the admin.</h2>
            <p>Share one link. Your people add the details once. Momento works out what needs to happen next.</p>
          </div>
          <div className="process-list">
            <article>
              <h3>Send the invitation</h3>
              <p>Generate a custom QR code or WhatsApp link for your circle.</p>
            </article>
            <article>
              <h3>Let them choose</h3>
              <p>Recipients add birthdays, dietary flags, chocolate preferences and their shipping address in about 60 seconds.</p>
            </article>
            <article>
              <h3>Stay ahead of the date</h3>
              <p>The Timing-Wheel Engine calculates shipping cutoffs and gives you enough lead time to act.</p>
            </article>
          </div>
          <aside className="preference-note">
            <span>Preference vault</span>
            <p>Vegan. Nut-free. A favorite chocolate. The useful details stay attached to the person, not buried in a message thread.</p>
          </aside>
        </section>

        <section className="teams-section" id="teams" aria-labelledby="teams-title">
          <div className="teams-heading">
            <h2 id="teams-title">HR admin, handled before the date.</h2>
            <p>Automate employee birthdays, work anniversaries, births and weddings while tracking gifts against Germany’s €60 <i>Aufmerksamkeiten</i> allowance.</p>
          </div>
          <div className="teams-grid">
            <div className="allowance-calculator">
              <div className="calculator-topline">
                <label htmlFor="employees">Select number of employees</label>
                <output htmlFor="employees">{employees}</output>
              </div>
              <input
                id="employees"
                type="range"
                min="10"
                max="500"
                step="10"
                value={employees}
                onChange={(event) => setEmployees(Number(event.target.value))}
                style={{ "--range-progress": `${((employees - 10) / 490) * 100}%` } as React.CSSProperties}
              />
              <div className="range-bounds" aria-hidden="true"><span>10</span><span>500</span></div>
              <div className="allowance-result" aria-live="polite">
                <span>Illustrative allowance per personal occasion</span>
                <strong>€{(employees * 60).toLocaleString("de-DE")}</strong>
                <p>{employees} employees × €60 gross</p>
              </div>
              <p className="calculator-note">
                                Based on R 19.6 LStR. Eligibility depends on the gift and occasion; this is not a savings estimate. {" "}
                <a href="https://ksth.bundesfinanzministerium.de/lsth/2026/B-Anhaenge/Anhang-23a/anhang-23-a.html" target="_blank" rel="noreferrer">Read the 2026 official guidance</a>
              </p>
            </div>
            <div className="teams-features">
              <h3>One system for every team.</h3>
              <ul>
                <li>Multi-team dashboard</li>
                <li>Slack and HRIS sync with Personio or BambooHR</li>
                <li>Automated SEPA invoicing</li>
                <li>Corporate branding on cards</li>
              </ul>
              <button type="button" className="teams-cta" onClick={() => openLead("teams")}>Talk to Momento Teams</button>
            </div>
          </div>
        </section>

        <section className="pricing-section" id="pricing" aria-labelledby="pricing-title">
          <div className="pricing-heading">
            <h2 id="pricing-title">Choose how you want to remember.</h2>
            <p>Start with your own circle, share the calendar with family, or bring every team occasion into one place.</p>
          </div>
          <div className="pricing-table">
            {plans.map((plan) => (
              <article className="price-column" key={plan.name}>
                <div>
                  <h3>{plan.name}</h3>
                  <p className="price"><strong>{plan.price}</strong><span>{plan.cadence}</span></p>
                </div>
                <ul>
                  {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
                <button
                  type="button"
                  className="plan-button"
                  onClick={() => openLead(plan.name === "Momento Teams" ? "teams" : "personal", plan.name)}
                >
                  {plan.name === "Momento Teams" ? "Enquire for your team" : `Choose ${plan.name}`}
                </button>
              </article>
            ))}
          </div>
          <p className="pricing-note">Physical gifts are pay-per-item unless your plan includes them.</p>
        </section>

        <section className="trust-section" aria-labelledby="trust-title">
          <h2 id="trust-title">Personal data, treated personally.</h2>
          <div className="trust-grid">
            <p>Momento’s architecture includes a DSGVO Consent Vault, an append-only audit trail and Art. 17 erasure through crypto-shredding.</p>
            <p>Infrastructure is specified for Frankfurt with PostgreSQL row-level security. WhatsApp flows are user-initiated through QR and wa.me links.</p>
          </div>
        </section>

        <section className="faq-section" id="faq" aria-labelledby="faq-title">
          <div className="faq-heading">
            <h2 id="faq-title">Before you begin.</h2>
            <p>How circles, cards, delivery and the HR allowance fit together.</p>
          </div>
          <Accordion.Root type="single" collapsible className="faq-list">
            {faqs.map((item) => (
              <Accordion.Item value={item.question} key={item.question} className="faq-item">
                <Accordion.Header>
                  <Accordion.Trigger>{item.question}</Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="faq-content">
                  <div><p>{item.answer}</p></div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </section>

        <section className="final-cta" aria-labelledby="final-title">
          <p>Start with the next person on your mind.</p>
          <h2 id="final-title">Never miss a moment that matters.</h2>
          <MagneticButton onClick={() => openLead("personal")}>Start your personal circle</MagneticButton>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-wordmark" href="#top">momento</a>
        <p>The relationship memory engine, born in Berlin.</p>
        <nav aria-label="Footer navigation">
          <a href="#product">Product</a>
          <a href="#teams">For teams</a>
          <a href="#pricing">Pricing</a>
          <button type="button" onClick={() => openLead("teams")}>Team enquiry</button>
        </nav>
        <span>© {new Date().getFullYear()} Momento</span>
      </footer>

      <LeadDialog open={leadOpen} kind={leadKind} plan={selectedPlan} onOpenChange={setLeadOpen} />
    </>
  );
}
