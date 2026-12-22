import type { Edition, Photo } from "../schema";
import { pending } from "../helpers";
import { brand } from "../brand";

/**
 * ELI Wrapped 2026 content.
 *
 * Sources so far:
 *  - Mission pillars + vision: ELI Brand Guidelines (confirm still current).
 *  - "100+ girls reached" and partner names: supplied About document (confirm exact figures).
 *  - Event list: names of the Google Drive photo folders.
 * Everything else is a placeholder: see docs/CONTENT-COLLECTION.md.
 */

/** An empty photo slot, shown as a labelled placeholder until real photos are added. */
const slot = (alt: string): Photo => ({ src: "", alt, consent: "pending" });

const team = (slug: string, name: string): Photo => ({
  src: `/wrapped/team/${slug}`,
  alt: `Portrait of ${name}`,
  consent: "cleared", // supplied by ELi for this purpose
});

export const edition2026: Edition = {
  year: 2026,
  // Scope (Chair, 21 Dec 2026): a 100-day wrap of the new exec's first session,
  // October to December 2026, not a wrap of the whole year.
  title: "ELi Wrapped: 100 Days",
  tagline: "The new sheriff's first 100 days, October to December 2026.",
  intro: ["100 days. One new sheriff. Her pink tablers.", "This is how ELi showed up, October to December 2026."],

  identity: {
    pillars: [
      { title: "We educate.", text: "Creating access to knowledge, mentorship and opportunities." },
      { title: "We empower.", text: "Building a community where women can grow, lead and thrive." },
      { title: "We build.", text: "Developing technical and professional skills for the future." },
    ],
    vision:
      "ELi envisions a world where women in engineering thrive, celebrated for their achievements, and where gender equality is the norm.",
    mission:
      "ELi's platform is where empowerment happens: where individuals come together to connect, collaborate, and gain the context needed to work toward shared goals.",
  },

  stats: [
    {
      id: "whatsapp-community",
      label: "WhatsApp community",
      lead: "Our WhatsApp community went from",
      from: 387,
      value: 705,
      context: "That's almost double the size. Wowww. 😮",
      status: "verified",
      source: "WhatsApp community member count, supplied by the Chair (Dec 2026)",
    },
    {
      id: "instagram-followers",
      label: "Instagram followers",
      lead: "On Instagram, we went from",
      from: 890,
      value: 933,
      context: "…with 6.2k+ impressions in just 30 days.",
      status: "verified",
      source: "Chair's update to the team, 18 Dec 2026",
    },
    {
      id: "tiktok-followers",
      label: "TikTok followers",
      lead: "And on TikTok, from",
      from: 89,
      value: 137,
      context: "…passing 1,000 likes. 💃🏾",
      status: "verified",
      source: "Chair's update to the team, 18 Dec 2026; follower count updated to 137 by ELi, 21 Dec 2026",
    },
  ],

  events: [
    {
      id: "engineering-ladies-day",
      name: "Engineering Ladies Day",
      category: "flagship",
      featured: true,
      summary: "A celebration of women in engineering. A day packed with inspiration, creativity and connection.",
      story:
        "It's more than an event: it's a movement to inspire, empower and celebrate women in engineering.",
      outcomes: [
        "Mentorship talks from trailblazing women engineers",
        "Interactive games and team challenges",
        "Hands-on design thinking workshops on real-world problems",
        "Spotlight booths showcasing projects by women engineers",
        "Dinner, awards and a movie night on women breaking barriers in STEM",
        "Wellness breaks and a photo and art exhibit",
      ],
      photos: [slot("Engineering Ladies Day photo"), slot("Engineering Ladies Day photo"), slot("Engineering Ladies Day photo")],
      confirmed: false,
    },
    {
      id: "morning-session",
      name: "Morning session",
      category: "community",
      summary: "Details to be supplied.",
      photos: [slot("Morning session photo"), slot("Morning session photo")],
      confirmed: false,
    },
    {
      id: "pad-outreach",
      name: "Secondary school pad outreach",
      category: "outreach",
      summary: "With Sanitary Aid NG, we promoted menstrual hygiene and encouraged girls who dream of studying engineering.",
      story: "We provided menstrual products to 100 schoolgirls at Eletu Odibo Senior High School and shared empowering messages about careers in STEM.",
      partnerIds: ["sanitary-aid-ng"],
      photos: [slot("Pad outreach photo"), slot("Pad outreach photo")],
      confirmed: false,
    },
    {
      id: "training",
      name: "ELD Training",
      category: "training",
      summary: "We explored the challenges in engineering and tech, and how to overcome them.",
      story: "Partners including NexaScale and AltSchool opened up training, courses, internships and scholarships.",
      partnerIds: ["nexascale", "altschool"],
      photos: [slot("Training photo"), slot("Training photo")],
      confirmed: false,
    },
    {
      id: "tech-conference",
      name: "Tech conference",
      category: "conference",
      summary: "Exposure to the people and ideas shaping engineering and tech.",
      story: "Details to be supplied.",
      photos: [slot("Tech conference photo"), slot("Tech conference photo")],
      confirmed: false,
    },
    {
      id: "movie-night",
      name: "Movie night",
      category: "community",
      summary: "Popcorn, community and stories of women breaking barriers in STEM.",
      photos: [slot("Movie night photo"), slot("Movie night photo")],
      confirmed: false,
    },
    {
      id: "dinner",
      name: "Dinner",
      category: "community",
      summary: "An evening of networking, connection and collaboration.",
      photos: [slot("Dinner photo"), slot("Dinner photo")],
      confirmed: false,
    },
  ],

  learning: [
    { area: "Engineering & technical training", description: "Sessions and topics to be supplied." },
    { area: "Technology & digital skills", description: "Learning opportunities with partners.", partnerIds: ["nexascale", "altschool"] },
    { area: "Mentorship", description: "Guidance from women in the profession." },
    { area: "Hands-on industry exposure", description: "Practical experience in the field.", partnerIds: ["lady-benz"] },
    { area: "Internships & scholarships", description: "Opportunities secured by members, to be supplied." },
  ],

  outreach: {
    headline: "The future doesn't start at the university gates.",
    story:
      "ELi took menstrual hygiene education and STEM encouragement to secondary school girls, because the next generation of women engineers is already sitting in classrooms today.",
    points: [
      "Menstrual hygiene education",
      "Menstrual products distributed",
      "Encouragement for girls interested in STEM",
    ],
    stats: [
      {
        id: "outreach-girls",
        label: "Girls reached",
        value: 100,
        suffix: "+",
        context: "Eletu Odibo Senior High School",
        status: "placeholder",
        source: "Outreach account in the ELi About document",
      },
      pending("outreach-products", "Menstrual products distributed"),
      pending("outreach-schools", "Schools visited"),
    ],
    // ⚠ Minors: faces must not be identifiable unless the school gave written permission.
    photos: [slot("Outreach photo, faces not identifiable"), slot("Outreach photo, faces not identifiable")],
    partnerIds: ["sanitary-aid-ng"],
  },

  // Source: ELI "About Us" document, "Our Team" (Dec 2026). Names as written there.
  // Portraits: the "Executives Pictures" folder supplied by ELI (Dec 2026), cropped by `npm run images`.
  team: {
    chair: { name: "Augusta Obi", role: "Chairperson", group: "leadership", photo: team("augusta-obi", "Augusta Obi") },
    tablers: [
      { name: "Ramat Alabi", role: "Vice Chair, Engagement", group: "leadership", photo: team("ramat-alabi", "Ramat Alabi") },
      { name: "Tahir Sofiat", role: "Vice Chair, Communications", group: "leadership", photo: team("tahir-sofiat", "Tahir Sofiat") },
      { name: "Victory Abiodun-Omoniyi", role: "Operations Lead", group: "leadership", photo: team("victory-abiodun-omoniyi", "Victory Abiodun-Omoniyi") },
      { name: "Testimony Adeniyi", role: "Operations Deputy", group: "leadership", deputy: true, photo: team("testimony-adeniyi", "Testimony Adeniyi") },
      { name: "Munachi Ezeani", role: "Quality Control Lead", group: "leadership", photo: team("munachi-ezeani", "Munachi Ezeani") },
      { name: "Oloko Khadijat Busayo", role: "Quality Control Deputy", group: "leadership", deputy: true, photo: team("oloko-khadijat-busayo", "Oloko Khadijat Busayo") },
      { name: "Naomi Bright-Oridami", role: "Training Lead", group: "leadership", photo: team("naomi-bright-oridami", "Naomi Bright-Oridami") },
      { name: "Akpojotor Franca Oghenetejiri", role: "Training Deputy", group: "leadership", deputy: true, photo: team("akpojotor-franca-oghenetejiri", "Akpojotor Franca Oghenetejiri") },
      { name: "Eboseremen Olivia", role: "Sponsorship Lead", group: "leadership", photo: team("eboseremen-olivia", "Eboseremen Olivia") },
      { name: "Moyofade Okeowo", role: "External Relations Lead", group: "leadership", photo: team("moyofade-okeowo", "Moyofade Okeowo") },
      { name: "Zainab Adebayo", role: "External Relations Deputy", group: "leadership", deputy: true, photo: team("zainab-adebayo", "Zainab Adebayo") },
      { name: "Ayo-Vaughan Omotola", role: "Design Lead", group: "leadership", photo: team("ayo-vaughan-omotola", "Ayo-Vaughan Omotola") },
      { name: "Ibukun Olayode", role: "Design Deputy", group: "leadership", deputy: true, photo: team("ibukun-olayode", "Ibukun Olayode") },
      { name: "Obayemi Darasimi Jessie", role: "Content Lead", group: "leadership", photo: team("obayemi-darasimi-jessie", "Obayemi Darasimi Jessie") },
      { name: "Mercy Emmanuel Ugheoke", role: "Content Deputy", group: "leadership", deputy: true, photo: team("mercy-emmanuel-ugheoke", "Mercy Emmanuel Ugheoke") },
      { name: "Chisom Grace Nwosu", role: "Marketing Lead", group: "leadership", photo: team("chisom-grace-nwosu", "Chisom Grace Nwosu") },
      { name: "Oluwaloseyi Farinde", role: "Marketing Deputy", group: "leadership", deputy: true, photo: team("oluwaloseyi-farinde", "Oluwaloseyi Farinde") },
      { name: "Akintibu Bisola", role: "Logistics Lead", group: "leadership", photo: team("akintibu-bisola", "Akintibu Bisola") },
      { name: "Oluwalola Esther", role: "Logistics Deputy", group: "leadership", deputy: true, photo: team("oluwalola-esther", "Oluwalola Esther") },
      { name: "Peace (Ella) Udotong", role: "Web Development Lead", group: "leadership", photo: team("peace-udotong", "Peace (Ella) Udotong") },
      { name: "Katrina Emegbagha", role: "Web Development Deputy", group: "leadership", deputy: true, photo: team("katrina-emegbagha", "Katrina Emegbagha") },
    ],
  },

  // The pink tablers wall shows the team above; add wider community members here if wanted.
  people: [],

  partners: [
    { id: "sanitary-aid-ng", name: "Sanitary Aid NG", role: "Community outreach", years: [2026], confirmed: false },
    { id: "nexascale", name: "NexaScale", role: "Training and opportunities", years: [2026], confirmed: false },
    { id: "altschool", name: "AltSchool", role: "Learning opportunities", years: [2026], confirmed: false },
    { id: "lady-benz", name: "Lady Benz Auto Mechanic", role: "Hands-on industry exposure", years: [2026], confirmed: false },
  ],

  social: (["instagram", "linkedin", "x"] as const).map((platform) => ({
    platform,
    handle: brand.handle,
    url: brand.social[platform],
    followersStart: pending(`${platform}-followers-start`, "Followers on 1 Jan"),
    followersEnd: pending(`${platform}-followers-end`, "Followers now"),
    metrics: [
      pending(`${platform}-posts`, "Posts published"),
      pending(`${platform}-reach`, platform === "linkedin" ? "Impressions" : "Accounts reached"),
      pending(`${platform}-engagement`, "Engagements"),
    ],
    topPosts: [],
  })),

  // Source: Chair's update to the team, 18 Dec 2026.
  moments: {
    elimas: { gifts: 300, sponsors: 18, girls: 120, giftsEach: "2–3" },
    siwes: { month: "November", companies: ["Bloomberg", "MTN", "Shell"], registrations: 100, attendance: 65,
      flyer: {
        image: "/wrapped/posts/siwes-flyer",
        alt: "Let's Talk SIWES flyer: a live discussion on SIWES and industrial training, with panelists Kehinde Adegboye, Aliyah Ogunyemi, Farida Momoh and Ugbuku Ewomazino Hillary. Google Meet, 21 November 2026.",
        date: "21 November",
        venue: "Google Meet",
      },
    },
    // Source: ELi's own posts on @eliunilag, supplied by the web team, 21 Dec 2026.
    october: [
      {
        id: "independence-day",
        tag: "1 October",
        title: "Happy Independence Day!",
        caption: "We celebrated the women whose courage, vision and achievements shaped our nation. And it was a new month!",
        image: "/wrapped/posts/independence-day",
        alt: "ELi's Independence Day post: a map of Nigeria made of portraits of celebrated Nigerian women, with \"Happy Independence Day & Happy New Month!\"",
      },
      {
        id: "girl-child-day",
        tag: "11 October",
        title: "International Day of the Girl Child",
        caption: "Every girl deserves the opportunity to learn, lead, dream and thrive.",
        image: "/wrapped/posts/girl-child-day",
        alt: "ELi's post for the International Day of the Girl Child, with an illustration of many girls and women.",
      },
      {
        id: "wcw-october",
        tag: "Woman Crush Wednesday",
        title: "Obiamaka Agbazue",
        caption: "Electrical & Electronics Engineering, former ELi Vice Chairperson (Communications), now Chairperson of PAADC 9.0, and an award-winning chess player.",
        image: "/wrapped/posts/wcw-october-obiamaka",
        alt: "ELi's October Woman Crush Wednesday post featuring Obiamaka Agbazue.",
      },
    ],
    november: [
      {
        id: "wcw-november",
        tag: "Woman Crush Wednesday",
        title: "Moyinoluwa Ajibola",
        caption: "Vice President of ULES, Systems Engineering student, and ELi's Quality Control Lead in ELi 3.0.",
        image: "/wrapped/posts/wcw-november-moyinoluwa",
        alt: "ELi's November Woman Crush Wednesday post featuring Moyinoluwa Ajibola.",
      },
      {
        id: "votm-november",
        tag: "Volunteer of the Month",
        title: "Darasimi Obayemi",
        caption: "Content Team Lead. Thank you for everything you do! 💕",
        image: "/wrapped/posts/votm-november-darasimi",
        alt: "ELi's November Volunteer of the Month post featuring Darasimi Obayemi, Content Team Lead.",
      },
    ],
    december: [
      {
        id: "wcw-december",
        tag: "Woman Crush Wednesday",
        title: "Ahmed Aisha",
        caption: "Applied Physics student, student leader and tech enthusiast. Her message to ELi ladies: don't be afraid to take up space. 💕",
        image: "/wrapped/posts/wcw-december-aisha",
        alt: "ELi's December Woman Crush Wednesday post featuring Ahmed Aisha.",
      },
    ],
    padBank: { partner: "ULES" },
  },

  // Madeby.Ed's remix, used with the owner's permission (confirmed by ELi, 22 Dec 2026).
  // The quiet lead-in plays once, then 16 bars (122 BPM) repeat from the drop.
  music: {
    src: "/wrapped/audio/madeby-ed-remix.mp3",
    credit: "Madeby.Ed",
    url: "https://www.tiktok.com/@madeby.ed",
    loop: [3.063, 34.5384],
  },
  finale: {
    kicker: "And that's just the first 100 days.",
    motto: { lead: "ELi 4.0 is the government", lines: ["for the girls,", "by the girls,", "with the girls. 💕"] },
    turn: "2027? You don't want to miss what's in store, because we're cooking. 🔥",
    closing: "Be there, girlies. 💕",
    signoff: "This is ELi.",
  },

};
