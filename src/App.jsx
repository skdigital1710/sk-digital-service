import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight, Bell, BriefcaseBusiness, CalendarDays, CheckCircle2, ChevronLeft,
  ChevronRight, Clock3, Copy, ExternalLink, FileText, Flame, Globe2, GraduationCap,
  Grid3x3, Home, IndianRupee, Instagram, Landmark, Link2, MapPin, Menu, MessageCircle,
  Moon, Search, Send, Share2, ShieldCheck, Sparkles, Star, Sun, TrainFront, Users,
  WalletCards, X, Youtube, Zap
} from "lucide-react";
import { supabase } from "./lib/supabase";
import "./App.css";
import "./AppDetailExact.css";
import SocialFollowGate, { useSocialFollowGate } from "./SocialFollowGate";

const WA_FALLBACK =
  "https://whatsapp.com/channel/0029Vb6H3cS1SWsyxdVo471w";

const IG_FALLBACK =
  "https://instagram.com/skdigitalservice.dhule";

const YT_FALLBACK =
  "https://youtube.com/@skdigitalservice-t9u";

const EBOOK_URL =
  "https://qsaim.gumroad.com/l/ai-career-system";

const JOB_CATS = [
  ["Latest Jobs", "latest", Flame, "#ff7a00"],
  ["SSC", "ssc", GraduationCap, "#0b63d6"],
  ["Railway", "railway", TrainFront, "#0b63d6"],
  ["Banking", "banking", Landmark, "#0b3f7a"],
  ["Defence", "defence", ShieldCheck, "#e5384a"],
  ["Police", "police", Star, "#1c4fa8"],
  ["Teaching", "teaching", GraduationCap, "#0b8a57"],
  ["10th Pass", "10th", GraduationCap, "#0b8a57"],
  ["12th Pass", "12th", GraduationCap, "#0b63d6"],
  ["Graduation", "graduation", GraduationCap, "#7c3aed"],
  ["Other", "other", Grid3x3, "#5b6b82"]
];

function safeUrl(v) {
  try {
    const u = new URL(String(v || "").trim());

    return ["http:", "https:"].includes(u.protocol)
      ? u.toString()
      : "";
  } catch {
    return "";
  }
}

function dateText(v) {
  if (!v) return "—";

  const d = new Date(`${v}T00:00:00`);

  return Number.isNaN(d.getTime())
    ? v
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
}

function daysLeft(v) {
  if (!v) return null;

  const end = new Date(`${v}T23:59:59`);

  return Math.ceil(
    (end - Date.now()) / 86400000
  );
}

function deadline(v) {
  const d = daysLeft(v);

  if (d === null) {
    return {
      text: "Check Notification",
      tone: "neutral"
    };
  }

  if (d < 0) {
    return {
      text: "Application Closed",
      tone: "closed"
    };
  }

  if (d <= 3) {
    return {
      text: `Only ${d} Day${d === 1 ? "" : "s"} Left`,
      tone: "urgent"
    };
  }

  if (d <= 10) {
    return {
      text: `Only ${d} Days Left`,
      tone: "soon"
    };
  }

  return {
    text: `${d} Days Left`,
    tone: "open"
  };
}

function jobCat(r) {
  const s = [
    r?.job_category,
    r?.category,
    r?.qualification,
    r?.eligibility,
    r?.title
  ].filter(Boolean).join(" ").toLowerCase();

  for (const [name, slug] of JOB_CATS) {
    if (
      s.includes(slug) ||
      s.includes(name.toLowerCase())
    ) {
      return slug;
    }
  }

  return "other";
}

function isGov(r) {
  return Boolean(r?.is_published) &&
    (r?.job_category || r?.category);
}

function publishedSort(a, b) {
  return new Date(
    b.published_at ||
    b.created_at ||
    0
  ) - new Date(
    a.published_at ||
    a.created_at ||
    0
  );
}

function Logo({ className = "" }) {
  return (
    <img
      className={`sk-logo ${className}`}
      src="/sk-logo.png"
      alt="SK DIGITAL SERVICE"
    />
  );
}

function Thumb({ r, large = false }) {
  if (r?.organization_logo_url) {
    return (
      <div
        className={`org-logo-thumb ${
          large ? "large" : ""
        }`}
      >
        <img
          src={r.organization_logo_url}
          alt={
            r?.organization ||
            "Organization logo"
          }
          loading="lazy"
        />
      </div>
    );
  }

  if (r?.thumbnail_url) {
    return (
      <img
        className={`thumb-image ${
          large ? "large" : ""
        }`}
        src={r.thumbnail_url}
        alt=""
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`thumb-fallback ${
        large ? "large" : ""
      }`}
    >
      <div className="tf-glow" />
      <b>SK</b>
      <span>DIGITAL SERVICE</span>

      <strong>
        {r?.organization ||
          "Government Recruitment 2026"}
      </strong>

      <em>
        {r?.title ||
          "Latest Government Job"}
      </em>

      <small>
        {r?.total_vacancies || "—"} Vacancies •
        Last Date {dateText(r?.last_date)}
      </small>
    </div>
  );
}

function CountdownCard({ job, wa }) {
  const d = deadline(job?.last_date);

  return (
    <div className="countdown-card">

      <div className="count-head">
        <span>
          <Clock3 size={17} />
          Last Date Coming Soon
        </span>

        <span
          className={`live-dot ${d.tone}`}
        />
      </div>

      <h3>
        {job?.title ||
          "Latest Government Job"}
      </h3>

      <p>
        {job?.organization ||
          "Government Recruitment 2026"}
      </p>

      <div className="count-boxes">
        {[
          "Days",
          "Hours",
          "Minutes",
          "Seconds"
        ].map((x, i) => (
          <div key={x}>
            <b>
              {i === 0
                ? Math.max(
                    0,
                    daysLeft(job?.last_date) || 0
                  )
                : "—"}
            </b>

            <small>{x}</small>
          </div>
        ))}
      </div>

      <div className="miss-strip">
        <Bell size={15} />

        {d.tone === "urgent"
          ? "Don't Miss!"
          : "Apply Before Last Date"}
      </div>

      <a
        className="wa-hero"
        href={wa}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={22} />

        <span>
          <b>Join WhatsApp Channel</b>
          <small>
            Get Instant Job Updates &
            Notifications
          </small>
        </span>

        <ArrowRight size={19} />
      </a>
    </div>
  );
}

function Promotion({ p, compact = false }) {
  const u = safeUrl(p.button_url);

  return (
    <div
      className={`promotion-card ${
        compact ? "compact" : ""
      }`}
    >
      {p.image_url ? (
        <img
          src={p.image_url}
          alt=""
          loading="lazy"
        />
      ) : (
        <div className="promo-placeholder">
          <Sparkles size={22} />
        </div>
      )}

      <div className="promo-overlay">
        <small>
          {p.subtitle ||
            "SK DIGITAL SERVICE"}
        </small>

        <h3>{p.title}</h3>

        {p.description && (
          <p>{p.description}</p>
        )}

        {u && (
          <a
            href={u}
            target="_blank"
            rel="noreferrer"
          >
            {p.button_text ||
              "View Now"}

            <ArrowRight size={15} />
          </a>
        )}
      </div>
    </div>
  );
}


