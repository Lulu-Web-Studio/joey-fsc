"use client"

import { useEffect } from "react"

const CHERRY_SCRIPT_ID = "_hw"
const CHERRY_SCRIPT_SRC = "https://files.withcherry.com/widgets/widget.js"
const CHERRY_FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&display=swap"
const CHERRY_SECTIONS = ["hero", "calculator", "howitworks", "faq"] as const

const CHERRY_CONFIG = {
  debug: false,
  variables: {
    slug: "facial-surgery-center",
    name: "Facial Surgery Center",
    images: [58],
    customLogo: "",
    defaultPurchaseAmount: 2000,
    customImage: "",
    imageCategory: "dental",
    language: "en",
  },
  styles: {
    primaryColor: "#005d64",
    secondaryColor: "#005d6410",
    fontFamily: "Montserrat",
    headerFontFamily: "Montserrat",
  },
}

type CherryQueue = ((...args: unknown[]) => void) & { q?: unknown[][] }

type CherryWindow = Window & {
  _hw?: CherryQueue
  _hw_widgets?: string[]
  _hw_shared_layout?: HTMLElement | null
} & Partial<Record<`loaded-${typeof CHERRY_SCRIPT_ID}`, boolean>>

export default function CherryWidget() {
  useEffect(() => {
    const existing = document.getElementById(CHERRY_SCRIPT_ID)
    // A script still loading means this is React's dev double-invoke; let it finish.
    if (existing && existing.dataset.loaded !== "true") return

    // widget.js keeps global state from a previous visit that stops it from
    // rendering again after client-side navigation, so clear it first.
    const w = window as CherryWindow
    existing?.remove()
    delete w[`loaded-${CHERRY_SCRIPT_ID}`]
    w._hw_widgets = []
    w._hw_shared_layout = null

    const hw: CherryQueue = (...args) => {
      ;(hw.q = hw.q || []).push(args)
    }
    w._hw = hw
    hw("init", CHERRY_CONFIG, [...CHERRY_SECTIONS])

    const script = document.createElement("script")
    script.id = CHERRY_SCRIPT_ID
    script.src = CHERRY_SCRIPT_SRC
    script.async = true
    script.onload = () => {
      script.dataset.loaded = "true"
    }
    document.body.appendChild(script)
  }, [])

  return (
    <>
      <link rel="stylesheet" href={CHERRY_FONT_HREF} precedence="default" />
      {CHERRY_SECTIONS.map((id) => (
        <div key={id} id={id} />
      ))}
    </>
  )
}
