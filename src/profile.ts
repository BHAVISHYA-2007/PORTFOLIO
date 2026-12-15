export const profile = {
  name: "Bhavishya Bhati",
  email: "bhavishyabhati2007@gmail.com",
  resume: "./Bhavishya-Bhati.pdf",
  social: {
    GitHub: "https://github.com/BHAVISHYA-2007",
    LinkedIn: "https://www.linkedin.com/in/bhavishyabhati07",
    Instagram: "https://www.instagram.com/bhavishya__bhati/",
  },
  location: "Delhi, India",
  headline: "कल yaani",
  first: "Bhavishya.",
  tagline: "I build things that connect ideas, code & reality.",
  intro:
    "An IIoT engineering student exploring the intersection of artificial intelligence, full-stack development, cybersecurity, and connected hardware.",
  bio: [
    "I’m Bhavishya Bhati, a second-year Industrial Internet of Things student at USAR, GGSIPU. I like following a signal all the way from a sensor pin to the screen in someone’s hand.",
    "I start with a small question. Can a voice assistant work without Wi-Fi? Can a tiny board stream video? Then I build the smallest version I can test and see where it breaks.",
  ],
  badges: {
    "USAR · GGSIPU": "./media/ipu.webp",
    "ACTS-EDC": "./media/acts.webp",
    "GirlScript Summer of Code": "./media/gssoc.webp",
    "Campus & community": "./media/community.webp",
  } as Record<string, string>,
  journey: [
    [
      "USAR · GGSIPU",
      "August 2025 – August 2029 · B.Tech in Computer Science with an Industrial IoT specialization. My projects connect embedded systems, cloud services and web interfaces.",
    ],
    [
      "ACTS-EDC",
      "February 2026 · Executive member. I worked on the ground with the Brainwave 2026 hackathon organizing team and explored photography, cinematography and outreach.",
    ],
    [
      "GirlScript Summer of Code",
      "May 2026 · Ambassador and contributor. Open source brought another side of software development into my student life.",
    ],
    [
      "Google Student Ambassador",
      "May 2026 · I brought Gemini into campus events, from making original music with Lyria to planning a fresher party with Nano Banana.",
    ],
    [
      "Campus & community",
      "Beyond technology, I'm also a Photographer and Cinematographer, passionate about visual storytelling, capturing moments, and exploring creativity through the lens.",
    ],
  ],
  wins: [
    ["Brainwave 2026", "ACTS-EDC · Organizing team"],
    ["GirlScript Summer of Code", "Ambassador & contributor"],
  ],
  skills: {
    Frontend: "React, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Vite",
    Backend: "Node.js, Express.js, REST APIs, MongoDB",
    "AI & development":
      "Gemini API, Google AI Studio, Generative AI, AI-assisted development",
    "Hardware & IoT":
      "ESP32, Arduino, Sensors and actuators, Embedded C/C++, Electronics prototyping, IoT communication",
    "Other tools": "Git, GitHub, Vercel, Figma, Canva, Python",
  },
  topics: [
    "Generative AI",
    "Cybersecurity",
    "Full-stack engineering",
    "Embedded systems",
    "Advanced IoT",
    "Creative coding",
  ],
  dates: {},
  credentials: [
    {
      title: "Cloud Computing",
      issuer: "IIT Madras",
      full: "Indian Institute of Technology Madras",
      date: "November 2025",
      logo: "./media/iitm.webp",
      url: "https://www.iitm.ac.in/",
    },
    {
      title: "Innovision NSUT 2025",
      issuer: "NSUT",
      full: "Netaji Subhas University of Technology",
      date: "November 2025",
      logo: "./media/nsut.webp",
      url: "https://www.nsut.ac.in/",
    },
    {
      title: "Cisco Certified Network Associate",
      issuer: "Cisco",
      full: "Cisco Certified Network Associate (CCNA) · Networking",
      date: "",
      logo: "./media/cisco.webp",
      url: "https://www.cisco.com/",
    },
  ],
  get certificates() {
    return this.credentials.map((c) =>
      [c.title, c.issuer, c.date].filter(Boolean).join(" · "),
    );
  },
  gid: "2680",
  awards: [
    {
      title: "Google Student Ambassador",
      date: "2026",
      text: "Bronze — The Explorer. I received this reward alongside my Google Student Ambassador welcome kit.",
      image: "./media/kit.webp",
      alt: "Google Student Ambassador 2026 welcome kit",
      link: "https://lnkd.in/p/dTGHkaih",
    },
    {
      title: "Ideate It Up · Winner",
      date: "17 March 2026",
      text: "My team took first place at the ideathon hosted by the Microsoft Learn Student Ambassador Student Chapter at IGDTUW during Innerve 2026.",
      image: "./media/prize.webp",
      alt: "Ideate It Up trophy and team certificates",
    },
    {
      title: "VisionX · First runner-up",
      image: "./media/vision.webp",
      alt: "VisionX certificate of appreciation for Bhavishya, Team Vector, second place",
      date: "February 2026",
      text: "I earned second place at VisionX, organized by Microbird, the Techno Club at J.C. Bose University of Science and Technology, YMCA Faridabad.",
    },
    {
      title: "Hack4Delhi · Top 30",
      image: "./media/hack.webp",
      alt: "Hack4Delhi certificate of merit for Bhavishya Bhati, Team TARS",
      date: "12 January 2026 · Issued February 2026",
      text: "Team TARS earned a certificate of merit from IEEE NSUT, placing in the top 30 out of more than 1,100 teams across India.",
    },
    {
      title: "Delhi AI Grind · College edition winners",
      date: "January 2026",
      text: "Our team won the college edition of Delhi AI Grind. I also took part in the district-level round.",
    },
  ],
};
export type Project = {
  title: string;
  category: string;
  summary: string;
  tags: string[];
  problem?: string;
  features?: string[];
  role?: string;
  repo?: string;
  live?: string;
  art?: number;
  image?: string;
  preview?: string;
  alternate?: string;
  secondLabel?: string;
};
const collection: Project[] = [
  {
    title: "Tatva",
    art: 0,
    category: "Offline-first AI voice assistant",
    summary:
      "A lightweight Android assistant designed to listen for a wake word and handle voice requests offline.",
    problem:
      "How can a low-resource phone stay useful without a reliable connection?",
    features: [
      "Wake-word activation",
      "Voice interaction",
      "Hybrid AI architecture",
    ],
    tags: ["Android", "Offline AI", "Voice"],
  },
  {
    title: "Suvidha",
    image: "./media/suvidha.webp",
    preview: "GitHub README artwork",
    alternate: "./media/suvidha-repo.webp",
    secondLabel: "GitHub repository",
    category: "Smart urban digital helpdesk",
    summary:
      "A touch-based kiosk that brings information and civic services from several departments to one screen.",
    problem:
      "Finding the right civic department can be a barrier to basic services.",
    features: [
      "Self-service navigation",
      "Multilingual interface",
      "Accessible touch controls",
    ],
    tags: ["React", "Vite", "Tailwind CSS", "Node.js", "Express.js", "MongoDB"],
    repo: profile.social.GitHub + "/Suvidha",
  },
  {
    title: "ESP32 MediaBox",
    art: 2,
    category: "Embedded multimedia",
    summary:
      "A pocket-sized multimedia experiment exploring Wi-Fi video streaming to a TFT display and wireless audio.",
    problem:
      "What can a microcontroller do with a video stream and a small display?",
    tags: ["ESP32 DevKit V1", "ST7735 TFT", "Wi-Fi", "Python", "Embedded C++"],
  },
  {
    title: "Smart Home Resource Hub",
    image: "./dashboard.webp",
    preview: "Live dashboard · Device offline",
    category: "IoT | Home automation",
    summary:
      "An ESP32 monitoring system that brings home sensor readings together in a web dashboard.",
    problem: "How can one board track several resources and flag changes?",
    features: [
      "Temperature, humidity, motion and light sensing",
      "Ultrasonic distance, water level and power monitoring",
      "RGB automation and buzzer alerts",
      "Telegram integration",
    ],
    tags: ["ESP32", "Telegram", "Web dashboard"],
    repo: profile.social.GitHub + "/Smart-Home",
    live: "https://smart-home-iot-nu.vercel.app",
  },
  {
    title: "Predictive Analytics for Cybercrime",
    art: 4,
    category: "Cybersecurity",
    summary:
      "An exploration of how predictive analytics could help identify patterns in cybercrime data.",
    problem:
      "Which recurring patterns might be useful when analyzing potential incidents?",
    tags: ["Predictive analytics", "Cybersecurity"],
  },

  {
    title: "Kolam",
    image: "./media/kolam.webp",
    preview: "Live website",
    category: "Creative coding | Generative art",
    summary:
      "An interactive exploration of South Indian kolam art through dots, loops and mathematical symmetry.",
    problem:
      "How can the rules behind a hand-drawn pattern become an interactive digital experience?",
    features: ["Pattern creation", "Restoration tools", "Community section"],
    tags: ["Geometry", "Pattern design", "Creative coding"],
    repo: profile.social.GitHub + "/KOLAM_",
    live: "https://kolam-teal.vercel.app",
  },
  {
    title: "Q-fficient",
    image: "./media/q-dashboard.webp",
    preview: "Live dashboard · Simulation",
    alternate: "./media/q-home.webp",
    secondLabel: "Landing page",
    category: "Quick commerce | Operations",
    summary:
      "A simulated operations dashboard for exploring inventory, energy use and delivery routes across dark stores.",
    problem:
      "How can a store team see waste, energy use and delivery performance in one place?",
    features: [
      "Inventory insights",
      "Energy and delivery views",
      "Alerts and reports",
    ],
    tags: ["Simulation", "Analytics", "Dashboard"],
    repo: profile.social.GitHub + "/Q-efficient-Final",
    live: "https://q-efficient-final.vercel.app",
  },
];
const delhi: Project = {
  title: "Delhi Sudarshan",
  category: "Civic technology | City dashboard",
  image: "./media/delhi.webp",
  preview: "Live site · Mission Control",
  summary:
    "A city dashboard for tracking public complaints across Delhi, from incoming reports to department updates.",
  problem:
    "How can teams follow a complaint from its location on a map through to resolution?",
  features: [
    "Mission Control with complaint trends",
    "Live feeds and map views",
    "Department reports and status updates",
  ],
  tags: ["JavaScript", "Maps", "Data visualization"],
  repo: profile.social.GitHub + "/Delhi_Sudarshan",
  live: "https://delhi-sudarshan-frontend.vercel.app/",
};
const [tatva, suvidha, box, home, analytics, kolam, q] = collection;
export const projects = [delhi, kolam, home, q, suvidha, tatva, box, analytics];
