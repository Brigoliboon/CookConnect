"use client"

import { useEffect, useRef, useState } from "react"
import Image, { getImageProps } from "next/image"
import { Check, Info, Plus, Utensils } from "lucide-react"
import { useTranslations } from "next-intl"
import { imageVariant } from "@/lib/images"
import { flyMealToCart } from "@/components/landing/mealToCart"
import { useAddMealToCart } from "@/components/modifiers/ModifierPickerProvider"
import { useModifierPrefetch } from "@/hooks/useModifierPrefetch"
import type { MenuItem } from "./MenuClient"
import MenuMealDetails from "./MenuMealDetails"

export type MenuCardVariant = "list" | "compact"

export function menuCardGridClass(variant: MenuCardVariant) {
  return variant === "compact" ? "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4" : "flex flex-col gap-3"
}

const cardClass = "relative flex min-w-0 overflow-hidden rounded-2xl border border-[#e2e8e2] bg-white shadow-xs"
const gridPhoto = "aspect-[1.13] w-full sm:aspect-[1.34]"
const listPhoto = "w-24 min-h-24 shrink-0"

export function MenuCardsSkeleton({ variant }: { variant: MenuCardVariant }) {
  const compact = variant === "compact"
  return (
    <div className={menuCardGridClass(variant)} aria-hidden="true">
      {Array.from({ length: compact ? 9 : 6 }, (_, index) => (
        <div key={index} className={`${cardClass} motion-safe:animate-pulse ${compact ? "flex-col" : ""}`}>
          <div className={`bg-green-950/5 ${compact ? gridPhoto : listPhoto}`} />
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
            <div className="h-4 w-3/4 rounded bg-neutral-100" />
            <div className="h-4 w-16 rounded bg-neutral-100" />
            <div className="size-10 rounded-full bg-neutral-100" />
          </div>
        </div>
      ))}
    </div>
  )
}

function MealPhoto({ src, alt, compact }: { src: string; alt: string; compact: boolean }) {
  const [failed, setFailed] = useState(false)
  if (failed || !src || src.startsWith("/placeholder/") || src === "/drink_sample.svg") {
    return <Utensils aria-hidden className="size-10 text-green-900/40" />
  }

  // Use a real storage variant as the optimizer input. Fixed slots cap downloads at 2x.
  const photo = { src: imageVariant(src, 600), quality: 70 }
  const width = compact ? 192 : 96
  const mobile = compact && getImageProps({ ...photo, alt, width: 144, height: 144 }).props.srcSet
  return (
    <picture className="absolute inset-[4%] flex items-center justify-center">
      {mobile && <source media="(max-width: 430px)" srcSet={mobile} />}
      <Image
        {...photo}
        alt={alt}
        width={width}
        height={width}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full max-w-48 object-contain drop-shadow-md motion-safe:transition-transform motion-safe:group-hover:scale-105"
      />
    </picture>
  )
}

export function MenuMealCard({
  item,
  name,
  description,
  variant,
}: {
  item: MenuItem
  name: string
  description: string
  variant: MenuCardVariant
}) {
  const t = useTranslations("meals")
  const addMealToCart = useAddMealToCart()
  const { elementRef, prefetch } = useModifierPrefetch<HTMLElement>(item.id, item.has_modifiers)
  const addButton = useRef<HTMLButtonElement>(null)
  const [dialog, setDialog] = useState<"serving" | "details" | null>(null)
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const compact = variant === "compact"
  const multiple = item.servings.length > 1

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  async function add(index: number) {
    setDialog(null)
    const serving = item.servings[index]
    const addedOk = await addMealToCart({
      recipeId: item.id,
      name: serving ? `${name} (${serving.name ?? t("servingFallback", { index: index + 1 })})` : name,
      price: serving?.price ?? item.price,
      image: item.image,
      hasModifiers: item.has_modifiers,
      hasAddons: item.has_addons,
    })
    if (!addedOk || !addButton.current) return
    flyMealToCart(elementRef.current, addButton.current)
    setAdded(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1500)
  }

  return (
    <>
      <article
        ref={elementRef}
        onMouseEnter={prefetch}
        onTouchStart={prefetch}
        className={`${cardClass} group font-nunito hover:shadow-md ${compact ? "flex-col" : ""}`}
      >
        <div
          className={`relative grid place-items-center bg-radial-[at_32%_18%] from-[#fafbf6] to-[#ebf2e8] group-[&:nth-child(4n+2)]:to-[#f4eee3] group-[&:nth-child(4n+3)]:to-[#f4eee3] ${compact ? gridPhoto : listPhoto}`}
        >
          <MealPhoto key={item.image} src={item.image} alt={name} compact={compact} />
          <button
            type="button"
            aria-label={t("viewDetails", { name })}
            aria-haspopup="dialog"
            onClick={() => setDialog("details")}
            className="absolute end-0 top-0 z-10 grid size-10 cursor-pointer place-items-center rounded-full text-green-950 hover:text-green-700"
          >
            <Info aria-hidden className="size-6 rounded-full bg-white/95 p-0.5 shadow-sm" />
          </button>
        </div>
        <div
          className={`grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-1 gap-y-1 p-3 sm:p-4 ${compact ? "max-sm:grid-rows-[1fr_auto]" : ""}`}
        >
          <h3
            className={`text-[15px] font-extrabold leading-tight text-[#162e22] sm:text-lg rtl:leading-normal ${compact ? "max-sm:col-span-2 sm:self-end" : "self-end"}`}
          >
            <span className="[overflow-wrap:anywhere]">{name}</span>
          </h3>
          <bdi
            dir="ltr"
            className={`justify-self-start text-sm font-extrabold text-[#10774b] sm:text-base ${compact ? "max-sm:self-center" : ""}`}
          >
            <small className="font-bold">AED</small> {item.price.toFixed(2)}
          </bdi>
          {/* Stretch the add button over the article. Only the info control sits above it. */}
          <button
            ref={addButton}
            type="button"
            aria-label={multiple ? t("chooseServing", { name }) : t("addMeal", { name })}
            aria-haspopup={multiple || item.has_modifiers ? "dialog" : undefined}
            onClick={() => (multiple ? setDialog("serving") : add(0))}
            className={`col-start-2 grid size-11 cursor-pointer place-items-center self-center rounded-full bg-[#10774b] text-white after:absolute after:inset-0 hover:bg-green-950 focus-visible:after:ring-2 focus-visible:after:ring-inset motion-safe:active:[&>svg]:scale-90 ${compact ? "row-start-2 sm:row-span-2 sm:row-start-1" : "row-span-2 row-start-1"}`}
          >
            {added ? <Check aria-hidden size={21} /> : <Plus aria-hidden size={21} />}
            <span className="sr-only" role="status">
              {added ? t("added") : ""}
            </span>
          </button>
        </div>
      </article>
      {dialog && (
        <MenuMealDetails
          showDetails={dialog === "details"}
          item={item}
          name={name}
          description={description}
          onAdd={add}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  )
}
