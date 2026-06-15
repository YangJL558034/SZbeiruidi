import type { ParsedBlock } from "@/lib/db";

export type Locale = "en" | "zh";

const chineseCountries = new Set(["CN", "HK", "MO", "TW", "SG"]);

const zhText: Record<string, string> = {
  Home: "首页",
  "Close banner": "关闭横幅",
  "Toggle theme": "切换主题",
  "Primary navigation": "主导航",
  Product: "产品",
  Specifications: "规格",
  About: "关于",
  Pricing: "定价",
  Contact: "联系方式",
  "Contact us": "联系我们",
  Company: "公司",
  Legal: "法律",
  Blog: "博客",
  "Terms of Service": "服务条款",
  "Privacy Policy": "隐私政策",
  "Buy now": "立即购买",
  "Get more": "了解更多",
  "Get yours - 10% off": "立即获取 - 享 9 折",
  "The Perfect Sound, Anywhere": "随时随地，完美音质",
  "Immersive Sound, Simplified": "沉浸音效，从此更简单",
  "Our most recent breakthrough in audio devices blends exceptional audio performance with unparalleled toughness and elegance.":
    "我们最新的音频设备突破，将出色音质、坚固耐用和优雅设计融为一体。",
  "Sonic speaker": "Sonic 音箱",
  "Sonic speaker white": "白色 Sonic 音箱",
  "Sonic speaker carry": "便携 Sonic 音箱",
  "Sonic speaker black": "黑色 Sonic 音箱",
  "Sonic speaker detail": "Sonic 音箱细节",
  "Sonic speaker scene": "Sonic 音箱场景",
  "Our latest innovation": "我们的最新创新",
  "in portable speakers": "在便携音箱中",
  "combines superior sound quality": "融合卓越音质",
  "with unmatched durability": "与出色耐用性",
  "Sonic Product 1": "Sonic 产品 1",
  "Sonic Product 2": "Sonic 产品 2",
  "Experience crystal-clear audio with deep bass and immersive sound.": "体验清澈高音、深沉低音和沉浸式声场。",
  "Our smart speaker is designed to fill your space with rich, high-fidelity sound-whether you're at home or on the go.":
    "我们的智能音箱能用丰富的高保真声音填满空间，无论在家还是外出都能享受好声音。",
  "Smart, Sleek, Powerful": "智能、精致、强劲",
  "Seamless connectivity, voice control, and a sleek, modern design make this speaker the perfect addition to any room.":
    "稳定连接、语音控制和现代化外观，让这款音箱适合每一个空间。",
  "Designed for modern living life-upward stands premium sound with intuitive controls.":
    "为现代生活设计，用直观控制带来高品质声音。",
  "Why us?": "为什么选择我们？",
  "Trusted by Thousands, Engineered for Excellence": "数千用户信赖，为卓越而生",
  "Our commitment to innovation and quality has earned the trust of customers worldwide. Sleek design, our products are built to impress.":
    "我们坚持创新与品质，赢得全球用户信赖。产品设计简洁有力，经得起反复使用。",
  "60K+ Units Sold": "销量 60K+",
  "Our speakers have reached over 60,000 satisfied customers.": "我们的音箱已服务超过 60,000 位满意用户。",
  "4.9/5 Average Rating": "平均评分 4.9/5",
  "Thousands of reviews praise our unmatched sound quality.": "大量用户评价认可我们的出色音质。",
  "100+ Countries": "覆盖 100+ 国家",
  "Our products are loved and shipped across more than 100 countries.": "我们的产品已销往并受到 100 多个国家用户喜爱。",
  "In reality": "真实场景",
  "Timeless Elegance": "历久弥新的优雅",
  "Enhance your space with a perfect blend of modern design and warm ambiance. Our speaker brings style and sophistication":
    "用现代设计和温暖氛围提升空间质感，让音箱成为生活里的精致点缀。",
  "Speaker view 1": "音箱视图 1",
  "Speaker view 2": "音箱视图 2",
  "Speaker view 3": "音箱视图 3",
  "Speaker view 4": "音箱视图 4",
  "Speaker view 5": "音箱视图 5",
  "Welcome to Beyond FAQ!": "常见问题",
  "Everything You Need to Know About Our Speakers": "关于音箱，你想知道的都在这里",
  "What makes your speakers stand out?": "你们的音箱有什么不同？",
  "Our speakers deliver premium sound quality, sleek design, and long-lasting durability, ensuring an unmatched listening experience.":
    "我们的音箱兼具高品质声音、简洁外观和持久耐用，带来更完整的聆听体验。",
  "Are your speakers compatible with all devices?": "能兼容所有设备吗？",
  "They pair with phones, tablets, laptops, and TVs using Bluetooth or wired input.":
    "可通过蓝牙或有线输入连接手机、平板、电脑和电视。",
  "How long does the battery last?": "续航多久？",
  "Up to 18 hours of playback, depending on volume and lighting settings.": "最长可播放 18 小时，具体取决于音量和灯效设置。",
  "Are the speakers waterproof?": "音箱防水吗？",
  "The enclosure is splash resistant and designed for everyday indoor and outdoor use.": "机身支持防泼溅，适合日常室内和户外使用。",
  "Do you offer a warranty?": "有质保吗？",
  "Every speaker includes a limited warranty and support from our service team.": "每台音箱都包含有限质保和服务团队支持。",
  "Sound Insights": "声音洞察",
  "Stay updated with the latest trends in audio technology, speaker innovations, and expert tips to enhance your listening experience.":
    "了解音频技术、音箱创新和专业使用建议，提升你的聆听体验。",
  "The Evolution of Speakers": "音箱的演进",
  "Right Speaker for You": "适合你的音箱",
  "Wireless Speakers": "无线音箱",
  "Get your perfect speaker now!": "现在找到你的理想音箱！",
  "Bring every room together": "让每个空间都有好声音",
  "Experience our latest portable speaker innovation, delivering exceptional sound quality, a comfortable design, and sleek design.":
    "体验我们的最新便携音箱创新，获得出色音质、舒适手感和精致设计。",
  "Redefining Portable Audio": "重新定义便携音频",
  "Engineered for those who demand more from their audio, this speaker delivers bold sound in a sleek, rugged form-ready for any setting.":
    "为对声音有更高要求的人打造，以精致坚固的机身带来强劲声音，适合各种场景。",
  "Proven by People, Designed to Perform": "用户验证，为表现而设计",
  "Backed by a global community of users, our speakers combine cutting-edge tech with sleek design-made to stand out.":
    "受到全球用户认可，我们的音箱将先进技术与简洁设计结合，令人印象深刻。",
  "Big Sound, Wherever You Are": "无论在哪，都有大声场",
  "Enjoy crisp highs and full-bodied audio that travels with you.": "享受清晰高音和饱满声场，让好声音随身而行。",
  "Crafted to deliver stunning sound quality-at home, outdoors, or anywhere in between.":
    "无论居家、户外还是途中，都能带来令人惊喜的声音品质。",
  Testimonials: "用户评价",
  "What Our Customers Are Saying": "用户怎么评价",
  "From music lovers to daily users, everyone's talking about Sonic. See what they have to say.":
    "从音乐爱好者到日常用户，大家都在谈论 Sonic。看看他们怎么说。",
  "Amazing sound-clear highs and deep bass. Feels like a concert in my living room!": "高音清澈、低音深沉，像把演唱会搬进客厅！",
  "Best Bluetooth speaker I've owned. Long battery life and super reliable!": "这是我用过最好的蓝牙音箱，续航长，也很稳定！",
  "Looks great, sounds better. I use it daily for both work and fun.": "外观好看，声音更好。我每天工作娱乐都会用。",
  "Compact but powerful. Perfect for trips and outdoor hangs.": "小巧但很有力量，旅行和户外聚会都很适合。",
  "Verified buyer": "已验证买家",
  "High-Quality Sound": "高品质声音",
  "Designed for Pure Performance": "为纯粹表现而设计",
  "Powerful Sound": "强劲声音",
  "Enjoy rich bass and clear highs for a truly immersive audio experience.": "享受丰富低音和清晰高音，获得真正沉浸的听觉体验。",
  "Wireless Freedom": "无线自由",
  "Instant Bluetooth connection for smooth, hassle-free playback.": "快速蓝牙连接，播放顺畅省心。",
  "Long Battery Life": "长效续航",
  "Get up to 20 hours of nonstop playtime on a single charge.": "一次充电最长可连续播放 20 小时。",
  "Compact & Portable": "小巧便携",
  "Sleek, lightweight design-perfect for music on the go.": "轻巧精致的设计，适合随时带着音乐出发。",
  "Customer service": "客户服务",
  "Fast Free Shipping": "快速免运费",
  "Secure payment": "安全支付",
  "It's not actually free we just price it into the products.": "费用已包含在产品服务中，购买更省心。",
  "Get free shipping on orders of $150 or more": "订单满 150 美元即可享受免运费。",
  "It's not actually free we just price it": "费用已包含在产品价格中。",
  "Product Details": "产品详情",
  "Behind every field is smart engineering-dive into the full list of features that power your Sonic experience.":
    "每一项参数背后都是工程设计，深入了解 Sonic 体验背后的完整功能。",
  General: "通用",
  "Operating Voltage": "工作电压",
  "Power Consumption": "功耗",
  "Frequency Response": "频率响应",
  "Dimensions (WxHxD)": "尺寸（宽 x 高 x 深）",
  Weight: "重量",
  "Audio Inputs Outputs": "音频输入输出",
  "Bluetooth (Wireless Audio)": "蓝牙（无线音频）",
  "AUX Input (Stereo Analog)": "AUX 输入（立体声模拟）",
  "USB-C (Charging & Data)": "USB-C（充电与数据）",
  "Battery Connectivity": "电池与连接",
  "Battery Life": "电池续航",
  "Charging Time": "充电时间",
  "Wireless Range": "无线范围",
  Connectivity: "连接方式",
  Environmental: "环境参数",
  "Operating Temperature": "工作温度",
  "Storage Temperature": "存储温度",
  "Water Resistance": "防水等级",
  Certifications: "认证",
  Safety: "安全",
  Certificate: "证书",
  "Sound Designed for Life": "为生活而设计的声音",
  "At Sonic, we're redefining how you experience audio-merging premium sound quality with sleek, durable design. Built for everyday moments and extraordinary adventures, our speakers are crafted to deliver deep, immersive sound wherever life takes you.":
    "在 Sonic，我们重新定义音频体验，将高品质声音与简洁耐用的设计结合。无论日常时刻还是特别旅程，都能带来深沉、沉浸的声音。",
  "Who We Are": "我们是谁",
  "Our Mission": "我们的使命",
  "To craft beautifully designed speakers that deliver powerful, crystal-clear sound-whether you're relaxing at home, exploring the outdoors, or hosting a party. Sound that moves with you, wherever life takes you.":
    "打造设计出色、声音清晰有力的音箱，无论居家放松、户外探索还是朋友聚会，让声音始终与你同行。",
  "Our Vision": "我们的愿景",
  "To become a global leader in portable audio innovation-blending performance, durability, and design into one seamless experience that connects people through the power of sound.":
    "成为便携音频创新的全球领导者，将性能、耐用和设计融合成完整体验，用声音连接人与人。",
  "Our Values": "我们的价值观",
  "What We Value": "我们重视什么",
  "We believe great sound should be simple, powerful and accessible. Our values are rooted in a deep respect for our community.":
    "我们相信好声音应当简单、有力且触手可及。我们的价值观源自对用户社区的尊重。",
  Simplicity: "简单",
  "We believe less is more-our products are designed for intuitive use.": "我们相信少即是多，产品应当直观易用。",
  Quality: "品质",
  "From premium components to final sound output, every detail matters.": "从高品质组件到最终声音输出，每个细节都很重要。",
  Sustainability: "可持续",
  "Thoughtful design that's better for the planet.": "用更周到的设计，对环境更友好。",
  "Why Sonic?": "为什么选择 Sonic？",
  "Every Sonic speaker is engineered for real life-compact yet bold, tough yet refined. Whether you're deep in a busy city or off the grid, Sonic delivers consistent, high-quality audio in a sleek form you'll love to show off.":
    "每台 Sonic 音箱都为真实生活打造：小巧却有力量，坚固又精致。无论在繁忙城市还是远离喧嚣，Sonic 都能用精致外观带来稳定高品质声音。",
  "Simple Pricing, Exceptional Value": "简单价格，出色价值",
  "We believe great sound shouldn't come with hidden costs or confusing plans.": "我们相信好声音不该附带隐藏成本或复杂方案。",
  "Sonic Light White": "Sonic Light 白色",
  "Sonic Light Carry": "Sonic Light 便携款",
  "Sonic Light Black": "Sonic Light 黑色",
  "Sonic Light": "Sonic Light",
  "Premium Smart Soundbar": "高级智能音箱",
  "24/7 Available": "全天候在线",
  "You can contact us via email, phone, or by filling out the form on this page. We strive to respond promptly and look forward to connecting with you soon!":
    "你可以通过邮箱、电话或本页表单联系我们。我们会尽快回复，期待与你取得联系！",
  "Write us": "给我们留言",
  "We'd love to hear from you!": "欢迎告诉我们你的想法！",
  "First name": "名字",
  "Last name": "姓氏",
  Email: "邮箱",
  "Your message": "留言内容",
  Submit: "提交",
  "Selected:": "已选择：",
  "Offer:": "优惠：",
  Required: "必填",
  "Enter a valid email": "请输入有效邮箱",
  "Please complete the highlighted fields.": "请补全标出的字段。",
  "Something went wrong. Please try again.": "提交失败，请重试。",
  "Thanks. Your message is ready and our team will get back to you soon.": "谢谢，你的留言已提交，我们会尽快联系你。",
  "Sending...": "发送中...",
  "Type something...": "请输入内容...",
};

