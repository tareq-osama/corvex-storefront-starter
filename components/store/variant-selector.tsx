"use client"

import { useState, useCallback, useMemo } from "react"
import { cn } from "@/lib/utils"
import type { ProductVariant, ProductOptionDefinition } from "@/lib/types/store"

interface VariantSelectorProps {
  optionDefinitions: ProductOptionDefinition[]
  variants: ProductVariant[]
  selectedVariant: ProductVariant | null
  onSelectVariant: (variant: ProductVariant | null) => void
}

export function VariantSelector({
  optionDefinitions,
  variants,
  selectedVariant,
  onSelectVariant,
}: VariantSelectorProps) {
  // Track selected value for each option axis
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    if (selectedVariant?.options) {
      return { ...selectedVariant.options }
    }
    // Default to the first variant's options
    if (variants.length > 0 && variants[0].options) {
      return { ...variants[0].options }
    }
    return {}
  })

  // Find variant matching current selections
  const findMatchingVariant = useCallback(
    (options: Record<string, string>) => {
      return variants.find(v => {
        const vOptions = v.options || {}
        return optionDefinitions.every(
          def => vOptions[def.name] === options[def.name]
        )
      }) ?? null
    },
    [variants, optionDefinitions]
  )

  // Check if a specific option value is available given other selections
  const isValueAvailable = useCallback(
    (optionName: string, value: string) => {
      const testOptions = { ...selectedOptions, [optionName]: value }
      return variants.some(v => {
        const vOptions = v.options || {}
        return Object.entries(testOptions).every(
          ([key, val]) => vOptions[key] === val
        ) && v.is_active && (v.inventory_quantity === null || v.inventory_quantity > 0)
      })
    },
    [selectedOptions, variants]
  )

  const handleOptionSelect = useCallback(
    (optionName: string, value: string) => {
      const newOptions = { ...selectedOptions, [optionName]: value }
      setSelectedOptions(newOptions)
      const variant = findMatchingVariant(newOptions)
      onSelectVariant(variant)
    },
    [selectedOptions, findMatchingVariant, onSelectVariant]
  )

  // Stock info for selected variant
  const stockInfo = useMemo(() => {
    if (!selectedVariant) return null
    if (selectedVariant.inventory_quantity === null) return null
    if (selectedVariant.inventory_quantity <= 0) return { text: "غير متوفر حاليًا", color: "text-destructive" }
    if (selectedVariant.inventory_quantity <= 5) return { text: `تبقّى ${selectedVariant.inventory_quantity} فقط`, color: "text-tropical" }
    return { text: "متوفر", color: "text-mint" }
  }, [selectedVariant])

  if (optionDefinitions.length === 0) return null

  return (
    <div className="space-y-5">
      {optionDefinitions.map(def => (
        <div key={def.id}>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-graphite/50 mb-3 block">
            {def.name}
            {selectedOptions[def.name] && (
              <span className="font-medium text-graphite/70 ml-1.5 normal-case tracking-normal">
                — {selectedOptions[def.name]}
              </span>
            )}
          </label>
          <div className="flex flex-wrap gap-2">
            {def.values.map(value => {
              const isSelected = selectedOptions[def.name] === value
              const available = isValueAvailable(def.name, value)

              return (
                <button
                  key={value}
                  onClick={() => handleOptionSelect(def.name, value)}
                  disabled={!available}
                  className={cn(
                    "px-4 py-2 text-[13px] border rounded-full transition-all",
                    isSelected
                      ? "border-deep-teal bg-deep-teal text-mineral-white font-semibold"
                      : available
                        ? "border-graphite/[0.08] text-graphite hover:border-deep-teal/40"
                        : "border-graphite/[0.06] text-graphite/30 cursor-not-allowed line-through"
                  )}
                >
                  {value}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {stockInfo && (
        <p className={cn("text-[12px] font-medium", stockInfo.color)}>
          {stockInfo.text}
        </p>
      )}
    </div>
  )
}
