"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface CircularCheckboxProps {
    id?: string
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
    className?: string
    disabled?: boolean
}

export const CircularCheckbox = React.forwardRef<
    HTMLButtonElement,
    CircularCheckboxProps
>(({ id, checked = false, onCheckedChange, className, disabled = false }, ref) => {
    return (
        <button
            ref={ref}
            id={id}
            type="button"
            role="checkbox"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => onCheckedChange?.(!checked)}
            className={cn(
                "border-2 flex items-center justify-center transition-all shrink-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500",
                "disabled:cursor-not-allowed disabled:opacity-50",
                checked
                    ? "bg-[#008CFF] border-[#008CFF]"
                    : "bg-white dark:bg-slate-800 border-[#D1D5DB]",
                "hover:border-[#008CFF]",
                className
            )}
            style={{
                width: "24px",
                height: "24px",
                minWidth: "24px",
                minHeight: "24px",
                maxWidth: "24px",
                maxHeight: "24px",
                padding: 0,
                borderRadius: "6px", // Inline style for square with rounded corners
            }}
        >
            {checked && (
                <Check
                    className="text-white"
                    style={{
                        width: "16px",
                        height: "16px",
                    }}
                    strokeWidth={3}
                />
            )}
        </button>
    )
})

CircularCheckbox.displayName = "CircularCheckbox"
