import { hashSync } from "bcryptjs";

export const adminSeed = {
  email: "admin@example.com",
  passwordHash: hashSync("admin123", 10),
  name: "Admin",
};

export const settingsSeed = {
  banner: {
    text: "",
    ctaLabel: "",
    ctaHref: "",
  },
  logo: {
    src: "/assets/layout/logo.svg",
    alt: "Sonic Logo",
  },
  nav: [
    { label: "Product", href: "/product" },
    { label: "Specifications", href: "/specifications" },
    { label: "About", href: "/about" },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
  ],
  headerCta: { label: "Buy now", href: "/pricing" },
  footer: {
    wordmark: "SONIC",
    tagline: "The Perfect Sound, Anywhere",
    copyright: "© 2025. All rights reserved. SONIC",
    company: [
      { label: "Blog", href: "/about#blog" },
      { label: "Contact us", href: "/contact" },
    ],
    legal: [
      { label: "Terms of Service", href: "#" },
      { label: "Privacy Policy", href: "#" },
    ],
    socials: [
      { label: "@Shadcnblocks.com", href: "https://www.shadcnblocks.com" },
    ],
  },
};

export const emailSettingsSeed = {
  enabled: false,
  host: "smtp.example.com",
  port: 587,
  encryption: "starttls",
  username: "",
  password: "",
  fromName: "Sonic Website",
  fromEmail: "no-reply@example.com",
  notifyTo: "admin@example.com",
  subject: "新的 Sonic 网站留言",
  lastStatus: "尚未发送",
  lastError: "",
  lastSentAt: "",
};

export const pagesSeed = [
  { slug: "home", title: "Home", description: "Sonic speaker landing page", sortOrder: 0 },
  { slug: "product", title: "Product", description: "Product overview", sortOrder: 1 },
  { slug: "specifications", title: "Specifications", description: "Product details", sortOrder: 2 },
  { slug: "about", title: "About", description: "About Sonic", sortOrder: 3 },
  { slug: "pricing", title: "Pricing", description: "Sonic pricing", sortOrder: 4 },
  { slug: "contact", title: "Contact", description: "Contact Sonic", sortOrder: 5 },
  { slug: "shared", title: "Shared", description: "Shared site sections", sortOrder: 99 },
];

