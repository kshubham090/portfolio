import HorizonFooter from './HorizonFooter';
import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Minus,
  Play,
  Check,
  CheckCircle2,
  Activity,
  Heart,
  Moon,
  LayoutDashboard,
  Clock3,
  Dna,
  Watch,
  ClipboardList,
  FolderOpen,
  MessageCircleMore,
  ShieldCheck,
  Menu,
  X,
  FileText,
  Link2,
} from "lucide-react";
import { features, devices, faq } from "./content";
import {
  Icon,
  Brand,
  ButtonLink,
  ParallaxImage,
  IntegrationBrand,
  asset,
  portal,
} from "./shared";
function HeroMediaCard() {
  return (
    <a
      className="hero-media-card"
      href="#how-it-works"
      aria-label="See how LifeAtlas connects your health story"
    >
      <div className="hero-media-thumb">
        <img src={asset("feature.webp")} alt="" width="280" height="90" />
        <span>
          <ArrowUpRight size={16} />
        </span>
      </div>
      <strong>Your health, connected.</strong>
      <span>
        See how LifeAtlas works <ChevronRight size={14} />
      </span>
    </a>
  );
}
function FeatureVisual({ index }) {
  const f = features[index];
  if (index === 2)
    return (
      <div className="feature-visual preserved-visual">
        <img
          src={asset("epigenetics-feature.png")}
          alt="LifeAtlas health data fusion, illustrated with a green DNA helix"
          loading="lazy"
        />
        <div className="visual-note">
          <Dna size={20} />
          <span>Genetics, connected to your story</span>
        </div>
      </div>
    );
  if (index === 3)
    return (
      <div className="feature-visual preserved-visual">
        <img
          src={asset("syncs-feature.png")}
          alt="Connected smart rings syncing health data into LifeAtlas"
          loading="lazy"
        />
      </div>
    );
  return (
    <div className="feature-visual blue-visual">
      <img
        className="feature-backdrop"
        src={asset("feature.webp")}
        alt=""
        loading="lazy"
        width="800"
        height="600"
      />
      <div className="visual-app">
        <div className="visual-app-head">
          <Icon name={f.icon} />
          <span>{f.name}</span>
          <span className="demo-label">Sample data</span>
        </div>
        {index === 0 ? (
          <>
            <div className="visual-timeline">
              {[
                { year: "2024", title: "Knee surgery", icon: "clipboard" },
                {
                  year: "2025",
                  title: "Started Whoop tracking",
                  icon: "watch",
                },
                { year: "2026", title: "Genetic report uploaded", icon: "dna" },
              ].map((e) => (
                <div key={e.year}>
                  <span>{e.year}</span>
                  <Icon name={e.icon} />
                  <p>{e.title}</p>
                </div>
              ))}
            </div>
            <a className="visual-play" href={portal}>
              <Play size={15} /> Explore your timeline <span>Sample view</span>
            </a>
          </>
        ) : index === 1 ? (
          <>
            <div className="sample-question">
              What does my latest HRV trend mean for recovery?
            </div>
            <div className="sample-answer">
              <MessageCircleMore size={18} />
              <p>
                Your sample week shows more consistent sleep alongside higher
                recovery. Compare both in your health timeline.
              </p>
            </div>
            <div className="model-labels">
              <span>GPT-5</span>
              <span>Gemini</span>
              <span>Agentic AI</span>
            </div>
          </>
        ) : index === 4 ? (
          <div className="visual-rows">
            {[
              "Personal details",
              "Medications (3)",
              "Allergies (2)",
              "Health history",
            ].map((t) => (
              <div key={t}>
                <ClipboardList size={17} />
                <span>{t}</span>
                <CheckCircle2 size={16} />
              </div>
            ))}
          </div>
        ) : index === 5 ? (
          <div className="visual-rows">
            {[
              "Blood Panel — Jan 2026",
              "MRI Report — Dec 2025",
              "Genetic Report — Nov 2025",
            ].map((t) => (
              <div key={t}>
                <FileText size={18} />
                <span>{t}</span>
                <Check size={16} />
              </div>
            ))}
          </div>
        ) : index === 6 ? (
          <div className="visual-rows">
            {[
              "Morning supplements — Done",
              "Evening walk — 6:30 PM",
              "Meditation — Overdue",
            ].map((t, i) => (
              <div key={t}>
                <CheckCircle2 size={18} />
                <span>{t}</span>
                <span className={i === 2 ? "amber-text" : "green-text"}>
                  {i === 0 ? "Complete" : "Scheduled"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="balance-bars">
            {[
              ["Physical", 82],
              ["Mental", 74],
              ["Nutrition", 68],
              ["Sleep", 91],
            ].map(([label, v]) => (
              <div key={label}>
                <span>
                  {label}
                  <b>{v}%</b>
                </span>
                <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{ width: `${v}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default function Home() {
  const [menu, setMenu] = useState(false),
    [feature, setFeature] = useState(0),
    [quote, setQuote] = useState(0),
    [faqOpen, setFaqOpen] = useState(0);
  const f = features[feature];
  const tabListRef = useRef(null);
  const railRef = useRef(null);
  const [compactTabs, setCompactTabs] = useState(() => matchMedia('(max-width: 1000px)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 1000px)');
    const update = () => setCompactTabs(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useLayoutEffect(() => {
    const list = tabListRef.current;
    const update = () => {
      const selected = list?.querySelector('[aria-selected="true"]');
      if (!selected || !railRef.current) return;
      railRef.current.style.setProperty('--rail-y', `${selected.offsetTop}px`);
      railRef.current.style.setProperty('--rail-height', `${selected.offsetHeight}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => observer.disconnect();
  }, [feature]);
  useEffect(() => {
    document.title = "LifeAtlas — Your health, built for the long run";
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const testimonials = [
    {
      name: "Derry",
      quote:
        "Longevity is not about one metric—it is about seeing how sleep, genetics, recovery, and daily habits connect over years. We built LifeAtlas so those patterns finally become visible, and the right support finds you at the right time.",
      img: "review-one.webp",
    },
    {
      name: "Mats",
      quote:
        "I use LifeAtlas to track what actually moves the needle on my long-term health—Whoop recovery, genetic insights, and my full timeline in one place. It is the first tool that helps me think in decades, not days.",
      img: "review-two.webp",
    },
  ];
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <main id="main" className="home">
        <section className="hero">
          <ParallaxImage src="hero.webp" mobileSrc="hero-mobile.webp" priority />
          <div className="hero-shade" />
          <header className="home-nav">
            <Brand />
            <nav
              aria-label="Main navigation"
              className={menu ? "nav-links open" : "nav-links"}
            >
              {[
                ["How it works", "how-it-works"],
                ["Features", "features"],
                ["Integrations", "integrations"],
                ["Reviews", "testimonials"],
              ].map(([name, id]) => (
                <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
                  {name}
                </a>
              ))}
            </nav>
            <div className="nav-actions">
              <a href={portal} className="nav-demo">
                Portal Preview
              </a>
              <a className="button button-white nav-cta" href={portal}>
                Get started <ArrowUpRight size={16} />
              </a>
              <button
                className="mobile-menu icon-button"
                aria-label={menu ? "Close navigation" : "Open navigation"}
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </header>
          <div className="hero-copy">
            <h1>
              Your health,
              <br />
              built for the long run.
            </h1>
            <div className="hero-actions">
              <ButtonLink light>Get started</ButtonLink>
              <ButtonLink href="#how-it-works" light outline>
                See how it works
              </ButtonLink>
            </div>
          </div>
          <div className="hero-bottom-copy">
            <p>
              LifeAtlas helps you invest in longevity—unifying wearables,
              genetics, labs, and daily habits so you can see what matters today
              and act on it for decades to come.
            </p>
            <div className="hero-proof">
              <ShieldCheck size={17} />
              <span>Your health data. Your control. Always.</span>
            </div>
          </div>
          <HeroMediaCard />
        </section>
        <section
          className="integration-strip wrap"
          aria-label="Supported integrations"
        >
          <p>Integrates with the tools you already use</p>
          <div className="brand-row">
            {devices.map((d, i) => (
              <IntegrationBrand key={d.name} index={i} />
            ))}
          </div>
          <div className="quiet-facts">
            <span>5+ device integrations</span>
            <i />
            <span>AI personal assistant</span>
            <i />
            <span>100% — you own your data</span>
          </div>
        </section>
        <section id="how-it-works" className="process-section section-soft">
          <div className="wrap">
            <div className="center-intro">
              <h2>
                The missing layer
                <br />
                in longevity.
              </h2>
              <p>
                LifeAtlas does not replace your records or your routines. It
                connects them—giving you a complete picture of your health over
                time, so small shifts today lead to better outcomes decades from
                now.
              </p>
            </div>
            <div className="process-grid">
              <article>
                <div className="process-image">
                  <ParallaxImage
                    src="connect.webp"
                    alt="Woman running through soft blue studio light"
                  />
                  <div className="process-overlay connect-overlay">
                    <div className="connect-icons">
                      <span className="connect-app">
                        <IntegrationBrand index={1} compact />
                      </span>
                      <span className="connect-app">
                        <IntegrationBrand index={4} compact />
                      </span>
                      <span className="connect-app">
                        <IntegrationBrand index={3} compact />
                      </span>
                    </div>
                    <svg className="connection-paths" viewBox="0 0 300 68" fill="none" aria-hidden="true">
                      <path d="M50 0C50 42 150 18 150 68M150 0V68M250 0C250 42 150 18 150 68" />
                    </svg>
                    <div>
                      <span className="mini-mark" />
                      LifeAtlas <span>Connected</span>
                      <CheckCircle2 size={18} />
                    </div>
                  </div>
                </div>
                <div className="process-title">
                  <span>01</span>
                  <h3>Connect</h3>
                </div>
                <p>
                  Link wearables and upload your health documents in minutes.
                </p>
                <div className="process-tags">
                  Lab portals · Wearables · DNA · Personal notes
                </div>
              </article>
              <article>
                <div className="process-image">
                  <ParallaxImage
                    src="feature.webp"
                    alt="Woman running in blue studio lighting"
                  />
                  <div className="process-overlay unify-overlay">
                    <span>
                      <Heart size={15} /> Recovery · sample
                    </span>
                    <strong>
                      86<small>%</small>
                    </strong>
                    <div className="little-bars">
                      {[25, 40, 33, 56, 45, 62, 74, 64, 84, 76, 92, 100].map(
                        (v, i) => (
                          <i key={i} style={{ height: v * 0.5 }} />
                        ),
                      )}
                    </div>
                    <p>See the patterns over time</p>
                  </div>
                </div>
                <div className="process-title">
                  <span>02</span>
                  <h3>Unify</h3>
                </div>
                <p>
                  AI organizes everything into your personal health timeline.
                </p>
                <div className="process-tags">
                  Health timeline · Trend analysis
                </div>
              </article>
              <article>
                <div className="process-image">
                  <ParallaxImage
                    src="act.webp"
                    alt="Middle-aged runner in soft blue studio light"
                  />
                  <div className="process-overlay act-overlay">
                    <MessageCircleMore size={19} />
                    <div>
                      <b>Your next step, in context</b>
                      <p>
                        Insights from your health story.
                        <br />
                        Support for your long-term goals.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="process-title">
                  <span>03</span>
                  <h3>Act</h3>
                </div>
                <p>
                  Get insights, track routines, and discover matchmaking that
                  supports your long-term goals.
                </p>
                <div className="process-tags">
                  AI insights · Smart matchmaking
                </div>
              </article>
            </div>
          </div>
        </section>
        <section id="vision" className="why-section wrap">
          <div className="why-intro">
            <h2>
              Built for people
              <br />
              who think about life.
            </h2>
            <p>
              Long-term health is not one number on a dashboard. LifeAtlas
              connects every signal—so you can spot trends early and make
              decisions that compound over a lifetime.
            </p>
          </div>
          <div className="why-list">
            {[
              {
                icon: FolderOpen,
                title: "Unified health record",
                text: "Labs, genetics, medications, and personal history in one secure profile—not scattered across portals, PDFs, and memory.",
              },
              {
                icon: MessageCircleMore,
                title: "AI that knows you",
                text: "A personal assistant with full context—your documents, wearables, timeline, and genetics—so every answer is specific to you, not generic.",
              },
              {
                icon: Watch,
                title: "Connected devices",
                text: "Sync Whoop, Oura, Ultrahuman, Strava, and Google Health in real time. See how daily activity connects to your health trends over time.",
              },
              {
                icon: ShieldCheck,
                title: "Privacy by design",
                text: "Your health data is encrypted and yours to control. Share on your terms—never sold, never exposed.",
              },
            ].map(({ icon: C, title, text }) => (
              <article key={title}>
                <C size={24} strokeWidth={1.5} />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="features" className="feature-section section-soft">
          <div className="wrap">
            <div className="section-intro">
              <h2>
                Tools for a longer,
                <br />
                healthier life.
              </h2>
              <p>
                LifeAtlas is not another tracking app. It is a longevity
                platform—connecting the data you already collect so you can
                understand trends, act early, and stay ahead.
              </p>
            </div>
            <div className="feature-layout">
              <div className="mobile-feature-picker">
                <label htmlFor="mobile-feature">Explore a feature</label>
                <div>
                  <select id="mobile-feature" value={feature} onChange={(e) => setFeature(Number(e.target.value))}>
                    {features.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" />
                </div>
              </div>
              <div
                className="feature-tabs"
                ref={tabListRef}
                role="tablist"
                aria-label="Platform features"
                aria-orientation={compactTabs ? "horizontal" : "vertical"}
              >
                <span className="feature-rail-cursor" ref={railRef} aria-hidden="true" />
                {features.map((f, i) => (
                  <button
                    id={`feature-tab-${i}`}
                    key={f.name}
                    role="tab"
                    aria-selected={feature === i}
                    aria-controls="feature-panel"
                    tabIndex={feature === i ? 0 : -1}
                    onKeyDown={(e) => {
                      if (
                        ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                      ) {
                        e.preventDefault();
                        let next =
                          e.key === "Home"
                            ? 0
                            : e.key === "End"
                              ? 7
                              : (i + (["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : 7)) % 8;
                        setFeature(next);
                        document.getElementById(`feature-tab-${next}`).focus();
                      }
                    }}
                    onClick={() => setFeature(i)}
                  >
                    <Icon name={f.icon} size={18} />
                    <span>{f.name}</span>
                    {i === feature && <ChevronRight size={16} />}
                  </button>
                ))}
              </div>
              <div
                id="feature-panel"
                role="tabpanel"
                aria-labelledby={`feature-tab-${feature}`}
                tabIndex="0"
                className="feature-panel"
                key={feature}
              >
                <FeatureVisual index={feature} />
                <div className="feature-description">
                  <h3>{f.short}</h3>
                  <p>{f.description}</p>
                  <ul className="check-list">
                    {f.items.map((t) => (
                      <li key={t}>
                        <Check size={16} />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <a href={portal} className="text-link">
                    Explore {f.name.toLowerCase()} <ArrowUpRight size={17} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="integrations" className="integrations-section wrap">
          <div className="integration-lead">
            <div>
              <h2>
                Your devices already
                <br />
                collect the data.
                <br />
                We make it meaningful.
              </h2>
              <p>
                Your wearables already capture the signals that shape longevity.
                LifeAtlas pulls them together with labs, genetics, and personal
                notes—so you can see how today's choices affect tomorrow.
              </p>
              <ButtonLink>Connect your devices</ButtonLink>
            </div>
            <div className="rings-image">
              <img
                src={asset("syncs-feature.png")}
                alt="LifeAtlas's connected smart rings visual"
                loading="lazy"
                width="1024"
                height="1024"
              />
              <div className="image-caption">
                <span>
                  <Link2 size={16} />
                  Every signal, connected
                </span>
                <span>5+ integrations</span>
              </div>
            </div>
          </div>
          <div className="device-descriptions">
            {devices.map((d, i) => (
              <article key={d.name}>
                <IntegrationBrand index={i} />
                <p>{d.description}</p>
              </article>
            ))}
          </div>
          <div className="dna-section">
            <div className="dna-image">
              <img
                src={asset("epigenetics-feature.png")}
                alt="LifeAtlas's health data fusion DNA visual"
                loading="lazy"
                width="1024"
                height="1024"
              />
            </div>
            <div>
              <h3>
                Intelligent
                <br />
                document ingestion.
              </h3>
              <p>
                Upload blood panels, imaging reports, and genetic files.
                LifeAtlas extracts key biomarkers, tracks them over time, and
                makes every value searchable and conversational.
              </p>
              <ul className="check-list">
                {[
                  "Automatic biomarker extraction",
                  "Trend tracking over time",
                  "AI-searchable health vault",
                ].map((t) => (
                  <li key={t}>
                    <Check size={17} />
                    {t}
                  </li>
                ))}
              </ul>
              <a href={portal} className="text-link">
                Explore the document vault <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </section>
        <section id="testimonials" className="review-section wrap">
          <div className="review-heading">
            <h2>
              Helping people invest in
              <br />a longer, healthier life.
            </h2>
            <p>
              LifeAtlas is built for the long game—connecting the signals that
              matter today so you can make smarter decisions for tomorrow.
            </p>
          </div>
          <div className="review-grid" aria-live="polite">
            {[testimonials[quote], testimonials[1 - quote]].map((t) => (
              <figure key={t.name} className="review-card">
                <ParallaxImage src={t.img} />
                <div className="review-shade" />
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  <span className="review-initial">{t.name[0]}</span>
                  <span>
                    {t.name}
                    <small>Early user & product advisor</small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="review-controls">
            <button
              className="icon-button"
              aria-label="Previous testimonial"
              onClick={() => setQuote(1 - quote)}
            >
              <ArrowLeft size={18} />
            </button>
            <span>{quote + 1} / 2</span>
            <button
              className="icon-button"
              aria-label="Next testimonial"
              onClick={() => setQuote(1 - quote)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
        <section id="early-access" className="early-section section-soft">
          <div className="wrap">
            <div className="membership-heading">
              <h2>
                Start building your
                <br />
                longevity stack.
              </h2>
              <p>
                Help shape how LifeAtlas helps people live longer, healthier
                lives. Founding members get early access, a direct line to our
                team, and a say in what we build next.
              </p>
            </div>
            <div className="membership-panel">
              <div className="membership-photo">
                <ParallaxImage src="connect.webp" alt="Runner in a teal athletic top, captured in soft blue light" />
                <div className="membership-photo-note">
                  <span className="mini-mark" />
                  <div>Early access is open<small>Join the founding community</small></div>
                </div>
              </div>
            <div className="membership-offer">
              <div className="founder-header">
                <h3>Founding member</h3>
                <span className="membership-status"><span />Early access</span>
              </div>
              <div className="founder-price">
                Free <span>to get started</span>
              </div>
              <p>No credit card required.</p>
              <ul className="check-list">
                {[
                  "Early access to new features",
                  "Priority feature requests",
                  "Direct access to the product team",
                ].map((t) => (
                  <li key={t}>
                    <Check size={17} />
                    {t}
                  </li>
                ))}
              </ul>
              <ButtonLink>Become a founding member</ButtonLink>
              <div className="founder-signin">
                Already have an account?{" "}
                <a href={portal}>
                  Sign in to LifeAtlas <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
            </div>
          </div>
        </section>
        <section id="faq" className="faq-section wrap">
          <div>
            <h2>
              Frequently
              <br />
              asked questions.
            </h2>
            <p>
              Everything you need to know
              <br />
              before getting started.
            </p>
            <a className="text-link" href={portal}>
              Get started <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="faq-list">
            {faq.map(([q, a], i) => (
              <div key={q} className={`faq-item ${faqOpen === i ? "is-open" : ""}`}>
                <button
                  className="faq-toggle"
                  id={`faq-question-${i}`}
                  aria-expanded={faqOpen === i}
                  aria-controls={`faq-answer-${i}`}
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                >
                  {q}
                  <span className="faq-plus" aria-hidden="true">
                    <Plus size={19} aria-hidden="true" />
                    <Minus size={19} aria-hidden="true" />
                  </span>
                </button>
                <div className="faq-answer" id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-question-${i}`} aria-hidden={faqOpen !== i} inert={faqOpen !== i ? true : undefined}>
                  <div><p>{a}</p></div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <HorizonFooter />
      </main>
    </>
  );
}
