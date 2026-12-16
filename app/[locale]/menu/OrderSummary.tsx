"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { ShoppingBag } from "lucide-react"
import { getCart, cartLineKey, setCart, type CartItem } from "@/utils/cart"

export function OrderSummary() {
  const locale = useLocale()
  const t = useTranslations("cart")
  const [items, setItems] = useState<CartItem[]>([])
  useEffect(() => {
    const sync = () => setItems(getCart())
    sync()
    window.addEventListener("cart-changed", sync)
    return () => window.removeEventListener("cart-changed", sync)
  }, [])

  function adjust(key: string, delta: number) {
    const next = getCart().map((item) => (cartLineKey(item) === key ? { ...item, qty: item.qty + delta } : item))
    setCart(next.filter((item) => item.qty > 0))
    window.dispatchEvent(new Event("cart-changed"))
  }

  const total = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.qty, 0)
  const price = <bdi dir="ltr">AED {(total / 100).toFixed(2)}</bdi>
  const open = () => window.dispatchEvent(new Event("open-cart"))
  return (
    <>
      <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-auto rounded-2xl border border-green-900/10 bg-white p-5 shadow-sm xl:block">
        <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
          <ShoppingBag size={20} />
          {t("title")}
        </h2>
        {items.length === 0 ? (
          <p className="py-10 text-center">{t("empty")}</p>
        ) : (
          <>
            {items.map((item) => (
              <div key={cartLineKey(item)} className="border-t border-green-900/10 py-3">
                <strong>{item.name}</strong>
                <p className="text-sm">
                  {item.modifiers
                    ?.map((m) => (locale === "ar" ? m.optionNameAr || m.optionName : m.optionName))
                    .join(", ")}{" "}
                  {item.addonName} {item.note}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    className="size-8 rounded-full border"
                    aria-label={t("decrease")}
                    onClick={() => adjust(cartLineKey(item), -1)}
                  >
                    −
                  </button>
                  {item.qty}
                  <button
                    className="size-8 rounded-full border"
                    aria-label={t("increase")}
                    onClick={() => adjust(cartLineKey(item), 1)}
                  >
                    +
                  </button>
                  <bdi className="ms-auto" dir="ltr">
                    AED {(item.qty * item.price).toFixed(2)}
                  </bdi>
                </div>
              </div>
            ))}
            <p className="my-4 flex justify-between font-bold">
              {t("subtotal")} {price}
            </p>
            <button className="cc-action w-full" onClick={open}>
              {t("title")} →
            </button>
          </>
        )}
      </aside>
      {items.length > 0 && (
        <div className="fixed inset-x-4 bottom-4 z-30 xl:hidden">
          <button className="cc-action w-full shadow-xl" onClick={open}>
            <ShoppingBag size={18} />
            {t("title")} · {price}
          </button>
        </div>
      )}
    </>
  )
}
