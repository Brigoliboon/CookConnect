"use client"

import { useState } from "react"
import Image from "next/image"
import { Flame, ShoppingCart, Check } from "lucide-react"
import { useTranslations } from "next-intl"
import { useAddMealToCart } from "@/components/modifiers/ModifierPickerProvider"
import { useModifierPrefetch } from "@/hooks/useModifierPrefetch"
import { imageVariant } from "@/lib/images"

interface CategoryMealCardProps {
  id: string
  name: string
  image: string
  price?: number
  calories?: number
  onClick?: () => void
  has_modifiers?: boolean
  has_addons?: boolean
}

export function CategoryMealCard({ id, name, image, price = 0, calories = 0, onClick, has_modifiers = false, has_addons = false }: CategoryMealCardProps) {
  const t = useTranslations("meals")
  const addMealToCart = useAddMealToCart()
  const { elementRef, prefetch } = useModifierPrefetch<HTMLLIElement>(id, Boolean(has_modifiers))
  const [added, setAdded] = useState(false)

  async function handleAdd() {
    const addedOk = await addMealToCart({ recipeId: id, name, price, image, hasModifiers: has_modifiers, hasAddons: has_addons })
    if (!addedOk) return
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <li
      ref={elementRef}
      onClick={onClick}
      onMouseEnter={prefetch}
      onTouchStart={prefetch}
      className={`flex flex-col rounded-2xl border border-neutral-200 bg-white p-3 ${onClick ? "cursor-pointer transition-shadow hover:shadow-md" : ""}`}
    >
      <Image src={imageVariant(image, 600)} alt={name} width={600} height={600} unoptimized loading="lazy" className="aspect-square w-full object-cover" />
      <p className="font-nunito mt-2 text-sm font-semibold text-neutral-900 line-clamp-1" title={name}>
        {name}
      </p>
      <div className="mt-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 text-neutral-500">
          <Flame size={12} className="text-orange-400" />
          {calories} Cal
        </span>
        <span className="text-sm font-bold text-brand-900"><bdi dir="ltr">AED {price.toFixed(2)}</bdi></span>
      </div>
      <div className="mt-2 flex justify-end border-t border-neutral-100 pt-2">
        <button
          onClick={(e) => { e.stopPropagation(); handleAdd() }}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
            added
              ? "bg-emerald-50 text-emerald-600"
              : "border border-neutral-900/15 text-neutral-800 hover:bg-neutral-900 hover:text-white"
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
    </li>
  )
}
