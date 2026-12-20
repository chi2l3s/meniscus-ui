import * as React from "react"
import { ArrowUpRight, Bell, CircleX, Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { Field } from "./field"

const reminders = ["Water the plants", "Take a screen break"]

export function LandingToast() {
  const section = React.useRef<HTMLElement>(null)
  const scope = React.useId()
  const timerId = scope + "-timer"
  const active = React.useRef(new Set<string>())
  const clock = React.useRef(0)
  const [count, setCount] = React.useState(0)

  const dismiss = React.useCallback(() => {
    window.clearInterval(clock.current)
    for (const id of active.current) toast.close(id)
    active.current.clear()
    setCount(0)
  }, [])

  React.useEffect(() => {
    const element = section.current
    if (!element) return
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) dismiss()
    })
    visibility.observe(element)
    return () => {
      visibility.disconnect()
      dismiss()
    }
  }, [dismiss])

  function track(id: string) {
    active.current.add(id)
    setCount(active.current.size)
    return () => {
      active.current.delete(id)
      if (id === timerId) window.clearInterval(clock.current)
      setCount(active.current.size)
    }
  }

  function startTimer() {
    window.clearInterval(clock.current)
    const deadline = Date.now() + 10_000
    let seconds = 10
    const label = (value: number) => <span className="landing-timer-title">Timer 0:{String(value).padStart(2, "0")}</span>
    toast.add({ id: timerId, timeout: 0, title: label(seconds), data: { islandSize: "small" },
      type: undefined, description: undefined, actionProps: undefined, onClose: track(timerId) })
    clock.current = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      if (seconds === next) return
      seconds = next
      if (next) toast.update(timerId, { title: label(next) })
      else {
        window.clearInterval(clock.current)
        toast.update(timerId, { title: "Timer finished", type: "success",
          actionProps: { children: "Snooze", onClick: startTimer } })
      }
    }, 120)
  }

  function addReminder() {
    const index = reminders.findIndex((_, position) => !active.current.has(scope + "-reminder-" + position))
    if (index < 0) return
    const id = scope + "-reminder-" + index
    toast.add({ id, timeout: 0, title: reminders[index], description: "Reminder", type: "info",
      actionProps: { children: "Done", onClick: () => toast.close(id) }, onClose: track(id) })
  }

  return <section className="landing-section landing-toast" aria-labelledby="landing-toast-title" ref={section}>
    <div className="landing-section-copy">
      <h2 id="landing-toast-title">Several notifications, one surface.</h2>
      <p>Width and height change together. Close a row and the others slide into place.</p>
      <a href="#components/toast" className="landing-text-link">See Toast <ArrowUpRight size={17} /></a>
    </div>
    <div className="landing-toast-demo">
      <Field />
      <span className="landing-toast-status">{count ? `${count} active ${count === 1 ? "notification" : "notifications"}` : "The island opens below the navigation dock."}</span>
      <div className="landing-toast-actions">
        <Button data-toast-start onClick={startTimer}><Timer aria-hidden />Start 10 s timer</Button>
        <Button variant="outline" onClick={addReminder} disabled={count >= 3}><Bell aria-hidden />Add reminder</Button>
        <Button variant="ghost" onClick={dismiss} disabled={!count}><CircleX aria-hidden />Dismiss all</Button>
      </div>
    </div>
  </section>
}
