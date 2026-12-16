"use client"

import { Link } from "@/i18n/navigation"
import Image from "next/image"
import { motion } from "framer-motion"
import { useTranslations } from "next-intl"

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const, delay: i * 0.12 },
  }),
}

export function HealthyCampaign() {
  const t = useTranslations("healthy")

  return (
    <section id="diet" className="overflow-hidden px-8 py-16 max-sm:px-4 max-sm:py-16">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="mx-auto max-w-6xl"
      >
        <motion.p
          variants={fadeUp}
          custom={1}
          className="font-nunito mt-6 text-center text-base text-black/40 max-sm:text-sm"
        >
          {t("tagline")}
        </motion.p>

        <motion.div
          variants={fadeUp}
          custom={2}
          className="relative mt-12 flex items-center overflow-visible rounded-[2rem] bg-[#0a3d27] max-sm:flex-col px-12 py-14 max-sm:px-6 max-sm:py-10"
        >
          <div className="relative z-10 w-[55%] max-sm:w-full">
            <h2 className="font-playfair text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl max-sm:text-2xl">
              {t("campaignTitle")}
            </h2>
            <p className="font-nunito mt-4 max-w-sm text-base leading-relaxed text-white/60 max-sm:text-sm">
              {t("campaignBody")}
            </p>
            <Link
              href="/subscription-onboarding?plan=healthy"
              className="font-nunito mt-6 inline-flex items-center rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              {t("campaignCta")}
            </Link>
          </div>

          <div className="flex w-[45%] max-sm:w-full">
            <Image
              src="/health-section.png"
              alt={t("imgAlt")}
              width={720}
              height={492}
              loading="lazy"
              decoding="async"
              sizes="(max-width: 640px) 0vw, 45vw"
              quality={70}
              className="mr-[-10%] h-[130%] w-auto translate-y-[5%] object-contain drop-shadow-2xl max-sm:mr-[-20%] max-sm:h-[100%]"
            />
          </div>
        </motion.div>

        <motion.div variants={fadeUp} custom={3} className="mt-24 max-sm:mt-16">
          <span className="font-nunito inline-block text-[11px] font-semibold uppercase tracking-[0.3em] text-green-800">
            {t("sectionLabel")}
          </span>
          <h3 className="font-playfair mt-4 text-4xl font-medium leading-tight text-black sm:text-5xl max-sm:text-3xl">
            {t("didYouKnow")}
          </h3>
          <div className="mt-6 h-px w-12 bg-black/20" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="overflow-hidden rounded-2xl border border-green-900/10 shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:flex-row">
              <Image
                src="/healthy-section/section-1.png"
                alt=""
                width={128}
                height={192}
                loading="lazy"
                decoding="async"
                sizes="128px"
                quality={70}
                className="w-full h-48 object-cover"
              />
              <p className="font-nunito p-6 leading-relaxed text-green-950/80">{t("fact1")}</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-green-900/10 shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:flex-row">
              <Image
                src="/healthy-section/section-2.png"
                alt=""
                width={128}
                height={192}
                loading="lazy"
                decoding="async"
                sizes="128px"
                quality={70}
                className="w-full h-48 object-cover"
              />
              <p className="font-nunito p-6 leading-relaxed text-green-950/80">{t("fact2")}</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-green-900/10 shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:flex-row">
              <Image
                src="/healthy-section/section-3.png"
                alt=""
                width={128}
                height={192}
                loading="lazy"
                decoding="async"
                sizes="128px"
                quality={70}
                className="w-full h-48 object-cover"
              />
              <p className="font-nunito p-6 leading-relaxed text-green-950/80">{t("fact3")}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
