"use client"

import { useMemo, useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"
import { Link } from "@/i18n/navigation"
import { translateContent } from "@/constants/translations"
import { PremiumGallery } from "@/components/landing/PremiumGallery"
import { recipeListUrl, useRecipes } from "@/hooks/useRecipes"
import { MealCard } from "@/components/landing/MealCard"
import { toDialogMeal } from "@/lib/meal-detail"
import type { MealServingOption, MenuItem as DialogMeal } from "@/constants"

const MealDetailDialog = dynamic(
  () => import("@/components/ui/MealDetailDialog").then((mod) => mod.MealDetailDialog),
  { ssr: false },
)

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const, delay: i * 0.12 },
  }),
}

interface MenuItem {
  id: string
  name: string
  category: string
  price: number
  calories: number
  protein: number
  carbs: number
  fats: number
  image: string
  description: string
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
    price: first?.price ?? 0,
    calories: first?.calories ?? 0,
    protein: first?.nutrition?.protein_g ?? 0,
    carbs: first?.nutrition?.carbs_g ?? 0,
    fats: first?.nutrition?.fats_g ?? 0,
    image: (r.image_path as string) ?? fallbackImages[category] ?? "/drink_sample.svg",
    description: (r.description as string) ?? "",
    has_addons: r.has_addons === true,
    has_modifiers: r.has_modifiers === true,
    servings,
  }
}

// Thumbnails come from public/menu-icons/ (see tools/optimize-category-icons.mjs)
// so a 32px nav icon never ships its 1-5MB source art.
const categories = [
  { id: "meals", image: "/menu-icons/meals.webp", subs: ["beef", "chicken", "seafood", "soup", "biryani", "risotto", "vegetable", "breakfast"] },
  { id: "salad", image: "/menu-icons/salad.webp" },
  { id: "rice-sides", image: "/menu-icons/rice-sides.webp" },
  { id: "platters", image: "/menu-icons/platters.webp" },
  { id: "pasta", image: "/menu-icons/pasta.webp" },
  { id: "wraps", image: "/menu-icons/wraps.webp" },
  { id: "pizza", image: "/menu-icons/pizza.webp" },
  { id: "burgers", image: "/menu-icons/burgers.webp" },
  { id: "desserts", image: "/menu-icons/desserts.webp" },
  { id: "drinks", image: "/menu-icons/drinks.webp", subs: ["smoothie", "juice", "beverages"] },
]

const subValues: Record<string, string> = {
  beef: "beef",
  chicken: "chicken",
  seafood: "seafood",
  soup: "soup",
  breakfast: "breakfast",
  biryani: "biryani",
  risotto: "risotto",
  vegetable: "vegetable",
  smoothie: "smoothie",
  juice: "juice",
  beverages: "beverages",
}

const catValues: Record<string, string> = {
  salad: "salad",
  "rice-sides": "rice-sides",
  platters: "platters",
  pasta: "pasta",
  wraps: "wrap",
  pizza: "pizza",
  burgers: "burgers",
  desserts: "desserts",
  drinks: "drinks",
}

function gallerySize(width: number) {
  if (width < 640) return 1
  if (width < 900) return 2
  if (width < 1152) return 3
  return 4
}

