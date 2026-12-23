import type { LandingEnCopy } from "@/lib/i18n/cms-en";
import { WEAK_CITY_EN } from "@/lib/seo/weak-city-landings-en";

function webDesignCity(city: string, country: "Saudi Arabia" | "UAE", extras?: Partial<LandingEnCopy>): LandingEnCopy {
  const inCity = `in ${city}`;
  return {
    title: `Web design ${inCity}`,
    h1: `Professional website design ${inCity}`,
    tagline: `A digital presence built for businesses ${inCity}`,
    intro: [
      `Looking for a reliable web design company ${inCity}? Top1Markting builds fast, Arabic-ready, SEO-friendly websites for companies across ${country} — with clear offers and conversion paths.`,
      `We design company sites, landing pages, and full multi-section websites. Every project is responsive, quick to load, and structured for search from day one.`,
      `Whether you are launching or redesigning, we deliver a site that looks professional on mobile and makes contact or booking easy for customers ${inCity}.`,
    ],
    features: [
      "Custom design that matches your brand",
      "SEO structure built into every page",
      "Strong Core Web Vitals performance",
      "Easy Arabic content dashboard",
      "Support after launch",
    ],
    process: [
      { title: "Free consult", description: "We map your offer, goals, and budget." },
      { title: "Design & build", description: "We design and develop with modern stacks." },
      { title: "Launch & improve", description: "We go live and refine using real data." },
    ],
    faqs: [
      {
        question: `How much does web design cost ${inCity}?`,
        answer: "Scope drives cost. Message us on WhatsApp or the form and we’ll outline a clear proposal.",
      },
      {
        question: `Do you serve companies ${inCity}?`,
        answer: `Yes — we work remotely with clients ${inCity} and across ${country}, with calls whenever needed.`,
      },
      {
        question: "Is the site mobile-friendly and SEO-ready?",
        answer: "Yes. Responsive layouts, speed, and on-page SEO foundations are part of every build.",
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: `Web design ${city}`, path: extras?.breadcrumbs?.[1]?.path ?? "/" },
    ],
    ...extras,
  };
}

function seoCity(city: string, country: "Saudi Arabia" | "UAE", path: string): LandingEnCopy {
  return {
    title: `SEO services ${city}`,
    h1: `SEO services in ${city}`,
    tagline: "Sustainable organic growth that turns search into clients",
    intro: [
      `Top1Markting provides SEO in ${city} for companies that want stronger Google visibility, more qualified traffic, and clearer reporting.`,
      `Work covers technical SEO, on-page optimization, local SEO, content, and competitor analysis — tied to leads, not vanity metrics.`,
      `Whether you run a service business or an online store in ${country}, we build a plan that fits your market and timeline.`,
    ],
    features: [
      "Technical audit and Core Web Vitals",
      "Keyword research for local intent",
      "On-page and content optimization",
      "Local SEO and Google Business Profile",
      "Transparent monthly reporting",
    ],
    process: [
      { title: "Audit", description: "We review the site, rankings, and competitors." },
      { title: "Strategy", description: "We set keywords, page priorities, and a monthly plan." },
      { title: "Execute & measure", description: "We ship fixes and report traffic and leads." },
    ],
    faqs: [
      {
        question: `How long until SEO results show in ${city}?`,
        answer: "Technical wins can appear in weeks. Competitive organic growth usually takes 3–6 months.",
      },
      {
        question: "Do you guarantee page one?",
        answer: "No honest agency can. We guarantee a professional method, clear reporting, and realistic goals.",
      },
      {
        question: `Is local SEO important in ${city}?`,
        answer: "Yes if you serve customers nearby — Maps, NAP consistency, and local landing pages matter.",
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: `SEO ${city}`, path: path },
    ],
  };
}

