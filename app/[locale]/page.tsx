import { setRequestLocale } from "next-intl/server"
import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { getTranslations } from "next-intl/server"
import dynamic from "next/dynamic"
import { Nav } from "@/components/landing/Nav"
import { Hero } from "@/components/landing/Hero"
import { FeaturedMeals } from "@/components/landing/FeaturedMeals"
import { RestaurantJsonLd } from "@/components/seo/RestaurantJsonLd"

const HealthyCampaign = dynamic(
  () => import("@/components/landing/HealthyCampaign").then((mod) => mod.HealthyCampaign),
  { loading: () => <section id="diet" className="min-h-[400px] px-8 py-32" aria-label="Loading" /> },
)
const Subscription = dynamic(() => import("@/components/landing/Subscription").then((mod) => mod.Subscription), {
  loading: () => (
    <section id="subscription" className="min-h-[400px] bg-neutral-50 px-6 py-32" aria-label="Loading" />
  ),
})
const AboutUs = dynamic(() => import("@/components/landing/AboutUs").then((mod) => mod.AboutUs), {
  loading: () => <section id="about" className="min-h-[400px] bg-white px-6 py-32" aria-label="Loading" />,
})
const Contact = dynamic(() => import("@/components/landing/Contact").then((mod) => mod.Contact), {
  loading: () => <section id="contact" className="min-h-[400px] bg-neutral-50 px-8 py-32" aria-label="Loading" />,
})
const Footer = dynamic(() => import("@/components/landing/Footer").then((mod) => mod.Footer), {
  loading: () => <footer className="min-h-[200px] border-t border-neutral-200 bg-white px-6 py-10" />,
})

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("store")
  const f = await getTranslations("featured")
  return (
    <>
      <RestaurantJsonLd locale={locale} />
      <Nav />
      <main className="cc-home font-nunito">
        <Hero />
        <Subscription />
        <section className="mx-auto max-w-6xl px-4 pt-20 text-center">
          <p className="text-xs font-bold uppercase tracking-widest">{t("fresh")}</p>
          <h2 className="font-playfair my-4 text-4xl font-semibold">{t("explore")}</h2>
          <p>{t("choices")}</p>
          <div className="mt-10 flex snap-x gap-4 overflow-x-auto">
            {["meals", "pasta", "salad", "wraps", "pizza"].map((slug) => (
              <Link
                key={slug}
                href={`/menu/${slug}`}
                className="relative aspect-[4/5] min-w-44 flex-1 snap-start overflow-hidden rounded-2xl"
              >
                <Image src={`/landingpage/${slug}.webp`} alt="" fill unoptimized className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-green-950 px-3 pt-16 pb-4 text-start font-bold text-white">
                  {f(`cats.${slug}`)} ↗
                </span>
              </Link>
            ))}
          </div>
        </section>
        <FeaturedMeals />
        <HealthyCampaign />
        <section className="bg-[#f7fbf6] px-5 py-16">
          <h2 className="font-playfair mb-10 text-center text-4xl font-semibold">{t("reviews")}</h2>
          <div className="mx-auto flex max-w-6xl snap-x gap-5 overflow-x-auto">
            {["Yasar Ahmed", "Ayesha Bestodio", "Omar Mohamed"].map((name, i) => (
              <figure
                key={name}
                className="flex min-w-[min(80vw,18rem)] flex-1 snap-start flex-col rounded-2xl border border-green-900/10 bg-white p-6"
              >
                <span className="text-amber-700">★★★★★</span>
                <blockquote className="my-6 flex-1 text-lg">“{t(`review${i + 1}`)}”</blockquote>
                <figcaption className="font-bold">{name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
        <AboutUs />
        <section className="bg-[#10774b] px-5 py-20 text-center text-white">
          <h2 className="font-playfair mb-6 text-4xl font-semibold">{t("start")}</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link className="cc-action cc-outline" href="#subscription">
              {t("plans")}
            </Link>
            <a className="cc-action cc-outline" href="https://wa.me/971563356051">
              {t("order")}
            </a>
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  )
}
