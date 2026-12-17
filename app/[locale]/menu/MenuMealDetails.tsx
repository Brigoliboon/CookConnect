"use client"

import { useEffect, useId, useRef, useState } from "react"
import { X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import type { MenuItem } from "./MenuClient"

interface Props {
  showDetails: boolean
  item: MenuItem
  name: string
  description: string
  onAdd: (index: number) => void
  onClose: () => void
}

// Keep the menu picker independent of the employee barcode and sticker tools.
export default function MenuMealDetails({ item, name, description, showDetails, onAdd, onClose }: Props) {
  const t = useTranslations("meals")
  const format = useFormatter()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [index, setIndex] = useState(0)
  const serving = item.servings[index]
  const nutrition = serving?.nutrition
  function formatNutritionValue(value: number | null | undefined, unit: "g" | "mg" | "Cal") {
    if (value == null || !Number.isFinite(value) || value < 0) return null
    return format.number(Math.abs(value), { maximumFractionDigits: unit === "g" ? 1 : 0 })
  }

  const calories = formatNutritionValue(serving ? serving.calories : item.calories, "Cal")
  const price = serving?.price ?? item.price
  const nutrients = ([
    [t("proteinLabel"), nutrition?.protein_g, "g"],
    [t("carbsLabel"), nutrition?.carbs_g, "g"],
    [t("fatLabel"), nutrition?.fats_g, "g"],
    [t("fiberLabel"), nutrition?.fiber_g, "g"],
    [t("sugarLabel"), nutrition?.sugar_g, "g"],
    [t("sodiumLabel"), nutrition?.sodium_mg, "mg"],
  ] as const).flatMap(([label, value, unit]) => {
    const formatted = formatNutritionValue(value, unit)
    return formatted == null ? [] : [{ label, value: formatted, unit }]
  })

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    node.showModal()
    return () => {
      node.close()
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl bg-white text-[#143b2b] shadow-xl backdrop:bg-black/45"
    >
      <div className="font-nunito flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between gap-2 px-5 pt-4">
          <h2 id={titleId} className="text-xl font-extrabold">
            {name}
          </h2>
          <button
            type="button"
            aria-label={t("closeDetails")}
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-green-50 hover:bg-green-100"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto overscroll-contain p-5">
          {showDetails && description && <p className="text-sm leading-relaxed text-neutral-600">{description}</p>}
          {item.servings.length > 1 && (
            <fieldset className="space-y-2">
              <legend className="mb-2 font-bold">{t("servingAria")}</legend>
              {item.servings.map((option, i) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-green-900/15 p-3 text-sm font-bold has-checked:border-green-800 has-checked:bg-green-50"
                >
                  <input
                    type="radio"
                    className="accent-green-800"
                    name="serving"
                    checked={index === i}
                    onChange={() => setIndex(i)}
                  />
                  <span className="min-w-0 flex-1 break-words">
                    {option.name ?? t("servingFallback", { index: i + 1 })}
                  </span>
                  <bdi dir="ltr" className="whitespace-nowrap">
                    AED {(option.price ?? item.price).toFixed(2)}
                  </bdi>
                </label>
              ))}
            </fieldset>
          )}
          {showDetails && (calories != null || nutrients.length > 0) && (
            <section>
              <div className="mb-2 flex justify-between font-bold">
                <h3>{t("nutrition")}</h3>
                {calories != null && <span className="whitespace-nowrap">{t("calories", { value: calories })}</span>}
              </div>
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(max(6rem,30%),1fr))] gap-2 text-sm">
                {nutrients.map(({ label, value, unit }) => (
                  <div key={label} className="rounded-xl bg-neutral-50 p-2">
                    <dt className="text-xs text-neutral-600">{label}</dt>
                    <dd className="whitespace-nowrap font-bold">
                      <bdi dir="ltr">
                        {value} {unit}
                      </bdi>
                    </dd>
                  </div>
                ))}
              </dl>
              <a
                className="mt-3 block text-xs text-neutral-500 underline"
                href="https://www.fatsecret.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("nutritionSource")}
              </a>
            </section>
          )}
        </div>
        <div className="border-t border-green-900/10 p-4">
          <button type="button" className="cc-action w-full" onClick={() => onAdd(index)}>
            {t("add")} · <bdi dir="ltr">AED {price.toFixed(2)}</bdi>
          </button>
        </div>
      </div>
    </dialog>
  )
}
