"use client"

import { useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { ShoppingCart, Check, Flame, Beef, Wheat, Bubbles } from "lucide-react"
import { useTranslations } from "next-intl"
import { flyMealToCart } from "@/components/landing/mealToCart"
import { useAddMealToCart } from "@/components/modifiers/ModifierPickerProvider"
import { useModifierPrefetch } from "@/hooks/useModifierPrefetch"
import { imageVariant } from "@/lib/images"
import type { MealServingOption } from "@/constants"

const MotionImage = motion(Image)

export type { MealServingOption }

interface FeaturedMealProps {
  id?: string
  name: string
  image: string
  description: string
  price?: number
  calories?: number
  protein?: number
  carbs?: number
  fats?: number
  servings?: MealServingOption[]
  scale?: number
  width?: string
  className?: string
  eager?: boolean
  onClick?: () => void
  has_modifiers?: boolean
  has_addons?: boolean
}

export function MealCard({
  id,
  name,
  image,
  description,
  price,
  calories,
  protein = 0,
  carbs = 0,
  fats = 0,
  servings,
  scale = 1,
  width = "w-64 max-sm:w-56",
  className = "",
  eager = false,
  onClick,
  has_modifiers = false,
  has_addons = false,
}: FeaturedMealProps) {
  const t = useTranslations("meals")
  const shortDesc = description.length > 70 ? description.slice(0, 70) + "..." : description
  const [added, setAdded] = useState(false)
  const [servingIndex, setServingIndex] = useState(0)

  const activeServing = servings && servings.length > 0 ? servings[Math.min(servingIndex, servings.length - 1)] : null
  const displayPrice = activeServing?.price ?? price ?? 0
  const displayCalories = activeServing?.calories ?? calories ?? 0
  const displayProtein = activeServing?.nutrition?.protein_g ?? protein
  const displayCarbs = activeServing?.nutrition?.carbs_g ?? carbs
  const displayFats = activeServing?.nutrition?.fats_g ?? fats

  const addMealToCart = useAddMealToCart()
  const { elementRef, prefetch } = useModifierPrefetch<HTMLDivElement>(id, Boolean(has_modifiers) && Boolean(id))
  async function handleAdd(button: HTMLButtonElement) {
    const key = activeServing ? `${name} (${activeServing.name ?? t("servingFallback", { index: servingIndex + 1 })})` : name
    const addedOk = await addMealToCart({
      recipeId: id ?? "",
      name: key,
      price: displayPrice,
      image,
      hasModifiers: has_modifiers,
      hasAddons: has_addons,
    })
    if (!addedOk) return
    flyMealToCart(elementRef.current, button)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div
      ref={elementRef}
      style={{ scale }}
      onClick={onClick}
      onMouseEnter={prefetch}
      onTouchStart={prefetch}
      className={`relative shrink-0 h-full max-sm:snap-start ${width} ${className} ${onClick ? "cursor-pointer" : ""}`}
    >
      <div className="relative z-10 flex justify-center">
        <motion.div
                    transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative aspect-square w-2/3 overflow-hidden rounded-2xl"
        >
          <MotionImage
            src={imageVariant(image, 600)}
            alt={name}
            fill
            unoptimized
            sizes="(max-width: 640px) 192px, 288px"
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "low"}
            decoding="async"
            className="object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          />
        </motion.div>
      </div>

      <motion.div
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        className="group/detail -mt-16 rounded-2xl border border-green-900/10 bg-white px-5 pb-5 pt-16 shadow-sm"
      >
        <div className="flex justify-center mb-2">
          <p className="font-nunito truncate text-sm md:text-base font-bold text-green-950" title={name}>{name}</p>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="font-nunito flex items-center gap-1 text-xs text-green-950">
            <Flame size={16} className="text-orange-400" /> {displayCalories} Cal
          </p>
          <p className="font-nunito shrink-0 text-xs md:text-base font-semibold text-green-950"><bdi dir="ltr">AED {displayPrice.toFixed(2)}</bdi></p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] md:text-xs text-green-950">
          <span className="flex items-center gap-1.5">
            <Beef size={13} className="text-macro-protein" />
            {displayProtein.toFixed(1)}g
          </span>
          <span className="flex items-center gap-1.5">
            <Wheat size={13} className="text-macro-carbs" />
            {displayCarbs.toFixed(1)}g
          </span>
          <span className="flex items-center gap-1.5">
            <Bubbles size={13} className="text-macro-fat" />
            {displayFats.toFixed(1)}g
          </span>
        </div>

        {servings && servings.length > 1 && (
          <select aria-label={t("servingAria")} value={servingIndex}
            onClick={event => event.stopPropagation()}
            onChange={event => setServingIndex(Number(event.target.value))}
            className="mt-2 w-full rounded-lg border p-1 text-xs text-green-950">
            {servings.map((serving,index) => <option key={index} value={index}>{serving.name ?? t("servingFallback", {index: index+1})}</option>)}
          </select>
        )}
        <p className="font-nunito h-9 mt-2 text-xs leading-relaxed text-green-950 line-clamp-2">{shortDesc}</p>

        <div className="mt-3">
          <button
            onClick={(e) => { e.stopPropagation(); handleAdd(e.currentTarget) }}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold transition-all motion-safe:active:scale-95 ${
              added
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-800"
                : "bg-[#10774b] text-white hover:bg-green-900"
            }`}
          >
            {added ? (
              <>
                <Check size={14} />
                {t("added")}
              </>
            ) : (
              <>
                <ShoppingCart size={14} />
                {t("add")}
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