export function detectLocaleFromHeaders(headers: Headers): Locale {
  const country =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    headers.get("x-geo-country") ||
    "";
  const acceptLanguage = headers.get("accept-language") || "";

  if (chineseCountries.has(country.toUpperCase())) return "zh";
  if (/\bzh\b|zh-|zh_/i.test(acceptLanguage)) return "zh";
  return "en";
}


export function t(text: string | undefined, locale: Locale) {
  if (!text) return text ?? "";
  if (locale === "en") return text;
  return zhText[text] ?? text;
}

function isLocaleRecord(value: Record<string, unknown>) {
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => key === "en" || key === "zh");
}

export function localizeValue<T>(value: T, locale: Locale): T {
  if (locale === "en") return value;
  if (typeof value === "string") return t(value, locale) as T;
  if (Array.isArray(value)) return value.map((item) => localizeValue(item, locale)) as T;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (isLocaleRecord(record)) {
      return String(record[locale] ?? record.en ?? "") as T;
    }
    return Object.fromEntries(Object.entries(record).map(([key, child]) => [key, localizeValue(child, locale)])) as T;
  }
  return value;
}

export function localizeBlock(block: ParsedBlock, locale: Locale): ParsedBlock {
  return locale === "en" ? block : { ...block, data: localizeValue(block.data, locale) };
}

export function localizeBlocks(blocks: ParsedBlock[], locale: Locale) {
  return locale === "en" ? blocks : blocks.map((block) => localizeBlock(block, locale));
}
