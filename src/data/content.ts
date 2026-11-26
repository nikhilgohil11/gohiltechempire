/* Single source of truth for page copy. Wording is carried over from the
   previous site so no claim on the page is newly invented. */

export const company = {
  name: 'Gohil Tech Empire',
  shortName: 'GTE',
  tagline: 'Software we build. Software we run.',
  email: 'gohil@gohiltechempire.com',
  domain: 'gohiltechempire.com',
  headquarters: 'Kuala Lumpur, Malaysia',
  coworking: 'Mumbai, India',
} as const;

export const meta = {
  title: 'Gohil Tech Empire — AI Agents, App Development & SaaS',
  description:
    'Gohil Tech Empire is an engineering company in Kuala Lumpur. One team designs, ships, and operates AI agents, applications, and SaaS — and a coworking space in Mumbai, India.',
} as const;

export const nav = [
  { label: 'Company', href: '#company' },
  { label: 'Services', href: '#services' },
  { label: 'Products', href: '#products' },
  { label: 'Engagements', href: '#engagements' },
] as const;

export const hero = {
  eyebrow: 'Kuala Lumpur · Engineering',
  headline: ['We build products', 'that actually ship.'],
  lead: 'Gohil Tech Empire is an engineering company in Kuala Lumpur. One team designs, ships, and operates AI agents, applications, and SaaS — for clients, and as products we own. The company also operates a coworking space in Mumbai, India.',
  actions: [
    { label: 'View services', href: '#services', variant: 'primary' },
    { label: 'View products', href: '#products', variant: 'secondary' },
  ],
  stats: [
    { value: '4', label: 'Engineering practices' },
    { value: '5', label: 'Products in production' },
    { value: 'KL', label: 'Headquarters, Malaysia' },
  ],
} as const;

export const about = {
  eyebrow: 'The company',
  heading: 'The team that ships also operates.',
  body: [
    'Gohil Tech Empire is a holding company organised around one engineering practice. Architecture, implementation, and release stay with the same people — then those people keep the software running.',
    'Client engagements and our own products go through that practice: AI agents, applications, SaaS, and the technical writing that documents the systems. There is no separate delivery team and no separate operations team.',
    'The company is based in Kuala Lumpur, and the engineering work is staffed from here. Alongside the software, Gohil Tech Empire operates a coworking space in Mumbai, India.',
  ],
  facts: [
    { label: 'Practice', value: 'Agents · Applications · SaaS · Technical writing' },
    { label: 'Ownership', value: 'We operate what we ship' },
    { label: 'Headquarters', value: 'Kuala Lumpur, Malaysia' },
    { label: 'Coworking', value: 'Mumbai, India' },
  ],
  credential: [
    { term: 'Headquarters', detail: 'Kuala Lumpur, Malaysia' },
    { term: 'Practice', detail: 'Engineering' },
    { term: 'Products', detail: '5 in production' },
    { term: 'Engagements', detail: 'Client work and partnerships' },
    { term: 'Coworking', detail: 'Mumbai, India' },
  ],
} as const;

export const services = {
  eyebrow: 'Services',
  heading: 'Four practices. One team.',
  lead: 'Architecture, implementation, and operations sit with the same engineers. These are the four practices that team runs.',
  items: [
    {
      title: 'AI Agents',
      body: 'Agent systems with a defined job: tools, memory, evaluation, and a clear handoff to a person. The range runs from one automated task to a crew that researches, drafts, and routes a decision.',
      tags: ['LangChain', 'CrewAI', 'OpenAI', 'Evaluation'],
    },
    {
      title: 'Applications',
      body: 'iOS, Android, and web products taken from system design through release. Interface, data, and the release path are treated as one system, built by the people who will support it.',
      tags: ['iOS', 'Android', 'Web'],
    },
    {
      title: 'Owned SaaS',
      body: 'Production software this company owns and runs — productivity, events, wellness, and the coworking space we operate in Mumbai. Client work is shaped by that: we build systems we are prepared to operate.',
      tags: ['Production', 'B2B', 'Multi-product'],
    },
    {
      title: 'Technical Writing',
      body: 'Documentation and technical media for AIfor10X.com and Gohil Tech Empire. The engineering team writes about the systems it builds, so the work can be understood outside the repository.',
      tags: ['Documentation', 'AIfor10X', 'Education'],
    },
  ],
} as const;

export const products = {
  eyebrow: 'Products',
  heading: 'Five products in production.',
  lead: 'Software this team owns and runs. Each product is in market, operated by the engineers who built it.',
  items: [
    {
      name: 'AI Productivity ROI Dashboard',
      category: 'B2B SaaS · AI',
      body: 'Measures the return on AI adoption inside an organisation. Teams see productivity data and benchmarks against the investment they have already made.',
    },
    {
      name: 'Event Ticketing SaaS',
      category: 'B2B SaaS · Events',
      body: 'White-label ticketing for event producers. Event setup, sales, QR check-in, and organiser analytics, sold as the operating system for a show.',
    },
    {
      name: 'dailydopamine',
      category: 'Consumer App · Wellness',
      body: 'A daily micro-content product. Short sessions, a repeatable habit loop, and retention as the engineering constraint.',
    },
    {
      name: 'coWORX',
      category: 'PropTech · SaaS',
      body: 'Workspace operations software for our coworking space in Mumbai, India. Seats, memberships, billing, and day-to-day space management in one system.',
    },
    {
      name: 'App Development Agency Platform',
      category: 'Agency · Dev Services',
      body: 'The internal system we use to run client engagements: intake, milestones, deliverables, and client communication in one place.',
    },
  ],
} as const;

export const engagements = {
  eyebrow: 'Engagements',
  heading: 'Two kinds of engagement.',
  lead: 'Both are staffed by the same engineering team. The difference is whether we are building something new, or working on a product already in production.',
  paths: [
    {
      kicker: 'Client work',
      title: 'A scoped build',
      body: 'AI agents, applications, or technical writing, with the problem, constraints, and release defined before implementation starts. The engineers who scope the work build it.',
    },
    {
      kicker: 'Partnership',
      title: 'A product already running',
      body: 'Integration, distribution, or a joint build on software we already operate. Name the product and the role you want in it.',
    },
  ],
  standards: [
    { step: '01', title: 'Scope', body: 'The problem and the definition of done are written down before implementation.' },
    { step: '02', title: 'Build', body: 'Design and engineering stay on the same team through release.' },
    { step: '03', title: 'Operate', body: 'We run production systems, including the products the company owns.' },
  ],
} as const;

export const contact = {
  eyebrow: 'Contact',
  heading: 'Contact the team.',
  lead: 'Write with the engagement type in the subject. Service work and partnerships are read by the same team.',
  paths: [
    { label: 'Service enquiry', subject: 'Service enquiry' },
    { label: 'Partnership', subject: 'Partnership' },
  ],
  facts: [
    { label: 'Headquarters', value: company.headquarters },
    { label: 'Coworking', value: company.coworking },
    { label: 'Entity', value: company.name },
    { label: 'Domain', value: company.domain },
  ],
} as const;
