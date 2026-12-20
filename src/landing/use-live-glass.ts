import { useLayoutEffect, type RefObject } from "react"

export function useLiveGlass(root: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const page = root.current
    if (!page) return
    const surfaces = [...page.querySelectorAll<HTMLElement>("[data-landing-glass]")]
    const island = document.querySelector('[data-slot="toast-island"]')
    const reducedTransparency = matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)")
    const supportsGlass = /(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#meniscus)")
    const visibility = new Map<Element, number>()
    let live: HTMLElement | undefined

    const choose = () => {
      const usable = supportsGlass && !reducedTransparency.matches
      page.dataset.refraction = usable ? "svg" : "css"
      let score = 0
      let next: HTMLElement | undefined
      if (usable && island?.getAttribute("data-open") !== "true") {
        for (const surface of surfaces) {
          const ratio = visibility.get(surface) ?? 0
          if (ratio > score) { score = ratio; next = surface }
        }
      }
      if (live === next) return
      live?.removeAttribute("data-live")
      next?.setAttribute("data-live", "true")
      live = next
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visibility.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0)
      choose()
    }, { threshold: [0, .2, .45, .65, .85, 1] })
    surfaces.forEach(surface => observer.observe(surface))
    const toastObserver = new MutationObserver(choose)
    if (island) toastObserver.observe(island, { attributeFilter: ["data-open"] })
    reducedTransparency.addEventListener("change", choose)
    choose()
    return () => {
      observer.disconnect()
      toastObserver.disconnect()
      reducedTransparency.removeEventListener("change", choose)
      live?.removeAttribute("data-live")
    }
  }, [root])
}