export function FeaturedMeals() {
  const t = useTranslations("featured")
  const locale = useLocale()
  const [activeCategory, setActiveCategory] = useState("meals")
  const [activeSub, setActiveSub] = useState("beef")
  const [selected, setSelected] = useState<DialogMeal | null>(null)
  const activeCat = categories.find((c) => c.id === activeCategory)
  const activeValue = activeCat?.subs ? (subValues[activeSub] ?? activeCat.subs[0]) : catValues[activeCategory]
  const recipeUrl = recipeListUrl({ category: activeValue, sort: "name" })
  const { data, isLoading } = useRecipes(recipeUrl)
  const filtered = useMemo(
    () => (data?.data ?? []).map((recipe) => mapRecipe(recipe as unknown as Record<string, unknown>)),
    [data],
  )

  return (
    <section id="meals" className="relative mx-auto mt-12 max-w-6xl overflow-hidden rounded-3xl bg-[#f7fbf6]">

      <div className="relative z-10 mx-auto flex flex-col justify-center px-8 py-10 max-sm:px-4">
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={0}
          className="font-nunito text-[11px] font-semibold uppercase tracking-[0.3em] text-green-950"
        >
          {t("eyebrow")}
        </motion.p>

        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={1}
          className="font-playfair mt-4 text-4xl font-medium leading-tight text-green-950 sm:text-5xl max-sm:text-3xl"
        >
          {t("title")}
        </motion.h2>

        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={2}
          className="font-nunito mt-3 text-sm font-light text-green-950 max-sm:text-xs"
        >
          {t("disclaimer")}
        </motion.p>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={3}
          className="mt-5 flex justify-end"
        >
          <Link
            href="/menu"
            className="font-nunito inline-flex items-center gap-2 border border-green-900/20 bg-white px-4 py-2 text-xs font-semibold text-green-950 transition-colors hover:bg-white hover:text-neutral-900"
          >
            {t("viewMenu")}
            <ArrowRight size={15} />
          </Link>
        </motion.div>

        {/* Gallery */}
        <PremiumGallery key={activeValue} getItemsPerPage={gallerySize} className="mt-5 w-full max-sm:mt-4" itemScale={1}>
          {isLoading ? (
            <div className="flex h-full w-full items-center justify-center">
              <div className="size-8 animate-spin rounded-full border-2 border-green-900/20 border-t-white" />
            </div>
          ) : filtered.length > 0 ? (
            filtered.map((item) => (
              <MealCard
                key={item.id}
                {...item}
                width="w-60 max-sm:w-56"
                scale={1}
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
            ))
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <p className="font-nunito text-sm text-green-950">{t("emptyState")}</p>
            </div>
          )}
        </PremiumGallery>

        {/* Category nav */}
        <div className="mt-10 flex flex-col items-center">
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeUp}
            className="font-nunito text-2xl font-medium leading-tight text-green-950 max-sm:text-xl"
          >
            {t("navHeading")}
          </motion.p>

          <div className="mt-4 flex flex-wrap justify-center gap-3 max-sm:w-full max-sm:flex-nowrap max-sm:justify-start max-sm:overflow-x-auto max-sm:gap-2 max-sm:px-4 max-sm:snap-x max-sm:snap-mandatory max-sm:pb-2">
            {categories.map((cat) => (
              <motion.button
                key={cat.id}
                onClick={() => {
                  if (cat.id === activeCategory) return
                  setActiveCategory(cat.id)
                  if (cat.subs?.length) setActiveSub(cat.subs[0])
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 backdrop-blur-sm transition-all max-sm:gap-1.5 max-sm:px-3 max-sm:py-1.5 max-sm:snap-center ${
                  activeCategory === cat.id
                    ? "border-green-900 bg-green-100 text-green-950"
                    : "border-green-900/20 bg-white text-green-950 hover:bg-green-100"
                }`}
              >
                <Image src={cat.image} alt={t(`cats.${cat.id}`)} width={32} height={32} unoptimized loading="lazy" decoding="async" className="size-8 rounded-full object-cover max-sm:size-6" />
                <span className="font-nunito text-sm font-semibold max-sm:text-xs">{t(`cats.${cat.id}`)}</span>
              </motion.button>
            ))}
          </div>

          <div
            className={`grid w-full transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
              activeCat?.subs ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-wrap justify-center gap-2 max-sm:w-full max-sm:flex-nowrap max-sm:justify-start max-sm:overflow-x-auto max-sm:px-4 max-sm:snap-x max-sm:snap-mandatory max-sm:pb-2">
                {activeCat?.subs?.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => {
                      if (sub === activeSub) return
                      setActiveSub(sub)
                    }}
                    className={`font-nunito shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors max-sm:snap-center ${
                      activeSub === sub
                        ? "border-green-900/20 bg-green-100 text-green-950"
                        : "border-green-900/20 bg-white/5 text-green-950 hover:bg-white/15 hover:text-green-950"
                    }`}
                  >
                    {t(`subs.${sub}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selected && <MealDetailDialog item={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