/** English overlays for all public SEO / city money pages. */
export const ALL_LANDING_EN: Record<string, LandingEnCopy> = {
  "web-design-saudi-arabia": {
    title: "Web design in Saudi Arabia",
    h1: "Professional website design in Saudi Arabia",
    tagline: "Sites that convert visitors into clients — built for the Saudi market",
    intro: [
      "Looking for a trusted web design company in Saudi Arabia? This page is for a business that sells inside the Kingdom, not for one city only. A company in Riyadh compares an offer quickly. A trader in Jeddah opens the site on a phone. A clinic in Qassim wants a clear appointment path. A contractor in Dammam wants service pages that can travel with a written request. The national page sets the shared standard: sound Arabic, right-to-left layout, one contact number, and a request path that does not disappear between paragraphs. Street-level or sector detail stays on the city page when that city has its own landing.",
      "A business that serves more than one region does not need the same paragraph copied under every city name. The national page explains how the site is built, what is closed before design, and how a visitor moves to Riyadh, Jeddah, Dammam, Khobar, Qassim, or Buraidah when the search is local. That separation keeps the national page from competing with city pages for the same question, and it keeps a city page from becoming a short copy of a general Saudi text.",
      "Before design we ask for the business description, the cities the customer can reach, the language the buyer reads, and the request method: WhatsApp, a form, or a call. If the audience reads Arabic only, Arabic stays the base of the site. If a partner or buyer reads English, the English version is written as its own copy, not as a rushed machine translation laid over the Arabic. Photos are used after the owner approves them. A client name or a result is not published before that approval.",
      "The site structure follows the visitor decision. The home page says what the company offers and for whom. A service page explains the scope, who it suits, and when it does not. The contact page shows the number and the form once, in one fixed form. A store or a booking system is not added during the build if it was not in the scope. A new branch or an extra language is named before design starts, so delivery does not change after the copy is approved.",
      "The phone is the first screen for most visitors in Saudi Arabia. The offer and the contact button therefore come before a long gallery, and images are compressed so the page stays readable on a mobile network. The heading does not promise a result that is not written in the scope. A service page does not repeat the home page in general sentences. If the business receives requests from several cities, the service area is written in the right place instead of stuffing every city name into every paragraph.",
      "Most reviews with company teams happen remotely. A meeting is held when photos, the service list, or the copy need to be arranged before the build. We send the content for approval before design, because changing headings after the build confuses pages and links. After launch, one review round stays inside the agreed scope. A new page after delivery is a separate request. Saudi enquiries are answered on Saudi WhatsApp, and the number stays in a clear direction inside Arabic text.",
      "Search visibility is not solved by repeating the word Saudi Arabia in every heading. The national page answers a search for website design in the Kingdom. The city page answers a search for that city. A journal article explains a closer case: choosing a design company, building a custom site, planning a store, or writing a tourism site. Internal links take the reader to those articles instead of leaving the search to the journal alone. The search-visibility service page stays a separate path when the goal is ongoing ranking for an existing site, not a new build.",
      "The sector changes the page order. A service company needs a profile that can travel with a written proposal: about, scope, and projects after the owner agrees. A store needs a light catalogue and a clear order path. A clinic needs the specialty, the hours, and an appointment request from the phone. A restaurant or cafe needs the menu and the branch. We choose the order after we understand the business, and we do not build a clinic site as a copy of a company site.",
      "The review before delivery checks three things: that the offer is clear on a phone within a few seconds, that service pages do not promise what sits outside the scope, and that article links open pieces about website design in Saudi Arabia rather than another city's articles, unless the reader has moved to that city page. If the business later needs a store or a booking system, a new scope is opened after the catalogue and the request method are defined. The current delivery is not extended in silence.",
      "A business owner in Saudi Arabia often compares more than one proposal before writing. This page therefore states the working method in direct language: what we need from you, what we close before design, and how approval happens. No price figure is published on the page. The written proposal is issued after the pages, languages, request method, and any required connection are defined. If the budget or the schedule is still unclear, we start by fixing the scope and then write the proposal.",
      "Arabic copy is written to be read, not to be translated later in a hurry. The sentence stays short when the decision is quick, and longer when the owner needs the difference between a brochure site and a store. A technical term is explained when the reader is a business owner, not a developer. Right-to-left direction stays stable, and the phone number does not reverse inside the sentence. The English version, when requested, is reviewed so it does not contradict the Arabic offer on the service name or the contact method.",
      "After launch we review the first enquiries: whether the request arrived from the right page, and whether a repeated question is already written on the service page. If a question about one city keeps coming back, we answer it on that city page or in its article, and we do not stretch the national page until it loses focus. The national page remains the entry for companies searching for website design in Saudi Arabia. City pages remain the entry for local search.",
      "Before any project starts we also ask for the pages the owner does not want published, and the photos that may be used. The site does not show a service outside the contracted scope, and it does not use a partner mark or a certificate before approval. That order reduces late edits and keeps the Saudi page clear for a reader looking for a website design company at Kingdom level.",
      "If the request is limited to a city that already has its own page, we send the reader there after the national frame is clear. The Riyadh page speaks to capital companies. The Jeddah page speaks to a trader and a visitor who moves between Arabic and English. The Dammam page speaks to contractors and clinics. The Khobar page speaks to showrooms and professional offices. The Qassim page speaks to the region, and the Buraidah page speaks to the city. The national page does not repeat those texts. It links to them when the search is local.",
      "A company site in Saudi Arabia also needs a quiet check of names and contact details. The legal or trading name, the phone, and the city of service should match what the owner is ready to publish. If a branch uses a different number, that difference is written on the branch page after approval, not scattered across the home page. Visitors who compare suppliers notice a mismatch quickly, especially on a phone.",
      "Campaign landing pages, when they are part of the request, stay tied to one offer and one action. They are not a second home page with a different promise. The national website can support those landings, but the Saudi web design page itself stays focused on the main site: structure, copy, mobile reading, and a clear way to start the conversation.",
    ],
    features: [
      "Custom design that reflects your brand",
      "SEO built into every page",
      "High load speed (Core Web Vitals)",
      "Easy Arabic dashboard",
      "Ongoing support after launch",
    ],
    process: [
      { title: "Free consult", description: "We understand your business, goals, and page scope before any design." },
      { title: "Design & development", description: "We design and build with modern technologies." },
      { title: "Launch & improve", description: "We launch and optimize based on data." },
    ],
    faqs: [
      {
        question: "How much does a website cost in Saudi Arabia?",
        answer: "We scope to your needs. Contact us on WhatsApp or the form and we’ll clarify together.",
      },
      {
        question: "Do you serve Qassim and other Saudi regions?",
        answer: "Yes — we are based in Buraidah (Qassim) and work remotely with clients across Saudi Arabia.",
      },
      {
        question: "Do you have city pages for Riyadh and Qassim?",
        answer: "Yes — dedicated pages for Riyadh, Jeddah, Dammam, Khobar, Qassim, Buraidah, plus Dubai, Abu Dhabi, and Sharjah.",
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Web design Saudi Arabia", path: "/web-design-saudi-arabia" },
    ],
  },
  "web-design-riyadh": webDesignCity("Riyadh", "Saudi Arabia", {
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Web design Saudi Arabia", path: "/web-design-saudi-arabia" },
      { name: "Web design Riyadh", path: "/web-design-riyadh" },
    ],
  }),
  "web-design-qassim": webDesignCity("Qassim", "Saudi Arabia", {
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Web design Saudi Arabia", path: "/web-design-saudi-arabia" },
      { name: "Web design Qassim", path: "/web-design-qassim" },
    ],
  }),
  "web-design-buraidah": webDesignCity("Buraidah", "Saudi Arabia", {
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Web design Saudi Arabia", path: "/web-design-saudi-arabia" },
      { name: "Web design Buraidah", path: "/web-design-buraidah" },
    ],
  }),
  "web-design-jeddah": webDesignCity("Jeddah", "Saudi Arabia", {
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Web design Saudi Arabia", path: "/web-design-saudi-arabia" },
      { name: "Web design Jeddah", path: "/web-design-jeddah" },
    ],
  }),
  "web-design-dammam": WEAK_CITY_EN["web-design-dammam"],
  "web-design-khobar": WEAK_CITY_EN["web-design-khobar"],
  "web-design-dubai": {
    title: "Web design company in Dubai",
    metaTitle: "Web Design in Dubai — Fast Sites That Bring Clients",
    metaDescription:
      "Web design and development for Dubai businesses: online stores and company sites built for speed and conversion.",
    h1: "Web design company in Dubai — sites that turn visitors into customers",
    tagline: "Website design for companies in Dubai and the UAE",
    intro: [
      "Dubai moves fast online — your site needs speed, a clear value proposition, and an excellent mobile experience. Top1Markting builds websites for Dubai businesses that turn visitors into enquiries and customers.",
      "We cover brochure sites, campaign landing pages, and ecommerce stores with SEO structure suited to search terms across the UAE and Dubai.",
      "We work remotely with flexible meetings, and you can reach us directly from the UAE on WhatsApp at +971 50 766 2114 — we reply within 24 hours.",
    ],
    highlights: [
      "Typical delivery: about one week",
      "Arabic + English",
      "UAE WhatsApp",
      "Reply within 24 hours",
    ],
    featuresTitle: "What’s included",
    featuresDesc: "A clear scope before design — so you know what you get and how it supports your Dubai business.",
    features: [
      "Brochure site, campaign landing page, or ecommerce store — matched to your goal",
      "Professional Arabic RTL design with an optional English version",
      "Strong mobile performance — the main channel for visitors in the UAE",
      "Local SEO structure targeting Dubai and UAE search terms",
      "WhatsApp and low-friction contact forms",
      "Clear delivery with support after launch",
    ],
    processTitle: "How we work",
    processDesc: "Five clear steps from understanding the Dubai market to launch and improvement.",
    process: [
      {
        title: "Market discovery",
        description: "We review your offer, Dubai competitors, and the best conversion pages in your sector.",
      },
      {
        title: "Content structure",
        description: "We define pages and target keywords before any design work.",
      },
      {
        title: "Design",
        description: "A clear interface that highlights your offer and loads quickly on mobile.",
      },
      {
        title: "Build & conversions",
        description: "WhatsApp, contact forms, and campaign-ready pages.",
      },
      {
        title: "Launch & improve",
        description: "We go live, then refine based on enquiries and performance.",
      },
    ],
    worksTitle: "Our work",
    worksDesc:
      "Examples of sites we’ve built — each with a different challenge and solution. Browse the portfolio, and we’ll share cases close to your industry in the consultation.",
    faqs: [
      {
        question: "Do you only serve companies in Dubai?",
        answer:
          "We serve Dubai, Abu Dhabi, and the wider UAE, plus Saudi Arabia. This page focuses on web design in Dubai.",
      },
      {
        question: "Does the site support Arabic and English?",
        answer: "Yes. We design in Arabic RTL with an English version when needed.",
      },
      {
        question: "How can I contact you from the UAE?",
        answer:
          "Message us on WhatsApp at +971 50 766 2114, or leave a note on the contact form — we reply within 24 hours.",
      },
      {
        question: "How long does delivery take?",
        answer:
          "A typical brochure site ready to launch takes about one week after content and structure are approved. Stores or larger scopes may take longer.",
      },
      {
        question: "Does the price include SEO?",
        answer:
          "Every project includes foundational on-page SEO structure (titles, speed, content architecture). Ongoing SEO campaigns and monthly ranking work are a separate service scoped to your needs.",
      },
      {
        question: "Can I see portfolio examples before signing?",
        answer:
          "Yes — browse our portfolio, and we’ll share examples close to your industry in the free consultation.",
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Web design Dubai", path: "/web-design-dubai" },
    ],
  },
  "web-design-abu-dhabi": WEAK_CITY_EN["web-design-abu-dhabi"],
  "web-design-sharjah": WEAK_CITY_EN["web-design-sharjah"],
  "seo-services": seoCity("Saudi Arabia", "Saudi Arabia", "/seo-services"),
  "seo-riyadh": seoCity("Riyadh", "Saudi Arabia", "/seo-riyadh"),
  "seo-qassim": seoCity("Qassim", "Saudi Arabia", "/seo-qassim"),
  "seo-buraidah": seoCity("Buraidah", "Saudi Arabia", "/seo-buraidah"),
  "seo-dubai": {
    ...seoCity("Dubai", "UAE", "/seo-dubai"),
    metaTitle: "SEO Services in Dubai — Rank Higher on Google",
    metaDescription:
      "We help Dubai businesses rank in the top Google results with technical SEO, content and local links.",
  },
  "seo-abu-dhabi": WEAK_CITY_EN["seo-abu-dhabi"],
  "ecommerce-development": {
    title: "E-commerce development",
    h1: "E-commerce website design & development in Saudi Arabia",
    tagline: "A store that sells 24/7 — faster, with higher conversion",
    intro: [
      "E-commerce in Saudi Arabia is no longer optional — customers expect an easy mobile checkout, local payments, and a clear Arabic experience. Top1Markting builds professional stores for companies that want to sell online with confidence.",
      "We design a smooth purchase path: fast browsing, a clear cart, payment gateways that fit the Saudi market, and product and inventory management. We also set the store up for SEO so you earn organic Google visits — not only paid ads.",
      "Whether you are in Riyadh, Qassim, or Buraidah, we launch a store that can scale, with reports that show what sells and where customers drop off.",
    ],
    features: [
      "A responsive Arabic store built for mobile",
      "Local payment gateway integrations",
      "Products, inventory, and order management",
      "SEO for category and product pages",
      "Conversion tracking and sales analytics",
      "Ready to connect later to Google and Meta campaigns",
    ],
    process: [
      { title: "Store planning", description: "We map categories, payment and shipping, and the ideal purchase path." },
      { title: "Design and build", description: "A fast storefront and a clear admin, tested on mobile." },
      { title: "Launch and growth", description: "We launch with basic training and a plan to improve conversion and product SEO." },
    ],
    faqs: [
      {
        question: "What’s the difference between a brochure site and an online store?",
        answer: "A brochure site presents services and generates enquiries. A store sells directly with a cart, payments, and order tracking.",
      },
      {
        question: "Is the store optimized for search engines?",
        answer: "Yes — titles, descriptions, URL structure, and speed are set up, and product growth can continue through our SEO services.",
      },
      {
        question: "Do you serve stores in Riyadh and Qassim?",
        answer: "Yes. We serve clients across Saudi Arabia, and our Buraidah base makes coordination easier for Qassim projects.",
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Ecommerce", path: "/ecommerce-development" },
    ],
  },
  "digital-marketing": {
    title: "Digital marketing",
    h1: "Digital marketing services in Saudi Arabia",
    tagline: "Paid campaigns tied to results and sales",
    intro: [
      "Paid digital advertising is the fastest way to test your offer and attract clients in Saudi Arabia — if campaigns have proper tracking and a strong landing page. Top1Markting focuses on cost per lead and return, not clicks alone.",
      "We run and improve Google Ads and Meta Ads, build conversion-focused landings, and connect conversions (form, WhatsApp, call) so you know which campaigns win.",
      "We serve companies in Riyadh, Qassim, Buraidah, and across the Kingdom — and can combine paid media with SEO for fast + lasting coverage.",
    ],
    features: [
      "Google and Meta ads with weekly management",
      "Conversion-optimized landing pages",
      "GA4 and clear conversion tracking",
      "Lower cost per lead (CPL) over time",
      "Reports management can understand",
      "Coordination with SEO and ecommerce when needed",
    ],
    process: [
      { title: "Channel strategy", description: "Audience, message, budget, and the right channel for the goal." },
      { title: "Launch", description: "Campaigns, landings, and tracking before spending the full budget." },
      { title: "Optimize", description: "Weekly tests on ads and pages to cut cost and raise lead quality." },
    ],
    faqs: [
      {
        question: "What’s the minimum ad budget?",
        answer: "We work with a range of budgets. After understanding your sector and city we suggest a sensible test budget, then scale what works.",
      },
      {
        question: "Does digital marketing replace SEO?",
        answer: "Not fully. Ads give faster results; SEO builds long-term assets. Combining both is usually strongest.",
      },
      {
        question: "Do you run campaigns for Riyadh and Qassim companies?",
        answer: "Yes — geographic targeting by market (Riyadh, Qassim, Buraidah, or Saudi-wide) with messages that fit each area when needed.",
      },
    ],
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Digital marketing", path: "/digital-marketing" },
    ],
  },
};
