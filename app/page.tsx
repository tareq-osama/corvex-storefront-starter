import type { Metadata } from "next"
import { HashScrollHandler } from "@/components/home/hash-scroll-handler"
import { HeroSection } from "@/components/home/hero-section"
import { FlavorLineup } from "@/components/home/flavor-lineup"
import { BrandPillars } from "@/components/home/brand-pillars"
import { UgcGalleryMarquee } from "@/components/home/ugc-gallery-marquee"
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
      name: "What's actually in creestal®?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The good stuff — and nothing else. Each can is built from filtered water, real vitamins (B3, B6, B12, Vitamin C, and more depending on flavor), electrolytes for deep hydration, and natural flavors that actually taste bold and refreshing. Zero sugar, zero artificial dyes, zero fillers.",
      },
    },
    {
      "@type": "Question",
      name: "Is every flavor zero sugar and zero calories?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, every single one. Zero sugar, zero calories — and zero artificial sweeteners too. The bold flavor comes entirely from natural sources, which is why creestal® tastes like a real drink and not a diet substitute.",
      },
    },
    {
      "@type": "Question",
      name: "How should I drink creestal®?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Cold, every time. creestal® is engineered to taste best straight from the fridge — crisp, light, and intensely refreshing. Think of it as your go-to for morning hydration, post-workout recovery, or that 3pm pick-me-up when coffee feels like too much.",
      },
    },
    {
      "@type": "Question",
      name: "Which flavor should I start with?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Start with what your body needs most: Citrus Boost for an immunity kick, Berry Charge for mental focus and clarity, Tropical Glow for skin health and radiance, Lime Refresh for deep hydration, Blue Restore for post-workout recovery, or Original Aqua for the purest, most refreshing place to start.",
      },
    },
    {
      "@type": "Question",
      name: "Do you ship nationwide?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes — every order ships nationwide. You'll see exact delivery estimates at checkout once you enter your address.",
      },
    },
    {
      "@type": "Question",
      name: "Can I buy creestal® as a multi-flavor pack?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! Our value packs let you bundle your favorites at up to 51% off versus buying singles. Try the Starter Variety Pack to experience all six flavors, or stock up on the one you can't live without.",
      },
    },
  ],
}

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      <HashScrollHandler />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HeroSection />
      <FlavorLineup />
      <BrandPillars />
      <UgcGalleryMarquee />
      <StorySection />
      <FaqSection />
      <NewsletterCta />
    </div>
  )
}
