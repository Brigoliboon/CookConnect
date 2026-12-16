"use client"

import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import Image from "next/image"
import { Leaf, CalendarDays, Bike, HeartPulse, ArrowRight, MessageCircle } from "lucide-react"
import { useLocale } from "next-intl"
import { MealCard } from "@/components/landing/MealCard"
import { useShowcase } from "@/hooks/useShowcase"
import { toMenuItem } from "@/lib/menu-map"

export function Hero() {
  const t = useTranslations("hero")
  const locale = useLocale()
  const { data } = useShowcase()

  const translated = (data?.data ?? []).flatMap((entry) =>
    entry.recipe ? [toMenuItem(entry.recipe, locale)] : [],
  )

  const copy = useTranslations("store")
  const benefits = [
    [Leaf, "ingredients", "quality"],
    [HeartPulse, "balanced", "nutrition"],
    [CalendarDays, "flexible", "choose"],
    [Bike, "easy", "options"],
  ] as const

  return (
    <section className="overflow-hidden bg-[#f7fbf6] pt-20 text-[#103f2a]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-10 md:grid-cols-2 md:px-10 md:py-16">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#10774b]">
            <Leaf size={17} />
            {copy("since")}
          </p>
          <h1 className="font-playfair my-5 text-[clamp(2.35rem,4.4vw,4rem)] leading-[1.12] font-semibold tracking-tight rtl:leading-snug">
            {t("title")}
          </h1>
          <p className="font-playfair text-2xl font-bold text-[#10774b]">{copy("heading")}</p>
          <p className="my-5 max-w-lg text-lg text-[#496052]">
            {t("subtitle")} {t("subtitle2")}
          </p>
          <div className="flex flex-wrap gap-3 max-sm:flex-col">
            <Link href="#subscription" className="cc-action">
              {t("ctaSecondary")}
              <ArrowRight size={18} className="rtl:rotate-180" />
            </Link>
            <Link href="/menu" className="cc-action cc-outline">
              {t("cta")}
              <ArrowRight size={18} className="rtl:rotate-180" />
            </Link>
          </div>
          <p className="my-5 font-bold">{t("eyebrow")}</p>
          <a className="inline-flex items-center gap-2 font-bold text-[#10774b]" href="https://wa.me/971563356051">
            <MessageCircle size={18} />
            {copy("order")}
          </a>
        </div>
        <div className="relative isolate mx-auto w-4/5 max-w-md">
          <div className="absolute inset-y-6 start-1/3 -z-10 w-screen bg-[#d9f3cd]" />
          <Image
            src="/landingpage/bowls.webp"
            alt={t("imageAlt")}
            width={800}
            height={1000}
            priority
            unoptimized
            className="aspect-[4/5] w-full rounded-t-full rounded-b-3xl border-6 border-white object-cover shadow-xl"
          />
          <strong className="absolute -start-[12%] top-[9%] max-w-[50%] -rotate-3 rounded-2xl bg-[#10774b] p-3 leading-tight text-white sm:text-xl">
            {copy("badge")}
          </strong>
          <span className="absolute -end-[12%] top-1/2 flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-bold shadow">
            <Leaf size={15} />
            {copy("fresh")}
          </span>
          {translated[0] && (
            <Link
              href="#sellers"
              className="absolute -start-[10%] bottom-2 max-w-full rounded-2xl bg-white p-4 font-bold shadow-lg"
            >
              <span className="block text-xs uppercase tracking-wider text-[#10774b]">{translated[0].name}</span>
              <bdi dir="ltr">AED {(translated[0].price ?? 0).toFixed(2)}</bdi>
            </Link>
          )}
        </div>
      </div>
      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 py-6 md:grid-cols-4">
          {benefits.map(([Icon, title, line]) => (
            <div key={title} className="flex items-center gap-2 text-sm">
              <Icon className="shrink-0 rounded-full bg-[#ecf7e9] p-2 text-[#10774b]" size={38} />
              <div>
                <strong>{copy(title)}</strong>
                <small className="block">{copy(line)}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
      {translated.length > 0 && (
        <div id="sellers" className="mx-auto flex max-w-6xl scroll-mt-20 snap-x gap-6 overflow-x-auto px-5 py-6">
          {translated.map((item, i) => (
            <MealCard key={item.id ?? item.name} {...item} eager={i < 2} />
          ))}
        </div>
      )}
    </section>
  )
}
