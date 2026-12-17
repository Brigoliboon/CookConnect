"use client"

import { useState } from "react"
import { ArrowRight, ChevronDown } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { MenuMealCard } from "@/app/[locale]/menu/MenuMealCard"
import { categories, catValues, subValues } from "@/app/[locale]/menu/menu-categories"
import { recipeListUrl, useRecipes } from "@/hooks/useRecipes"
import { useShowcase } from "@/hooks/useShowcase"
import { Link } from "@/i18n/navigation"
import { toMenuItem } from "@/lib/menu-map"

const ROW_SIZE = 4

function CategoryFilter({
  label,
  options,
  value,
  onChange,
  secondary = false,
}: {
  label: string
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
  secondary?: boolean
}) {
  return (
    <>
      <div className="relative min-w-0 flex-1 lg:hidden">
        <select
          aria-label={label}
          className="min-h-11 w-full appearance-none truncate rounded-xl border border-green-900/15 bg-white ps-3 pe-9 text-sm font-bold"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          size={16}
          className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2"
        />
      </div>
      <div
        role="group"
        aria-label={label}
        className={`hidden flex-wrap items-center lg:flex ${secondary ? "gap-2" : "justify-between gap-x-4 border-b border-green-900/15"}`}
      >
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`cursor-pointer whitespace-nowrap font-bold transition-colors ${
              secondary
                ? "rounded-full bg-white px-4 py-2 text-sm hover:bg-green-100 aria-pressed:bg-[#10774b] aria-pressed:text-white"
                : "border-b-[3px] border-transparent py-3 text-sm text-[#52645c] hover:text-[#10774b] aria-pressed:border-[#10774b] aria-pressed:text-[#10774b]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </>
  )
}

export function FeaturedMeals() {
  const t = useTranslations("featured")
  const catalog = useTranslations("catalog")
  const locale = useLocale()
  const [category, setCategory] = useState("best")
  const [sub, setSub] = useState("")
  const [visible, setVisible] = useState(ROW_SIZE)

  // The hero uses the same SWR key. No category request is needed for the initial selection.
  const showcase = useShowcase()
  const picks = showcase.data?.data.flatMap(({ recipe }) => (recipe ? [recipe] : [])) ?? []
  const hasPicks = showcase.isLoading || picks.length > 0
  const selected = category === "best" && !hasPicks ? "meals" : category
  const subs = categories.find((item) => item.id === selected)?.subs
  const selectedSub = sub || subs?.[0]
  const filter = selectedSub ? subValues[selectedSub] : catValues[selected]
  const recipes = useRecipes(
    selected === "best" ? null : recipeListUrl({ category: filter, isActive: true, sort: "name" }),
  )
  const loading = selected === "best" ? showcase.isLoading : recipes.isLoading
  const items = selected === "best" ? picks : (recipes.data?.data ?? [])
  const options = categories.map(({ id }) => ({ id, label: t(`cats.${id}`) }))
  if (hasPicks) options.unshift({ id: "best", label: t("bestSellers") })

  return (
    <section
      id="meals"
      aria-labelledby="curated-plates"
      className="mx-auto mt-12 max-w-6xl rounded-3xl bg-[#f7fbf6] px-4 py-8 text-[#103f2a] sm:px-8 sm:py-10"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#10774b] rtl:tracking-normal">
        {t("eyebrow")}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <h2 id="curated-plates" className="font-playfair text-3xl font-semibold leading-tight sm:text-5xl">
          {t("title")}
        </h2>
        <Link
          href="/menu"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#10774b] hover:underline"
        >
          {t("viewMenu")} <ArrowRight aria-hidden size={16} className="rtl:rotate-180" />
        </Link>
      </div>
      <p className="mt-2 text-xs text-[#52645c] sm:text-sm">{t("disclaimer")}</p>

      <div className="my-5 flex gap-2 lg:flex-col lg:gap-4">
        <CategoryFilter
          label={catalog("categories")}
          options={options}
          value={selected}
          onChange={(id) => {
            setCategory(id)
            setSub("")
            setVisible(ROW_SIZE)
          }}
        />
        {subs && selectedSub && (
          <CategoryFilter
            secondary
            label={t("subcategory")}
            options={subs.map((id) => ({ id, label: t(`subs.${id}`) }))}
            value={selectedSub}
            onChange={(id) => {
              setSub(id)
              setVisible(ROW_SIZE)
            }}
          />
        )}
      </div>

      <div aria-busy={loading} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: ROW_SIZE }, (_, index) => (
            <div
              key={index}
              className="aspect-[4/5] rounded-2xl bg-green-950/5 motion-safe:animate-pulse lg:aspect-[9/10]"
            />
          ))
        ) : items.length ? (
          items.slice(0, visible).map((recipe) => {
            const item = toMenuItem(recipe, locale)
            return (
              <MenuMealCard
                key={item.id}
                item={item}
                variant="compact"
                name={item.name}
                description={item.description}
              />
            )
          })
        ) : (
          <p role="status" className="col-span-full py-10 text-center text-sm">
            {t("emptyState")}
          </p>
        )}
      </div>
      {visible < items.length && (
        <button
          type="button"
          className="mx-auto mt-5 flex min-h-11 items-center gap-1.5 font-bold text-[#10774b] hover:underline"
          onClick={() => setVisible((count) => count + ROW_SIZE)}
        >
          {t("showMore")} <ChevronDown aria-hidden size={16} />
        </button>
      )}
    </section>
  )
}
