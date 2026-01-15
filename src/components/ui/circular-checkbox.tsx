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
                "flex items-center justify-center transition-all shrink-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500",
                "disabled:cursor-not-allowed disabled:opacity-50",
                checked
                    ? "bg-[#008CFF] border-[#008CFF] border-2"
                    : "bg-white dark:bg-[#282828] border-2 border-[#D1D5DB] dark:border-[#424242]",
                "hover:border-[#008CFF]",
                className
            )}
            style={{
                width: "20px",
                height: "20px",
                minWidth: "20px",
                minHeight: "20px",
                maxWidth: "20px",
                maxHeight: "20px",
                padding: 0,
                borderRadius: "6px",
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
