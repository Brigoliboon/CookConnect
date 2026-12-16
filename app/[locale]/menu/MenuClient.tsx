"use client"

import { useState, useEffect, useCallback, useRef, useMemo, Suspense } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import useSWRInfinite from "swr/infinite"
import { motion } from "framer-motion"
import { Search, X, ArrowUp, ArrowUpDown } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"
import { Link, useRouter } from "@/i18n/navigation"
import { translateContent } from "@/constants/translations"
import { OrderSummary } from "./OrderSummary"
import { Nav } from "@/components/landing/Nav"
import { Footer } from "@/components/landing/Footer"
import { toDialogMeal } from "@/lib/meal-detail"
import type { MenuItem as DialogMeal } from "@/constants"
import { MenuCardsSkeleton, MenuMealCard, menuCardGridClass } from "./MenuMealCard"
import { decodeRecipeIds } from "@/utils/catalogShare"
import { fetchRecipeList, recipeListUrl, type RecipeListResponse } from "@/hooks/useRecipes"
import { getCart, setCart } from "@/utils/cart"
import type { MealServingOption } from "@/constants"
import { categories, catValues, subValues } from "./menu-categories"

const MealDetailDialog = dynamic(
  () => import("@/components/ui/MealDetailDialog").then((mod) => mod.MealDetailDialog),
  { ssr: false },
)

const PAGE_SIZE = 24

/** Checkout links (?ids=&checkout=) add to cart once per mount, even under StrictMode. */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const, delay: i * 0.08 },
  }),
}

export interface MenuItem {
  id: string
  name: string
  category: string
  description: string
  image: string
  price: number
  calories: number
  protein: number
  carbs: number
  fats: number
  has_addons: boolean
  has_modifiers: boolean
  servings: MealServingOption[]
}

const fallbackImages: Record<string, string> = {
  beef: "/placeholder/empty_plate.svg",
  chicken: "/placeholder/empty_plate.svg",
  seafood: "/placeholder/empty_plate.svg",
  salad: "/placeholder/empt_salad_bowl.png",
  wrap: "/placeholder/empty_plate.svg",
  breakfast: "/placeholder/empty_bowl.png",
  pasta: "/placeholder/empty_plate.svg",
  soup: "/placeholder/empty_bowl.png",
  pizza: "/placeholder/empty_plate.svg",
  burgers: "/placeholder/empty_plate.svg",
  drinks: "/drink_sample.svg",
  biryani: "/placeholder/empty_plate.svg",
  risotto: "/placeholder/empty_plate.svg",
  smoothie: "/drink_sample.svg",
  juice: "/drink_sample.svg",
  beverages: "/drink_sample.svg",
  desserts: "/drink_sample.svg",
  "rice-sides": "/placeholder/empty_plate.svg",
  platters: "/drink_sample.svg",
  vegetable: "/placeholder/empty_plate.svg",
}

function mapRecipe(r: Record<string, unknown>): MenuItem {
  const category = (r.category as string) ?? ""
  const servings = ((r.servings as Record<string, unknown>[]) ?? [])
    .filter((s) => (s.is_active as boolean) !== false)
    .map((s) => ({
      id: s.id as string,
      name: (s.name as string | null) ?? null,
      price: (s.price as number | null) ?? null,
      calories: (s.calories as number | null) ?? null,
      nutrition: (s.nutrition as MealServingOption["nutrition"]) ?? null,
      is_active: (s.is_active as boolean) ?? true,
    }))
  const first = servings[0]
  return {
    id: (r.id as string) ?? "",
    name: (r.name as string) ?? "",
    category,
    description: (r.description as string) ?? "",
    image: (r.image_path as string) ?? fallbackImages[category] ?? "/placeholder/empty_plate.svg",
    price: first?.price ?? 0,
    calories: first?.calories ?? 0,
    protein: first?.nutrition?.protein_g ?? 0,
    carbs: first?.nutrition?.carbs_g ?? 0,
    fats: first?.nutrition?.fats_g ?? 0,
    has_addons: (r.has_addons as boolean) ?? false,
    has_modifiers: (r.has_modifiers as boolean) ?? false,
    servings,
  }
}

const sortOptions = [
  { id: "default", labelKey: "default" },
  { id: "name", labelKey: "sortName" },
  { id: "name_desc", labelKey: "sortNameDesc" },
  { id: "calories", labelKey: "sortCalories" },
  { id: "calories_desc", labelKey: "sortCaloriesDesc" },
  { id: "price", labelKey: "sortPrice" },
  { id: "price_desc", labelKey: "sortPriceDesc" },
]

