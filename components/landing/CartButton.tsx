"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ShoppingCart } from "lucide-react"
import { useTranslations } from "next-intl"
import { getCartCount } from "@/utils/cart"

interface CartButtonProps {
  mobile?: boolean
  onOpen: () => void
}

export function CartButton({ mobile = false, onOpen }: CartButtonProps) {
  const t = useTranslations("nav")
  const reducedMotion = useReducedMotion()
  const [count, setCount] = useState(0)

  useEffect(() => {
    const update = () => setCount(getCartCount())
    update()
    window.addEventListener("storage", update)
    window.addEventListener("cart-changed", update)
    return () => {
      window.removeEventListener("storage", update)
      window.removeEventListener("cart-changed", update)
    }
  }, [])

  const onClick = useCallback(() => {
    onOpen()
  }, [onOpen])

  return (
    <button
      data-cart-target="nav"
      onClick={onClick}
      className="relative rounded-full p-1.5 text-green-950 transition-colors hover:text-green-700"
      aria-label={t("openCart")}
    >
      <ShoppingCart size={mobile ? 17 : 17} />
      {count > 0 && (
        <motion.span
          key={count}
          initial={reducedMotion ? false : { scale: 0.5 }}
          animate={{ scale: 1 }}
          className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white"
        >
          {count}
        </motion.span>
      )}
    </button>
  )
}
