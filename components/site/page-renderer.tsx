import Link from "next/link";
import { ContainerScroll } from "@/components/site/container-scroll";
import { ContactForm } from "@/components/site/contact-form";
import type { ParsedBlock } from "@/lib/db";
import { t, type Locale } from "@/lib/i18n";

type AnyData = Record<string, any>;

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="badge">{children}</span>;
}

function isVideoSource(src?: string) {
  return Boolean(src && /\.(mp4|webm|ogv|ogg|mov)$/i.test(src));
}

function Media({
  src,
  alt,
  className,
  controls,
  ...props
}: {
  src?: string;
  alt?: string;
  className?: string;
  controls?: boolean;
} & React.HTMLAttributes<HTMLElement>) {
  if (!src) return null;
  if (isVideoSource(src)) {
    return <video className={className} src={src} autoPlay muted playsInline loop controls={controls ?? true} {...props} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={src} alt={alt ?? ""} {...props} />;
}

function SectionHead({ badge, title, description }: { badge?: string; title: string; description?: string }) {
  return (
    <div className="section-head">
      <div>
        {badge ? <Badge>{badge}</Badge> : null}
        <h2>{title}</h2>
      </div>
      {description ? <p>{description}</p> : null}
    </div>
  );
}

export function CtaSection({ data }: { data: AnyData }) {
  return (
    <section className="cta section-soft">
      <div className="container cta-inner">
        <div>
          <h2>{data.title}</h2>
          <Link className="button button-dark discount-button" href={data.ctaHref}>
            {data.ctaLabel}
            <span>
              <Arrow />
            </span>
          </Link>
        </div>
        <div>
          <h3>{data.subtitle}</h3>
          <p>{data.description}</p>
        </div>
      </div>
    </section>
  );
}

function HomeHero({ data }: { data: AnyData }) {
  const showcaseImages = Array.isArray(data.images)
    ? data.images.filter((image: AnyData) => image?.src ?? image?.image)
    : [];
  const mainImage =
    data.image || data.imageAlt
      ? { src: data.image, alt: data.imageAlt }
      : showcaseImages[0];

  return (
    <>
      <section className="hero">
        <div className="hero-copy reveal">
          <h1>{data.title}</h1>
          <p>{data.description}</p>
          <Link className="button button-dark magnetic-button" href={data.ctaHref}>
            {data.ctaLabel}
            <Arrow />
          </Link>
        </div>
        <div className="hero-product reveal">
          <div className="hero-product-stage">
            <Media
              className="is-active"
              controls={false}
              src={mainImage.src ?? mainImage.image}
              alt={mainImage.alt ?? mainImage.imageAlt ?? data.imageAlt}
            />
          </div>
        </div>
      </section>
      {showcaseImages.length > 0 ? (
        <section className="hero-scroll-showcase" aria-label="Product images">
          {showcaseImages.map((image: AnyData, index: number) => (
            <ContainerScroll
              key={`${image.src ?? image.image}-${index}`}
              titleComponent={
                <div className="scroll-card-title">
                  <h2>{image.title ?? image.alt ?? image.imageAlt ?? "Product detail"}</h2>
                </div>
              }
            >
              <Media
                className="scroll-showcase-media"
                controls={false}
                src={image.src ?? image.image}
                alt={image.alt ?? image.imageAlt ?? data.imageAlt}
              />
            </ContainerScroll>
          ))}
        </section>
      ) : null}
    </>
  );
}

function Innovation({ data }: { data: AnyData }) {
  return (
    <section className="innovation section-soft">
      <div className="container">
        <h2 className="innovation-title">
          {data.parts.map((part: AnyData, index: number) =>
            part.image ? (
              <span className="inline-product" key={index}>
                <Media src={part.image} alt={part.alt ?? ""} />
              </span>
            ) : (
              <span key={index}>{part.text}</span>
            ),
          )}
        </h2>
      </div>
    </section>
  );
}

function Features({ data }: { data: AnyData }) {
  return (
    <section className="features container">
      {data.items.map((item: AnyData, index: number) => (
        <article className={`feature ${item.reverse ? "feature-reverse" : ""}`} key={index}>
          <div className="feature-media">
            <Media src={item.image} alt={item.imageAlt} />
          </div>
          <div className="feature-copy">
            <p className="eyebrow">{item.eyebrow}</p>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <Link className="button button-dark" href={item.ctaHref}>
              {item.ctaLabel}
              <Arrow />
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

function Stats({ data }: { data: AnyData }) {
  return (
    <section className="why container">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="stats-grid">
        {data.items.map((item: AnyData, index: number) => (
          <article className="stat-card" key={index}>
            <span className="stat-icon" />
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Gallery({ data }: { data: AnyData }) {
  const first = data.images?.[0];
  return (
    <section className="reality container">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="gallery">
        <div className="gallery-thumbs" aria-label="Speaker views">
          {data.images.map((image: AnyData, index: number) => (
            <button
              className={index === 0 ? "is-active" : ""}
              type="button"
              data-gallery={image.src}
              aria-label={image.alt}
              key={image.src}
            >
              <Media src={image.src} alt="" />
            </button>
          ))}
        </div>
        <Media className="gallery-main" src={first?.src} alt={first?.alt ?? ""} data-gallery-main />
      </div>
    </section>
  );
}

function Faq({ data }: { data: AnyData }) {
  return (
    <section className="faq container">
      <div className="faq-title">
        <p>{data.kicker}</p>
        <h2>{data.title}</h2>
      </div>
      <div className="accordion">
        {data.items.map((item: AnyData, index: number) => (
          <details key={item.question} open={index === 0}>
            <summary>
              <span>{item.question}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={index === 0 ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6"} />
              </svg>
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Blog({ data }: { data: AnyData }) {
  return (
    <section className="blog container" id="blog">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="blog-grid">
        {data.posts.map((post: AnyData) => (
          <Link className="blog-card" href={post.href} key={post.title}>
            <Media src={post.image} alt={post.title} />
            <h3>{post.title}</h3>
            <time>{post.date}</time>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ProductHero({ data }: { data: AnyData }) {
  return (
    <section className="product-hero container">
      <div className="product-hero-media">
        <Media src={data.image} alt={data.title} />
      </div>
      <div className="product-hero-copy">
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <Link className="button button-dark" href={data.ctaHref}>
          {data.ctaLabel}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}

function ProductShowcase({ data }: { data: AnyData }) {
  return (
    <section className="container product-proof">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="product-showcase">
        <Media src={data.image} alt={data.showcaseTitle} />
        <div>
          <p className="wide-word">{data.wordmark}</p>
          <h3>{data.showcaseTitle}</h3>
          <h4>{data.showcaseSubtitle}</h4>
          <p>{data.showcaseDescription}</p>
          <Link className="button button-dark" href={data.ctaHref}>
            {data.ctaLabel}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Testimonials({ data }: { data: AnyData }) {
  return (
    <section className="container testimonials">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="testimonial-grid">
        {data.items.map((item: AnyData) => (
          <article key={item.name}>
            <p>{item.quote}</p>
            <strong>{item.name}</strong>
            <span>{item.meta}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function Performance({ data }: { data: AnyData }) {
  return (
    <section className="container performance">
      <div className="feature-media">
        <Media src={data.image} alt={data.title} />
      </div>
      <div>
        <Badge>{data.badge}</Badge>
        <h2>{data.title}</h2>
        <div className="number-list">
          {data.items.map((item: AnyData) => (
            <article key={item.number}>
              <span>{item.number}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceStrip({ data }: { data: AnyData }) {
  return (
    <section className="service-strip container">
      {data.items.map((item: AnyData) => (
        <article key={item.title}>
          <h2>{item.title}</h2>
          <p>{item.description}</p>
        </article>
      ))}
    </section>
  );
}

function Specifications({ data }: { data: AnyData }) {
  return (
    <section className="inner-page container">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="spec-layout">
        <Media className="spec-image" src={data.image} alt={data.title} />
        <div className="spec-table">
          {data.groups.map((group: AnyData) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <dl>
                {group.rows.map((row: [string, string]) => (
                  <div key={row[0]}>
                    <dt>{row[0]}</dt>
                    <dd>{row[1]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutHero({ data }: { data: AnyData }) {
  return (
    <section className="about-hero container">
      <div>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
      </div>
      <Media src={data.image} alt={data.title} />
    </section>
  );
}

function AboutSplit({ data }: { data: AnyData }) {
  return (
    <section className="container about-split">
      <Media src={data.image} alt={data.badge} />
      <div>
        <Badge>{data.badge}</Badge>
        {data.items.map((item: AnyData) => (
          <article key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Values({ data }: { data: AnyData }) {
  return (
    <section className="container values">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="stats-grid">
        {data.items.map((item: AnyData) => (
          <article className="stat-card" key={item.title}>
            <span className="stat-icon" />
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function WhySonic({ data }: { data: AnyData }) {
  return (
    <section className="container why-sonic">
      <Media src={data.image} alt={data.title} />
      <div>
        <h2>{data.title}</h2>
        <p>{data.description}</p>
        <Link className="button button-dark" href={data.ctaHref}>
          {data.ctaLabel}
        </Link>
      </div>
    </section>
  );
}

function Pricing({ data, locale }: { data: AnyData; locale: Locale }) {
  return (
    <section className="inner-page container">
      <SectionHead badge={data.badge} title={data.title} description={data.description} />
      <div className="pricing-grid">
        {data.items.map((item: AnyData) => (
          <article className={`price-card ${item.featured ? "featured" : ""}`} data-plan={item.plan} key={item.plan}>
            <Media src={item.image} alt={item.title} />
            <div>
              <Link className="button button-dark" href={item.href} data-buy-plan={item.plan}>
                {t("Buy now", locale)}
              </Link>
              <p>
                <span>{item.price}</span>
                <del>{item.oldPrice}</del>
              </p>
              <h2>{item.title}</h2>
              <h3>{item.subtitle}</h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Contact({ data, locale }: { data: AnyData; locale: Locale }) {
  return (
    <section className="contact-page container">
      <div className="contact-copy">
        <Badge>{data.badge}</Badge>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <a href={`mailto:${data.email}`} className="contact-line">
          <span />
          {data.email}
        </a>
        <a href={`tel:${data.phone}`} className="contact-line">
          <span />
          {data.phone}
        </a>
      </div>
      <ContactForm data={data as any} locale={locale} />
    </section>
  );
}

export function RenderBlock({ block, locale }: { block: ParsedBlock; locale: Locale }) {
  switch (block.type) {
    case "homeHero":
      return <HomeHero data={block.data} />;
    case "innovation":
      return <Innovation data={block.data} />;
    case "features":
      return <Features data={block.data} />;
    case "stats":
      return <Stats data={block.data} />;
    case "gallery":
      return <Gallery data={block.data} />;
    case "faq":
      return <Faq data={block.data} />;
    case "blog":
      return <Blog data={block.data} />;
    case "productHero":
      return <ProductHero data={block.data} />;
    case "productShowcase":
      return <ProductShowcase data={block.data} />;
    case "testimonials":
      return <Testimonials data={block.data} />;
    case "performance":
      return <Performance data={block.data} />;
    case "serviceStrip":
      return <ServiceStrip data={block.data} />;
    case "specifications":
      return <Specifications data={block.data} />;
    case "aboutHero":
      return <AboutHero data={block.data} />;
    case "aboutSplit":
      return <AboutSplit data={block.data} />;
    case "values":
      return <Values data={block.data} />;
    case "whySonic":
      return <WhySonic data={block.data} />;
    case "pricing":
      return <Pricing data={block.data} locale={locale} />;
    case "contact":
      return <Contact data={block.data} locale={locale} />;
    case "cta":
      return <CtaSection data={block.data} />;
    default:
      return null;
  }
}

export function PageRenderer({ blocks, cta, locale }: { blocks: ParsedBlock[]; cta?: ParsedBlock; locale: Locale }) {
  return (
    <main>
      {blocks.map((block) => (
        <RenderBlock block={block} key={block.id} locale={locale} />
      ))}
      {cta ? <RenderBlock block={cta} locale={locale} /> : null}
    </main>
  );
}
