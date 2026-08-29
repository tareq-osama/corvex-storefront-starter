import type { Metadata } from "next"
import { HashScrollHandler } from "@/components/home/hash-scroll-handler"
import { HeroSection } from "@/components/home/hero-section"
import { fetchHeroVideoSlides } from "@/lib/corvex/hero-videos"
import { FeaturedCollection } from "@/components/home/featured-collection"
import { CategoryShowcase } from "@/components/home/category-showcase"
import { CollectionMarquee } from "@/components/home/collection-marquee"
import { InstagramSection } from "@/components/home/instagram-section"
import { StorySection } from "@/components/home/story-section"
import { FaqSection } from "@/components/home/faq-section"
import { NewsletterCta } from "@/components/home/newsletter-cta"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What makes your products stand out?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Every product in our store is carefully selected and quality-checked, so you can shop with confidence.",
      },
    },
    {
      "@type": "Question",
      name: "Can I get help finding the right product for me?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Of course — if you have questions about a specific product, reach out to us directly before completing your order.",
      },
    },
    {
      "@type": "Question",
      name: "Is delivery available in my area?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, we offer delivery to most areas. Shipping details and estimated delivery times are shown at checkout.",
      },
    },
    {
      "@type": "Question",
      name: "What is your return policy?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "If you're not satisfied with your order, contact us and we'll be happy to help with a return or exchange.",
      },
    },
  ],
}

export default async function HomePage() {
  const heroSlides = await fetchHeroVideoSlides()

  return (
    <div className="overflow-x-clip">
      <HashScrollHandler />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HeroSection slides={heroSlides} />
      <FeaturedCollection />
      <CategoryShowcase />
      <CollectionMarquee />
      <InstagramSection />
      <StorySection />
      <FaqSection />
      <NewsletterCta />
    </div>
  )
}
