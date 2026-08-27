"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import type { ReactNode } from "react"

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "ما هي مجموعة بالرين؟",
    a: "بالرين هو خط فساتين السهرة الرئيسي لدى LEVELSEVIN — تصاميم طويلة وقصيرة بلمسات ذهبية وفضية وسوداء، كل قطعة مصممة بعناية لتناسب الحفلات والمناسبات الخاصة.",
  },
  {
    q: "هل تتوفر الفساتين بمقاسات مختلفة؟",
    a: "نعمل حاليًا على توفير جدول مقاسات مفصل لكل فستان. إذا كان لديك استفسار عن مقاس محدد قبل الطلب، يسعدنا مساعدتك.",
  },
  {
    q: "ما الفرق بين القصّات الطويلة والقصيرة؟",
    a: "الفساتين الطويلة تمنحك إطلالة رسمية تليق بالحفلات الكبرى وحفلات الزفاف، بينما الفساتين القصيرة تمنحك حضورًا عصريًا وخفيفًا يناسب السهرات الأقل رسمية.",
  },
  {
    q: "كيف أختار اللون المناسب لمناسبتي؟",
    a: "الذهبي يمنحك حضورًا لافتًا ومهيبًا، الفضي يمنح أناقة كلاسيكية هادئة، والأسود خيار خالد يناسب كل المناسبات تقريبًا. يمكنك أيضًا الجمع بين أكثر من لون في نفس الفستان لإطلالة مميزة.",
  },
  {
    q: "هل يشمل الطلب التوصيل؟",
    a: "نعم — يتوفر التوصيل لمعظم المناطق، وستظهر لك تفاصيل الشحن والمدة المتوقعة عند إتمام الطلب.",
  },
  {
    q: "هل يمكنني إرجاع أو استبدال الفستان؟",
    a: "نعمل على وضع سياسة استبدال وإرجاع واضحة قريبًا. لأي استفسار بخصوص طلب معين، يسعدنا التواصل معك مباشرة.",
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      })

      tl.from(".faq-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".faq-item", { opacity: 0, y: 20, duration: 0.55, stagger: 0.08 }, "-=0.5")
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="faq" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-5xl tracking-[-0.02em] leading-[1.3]">
            <span className="block overflow-hidden pb-1">
              <span className="faq-line block">الأسئلة</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="faq-line block text-graphite">الشائعة.</span>
            </span>
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={item.q}
                className={cn(
                  "faq-item border rounded-2xl px-6 transition-colors",
                  isOpen
                    ? "border-deep-teal/30 bg-deep-teal/[0.04]"
                    : "border-graphite/[0.07] bg-white"
                )}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 text-right py-5"
                >
                  <span className="font-display font-semibold text-graphite text-[15px] md:text-base tracking-tight">
                    {item.q}
                  </span>
                  <Plus
                    className={cn(
                      "h-4 w-4 text-deep-teal shrink-0 transition-transform duration-300",
                      isOpen && "rotate-45"
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300",
                    isOpen ? "max-h-56 pb-5" : "max-h-0"
                  )}
                >
                  <p className="text-graphite/60 text-[14px] leading-relaxed">{item.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