interface MenuClientProps {
  initialData?: RecipeListResponse
  idsParam?: string | null
  checkoutRequested?: boolean
  categoryPage?: { slug: string; title: string; items: MenuItem[]; emptyLabel: string }
}

export default function MenuClient(props: MenuClientProps) {
  return (
    <Suspense>
      <CatalogContent {...props} />
    </Suspense>
  )
}

function CatalogContent({
  initialData,
  idsParam = null,
  checkoutRequested = false,
  categoryPage,
}: MenuClientProps) {
  const router = useRouter()
  const t = useTranslations("catalog")
  const ft = useTranslations("featured")
  const locale = useLocale()
  const sharedIds = useMemo(() => decodeRecipeIds(idsParam), [idsParam])
  const sharedIdsKey = useMemo(() => [...sharedIds].sort().join(","), [sharedIds])
  const [showTop, setShowTop] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const [activeCategory, setActiveCategory] = useState(categoryPage?.slug ?? "all")
  const [activeSub, setActiveSub] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [sort, setSort] = useState("default")
  const [selected, setSelected] = useState<DialogMeal | null>(null)
  const [isSwitching, setIsSwitching] = useState(false)
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false)
  const sortDropdownRef = useRef<HTMLDivElement | null>(null)
  const categoryList = useRef<HTMLElement>(null)
  useEffect(() => {
    const scroller = categoryList.current
    const chip = scroller?.querySelector('button[aria-pressed="true"]')
    if (!chip || !scroller || scroller.scrollWidth <= scroller.clientWidth) return
    const bounds = chip.getBoundingClientRect()
    const container = scroller.getBoundingClientRect()
    scroller.scrollBy({ left: bounds.left + bounds.width / 2 - container.left - container.width / 2 })
  }, [activeCategory])

  const subCategoryRef = useRef<HTMLDivElement | null>(null)
  const checkoutHandledRef = useRef<string | null>(null)

  const activeCat = categories.find((c) => c.id === activeCategory)
  const copy = useTranslations("store")
  const [cardVariant, setCardVariant] = useState<"compact" | "list">("compact")

  const buildUrl = useCallback(
    (offset: number) => {
      const targetValue =
        sharedIds.length > 0
          ? undefined
          : activeCat?.subs
            ? (subValues[activeSub ?? ""] ?? activeCat.subs[0])
            : catValues[activeCategory]

      return recipeListUrl({
        ids: sharedIds.length > 0 ? sharedIdsKey : undefined,
        category: targetValue,
        search: search || undefined,
        sort: sort !== "default" ? sort : undefined,
        isActive: true,
        offset,
        limit: PAGE_SIZE,
      })
    },
    [activeCategory, activeSub, search, sort, activeCat, sharedIdsKey, sharedIds.length],
  )

  const getKey = useCallback(
    (index: number, previousPage: RecipeListResponse | null) => {
      if (categoryPage) return null
      if (idsParam && sharedIds.length === 0) return null
      if (previousPage && previousPage.data.length < PAGE_SIZE) return null
      return buildUrl(index * PAGE_SIZE)
    },
    [buildUrl, idsParam, sharedIds.length, categoryPage],
  )

  const fallbackMatchesQuery =
    search === "" && sort === "default" && (sharedIds.length > 0 || activeCategory === "all")

  const {
    data: pages,
    size,
    setSize,
    isLoading,
    isValidating,
  } = useSWRInfinite<RecipeListResponse>(getKey, fetchRecipeList, {
    fallbackData: fallbackMatchesQuery && initialData ? [initialData] : undefined,
    dedupingInterval: 30_000,
    revalidateFirstPage: false,
    revalidateOnFocus: false,
    parallel: false,
  })

  const menuItems = useMemo(() => {
    if (!categoryPage) {
      return (pages ?? [])
        .flatMap((page) => page.data)
        .map((recipe) => mapRecipe(recipe as unknown as Record<string, unknown>))
    }

    // Category pages already load every localized item for their ItemList schema.
    const terms = search.toLocaleLowerCase(locale).split(/\s+/).filter(Boolean)
    const matches = categoryPage.items.filter((item) => {
      if (activeSub && item.category !== subValues[activeSub]) return false
      const text = `${item.name} ${item.description} ${item.category}`.toLocaleLowerCase(locale)
      return terms.every((term) => text.includes(term))
    })
    if (sort === "default") return matches
    const direction = sort.endsWith("_desc") ? -1 : 1
    return matches.sort((a, b) => {
      if (sort.startsWith("name")) return direction * a.name.localeCompare(b.name, locale)
      const field = sort.startsWith("calories") ? "calories" : "price"
      return direction * (a[field] - b[field])
    })
  }, [pages, categoryPage, activeSub, search, sort, locale])
  const total = categoryPage ? menuItems.length : (pages?.[0]?.total ?? 0)
  const loading = isLoading && menuItems.length === 0
  const loadingMore = isValidating && size > 1
  const hasMore = menuItems.length < total

  useEffect(() => {
    if (!checkoutRequested || loading || loadingMore || menuItems.length === 0 || hasMore) return
    if (checkoutHandledRef.current === sharedIdsKey) return
    checkoutHandledRef.current = sharedIdsKey
    const cart = getCart()
    for (const item of menuItems) {
      const firstServing = item.servings[0]
      const servingName = firstServing?.name ?? null
      const name = translateContent(item.name, locale)
      const key = servingName ? `${name} (${servingName})` : name
      const existing = cart.find((entry) => entry.name === key)
      if (existing) {
        existing.qty += 1
      } else {
        cart.push({
          name: key,
          price: firstServing?.price ?? item.price,
          qty: 1,
          image: item.image,
          recipeId: item.id,
          basePrice: firstServing?.price ?? item.price,
        })
      }
    }
    setCart(cart)
    window.dispatchEvent(new Event("cart-changed"))
    window.dispatchEvent(new Event("open-cart"))
  }, [checkoutRequested, loading, loadingMore, hasMore, menuItems, sharedIdsKey, locale])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!sortDropdownOpen || !sortDropdownRef.current) return
      if (sortDropdownRef.current.contains(e.target as Node)) return
      setSortDropdownOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [sortDropdownOpen])

  useEffect(() => {
    if (!isSwitching || isValidating) return
    // Keep the skeleton through the key-change render until the new page is loading or settled.
    if (isLoading) return
    const timer = setTimeout(() => setIsSwitching(false), 0)
    return () => clearTimeout(timer)
  }, [isSwitching, isValidating, isLoading])

  useEffect(() => {
    if (!checkoutRequested || !hasMore || loading || loadingMore) return
    setSize((current) => current + 1)
  }, [checkoutRequested, hasMore, loading, loadingMore, setSize])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || loading) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry.isIntersecting || loadingMore || !hasMore) return
        setSize((current) => current + 1)
      },
      { rootMargin: "400px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loading, loadingMore, hasMore, setSize])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (searchInput === search) return
    setIsSwitching(!categoryPage)
    setSearch(searchInput)
  }

  function handleCategoryClick(catId: string) {
    if (catId === activeCategory) return
    if (categoryPage) {
      router.push(catId === "all" ? "/menu" : `/menu/${catId}`)
      return
    }
    const category = categories.find((item) => item.id === catId)
    setIsSwitching(true)
    setActiveCategory(catId)
    setActiveSub(category?.subs?.[0] ?? null)
  }

  function handleSubClick(sub: string | null) {
    if (sub === activeSub) return
    setIsSwitching(!categoryPage)
    setActiveSub(sub)
  }

  return (
    <>
      <Nav />

      <main id="catalog" className="min-h-screen bg-gradient-to-b from-white to-[#f7fbf6] pt-28 pb-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-playfair mb-3 text-4xl font-semibold text-[#103f2a] sm:text-5xl">
                {categoryPage?.title ?? (locale === "ar" ? "قائمة الأكل الصحي في عجمان" : "Healthy Food Menu in Ajman")}
              </h1>
              <p className="mb-4 text-lg">{t("subtitle")}</p>
              <p className="mb-8 text-sm font-semibold">
                {copy("options")} · {copy("location")}
              </p>
            </div>
            <Image
              src={activeCat?.image ?? "/menu-icons/meals.webp"}
              width={180}
              height={180}
              alt=""
              unoptimized
              className="me-10 hidden rounded-full drop-shadow-xl md:block"
            />
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[215px_minmax(0,1fr)_280px]">
            <aside ref={categoryList} className="sticky top-16 z-20 min-w-0 overflow-x-auto rounded-2xl border border-green-900/10 bg-white p-2 lg:top-24 lg:max-h-[calc(100dvh-7rem)]">
              <h2 className="hidden px-3 py-4 text-xs font-bold uppercase tracking-widest lg:block">
                {t("categories")}
              </h2>
              <div className="flex gap-2 lg:flex-col lg:gap-1">
                <button
                  aria-pressed={activeCategory === "all"}
                  className="rounded-full px-4 py-3 text-start font-bold aria-pressed:bg-green-800 aria-pressed:text-white"
                  onClick={() => handleCategoryClick("all")}
                >
                  {ft("cats.all")}
                </button>
                {categories.map((cat) => {
                  const label = ft(`cats.${cat.id}`)
                  const active = activeCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      aria-label={label}
                      aria-pressed={active}
                      className={`flex shrink-0 items-center gap-2 rounded-full p-2 transition-all duration-200 ${
                        active
                          ? "bg-green-50 font-semibold text-green-900"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                    >
                      <Image
                        src={cat.image}
                        alt={label}
                        width={48}
                        height={48}
                        unoptimized
                        loading="lazy"
                        className={`size-8 rounded-xl object-cover transition-transform duration-200 ${
                          active ? "scale-110" : "hover:scale-110"
                        }`}
                      />
                      <span className="font-nunito whitespace-nowrap text-sm font-bold">{label}</span>
                    </button>
                  )
                })}
              </div>
            </aside>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  custom={1}
                  className="min-w-0 basis-full md:flex-1"
                >
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={t("searchPlaceholder")}
                      aria-label={t("searchPlaceholder")}
                      className="w-full rounded-full border border-neutral-200 bg-white py-2.5 pl-10 pr-10 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-colors focus:border-brand-900 focus:ring-1 focus:ring-brand-900/20"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          if (searchInput || search) setIsSwitching(!categoryPage)
                          setSearchInput("")
                          setSearch("")
                        }}
                        aria-label={t("clearAll")}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </form>
                </motion.div>

                <div className="flex rounded-full border border-green-900/10 bg-white p-1">
                  {(["compact", "list"] as const).map((view) => (
                    <button
                      key={view}
                      aria-pressed={cardVariant === view}
                      onClick={() => setCardVariant(view)}
                      className="rounded-full px-4 py-2 text-sm font-bold aria-pressed:bg-[#10774b] aria-pressed:text-white"
                    >
                      {copy(view === "compact" ? "grid" : "list")}
                    </button>
                  ))}
                </div>
                <div>
                  <div ref={sortDropdownRef} className="relative inline-block">
                    <button
                      type="button"
                      onClick={() => setSortDropdownOpen((open) => !open)}
                      aria-haspopup="listbox"
                      aria-expanded={sortDropdownOpen}
                      className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-900 outline-none transition-colors hover:border-brand-900 focus:border-brand-900 focus:ring-1 focus:ring-brand-900/20"
                    >
                      <span className="font-nunito text-neutral-500">{t("sortBy")}</span>
                      <span className="font-nunito text-sm font-semibold text-neutral-900">
                        {t(sortOptions.find((option) => option.id === sort)?.labelKey ?? sort)}
                      </span>
                      <ArrowUpDown
                        size={15}
                        className={`text-neutral-400 transition-transform duration-200 ${sortDropdownOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {sortDropdownOpen && (
                      <div
                        role="listbox"
                        aria-label={t("sortBy")}
                        className="absolute end-0 z-20 mt-1.5 w-40 rounded-xl border border-neutral-200 bg-white py-1.5 shadow-lg"
                      >
                        {sortOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            role="option"
                            aria-selected={option.id === sort}
                            onClick={() => {
                              setIsSwitching(!categoryPage)
                              setSort(option.id)
                              setSortDropdownOpen(false)
                            }}
                            className={`flex w-full items-center px-3 py-1.5 text-start text-xs font-medium transition-colors ${
                              option.id === sort
                                ? "bg-brand-900/5 text-brand-900"
                                : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                            }`}
                          >
                            {t(option.labelKey)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <h2 className="font-playfair mb-4 text-2xl font-semibold">
                {activeCategory === "all" ? copy("explore") : ft(`cats.${activeCategory}`)}{" "}
                <small>({total})</small>
              </h2>
              {activeCat?.subs && activeCat.subs.length > 0 && (
                <div
                  ref={subCategoryRef}
                  className="no-scrollbar relative mb-4 min-w-0 snap-x snap-mandatory overflow-x-auto"
                >
                  <div className="flex min-w-fit gap-4 px-4 sm:px-6 lg:px-8">
                    {(categoryPage ? ["all", ...activeCat.subs] : activeCat.subs).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        data-sub={sub}
                        aria-pressed={(activeSub ?? "all") === sub}
                        onClick={() => {
                          handleSubClick(sub === "all" ? null : sub)
                          requestAnimationFrame(() => {
                            if (subCategoryRef.current) {
                              const btn = subCategoryRef.current.querySelector(`[data-sub="${sub}"]`)
                              if (btn) {
                                ;(btn as HTMLElement).scrollIntoView({
                                  behavior: "smooth",
                                  block: "nearest",
                                  inline: "center",
                                })
                              }
                            }
                          })
                        }}
                        className={`shrink-0 px-4 py-3 text-sm font-medium transition-colors duration-300 border-b-2 snap-center ${
                          (activeSub ?? "all") === sub
                            ? "border-brand-900 text-brand-900"
                            : "border-transparent text-neutral-500 hover:text-neutral-900"
                        } whitespace-nowrap`}
                      >
                        {sub === "all" ? ft("cats.all") : ft(`subs.${sub}`)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <motion.div initial={categoryPage ? false : "hidden"} animate="visible" variants={fadeUp} custom={2}>
                {loading || isSwitching ? (
                  <div aria-busy="true">
                    <MenuCardsSkeleton variant={cardVariant} />
                  </div>
                ) : menuItems.length > 0 ? (
                  <>
                    <div className={menuCardGridClass(cardVariant)}>
                      {menuItems.map((item) => (
                        <MenuMealCard
                          key={item.id}
                          item={item}
                          variant={cardVariant}
                          name={translateContent(item.name, locale)}
                          description={translateContent(item.description, locale)}
                          onClick={() =>
                            setSelected(
                              toDialogMeal({
                                ...item,
                                name: translateContent(item.name, locale),
                                description: translateContent(item.description, locale),
                              }),
                            )
                          }
                        />
                      ))}
                    </div>

                    <div ref={sentinelRef} className="flex h-16 items-center justify-center">
                      {loadingMore && (
                        <div className="size-6 animate-spin border-2 border-neutral-200 border-t-neutral-900" />
                      )}
                    </div>

                    <p className="mt-2 text-center text-[11px] text-neutral-400">
                      {menuItems.length} / {total}
                    </p>
                  </>
                ) : (
                  <div className="flex h-64 items-center justify-center border border-neutral-200 bg-neutral-50">
                    <p className="font-nunito text-sm text-neutral-500">
                      {categoryPage?.items.length === 0 ? categoryPage.emptyLabel : t("noResults")}
                    </p>
                  </div>
                )}
              </motion.div>
            </div>
            <OrderSummary />
          </div>
          <nav aria-label={locale === "ar" ? "فئات القائمة" : "Menu categories"} className="my-8">
            <ul className="flex flex-wrap gap-2">
              {[
                ["meals", "Meals", "الوجبات"],
                ["salad", "Salads", "سلطات"],
                ["rice-sides", "Rice & Sides", "أرز وأطباق جانبية"],
                ["platters", "Platters", "أطباق"],
                ["pasta", "Pasta", "باستا"],
                ["wraps", "Wraps", "راب"],
                ["pizza", "Pizza", "بيتزا"],
                ["burgers", "Burgers", "برجر وساندويتشات"],
                ["desserts", "Desserts", "كيك وحلويات"],
                ["drinks", "Drinks", "مشروبات"],
              ].map(([slug, en, ar]) => (
                <li key={slug}>
                  <Link
                    href={`/menu/${slug}`}
                    className="inline-flex rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-brand-900 hover:text-brand-900"
                  >
                    {locale === "ar" ? ar : en}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={locale === "ar" ? "العودة إلى الأعلى" : "Scroll to top"}
          className="fixed bottom-20 right-6 xl:bottom-6 z-40 flex size-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-900 shadow-lg transition-colors hover:bg-neutral-900 hover:text-white"
        >
          <ArrowUp size={18} />
        </button>
      )}

      {selected && <MealDetailDialog item={selected} onClose={() => setSelected(null)} />}

      <Footer />
    </>
  )
}