export const blocksSeed = [
  {
    pageSlug: "home",
    type: "homeHero",
    label: "Home hero",
    sortOrder: 10,
    data: {
      title: "Immersive Sound, Simplified",
      description:
        "Our most recent breakthrough in audio devices blends exceptional audio performance with unparalleled toughness and elegance.",
      ctaLabel: "Buy now",
      ctaHref: "/pricing",
      image: "/assets/images/products/main-product.webp",
      imageAlt: "Sonic speaker",
      images: [
        { src: "/assets/images/products/main-product.webp", alt: "Sonic speaker" },
        { src: "/assets/images/products/product-1.webp", alt: "Sonic speaker white" },
        { src: "/assets/images/products/product-2.webp", alt: "Sonic speaker carry" },
        { src: "/assets/images/products/product-3.webp", alt: "Sonic speaker black" },
        { src: "/assets/images/products/product-4.webp", alt: "Sonic speaker detail" },
        { src: "/assets/images/products/product-5.webp", alt: "Sonic speaker scene" },
      ],
    },
  },
  {
    pageSlug: "home",
    type: "innovation",
    label: "Innovation sentence",
    sortOrder: 20,
    data: {
      parts: [
        { text: "Our latest innovation" },
        { image: "/assets/images/landing/value-proposition/1.png", alt: "Sonic Product 1" },
        { text: "in portable speakers" },
        { text: "combines superior sound quality" },
        { image: "/assets/images/landing/value-proposition/2.png", alt: "Sonic Product 2" },
        { text: "with unmatched durability" },
      ],
    },
  },
  {
    pageSlug: "home",
    type: "features",
    label: "Feature rows",
    sortOrder: 30,
    data: {
      items: [
        {
          eyebrow: "The Perfect Sound, Anywhere",
          title: "Experience crystal-clear audio with deep bass and immersive sound.",
          description:
            "Our smart speaker is designed to fill your space with rich, high-fidelity sound-whether you're at home or on the go.",
          image: "/assets/images/products/feature-1.webp",
          imageAlt: "The Perfect Sound, Anywhere",
          ctaLabel: "Buy now",
          ctaHref: "/pricing",
          reverse: true,
        },
        {
          eyebrow: "Smart, Sleek, Powerful",
          title:
            "Seamless connectivity, voice control, and a sleek, modern design make this speaker the perfect addition to any room.",
          description: "Designed for modern living life-upward stands premium sound with intuitive controls.",
          image: "/assets/images/products/feature-2.webp",
          imageAlt: "Smart, Sleek, Powerful",
          ctaLabel: "Get more",
          ctaHref: "/product",
          reverse: false,
        },
      ],
    },
  },
  {
    pageSlug: "home",
    type: "stats",
    label: "Why us stats",
    sortOrder: 40,
    data: {
      badge: "Why us?",
      title: "Trusted by Thousands, Engineered for Excellence",
      description:
        "Our commitment to innovation and quality has earned the trust of customers worldwide. Sleek design, our products are built to impress.",
      items: [
        { title: "60K+ Units Sold", description: "Our speakers have reached over 60,000 satisfied customers." },
        { title: "4.9/5 Average Rating", description: "Thousands of reviews praise our unmatched sound quality." },
        { title: "100+ Countries", description: "Our products are loved and shipped across more than 100 countries." },
      ],
    },
  },
  {
    pageSlug: "home",
    type: "gallery",
    label: "Reality gallery",
    sortOrder: 50,
    data: {
      badge: "In reality",
      title: "Timeless Elegance",
      description:
        "Enhance your space with a perfect blend of modern design and warm ambiance. Our speaker brings style and sophistication",
      images: [
        { src: "/assets/images/landing/in-reality/1.webp", alt: "Speaker view 1" },
        { src: "/assets/images/landing/in-reality/2.webp", alt: "Speaker view 2" },
        { src: "/assets/images/blog/blog-1.webp", alt: "Speaker view 3" },
        { src: "/assets/images/blog/blog-5.webp", alt: "Speaker view 4" },
        { src: "/assets/images/landing/in-reality/3.webp", alt: "Speaker view 5" },
      ],
    },
  },
  {
    pageSlug: "home",
    type: "faq",
    label: "FAQ",
    sortOrder: 60,
    data: {
      kicker: "Welcome to Beyond FAQ!",
      title: "Everything You Need to Know About Our Speakers",
      items: [
        {
          question: "What makes your speakers stand out?",
          answer:
            "Our speakers deliver premium sound quality, sleek design, and long-lasting durability, ensuring an unmatched listening experience.",
        },
        { question: "Are your speakers compatible with all devices?", answer: "They pair with phones, tablets, laptops, and TVs using Bluetooth or wired input." },
        { question: "How long does the battery last?", answer: "Up to 18 hours of playback, depending on volume and lighting settings." },
        { question: "Are the speakers waterproof?", answer: "The enclosure is splash resistant and designed for everyday indoor and outdoor use." },
        { question: "Do you offer a warranty?", answer: "Every speaker includes a limited warranty and support from our service team." },
      ],
    },
  },
  {
    pageSlug: "home",
    type: "blog",
    label: "Blog cards",
    sortOrder: 70,
    data: {
      badge: "Blog",
      title: "Sound Insights",
      description:
        "Stay updated with the latest trends in audio technology, speaker innovations, and expert tips to enhance your listening experience.",
      posts: [
        { title: "The Evolution of Speakers", date: "Apr 1, 2025", image: "/assets/images/blog/blog-1.webp", href: "#" },
        { title: "Right Speaker for You", date: "Mar 2, 2025", image: "/assets/images/blog/blog-2.webp", href: "#" },
        { title: "Wireless Speakers", date: "Mar 1, 2025", image: "/assets/images/blog/blog-3.webp", href: "#" },
      ],
    },
  },
  {
    pageSlug: "shared",
    type: "cta",
    label: "Global CTA",
    sortOrder: 10,
    data: {
      title: "Get your perfect speaker now!",
      ctaLabel: "Get yours - 10% off",
      ctaHref: "/contact",
      subtitle: "Bring every room together",
      description:
        "Experience our latest portable speaker innovation, delivering exceptional sound quality, a comfortable design, and sleek design.",
    },
  },
  {
    pageSlug: "product",
    type: "productHero",
    label: "Product hero",
    sortOrder: 10,
    data: {
      title: "Redefining Portable Audio",
      description:
        "Engineered for those who demand more from their audio, this speaker delivers bold sound in a sleek, rugged form-ready for any setting.",
      image: "/assets/images/products/main-product.webp",
      ctaLabel: "Buy now",
      ctaHref: "/pricing",
    },
  },
  {
    pageSlug: "product",
    type: "productShowcase",
    label: "Product showcase",
    sortOrder: 20,
    data: {
      badge: "Product",
      title: "Proven by People, Designed to Perform",
      description:
        "Backed by a global community of users, our speakers combine cutting-edge tech with sleek design-made to stand out.",
      image: "/assets/images/products/product-5.webp",
      wordmark: "S O N I C",
      showcaseTitle: "Big Sound, Wherever You Are",
      showcaseSubtitle: "Enjoy crisp highs and full-bodied audio that travels with you.",
      showcaseDescription: "Crafted to deliver stunning sound quality-at home, outdoors, or anywhere in between.",
      ctaLabel: "Buy now",
      ctaHref: "/pricing",
    },
  },
  {
    pageSlug: "product",
    type: "testimonials",
    label: "Testimonials",
    sortOrder: 30,
    data: {
      badge: "Testimonials",
      title: "What Our Customers Are Saying",
      description: "From music lovers to daily users, everyone's talking about Sonic. See what they have to say.",
      items: [
        { quote: "Amazing sound-clear highs and deep bass. Feels like a concert in my living room!", name: "Lena M", meta: "Verified buyer" },
        { quote: "Best Bluetooth speaker I've owned. Long battery life and super reliable!", name: "Jordan S", meta: "Verified buyer" },
        { quote: "Looks great, sounds better. I use it daily for both work and fun.", name: "Emma W", meta: "Verified buyer" },
        { quote: "Compact but powerful. Perfect for trips and outdoor hangs.", name: "Amelia R", meta: "Verified buyer" },
      ],
    },
  },
  {
    pageSlug: "product",
    type: "performance",
    label: "Performance",
    sortOrder: 40,
    data: {
      badge: "High-Quality Sound",
      title: "Designed for Pure Performance",
      image: "/assets/images/products/feature-1.webp",
      items: [
        { number: "01", title: "Powerful Sound", description: "Enjoy rich bass and clear highs for a truly immersive audio experience." },
        { number: "02", title: "Wireless Freedom", description: "Instant Bluetooth connection for smooth, hassle-free playback." },
        { number: "03", title: "Long Battery Life", description: "Get up to 20 hours of nonstop playtime on a single charge." },
        { number: "04", title: "Compact & Portable", description: "Sleek, lightweight design-perfect for music on the go." },
      ],
    },
  },
  {
    pageSlug: "product",
    type: "serviceStrip",
    label: "Service cards",
    sortOrder: 50,
    data: {
      items: [
        { title: "Customer service", description: "It's not actually free we just price it into the products." },
        { title: "Fast Free Shipping", description: "Get free shipping on orders of $150 or more" },
        { title: "Secure payment", description: "It's not actually free we just price it" },
      ],
    },
  },
  {
    pageSlug: "specifications",
    type: "specifications",
    label: "Specifications table",
    sortOrder: 10,
    data: {
      badge: "Specifications",
      title: "Product Details",
      description: "Behind every field is smart engineering-dive into the full list of features that power your Sonic experience.",
      image: "/assets/images/products/product-4.webp",
      groups: [
        {
          title: "General",
          rows: [
            ["Operating Voltage", "12V (10 - 15V DC)"],
            ["Power Consumption", "10W (Idle), 30W (Max)"],
            ["Frequency Response", "60 - 20,000 Hz"],
            ["Dimensions (WxHxD)", "180 x 95 x 95 mm"],
            ["Weight", "890 g"],
          ],
        },
        {
          title: "Audio Inputs Outputs",
          rows: [["Bluetooth (Wireless Audio)", "2x"], ["AUX Input (Stereo Analog)", "1x"], ["USB-C (Charging & Data)", "1x"]],
        },
        {
          title: "Battery Connectivity",
          rows: [["Battery Life", "Up to 12 hours (Playback at 70% volume)"], ["Charging Time", "Approx. 2.5 hours"], ["Wireless Range", "Up to 15 meters"], ["Connectivity", "Bluetooth, USB-C, AUX"]],
        },
        {
          title: "Environmental",
          rows: [["Operating Temperature", "0° - 45° C (32° - 113° F)"], ["Storage Temperature", "-10° - 60° C (14° - 140° F)"], ["Water Resistance", "IPX5 Rated (Splash-Proof)"]],
        },
        {
          title: "Certifications",
          rows: [["Safety", "Compliant with IEC/EN 62368-1"], ["Certificate", "RoHS & CE Certified"]],
        },
      ],
    },
  },
  {
    pageSlug: "about",
    type: "aboutHero",
    label: "About hero",
    sortOrder: 10,
    data: {
      title: "Sound Designed for Life",
      description:
        "At Sonic, we're redefining how you experience audio-merging premium sound quality with sleek, durable design. Built for everyday moments and extraordinary adventures, our speakers are crafted to deliver deep, immersive sound wherever life takes you.",
      image: "/assets/images/products/main-product.webp",
    },
  },
  {
    pageSlug: "about",
    type: "aboutSplit",
    label: "Who we are",
    sortOrder: 20,
    data: {
      badge: "Who We Are",
      image: "/assets/images/about/who-we-are.webp",
      items: [
        { title: "Our Mission", description: "To craft beautifully designed speakers that deliver powerful, crystal-clear sound-whether you're relaxing at home, exploring the outdoors, or hosting a party. Sound that moves with you, wherever life takes you." },
        { title: "Our Vision", description: "To become a global leader in portable audio innovation-blending performance, durability, and design into one seamless experience that connects people through the power of sound." },
      ],
    },
  },
  {
    pageSlug: "about",
    type: "values",
    label: "Values",
    sortOrder: 30,
    data: {
      badge: "Our Values",
      title: "What We Value",
      description: "We believe great sound should be simple, powerful and accessible. Our values are rooted in a deep respect for our community.",
      items: [
        { title: "Simplicity", description: "We believe less is more-our products are designed for intuitive use." },
        { title: "Quality", description: "From premium components to final sound output, every detail matters." },
        { title: "Sustainability", description: "Thoughtful design that's better for the planet." },
      ],
    },
  },
  {
    pageSlug: "about",
    type: "whySonic",
    label: "Why Sonic",
    sortOrder: 40,
    data: {
      title: "Why Sonic?",
      description:
        "Every Sonic speaker is engineered for real life-compact yet bold, tough yet refined. Whether you're deep in a busy city or off the grid, Sonic delivers consistent, high-quality audio in a sleek form you'll love to show off.",
      image: "/assets/images/products/product-5.webp",
      ctaLabel: "Buy now",
      ctaHref: "/pricing",
    },
  },
  {
    pageSlug: "about",
    type: "blog",
    label: "Blog cards",
    sortOrder: 50,
    data: {
      badge: "Blog",
      title: "Sound Insights",
      description:
        "Stay updated with the latest trends in audio technology, speaker innovations, and expert tips to enhance your listening experience.",
      posts: [
        { title: "The Evolution of Speakers", date: "Apr 1, 2025", image: "/assets/images/blog/blog-1.webp", href: "#" },
        { title: "Right Speaker for You", date: "Mar 2, 2025", image: "/assets/images/blog/blog-2.webp", href: "#" },
        { title: "Wireless Speakers", date: "Mar 1, 2025", image: "/assets/images/blog/blog-3.webp", href: "#" },
      ],
    },
  },
  {
    pageSlug: "pricing",
    type: "pricing",
    label: "Pricing cards",
    sortOrder: 10,
    data: {
      badge: "Pricing",
      title: "Simple Pricing, Exceptional Value",
      description: "We believe great sound shouldn't come with hidden costs or confusing plans.",
      items: [
        { plan: "Sonic Light White", image: "/assets/images/products/product-1.webp", price: "$ 599", oldPrice: "$ 699", title: "Sonic Light", subtitle: "Premium Smart Soundbar", href: "/contact?plan=sonic-light-white" },
        { plan: "Sonic Light Carry", image: "/assets/images/products/product-2.webp", price: "$ 599", oldPrice: "$ 699", title: "Sonic Light", subtitle: "Premium Smart Soundbar", href: "/contact?plan=sonic-light-carry", featured: true },
        { plan: "Sonic Light Black", image: "/assets/images/products/product-3.webp", price: "$ 599", oldPrice: "$ 699", title: "Sonic Light", subtitle: "Premium Smart Soundbar", href: "/contact?plan=sonic-light-black" },
      ],
    },
  },
  {
    pageSlug: "contact",
    type: "contact",
    label: "Contact page",
    sortOrder: 10,
    data: {
      badge: "Contact us",
      title: "24/7 Available",
      description:
        "You can contact us via email, phone, or by filling out the form on this page. We strive to respond promptly and look forward to connecting with you soon!",
      email: "example@gmail.com",
      phone: "+1-555-44-456",
      formTitle: "Write us",
      formDescription: "We'd love to hear from you!",
      fields: {
        firstName: "First name",
        lastName: "Last name",
        email: "Email",
        message: "Your message",
        submit: "Submit",
      },
    },
  },
];
