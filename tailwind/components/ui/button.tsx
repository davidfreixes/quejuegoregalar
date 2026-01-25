import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@tailwind/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold shadow-lg hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:-translate-y-0.5",
        destructive:
          "bg-red-500 text-white hover:bg-red-600 shadow-md hover:shadow-lg",
        outline:
          "border-2 border-slate-200 bg-white text-slate-700 shadow-sm hover:border-orange-500 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-50/50 hover:shadow-md hover:-translate-y-0.5",
        secondary:
          "bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-sm",
        ghost:
          "hover:bg-accent hover:text-accent-foreground",
        link: "text-orange-600 underline-offset-4 hover:underline hover:text-orange-700",
        orange: "bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold shadow-lg hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:-translate-y-0.5",
        gray: "bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-sm",
      },
      size: {
        default: "h-9 sm:h-10 px-3 sm:px-5 py-2 sm:py-2.5 gap-1.5 sm:gap-2 text-xs sm:text-sm [&_svg]:size-3 sm:[&_svg]:size-4",
        xs: "h-6 sm:h-7 px-2 sm:px-3 py-1 sm:py-1.5 gap-1 rounded-lg text-xs [&_svg]:size-3",
        sm: "h-8 sm:h-9 px-3 sm:px-4 py-1.5 sm:py-2 gap-1 sm:gap-1.5 rounded-lg text-xs sm:text-sm [&_svg]:size-3 sm:[&_svg]:size-4",
        lg: "h-12 sm:h-14 px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-5 gap-2 sm:gap-3 rounded-lg text-sm sm:text-base md:text-lg [&_svg]:size-4 sm:[&_svg]:size-5 md:[&_svg]:size-6",
        icon: "size-9 sm:size-10 [&_svg]:size-4 sm:[&_svg]:size-5",
        "icon-xs": "size-6 sm:size-7 rounded-lg [&_svg]:size-3",
        "icon-sm": "size-8 sm:size-9 [&_svg]:size-3 sm:[&_svg]:size-4",
        "icon-lg": "size-10 sm:size-12 [&_svg]:size-5 sm:[&_svg]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