function PopupPromotion({ p, pageKey }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    if (!p?.id) return undefined;
    const timer = window.setTimeout(() => setVisible(true), 450);
    return () => window.clearTimeout(timer);
  }, [p?.id, pageKey]);

  if (!p || !visible) return null;
  const url = safeUrl(p.button_url);

  return (
    <div className="sk-ad-popup-backdrop" role="presentation" onMouseDown={e => {
      if (e.target === e.currentTarget) setVisible(false);
    }}>
      <section className="sk-ad-popup" role="dialog" aria-modal="true" aria-label={p.title || "Advertisement"}>
        <button className="sk-ad-popup-close" type="button" onClick={() => setVisible(false)} aria-label="Close advertisement">×</button>
        {p.image_url && <img src={p.image_url} alt="" loading="lazy" />}
        <div className="sk-ad-popup-copy">
          <span>SPONSORED</span>
          <h2>{p.title}</h2>
          {p.description && <p>{p.description}</p>}
          {url && <a href={url} target="_blank" rel="noreferrer">{p.button_text || "View Now"} <ArrowRight size={16}/></a>}
        </div>
      </section>
    </div>
  );
}

function GlobalAdShell({ children, promotions = [], settings, pageKey = "/" }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const cfg = {
    speed: 50, width: 190, cardHeight: 176, imageHeight: 110,
    gap: 12, direction: "up", showMobile: true,
    ...(settings?.ad_display_settings || {})
  };
  const sidebarAds = promotions
    .filter(p => p.placement === "sidebar")
    .sort((a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0))
    .slice(0, 10);
  const cssVars = {
    "--global-ad-width": `${Math.min(280, Math.max(140, Number(cfg.width) || 190))}px`,
    "--global-ad-card-height": `${Math.min(320, Math.max(120, Number(cfg.cardHeight) || 176))}px`,
    "--global-ad-image-height": `${Math.min(220, Math.max(60, Number(cfg.imageHeight) || 110))}px`,
    "--global-ad-gap": `${Math.min(40, Math.max(0, Number(cfg.gap) || 0))}px`,
    "--global-ad-duration": `${Math.min(240, Math.max(12, Number(cfg.speed) || 50))}s`,
    "--global-ad-direction": cfg.direction === "down" ? "reverse" : "normal"
  };

  return (
    <div className="global-ad-shell" style={cssVars}>
      {sidebarAds.length > 0 && cfg.showMobile !== false && (
        <aside className={`global-ad-rail ${mobileOpen ? "is-open" : ""}`} aria-label="Sponsored advertisements">
          <div className="global-ad-rail-head">
            <span>✦ SPONSORED</span>
            <button type="button" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle advertisements">{mobileOpen ? "−" : "＋"}</button>
          </div>
          <div className="global-ad-rail-window">
            <div className="global-ad-rail-track">
              {[...sidebarAds, ...sidebarAds].map((promo, index) => (
                <div className="global-ad-rail-card" key={`${promo.id}-${index}`}>
                  <Promotion p={promo} compact />
                  <small>ADVERTISEMENT</small>
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}
      <div className="global-ad-content">{children}</div>
      <PopupPromotion
        p={promotions.find(p => p.placement === "popup") || null}
        pageKey={pageKey}
      />
    </div>
  );
}

/* =========================================================
   FEATURED PRODUCTS
   ========================================================= */

const AZ_ALPHABET_GUMROAD_URL="https://qsaim.gumroad.com/l/az-alphabet-writing-book1?layout=profile";
function isAZAlphabetBook(product){return /a\s*to\s*z.*alphabet.*writing|alphabet.*writing.*book/i.test(product?.title||"");}
function productBuyUrl(product){return isAZAlphabetBook(product)?AZ_ALPHABET_GUMROAD_URL:safeUrl(product?.gumroad_url);}
function formatProductPrice(product) { if(isAZAlphabetBook(product))return "₹79"; const currency=product.currency||"USD"; const symbol=currency==="INR"?"₹":currency==="AED"?"AED ":"$"; return symbol+Number(product.price||0).toFixed(2); }
function ProductsSection({products=[]}) {
 const product=products.find(p=>p.status==="active"&&p.show_on_home!==false);
 if(!product)return null;
 return <section id="products" className="products-showcase products-featured-only">
   <div className="products-showcase-inner">
     <div className="products-featured-heading">
       <div><span className="products-kicker"><Sparkles size={15}/> SK DIGITAL STORE</span><h2>Digital Products</h2></div>
       <b>Learn • Grow • Explore</b>
     </div>
     <article className="store-product-card featured-product-card">
       <div className="store-product-art">
         {product.thumbnail_path?<img src={product.thumbnail_path} alt={product.title+" cover"} loading="lazy"/>:<div className="store-product-placeholder"><WalletCards size={42}/><span>SK DIGITAL PRODUCT</span></div>}
       </div>
       <div className="store-product-copy">
         <span className="store-product-label">FEATURED DIGITAL PRODUCT</span>
         <h3>{product.title}</h3>
         <p>{product.description||"Instant access to a useful digital resource."}</p>
         <div className="store-product-buy"><strong>{formatProductPrice(product)}</strong>{productBuyUrl(product)&&<a className="explore-products-cta" href={productBuyUrl(product)} target="_blank" rel="noopener noreferrer">View Product <ArrowRight size={16}/></a>}</div>
       </div>
     </article>
   </div>
 </section>;
}
function AllProductsPage({onBack,products=[]}) {
 const visible=products.filter(p=>p.status==="active"&&p.show_on_products!==false);
 return <div className="public-site all-products-page">
   <header className="site-header products-page-brandbar"><div className="shell header-inner"><a className="brand" href="/"><Logo/><span>SK DIGITAL SERVICE<small>Government & Online Services</small></span></a><a className="products-back-link" href="/" onClick={onBack}>← Back to Home</a></div></header>
   <div className="all-products-inner">
   <div className="all-products-heading"><span>✦ SK DIGITAL STORE</span><h1>All Digital Products</h1><p>Explore our complete collection of digital books and learning resources.</p></div>
   <div className="products-grid">{visible.map((p,index)=><article className="store-product-card" key={p.id}>
     <div className="store-product-art">{p.thumbnail_path?<img src={p.thumbnail_path} alt={p.title+" cover"} loading="lazy"/>:<div className="store-product-placeholder"><WalletCards size={42}/><span>SK DIGITAL PRODUCT</span></div>}{index===0&&<span className="store-product-ribbon">POPULAR</span>}</div>
     <div className="store-product-copy"><span className="store-product-label">DIGITAL DOWNLOAD</span><h3>{p.title}</h3><p>{p.description||"Instant access to a useful digital resource."}</p><div className="store-product-buy"><strong>{formatProductPrice(p)}</strong>{productBuyUrl(p)&&<a href={productBuyUrl(p)} target="_blank" rel="noopener noreferrer">Buy Now <ArrowRight size={16}/></a>}</div></div>
   </article>)}</div>
   {visible.length===0&&<p className="products-empty">Products coming soon. Please check back later.</p>}
 </div></div>;
}

/* =========================================================
   HEADER
   ========================================================= */

function Header({
  search,
  setSearch,
  openMenu = false,
  onMenu,
  dark,
  onToggleTheme
}) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeBottomNav, setActiveBottomNav] = useState(0);

  return (
    <>
    <div className="home-header-spacer" aria-hidden="true" />
    {typeof document !== "undefined" && createPortal(
    <header className="site-header home-fixed-header">

      <div className="shell header-inner">

        <a
          className="brand"
          href="/"
          onClick={e => {
            if (location.pathname !== "/") {
              e.preventDefault();

              history.pushState(
                {},
                "",
                "/"
              );

              window.dispatchEvent(
                new PopStateEvent("popstate")
              );
            }
          }}
        >
          <Logo />

          <span>
            SK DIGITAL SERVICE
            <small>
              Government & Online Services
            </small>
          </span>
        </a>

        <nav
          id="sk-primary-navigation"
          aria-label="Main navigation"
          className={
            openMenu
              ? "nav open"
              : "nav"
          }
        >
          <a
            className="active"
            href="/"
          >
            ⌂ <span>Home</span>
          </a>

          <a href="#latest">
            🔥 <span>Latest Jobs</span>
          </a>

          <a href="#categories">
            ▦ <span>All Categories</span>
          </a>

          <a href="/products">
            ✦ <span>Products</span>
          </a>

          <a href="#resources">
            ▣ <span>Resources</span>
          </a>

          <a href="#about">
            ● <span>About</span>
          </a>
        </nav>



        <div className="header-tools">

          <div className={`head-search${mobileSearchOpen ? " is-open" : ""}`}>
            <button
              type="button"
              className="mobile-search-toggle"
              onClick={() => setMobileSearchOpen(open => !open)}
              aria-label={mobileSearchOpen ? "Close search" : "Open search"}
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? <X size={18} /> : <Search size={18} />}
            </button>
            <input
              autoFocus={mobileSearchOpen}
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => { if (e.key === "Escape") setMobileSearchOpen(false); }}
              placeholder="Search jobs, schemes, services..."
              aria-label="Search jobs, schemes and services"
            />
            {mobileSearchOpen && (
              <button
                type="button"
                className="mobile-search-close"
                onClick={() => setMobileSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
          >
            {dark ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}
          </button>

          <a
            className="header-cta"
            href="#latest"
            aria-label="Latest jobs"
          >
            <ArrowRight size={17} />
          </a>

          <button
            className="mobile-menu"
            type="button"
            onClick={onMenu}
            aria-label={openMenu ? "Close navigation" : "Open navigation"}
            aria-expanded={openMenu}
            aria-controls="sk-primary-navigation"
          >
            {openMenu ? <X size={21} /> : <Menu size={21} />}
          </button>

        </div>

      </div>
    </header>
    , document.body)}
    {typeof document !== "undefined" && createPortal(
    <nav
      className="mobile-bottom-nav"
      aria-label="Quick navigation"
      style={{ "--active-index": activeBottomNav }}
    >
      <span className="mobile-bottom-indicator" aria-hidden="true" />
      <a href="/" className={activeBottomNav===0?"is-active":""} aria-current={activeBottomNav===0?"page":undefined} onClick={() => setActiveBottomNav(0)}>
        <Home size={19}/><span>Home</span>
      </a>
      <a href="#latest" className={activeBottomNav===1?"is-active":""} aria-current={activeBottomNav===1?"location":undefined} onClick={() => setActiveBottomNav(1)}>
        <BriefcaseBusiness size={19}/><span>Jobs</span>
      </a>
      <a href="#categories" className={activeBottomNav===2?"is-active":""} aria-current={activeBottomNav===2?"location":undefined} onClick={() => setActiveBottomNav(2)}>
        <Grid3x3 size={19}/><span>Explore</span>
      </a>
      <a href="/products" className={activeBottomNav===3?"is-active":""} aria-current={activeBottomNav===3?"page":undefined} onClick={() => setActiveBottomNav(3)}>
        <WalletCards size={19}/><span>Store</span>
      </a>
      <button type="button" className={activeBottomNav===4?"is-active":""} onClick={() => {setActiveBottomNav(4);onMenu();}}>
        <Menu size={19}/><span>More</span>
      </button>
    </nav>
    , document.body)}
    </>
  );
}

/* =========================================================
   JOB CARD
   ========================================================= */

function JobCard({ r, onOpen }) {
  const d = deadline(r.last_date);
  const { requestAccess } = useSocialFollowGate();

  return (
    <button
      className="job-list-card"
      onClick={() => requestAccess(() => onOpen(r))}
    >
      <div className="job-logo-wrap">
        <Thumb r={r} />
      </div>

      <div className="job-main-copy">
        <div className="job-title-row">
          <h3>{r.title || "Government Job Recruitment"}</h3>
          <span>{r.job_category || r.category || "Government Job"}</span>
        </div>

        <div className="job-meta desktop-job-meta">
          <span><b>Vacancies:</b> {r.total_vacancies || "See notice"}</span>
          <i />
          <span><b>Qualification:</b> {r.qualification || "See notification"}</span>
          <i />
          <span><b>Start:</b> {dateText(r.application_start_date)}</span>
          <i />
          <span><b>Last Date:</b> {dateText(r.last_date)}</span>
        </div>

        <div className="job-info-cubes">
          <div className="job-info-cube">
            <small>Vacancies</small>
            <b>{r.total_vacancies || "See notice"}</b>
          </div>
          <div className="job-info-cube">
            <small>Qualification</small>
            <b>{r.qualification || "See notification"}</b>
          </div>
          <div className="job-info-cube">
            <small>Start Date</small>
            <b>{dateText(r.application_start_date)}</b>
          </div>
          <div className="job-info-cube job-info-cube-deadline">
            <small>Last Date</small>
            <b>{dateText(r.last_date)}</b>
          </div>
        </div>
      </div>

      <div className="job-card-action">
        <span className={`days-pill ${d.tone}`}>
          <Clock3 size={13} />
          {d.text}
        </span>
        <span className="apply-mini">
          {d.tone === "closed" ? "View Details" : "Apply Now"}
          <ArrowRight size={15} />
        </span>
      </div>
    </button>
  );
}

/* =========================================================
   JOB DETAIL
   ========================================================= */

function JobDetail({
  r,
  resources,
  onBack,
  wa
}) {
  const [resourceHubOpen, setResourceHubOpen] = useState(false);
  const [resourceHubIndex, setResourceHubIndex] = useState(0);
  const hubItems = resources
    .filter(x => x.is_published && x.id !== r.id)
    .sort(publishedSort)
    .slice(0, 8);
  const openHubResource = item => {
    setResourceHubOpen(false);
    history.pushState({}, "", `/resource/${item.slug || item.id}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const d = deadline(r.last_date);

  const apply = safeUrl(r.apply_url);
  const note = safeUrl(r.notification_url);
  const web = safeUrl(
    r.official_website_url
  );
  const instagramPost = safeUrl(r.instagram_post_url);

  const related = resources
    .filter(
      x =>
        x.id !== r.id &&
        x.is_published
    )
    .sort(publishedSort)
    .slice(0, 3);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title:
            r.title ||
            "SK DIGITAL SERVICE",
          text:
            r.short_description ||
            r.title,
          url: location.href
        });
      } else {
        await navigator.clipboard.writeText(
          location.href
        );

        alert("Job link copied.");
      }
    } catch {}
  };

  const back = () => onBack();

  const orgLogo = safeUrl(
    r.organization_logo_url
  );

  return (
    <div className="detail-page detail-reference-page">

      {typeof document !== "undefined" && createPortal(
        <header className="detail-header job-detail-topbar">
          <div className="shell detail-head-inner">
            <div className="resource-hub-trigger-wrap">
              <button
                className={`back-btn resource-hub-trigger${resourceHubOpen ? " is-open" : ""}`}
                onClick={() => { setResourceHubOpen(v => !v); setResourceHubIndex(0); }}
                aria-expanded={resourceHubOpen}
                aria-haspopup="dialog"
              >
                <ChevronLeft size={17} /> Resource Hub
                <span className="resource-hub-trigger-count">{hubItems.length}</span>
                <ChevronRight className="resource-hub-trigger-chevron" size={15} />
              </button>
              {resourceHubOpen && (
                <div className="resource-hub-popover" role="dialog" aria-label="Explore latest resources">
                  <div className="resource-hub-popover-head">
                    <div><span>SK RESOURCE HUB</span><b>Explore latest updates</b></div>
                    <button type="button" onClick={() => setResourceHubOpen(false)} aria-label="Close Resource Hub"><X size={18}/></button>
                  </div>
                  {hubItems.length > 0 ? (
                    <>
                      <div className="resource-hub-carousel-window">
                        <div className="resource-hub-carousel-track" style={{ transform: `translateX(-${resourceHubIndex * 100}%)` }}>
                          {hubItems.map((item, index) => (
                            <button className="resource-hub-slide" type="button" key={item.id} onClick={() => openHubResource(item)}>
                              <span className="resource-hub-slide-index">0{index + 1} / {String(hubItems.length).padStart(2,"0")}</span>
                              <span className="resource-hub-slide-category">{item.job_category || item.category || "LATEST UPDATE"}</span>
                              <b>{item.title || "Latest Government Update"}</b>
                              <small>{item.organization || "SK DIGITAL SERVICE"} · {dateText(item.published_at || item.created_at)}</small>
                              <span className="resource-hub-slide-cta">View details <ArrowRight size={15}/></span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="resource-hub-carousel-controls">
                        <span>{resourceHubIndex + 1} of {hubItems.length}</span>
                        <div>
                          <button type="button" onClick={() => setResourceHubIndex(i => (i - 1 + hubItems.length) % hubItems.length)} aria-label="Previous resource"><ChevronLeft size={17}/></button>
                          <button type="button" onClick={() => setResourceHubIndex(i => (i + 1) % hubItems.length)} aria-label="Next resource"><ChevronRight size={17}/></button>
                        </div>
                      </div>
                    </>
                  ) : <p className="resource-hub-empty">New resources will appear here when published.</p>}
                  <button className="resource-hub-back-all" type="button" onClick={back}>Back to all jobs <ArrowRight size={15}/></button>
                </div>
              )}
            </div>
            <a
              className="detail-home-brand"
              href="/"
              aria-label="SK Digital Service home"
              onClick={e => {
                e.preventDefault();
                if (location.pathname !== "/") {
                  history.pushState({}, "", "/");
                  window.dispatchEvent(new PopStateEvent("popstate"));
                } else {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            >
              <Logo />
            </a>
          </div>
        </header>
      , document.body)}

      <main className="shell detail-main">

        <div className="breadcrumbs">

          <button onClick={back}>
            Home
          </button>

          <ChevronRight size={13} />

          <span>
            {r.job_category ||
              r.category ||
              "Government Jobs"}
          </span>

          <ChevronRight size={13} />

          <b>{r.title}</b>

        </div>

        <section className="ref-hero">

          <div className="ref-org-logo">
            {orgLogo ? (
              <img
                src={orgLogo}
                alt={
                  r.organization ||
                  "Organization logo"
                }
              />
            ) : null}
          </div>

          <div className="ref-hero-copy">

            <span className={`ref-badge ${d.tone === "closed" ? "is-closed" : ""}`}>
              {d.tone === "closed" ? "APPLICATION CLOSED" : "GOVERNMENT JOB"}
            </span>

            <h1>
              {r.title ||
                "Government Recruitment 2026"}
            </h1>

            <p className="ref-org">
              {r.organization ||
                "Government Department"}
            </p>

            {r.post_name && (
              <p className="ref-post">
                {r.post_name}
              </p>
            )}

            <div className="ref-meta">

              <span>
                <CalendarDays />
                Notification Released:
                {" "}
                {dateText(
                  r.application_start_date
                )}
              </span>

              <i />

              <span>
                Last Date:
                {" "}
                {dateText(r.last_date)}
              </span>

            </div>

            <div className="ref-pills">

              <span>
                <ShieldCheck />
                Verified Notification
              </span>

              {r.is_featured && (
                <span>
                  <Star />
                  Featured Job
                </span>
              )}

              <span>
                <Landmark />
                {r.job_category ||
                  "Government Job"}
              </span>

            </div>

          </div>

          <div className="ref-hero-art">

            {r.thumbnail_url ? (
              <img
                src={r.thumbnail_url}
                alt=""
              />
            ) : (
              <div className="ref-art-placeholder">
                <Landmark size={64} />

                <b>
                  {r.organization ||
                    "Government Recruitment"}
                </b>

                <span>
                  Official Job Update
                </span>
              </div>
            )}

            <div className="ref-art-copy">
              <span>
                Build Your Career
              </span>

              <b>
                with{" "}
                {r.job_category ||
                  "Government Jobs"}
              </b>
            </div>

            <div className="ref-hero-summary">

              <div>
                <Users />

                <small>
                  Total Vacancies
                </small>

                <b>
                  {r.total_vacancies || "—"}
                </b>
              </div>

              <div>
                <BriefcaseBusiness />

                <small>Posts</small>

                <b>
                  {r.post_name ||
                    "Multiple Posts"}
                </b>
              </div>

              <div>
                <MapPin />

                <small>
                  Job Location
                </small>

                <b>
                  {r.job_location ||
                    "Across India"}
                </b>
              </div>

            </div>

          </div>

        </section>

        <section className="ref-stat-grid">

          {[
            [
              "Total Vacancies",
              r.total_vacancies,
              Users
            ],
            [
              "Qualification",
              r.qualification,
              GraduationCap
            ],
            [
              "Age Limit",
              r.age_limit,
              CalendarDays
            ],
            [
              "Last Date",
              dateText(r.last_date),
              Clock3
            ],
            [
              "Application Fee",
              r.application_fee,
              IndianRupee
            ]
          ].map(
            ([a, b, I], i) => (
              <div
                className={`ref-stat s${i}`}
                key={a}
              >
                <span className="ref-stat-icon">
                  <I />
                </span>

                <small>{a}</small>

                <b>
                  {b || "—"}
                </b>

                {i === 1 && (
                  <em>
                    (Post-specific)
                  </em>
                )}

                {i === 2 && (
                  <em>
                    (Post-wise)
                  </em>
                )}

                {i === 3 && (
                  <em>
                    (Online Application)
                  </em>
                )}

                {i === 4 && (
                  <em>
                    (Category Wise)
                  </em>
                )}

              </div>
            )
          )}

        </section>

        <div className="ref-detail-layout">

          <div>

            <InfoBlock
              title="Job Overview"
              icon={BriefcaseBusiness}
              cls="blue"
            >
              <div className="ref-overview">

                {[
                  [
                    "Organization / Department",
                    r.organization
                  ],
                  [
                    "Post Name",
                    r.post_name
                  ],
                  [
                    "Total Vacancies",
                    r.total_vacancies
                  ],
                  [
                    "Qualification",
                    r.qualification
                  ],
                  [
                    "Age Limit",
                    r.age_limit
                  ],
                  [
                    "Application Fee",
                    r.application_fee
                  ],
                  [
                    "Job Location",
                    r.job_location
                  ],
                  [
                    "Application Start Date",
                    dateText(
                      r.application_start_date
                    )
                  ],
                  [
                    "Last Date",
                    dateText(r.last_date)
                  ]
                ].map(
                  ([a, b]) => (
                    <div
                      className="ref-overview-row"
                      key={a}
                    >
                      <span>{a}</span>

                      <b>
                        {b || "—"}
                      </b>
                    </div>
                  )
                )}

              </div>
            </InfoBlock>

            <InfoBlock
              title="Eligibility Criteria"
              icon={GraduationCap}
              cls="cyan"
            >
              <div className="ref-elig-grid">

                {[
                  [
                    "Educational Qualification",
                    r.qualification,
                    GraduationCap
                  ],
                  [
                    "Age Limit",
                    r.age_limit,
                    CalendarDays
                  ],
                  [
                    "Post / Vacancy",
                    r.post_name ||
                      r.total_vacancies,
                    BriefcaseBusiness
                  ],
                  [
                    "Job Location",
                    r.job_location,
                    MapPin
                  ]
                ].map(
                  ([a, b, I]) => (
                    <div key={a}>
                      <I />

                      <span>
                        <small>
                          {a}
                        </small>

                        <b>
                          {b ||
                            "See official notification"}
                        </b>
                      </span>
                    </div>
                  )
                )}

              </div>
            </InfoBlock>

            <InfoBlock
              title="Important Links"
              icon={Link2}
              cls="purple"
            >
              <div className="link-list">

                {apply && (
                  <a
                    href={apply}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <WalletCards />
                      Apply Online Link
                    </span>

                    <ExternalLink />
                  </a>
                )}

                {note && (
                  <a
                    href={note}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <FileText />
                      Official Notification
                    </span>

                    <ExternalLink />
                  </a>
                )}

                {web && (
                  <a
                    href={web}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <Globe2 />
                      Official Website
                    </span>

                    <ExternalLink />
                  </a>
                )}

              </div>
            </InfoBlock>

            {(r.full_description ||
              r.description) && (
              <InfoBlock
                title="About This Job"
                icon={FileText}
                cls="green"
              >
                <div className="description">

                  {String(
                    r.full_description ||
                      r.description
                  )
                    .split(/\n+/)
                    .map(
                      (x, i) => (
                        <p key={i}>
                          {x}
                        </p>
                      )
                    )}

                </div>
              </InfoBlock>
            )}

          </div>

          <aside className="detail-side">

            <div className="sticky">

              <div className="ref-apply-card">

                {orgLogo && (
                  <div className="ref-side-logo">
                    <img
                      src={orgLogo}
                      alt=""
                    />
                  </div>
                )}

                <h3>
                  {r.title ||
                    "Government Recruitment 2026"}
                </h3>

                <p>
                  Apply online and take the
                  next step toward your career.
                </p>

                {apply && d.tone !== "closed" ? (
                  <a className="ref-apply-btn" href={apply} target="_blank" rel="noreferrer">Apply Now <ArrowRight /></a>
                ) : d.tone === "closed" ? (
                  <span className="ref-closed-notice"><Clock3 size={16}/> Application Closed</span>
                ) : null}

                {note && (
                  <a
                    className="ref-notification-btn"
                    href={note}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText />
                    Official Notification
                    <ExternalLink />
                  </a>
                )}

              </div>

              <div className="ref-quick-card">

                <h3>
                  <Link2 />
                  Quick Links
                </h3>

                {note && (
                  <a
                    href={note}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <FileText />

                      <b>
                        Official Notification
                        <small>
                          View / Download
                        </small>
                      </b>
                    </span>

                    <ChevronRight />
                  </a>
                )}

                {apply && (
                  <a
                    href={apply}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <WalletCards />

                      <b>
                        Apply Online
                        <small>
                          Open application portal
                        </small>
                      </b>
                    </span>

                    <ChevronRight />
                  </a>
                )}

                {web && (
                  <a
                    href={web}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <Globe2 />

                      <b>
                        Official Website
                        <small>
                          Department website
                        </small>
                      </b>
                    </span>

                    <ChevronRight />
                  </a>
                )}

              </div>

              <div className="share-card">

                <h3>
                  Share This Job
                </h3>

                <div>

                  <button onClick={share}>
                    <Share2 />
                    Share
                  </button>

                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(
                        location.href
                      );

                      alert("Copied.");
                    }}
                  >
                    <Copy />
                    Copy Link
                  </button>

                </div>

              </div>

            </div>

          </aside>

        </div>

        {related.length > 0 && (
          <section className="related">

            <div className="section-head">

              <div>
                <span>
                  YOU MAY ALSO LIKE
                </span>

                <h2>
                  Latest Government Jobs
                </h2>
              </div>

              <button onClick={back}>
                View All
                <ArrowRight size={16} />
              </button>

            </div>

            <div className="related-grid">

              {related.map(x => (
                <button
                  key={x.id}
                  onClick={() => {
                    history.pushState(
                      {},
                      "",
                      `/resource/${x.slug || x.id}`
                    );

                    window.dispatchEvent(
                      new PopStateEvent(
                        "popstate"
                      )
                    );
                  }}
                >
                  <Thumb r={x} />

                  <span>
                    {x.job_category ||
                      x.category}
                  </span>

                  <b>
                    {x.title}
                  </b>

                  <small>
                    {deadline(
                      x.last_date
                    ).text}
                  </small>

                  <ArrowRight />
                </button>
              ))}

            </div>

          </section>
        )}

      </main>

      <footer className="site-footer">

        <div className="shell footer-grid">

          <div>
            <Logo />

            <p>
              One Stop Solution for
              Government & Online Services
            </p>
          </div>

          <div>
            <b>
              Connect With Us
            </b>

            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle />
              Join WhatsApp Channel
            </a>
          </div>

          <div>
            <b>
              Stay Informed
            </b>

            <span>
              Your Success • Our Priority
            </span>
          </div>

        </div>

        <div className="copyright">
          © 2026 SK Digital Service.
          All Rights Reserved.
        </div>

      </footer>

      {typeof document !== "undefined" && createPortal(
        <nav className="job-action-dock" aria-label="Job quick actions">
          {apply && d.tone !== "closed" && <a className="job-dock-apply" href={apply} target="_blank" rel="noreferrer"><WalletCards size={18}/><span>Apply Now</span></a>}
          {note && <a href={note} target="_blank" rel="noreferrer"><FileText size={18}/><span>Official PDF</span></a>}
          {instagramPost && <a href={instagramPost} target="_blank" rel="noreferrer"><Instagram size={18}/><span>Instagram</span></a>}
          <button type="button" className="job-dock-share" onClick={share}><Share2 size={18}/><span>Share</span></button>
          {d.tone === "closed" && <span className="job-dock-closed"><Clock3 size={17}/> Closed</span>}
        </nav>
      , document.body)}

    </div>
  );
}

function InfoBlock({
  title,
  icon: Icon,
  cls,
  children
}) {
  return (
    <section className="info-block">

      <div
        className={`block-title ${cls}`}
      >
        <Icon size={19} />

        <h2>
          {title}
        </h2>
      </div>

      <div>
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   MAIN APP
   ========================================================= */

export default function App() {

  const [resources, setResources] =
    useState([]);

  const [categories, setCategories] =
    useState([]);

  const [promotions, setPromotions] =
    useState([]);

  const [products, setProducts] = useState([]);

  const [settings, setSettings] =
    useState(null);

  const [search, setSearch] =
    useState("");

  const [selectedCat, setSelectedCat] =
    useState("latest");

  const [showAllJobs, setShowAllJobs] = useState(false);
  const [jobStatusFilter, setJobStatusFilter] = useState("all");
  const [jobSort, setJobSort] = useState("newest");

  const [mobileNav, setMobileNav] =
    useState(false);

  const [route, setRoute] =
    useState(location.pathname);

  const [loading, setLoading] =
    useState(true);

  const [dark, setDark] =
    useState(false);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light"
    );
  }, [dark]);

  useEffect(() => {

    const fn = () => {
      setRoute(location.pathname);

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    };

    window.addEventListener(
      "popstate",
      fn
    );

    return () =>
      window.removeEventListener(
        "popstate",
        fn
      );

  }, []);

  // Make the Jobs hub the first visible section whenever the homepage opens.
  useEffect(() => {
    if (route !== "/" || loading) return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById("latest")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [route, loading]);

  useEffect(() => {

    (async () => {

      setLoading(true);

      const [
        rr,
        cc,
        pp,
        ss,
        pr
      ] = await Promise.all([

        supabase
          .from("resources")
          .select("*")
          .eq("is_published", true)
          .order(
            "published_at",
            {
              ascending: false,
              nullsFirst: false
            }
          )
          .order(
            "created_at",
            {
              ascending: false
            }
          ),

        supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("display_order"),

        supabase
          .from("promotions")
          .select("*")
          .eq("is_active", true)
          .order(
            "display_order",
            {
              ascending: true
            }
          ),

        supabase
          .from("site_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle(),

        supabase.from("products").select("*").eq("status", "active").order("title", { ascending: true })

      ]);

      if (!rr.error) {
        setResources(rr.data || []);
      }

      if (!cc.error) {
        setCategories(cc.data || []);
      }

      if (!pp.error) {
        setPromotions(pp.data || []);
      }

      if (!ss.error) {
        setSettings(ss.data);
      }

      if (!pr.error) setProducts(pr.data || []);

      setLoading(false);

    })();

  }, []);

  const gov = useMemo(
    () =>
      resources.filter(isGov),
    [resources]
  );

  const nearest = useMemo(
    () =>
      gov
        .filter(
          r =>
            daysLeft(r.last_date) >= 0
        )
        .sort(
          (a, b) =>
            (daysLeft(a.last_date) ??
              9999) -
            (daysLeft(b.last_date) ??
              9999)
        )[0] || gov[0],
    [gov]
  );

  const filtered = useMemo(() => {

    const q =
      search
        .trim()
        .toLowerCase();

    let arr = [...gov];

    if (selectedCat !== "latest") {
      arr = arr.filter(r => {
        const text = [r.job_category,r.category,r.qualification,r.eligibility,r.title].filter(Boolean).join(" ").toLowerCase();
        if (selectedCat === "10th") return /10(th)?\s*(pass|class|standard)?|ssc/.test(text);
        if (selectedCat === "12th") return /12(th)?\s*(pass|class|standard)?|hsc|higher secondary/.test(text);
        if (selectedCat === "graduation") return /graduat|graduate|degree|bachelor|b\.a\b|b\.sc|b\.com|btech|b\.tech|post graduate|master/.test(text);
        return jobCat(r) === selectedCat;
      });
    }

    if (q) {
      arr = arr.filter(r => {
        const searchable = [
          r.title, r.organization, r.post_name, r.qualification,
          r.eligibility, r.job_category, r.category, r.job_location,
          r.short_description, r.description, r.full_description,
          r.age_limit, r.application_fee, r.total_vacancies,
          r.last_date, ...(Array.isArray(r.tags) ? r.tags : [])
        ].filter(Boolean).join(" ").toLowerCase();
        return searchable.includes(q);
      });
    }

    if (jobStatusFilter === "closed") {
      arr = arr.filter(r => deadline(r.last_date).tone === "closed");
    } else if (jobStatusFilter === "open") {
      arr = arr.filter(r => ["open", "soon", "urgent"].includes(deadline(r.last_date).tone));
    } else if (jobStatusFilter === "closing") {
      arr = arr.filter(r => ["soon", "urgent"].includes(deadline(r.last_date).tone));
    }

    return arr.sort((a, b) => {
      if (jobSort === "deadline") {
        const da = a.last_date ? new Date(`${a.last_date}T23:59:59`).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.last_date ? new Date(`${b.last_date}T23:59:59`).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      if (jobSort === "vacancies") {
        return (Number(b.total_vacancies) || 0) - (Number(a.total_vacancies) || 0);
      }
      return publishedSort(a, b);
    });

  }, [
    gov,
    selectedCat,
    search,
    jobStatusFilter,
    jobSort
  ]);

  const wa =
    safeUrl(
      settings?.whatsapp_channel_url
    ) ||
    WA_FALLBACK;

  const ig =
    safeUrl(
      settings?.instagram_url
    ) ||
    IG_FALLBACK;

  const yt =
    safeUrl(
      settings?.youtube_url
    ) ||
    YT_FALLBACK;

  const now = Date.now();
  const scheduledPromotions = promotions.filter(p =>
    (!p.start_at || new Date(p.start_at).getTime() <= now) &&
    (!p.end_at || new Date(p.end_at).getTime() >= now)
  );
  const topPromos = scheduledPromotions.filter(p => p.placement === "top" || p.placement === "latest_jobs");
  const bottomPromos = scheduledPromotions.filter(p => p.placement === "bottom");

  const openJob = r => {

    history.pushState(
      {},
      "",
      `/resource/${r.slug || r.id}`
    );

    setRoute(
      `/resource/${r.slug || r.id}`
    );

    window.scrollTo(
      0,
      0
    );
  };

  /* =======================================================
     JOB DETAIL ROUTE
     ======================================================= */

  if (
    route.startsWith(
      "/resource/"
    )
  ) {

    const slug =
      decodeURIComponent(
        route.split(
          "/resource/"
        )[1] || ""
      );

    const r =
      resources.find(
        x =>
          String(
            x.slug || x.id
          ) === slug
      );

    if (r) {
      return (
        <GlobalAdShell promotions={scheduledPromotions} settings={settings} pageKey={route}>
        <JobDetail
          r={r}
          resources={resources}
          onBack={() => {
            history.pushState(
              {},
              "",
              "/"
            );

            setRoute("/");
          }}
          wa={wa}
        />
        </GlobalAdShell>
      );
    }
  }

  if (route === "/products") {
    return <GlobalAdShell promotions={scheduledPromotions} settings={settings} pageKey={route}><AllProductsPage products={products} onBack={(event) => { if (event && event.preventDefault) event.preventDefault(); history.pushState({}, "", "/"); setRoute("/"); window.scrollTo(0, 0); }} /></GlobalAdShell>;
  }

  /* =======================================================
     PUBLIC WEBSITE
     ======================================================= */

  return (
    <GlobalAdShell promotions={scheduledPromotions} settings={settings} pageKey={route}>
    <SocialFollowGate
      instagramUrl={ig}
      youtubeUrl={yt}
    >

      <div className="public-site">

        <Header
          search={search}
          setSearch={setSearch}
          openMenu={mobileNav}
          onMenu={() =>
            setMobileNav(
              v => !v
            )
          }
          dark={dark}
          onToggleTheme={() =>
            setDark(
              v => !v
            )
          }
        />

        <main>

          {/* =================================================
              HERO
          ================================================= */}

          <section className="hero-section">

            <div className="shell hero-grid">

              <div className="hero-copy">

                <span className="hero-badge">
                  <Flame size={14} />

                  {settings?.hero_badge ||
                    "Latest Job Update"}
                </span>

                <h1>
                  {settings?.hero_title ||
                    "Your Career. Your Growth."}

                  <br />

                  <mark>
                    {settings?.hero_highlight ||
                      "One Trusted Platform."}
                  </mark>
                </h1>

                <p>
                  {settings?.hero_description ||
                    "Government Jobs • Online Services • Useful Resources"}

                  <br />

                  Everything You Need –
                  In One Place
                </p>

                <div className="trust-row">

                  <span>
                    <Zap size={14} />
                    Fast & Easy Process
                  </span>

                  <span>
                    <ShieldCheck size={14} />
                    Trusted Service
                  </span>

                  <span>
                    <Sparkles size={14} />
                    100% Genuine Updates
                  </span>

                </div>

              </div>

              <div className="hero-illustration">

                <div className="illus-glow" />

                <div className="illus-laptop">

                  <div className="illus-screen">

                    <div className="dash-topbar">
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className="dash-bars">

                      <div
                        style={{
                          height: "38%"
                        }}
                      />

                      <div
                        style={{
                          height: "68%"
                        }}
                      />

                      <div
                        style={{
                          height: "52%"
                        }}
                      />

                      <div
                        style={{
                          height: "88%"
                        }}
                      />

                      <div
                        style={{
                          height: "60%"
                        }}
                      />

                      <div
                        style={{
                          height: "78%"
                        }}
                      />

                    </div>

                    <svg
                      className="dash-graph"
                      viewBox="0 0 100 30"
                      preserveAspectRatio="none"
                    >
                      <polyline points="0,25 16,17 32,20 48,9 64,13 80,5 100,8" />
                    </svg>

                  </div>

                  <div className="illus-base" />

                </div>

                <div className="glass-badge b1">
                  <b>9+</b>
                  <span>Years</span>
                </div>

                <div className="glass-badge b2">
                  <b>1000+</b>
                  <span>Customers</span>
                </div>

                <div className="glass-badge b3">

                  <Star size={14} />

                  <div>
                    <b>5★</b>
                    <span>Rated</span>
                  </div>

                </div>

                <div className="illus-brandline">

                  <Logo className="illus-logo" />

                  <div>
                    <b>
                      SK DIGITAL SERVICE
                    </b>

                    <small>
                      Dhule · Since 2015
                    </small>
                  </div>

                </div>

                <small className="illus-caption">
                  Apply · Download · Get Done
                </small>

                {products.find(p=>p.status==="active"&&p.show_on_home!==false) && (() => {
                  const fp=products.find(p=>p.status==="active"&&p.show_on_home!==false);
                  return <a className="hero-floating-product" href={productBuyUrl(fp)||"/products"} target={productBuyUrl(fp)?"_blank":undefined} rel={productBuyUrl(fp)?"noopener noreferrer":undefined} aria-label={"Explore "+fp.title}>
                    <span className="hero-floating-product-art">
                      {fp.thumbnail_path?<img src={fp.thumbnail_path} alt="" loading="lazy"/>:<WalletCards size={28}/>}
                    </span>
                    <span className="hero-floating-product-copy">
                      <small>FEATURED PRODUCT</small>
                      <b>{fp.title}</b>
                      <em>Explore Products <ArrowRight size={12}/></em>
                    </span>
                    <span className="hero-floating-product-spark">✦</span>
                  </a>;
                })()}

              </div>

              <div className="hero-deadline-wrap">

                {nearest ? (
                  <CountdownCard
                    job={nearest}
                    wa={wa}
                  />
                ) : (
                  <div className="countdown-card empty">

                    <h3>
                      Latest Government Jobs
                    </h3>

                    <p>
                      New verified updates
                      will appear here.
                    </p>

                    <a
                      className="wa-hero"
                      href={wa}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle />

                      <b>
                        Join WhatsApp Channel
                      </b>

                      <ArrowRight />
                    </a>

                  </div>
                )}

              </div>

            </div>

          </section>

          {/* =================================================
              JOB CATEGORIES
          ================================================= */}

          <section
            id="categories"
            className="shell category-row"
          >

            {JOB_CATS.map(
              ([
                name,
                slug,
                Icon,
                color
              ]) => (

                <button
                  key={slug}
                  className={
                    selectedCat === slug
                      ? "selected"
                      : ""
                  }
                  onClick={() => {
                    setSelectedCat(slug);
                    setShowAllJobs(false);
                  }}
                >

                  <span
                    style={{
                      background:
                        color + "1a",
                      color
                    }}
                  >
                    <Icon size={24} />
                  </span>

                  <b>
                    {name}
                  </b>

                </button>

              )
            )}

          </section>

          {/* =================================================
              JOBS + SIDEBAR
          ================================================= */}

          <section
            id="latest"
            className="shell content-layout"
          >

            <div className="jobs-panel">

              <div className="panel-heading">

                <div>

                  <span>
                    <Flame size={11} />

                    {selectedCat ===
                    "latest"
                      ? "Latest Jobs"
                      : "Government Jobs"}
                  </span>

                  <h2>
                    {selectedCat ===
                    "latest"
                      ? "Latest Jobs"
                      : JOB_CATS.find(
                          x =>
                            x[1] ===
                            selectedCat
                        )?.[0] ||
                        "Jobs"}
                  </h2>

                  <p>
                    {selectedCat ===
                    "latest"
                      ? "Recently Published Jobs (Newest First)"
                      : "Latest published updates in this category"}
                  </p>

                </div>

                <button
                  onClick={() => {
                    setSelectedCat("latest");
                    setShowAllJobs(true);
                  }}
                >
                  View All
                  <ArrowRight size={16} />
                </button>

              </div>

              <div className="jobs-toolbox" role="search" aria-label="Find and filter government jobs">
                <label className="jobs-search-field">
                  <Search size={19} aria-hidden="true" />
                  <input type="search" value={search} onChange={e => { setSearch(e.target.value); setShowAllJobs(true); }} placeholder="Search by job title, department, qualification, location…" aria-label="Search published jobs" />
                  {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={17}/></button>}
                </label>
                <label className="jobs-filter-field"><span>Status</span>
                  <select value={jobStatusFilter} onChange={e => setJobStatusFilter(e.target.value)} aria-label="Filter jobs by application status">
                    <option value="all">All jobs</option><option value="open">Applications open</option><option value="closing">Closing soon</option><option value="closed">Application closed</option>
                  </select>
                </label>
                <label className="jobs-filter-field"><span>Sort by</span>
                  <select value={jobSort} onChange={e => setJobSort(e.target.value)} aria-label="Sort jobs">
                    <option value="newest">Recently published</option><option value="deadline">Last date (nearest)</option><option value="vacancies">Vacancies (highest)</option>
                  </select>
                </label>
                <div className="jobs-result-count"><b>{filtered.length}</b><span>{filtered.length === 1 ? "job found" : "jobs found"}</span></div>
              </div>

              {loading ? (
                <div className="empty-state">
                  Loading latest jobs…
                </div>
              ) : filtered.length ? (
                <div className="job-list">

                  {filtered
                    .slice(0, showAllJobs ? filtered.length : 8)
                    .map(r => (
                      <JobCard
                        key={r.id}
                        r={r}
                        onOpen={
                          openJob
                        }
                      />
                    ))}

                </div>
              ) : (
                <div className="empty-state">
                  No published jobs found.
                </div>
              )}

              {filtered.length > 8 && (
                <button
                  className="view-all-btn"
                  onClick={() => setShowAllJobs(v => !v)}
                >
                  {showAllJobs ? "Show Less" : "View All Jobs"}
                  <ArrowRight />
                </button>
              )}

            </div>

            <aside className="side-panel">

              {/* QUICK LINKS */}

              <div className="quick-links">

                <h3>
                  <Link2 size={15} />
                  Quick Links
                </h3>

                {[
                  [
                    "Apply Online",
                    "#latest"
                  ],
                  [
                    "Download Notification",
                    "#latest"
                  ],
                  [
                    "Official Website",
                    "#about"
                  ],
                  [
                    "Syllabus & Exam Pattern",
                    "#resources"
                  ],
                  [
                    "Previous Year Papers",
                    "#resources"
                  ],
                  [
                    "Admit Card",
                    "#latest"
                  ],
                  [
                    "Result",
                    "#latest"
                  ],
                  [
                    "Important Documents",
                    "#resources"
                  ]
                ].map(
                  ([x, u]) => (
                    <a
                      href={u}
                      key={x}
                    >
                      {x}
                      <ChevronRight
                        size={15}
                      />
                    </a>
                  )
                )}

              </div>

              {/* SOCIAL FOLLOW */}

              <div className="follow-card">

                <h3>
                  <Users size={14} />
                  Follow Us for Latest Updates
                </h3>

                <a
                  className="follow-btn insta"
                  href={ig}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram size={18} />

                  <span>
                    <b>
                      Follow on Instagram
                    </b>

                    <small>
                      @skdigitalservice.dhule
                    </small>
                  </span>

                  <ChevronRight size={15} />
                </a>

                <a
                  className="follow-btn yt"
                  href={yt}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Youtube size={18} />

                  <span>
                    <b>
                      Subscribe on YouTube
                    </b>

                    <small>
                      @skdigitalservice-t9u
                    </small>
                  </span>

                  <ChevronRight size={15} />
                </a>

                <div className="follow-tags">
                  <span>Jobs</span>
                  <span>Schemes</span>
                  <span>Updates</span>
                  <span>Tips</span>
                </div>

              </div>

              {/* LEFT SIDEBAR — CONTINUOUS VERTICAL AD TICKER */}

            </aside>

          </section>



          {/* =================================================
              TOP PROMOTIONS
          ================================================= */}

          {topPromos.length > 0 && (
            <section className="shell promo-row">

              {topPromos.map(
                p => (
                  <Promotion
                    p={p}
                    key={p.id}
                  />
                )
              )}

            </section>
          )}

          {/* =================================================
              WHY SK DIGITAL SERVICE
          ================================================= */}

          <section
            id="about"
            className="shell why-strip"
          >

            <div>
              <ShieldCheck />
              <b>
                Why Choose SK Digital Service?
              </b>
            </div>

            <span>
              <ShieldCheck />
              Trusted & Reliable
            </span>

            <span>
              <Zap />
              Fast Processing
            </span>

            <span>
              <Sparkles />
              Expert Support
            </span>

            <span>
              <CheckCircle2 />
              All Government Services Under One Roof
            </span>

          </section>

          {/* =================================================
              BOTTOM PROMOTIONS
          ================================================= */}

          {bottomPromos.length > 0 && (
            <section className="shell promo-bottom">

              {bottomPromos.map(
                p => (
                  <Promotion
                    p={p}
                    key={p.id}
                  />
                )
              )}

            </section>
          )}

          <ProductsSection products={products} />

        </main>

        {/* =================================================
            FOOTER
        ================================================= */}

        <footer
          id="resources"
          className="site-footer"
        >

          <div className="shell footer-grid">

            <div>
              <Logo />

              <p>
                Government & Online Services
              </p>
            </div>

            <div>

              <b>
                Our Services
              </b>

              <span>
                Government Job Updates
              </span>

              <span>
                Online Application Services
              </span>

              <span>
                Document Assistance
              </span>

              <span>
                Digital & Design Services
              </span>

            </div>

            <div>

              <b>
                Connect With Us
              </b>

              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle />
                Join WhatsApp Channel
              </a>

              <small>
                {wa}
              </small>

              <div className="footer-social">

                <a
                  href={ig}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram size={15} />
                </a>

                <a
                  href={yt}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                >
                  <Youtube size={15} />
                </a>

                <a
                  href={wa}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Channel"
                >
                  <Send size={15} />
                </a>

              </div>

            </div>

            <div>

              <b>
                Stay Informed
              </b>

              <strong>
                Your Success
                <br />
                Our Priority
              </strong>

            </div>

          </div>

          <div className="copyright-row">

            <span>
              © 2026 SK Digital Service.
              All Rights Reserved.
            </span>

            <span className="footer-address">
              <MapPin size={12} />
              Vadjai Road, Near Haji Chicken Center, Dhule
            </span>

            <span>
              Built with ❤ for a Digital India
            </span>

          </div>

        </footer>

      </div>

    </SocialFollowGate>
    </GlobalAdShell>
  );
}
