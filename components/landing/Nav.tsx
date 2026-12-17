"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { Menu, X } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { CartButton } from "@/components/landing/CartButton"

const CartDialog = dynamic(() => import("@/components/landing/CartDialog").then((mod) => mod.CartDialog), {
  ssr: false,
})

function LangSwitch({
  compact = false,
  switching = false,
  onSwitch,
}: {
  compact?: boolean
  switching?: boolean
  onSwitch?: () => void
}) {
  const lang = useTranslations("lang")
  const locale = useLocale()
  const pathname = usePathname()
  const currentIndex = locale === "en" ? 0 : 1
  return (
    <div
      role="group"
      aria-label={lang("label")}
      className={`flex items-center gap-1 ${compact ? "" : "max-sm:hidden"}`}
    >
      <span className="font-nunito text-xs font-semibold text-green-950 max-sm:hidden">{lang("label")}</span>
      <div
        dir="ltr"
        className="relative overflow-hidden rounded-full border border-green-900/15 bg-green-50 backdrop-blur-sm"
      >
        <motion.div
          aria-hidden
          animate={{ x: currentIndex * 100 + "%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-white shadow-sm"
        />
        {(["EN", "AR"] as const).map((code, i) => {
          const target = i === 0 ? "en" : "ar"
          const active = currentIndex === i
          const className = `relative z-10 inline-block text-center text-[11px] font-bold tracking-wider transition-colors ${compact ? "w-10 py-2" : "w-11 py-1"}`
          const content = switching ? (
            <span className="mx-auto block size-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <span className={active ? "text-black" : "text-green-950"}>{code}</span>
          )
          return active ? (
            <span key={code} aria-current="true" className={className}>
              {content}
            </span>
          ) : (
            <Link key={code} href={pathname} locale={target} onClick={() => onSwitch?.()} className={className}>
              {content}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function Nav({ showShadowOnScroll = true }: { showShadowOnScroll?: boolean }) {
  const t = useTranslations("nav")
  const lang = useTranslations("lang")
  const copy = useTranslations("store")
  const cart = useTranslations("cart")
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [switchingLang, setSwitchingLang] = useState(false)
  const isMenuPage = pathname.includes("/menu")
  const scrollActive = scrolled || isMenuPage

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const openCart = () => setCartOpen(true)
    window.addEventListener("open-cart", openCart)
    return () => window.removeEventListener("open-cart", openCart)
  }, [])

  const orderAction = isMenuPage ? (
    <button
      type="button"
      className="cc-action"
      onClick={() => {
        setOpen(false)
        setCartOpen(true)
      }}
    >
      {cart("title")}
    </button>
  ) : (
    <Link className="cc-action" href="/menu" onClick={() => setOpen(false)}>
      {copy("orderOnline")}
    </Link>
  )

  const onHomePage = pathname === "/"
  const links = [
    { href: "/", label: copy("home") },
    { href: "/menu", label: t("menu") },
    { href: onHomePage ? "#subscription" : "/#subscription", label: copy("plans") },
    { href: onHomePage ? "#about" : "/#about", label: t("about") },
    { href: onHomePage ? "#contact" : "/#contact", label: t("contact") },
  ]

  return (
    <>
      <motion.nav
        initial={false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-green-950/10 bg-white px-3 py-3 text-[#103f2a] lg:px-10 ${scrollActive && showShadowOnScroll ? "shadow-sm" : ""}`}
      >
        <Link
          href="/"
          className="font-playfair flex items-center gap-2 text-lg font-bold tracking-tight sm:text-xl"
        >
          <Image
            src="/landingpage/badge.webp"
            width={44}
            height={44}
            className="size-10 rounded-full object-cover max-[350px]:size-8"
            alt=""
            unoptimized
          />
          <span className="max-[350px]:text-sm">CookConnect</span>
        </Link>

        <div className="hidden items-center gap-4 xl:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-nunito text-sm text-green-950 transition-colors hover:text-green-700"
            >
              {l.label}
            </Link>
          ))}
          <CartButton onOpen={() => setCartOpen(true)} />
          <LangSwitch switching={switchingLang} onSwitch={() => setSwitchingLang(true)} />

          <Link
            href="/login"
            className="font-nunito rounded-xl bg-white px-5 py-2 text-sm font-semibold text-black transition-all hover:bg-white/90"
          >
            {t("signIn")}
          </Link>
          {orderAction}
        </div>

        <div className="flex shrink-0 items-center gap-1 xl:hidden">
          <LangSwitch
            compact
            switching={switchingLang}
            onSwitch={() => {
              setSwitchingLang(true)
              setOpen(false)
            }}
          />
          <CartButton mobile onOpen={() => setCartOpen(true)} />
          <button
            onClick={() => setOpen(!open)}
            className="rounded-full p-1.5 text-green-950 transition-colors hover:text-green-700"
            aria-label={t("toggleMenu")}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full overflow-hidden bg-white shadow-lg backdrop-blur-md"
            >
              <div className="flex flex-col gap-1 px-6 py-4">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="font-nunito rounded-lg px-3 py-2 text-sm text-green-950 transition-colors hover:text-green-700"
                  >
                    {l.label}
                  </Link>
                ))}
                <div className="mt-2 flex flex-wrap items-center gap-3 px-3 py-2">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="font-nunito ml-auto rounded-xl bg-white px-4 py-1.5 text-xs font-semibold text-black transition-all hover:bg-white/90"
                  >
                    {t("signIn")}
                  </Link>
                  {orderAction}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <CartDialog open={cartOpen} onClose={() => setCartOpen(false)} />

      <AnimatePresence>
        {switchingLang && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="status"
            className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/10 bg-black/85 py-2.5 pl-4 pr-5 shadow-xl backdrop-blur-md"
          >
            <span className="size-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
            <span className="font-nunito text-sm font-medium text-white">{lang("switching")}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
