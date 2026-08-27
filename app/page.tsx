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
      name: "ما هي مجموعة بالرين؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "بالرين هي خط فساتين السهرة الرئيسي لدى LEVELSEVIN — تصاميم طويلة وقصيرة بلمسات ذهبية وفضية وسوداء، مصنوعة بعناية لتناسب الحفلات والمناسبات الخاصة.",
      },
    },
    {
      "@type": "Question",
      name: "هل يمكنني اختيار المقاس المناسب لي؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "نعمل على توفير جدول مقاسات مفصل لكل فستان قريبًا. للاستفسار عن مقاس محدد، تواصلي معنا مباشرة قبل إتمام الطلب.",
      },
    },
    {
      "@type": "Question",
      name: "هل التوصيل متاح لجميع المناطق؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "نعم، نوفر التوصيل لمعظم المناطق. ستظهر لك تفاصيل الشحن والمدة المتوقعة عند إتمام الطلب.",
      },
    },
    {
      "@type": "Question",
      name: "ما الفرق بين الفساتين الطويلة والقصيرة في المجموعة؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "الفساتين الطويلة مثالية للحفلات الرسمية والمناسبات الكبرى، بينما الفساتين القصيرة تمنحك إطلالة عصرية وخفيفة تناسب السهرات الأقل رسمية.",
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
