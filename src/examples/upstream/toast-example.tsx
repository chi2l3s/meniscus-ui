"use client"

import { glassContact } from "@/lib/glass-contact"
import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from "react"
import { Activity, AlarmClock, ArrowUpRight, Bell, Check, Music2, Pause, Play, SkipForward, TimerReset, type LucideIcon } from "lucide-react"
import {
  Example,
  ExampleWrapper,
} from "@/examples/layout"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export default function ToastExample() {
  return (
    <ExampleWrapper>
      <IslandActivities />
      <ToastSizes />
      <ToastBurst />
      <ToastBasic />
      <ToastWithAction />
      <ToastPromise />
    </ExampleWrapper>
  )
}

const activities: { key: string; label: string; hint: string; icon: LucideIcon; View: ComponentType<{ id: string }> }[] = [
  { key: "alarm", label: "Alarm", hint: "Ring and snooze", icon: AlarmClock, View: AlarmActivity },
  { key: "music", label: "Now playing", hint: "Playback state preview", icon: Music2, View: MusicActivity },
  { key: "timer", label: "Timer", hint: "A 20-second countdown", icon: TimerReset, View: TimerActivity },
  { key: "reminder", label: "Reminder", hint: "Complete and undo", icon: Bell, View: ReminderActivity },
  { key: "pulse", label: "Pulse", hint: "Simulated heart rate", icon: Activity, View: PulseActivity },
]

function IslandActivities() {
  const instance = useId()
  useEffect(() => () => {
    for (const { key } of activities) toast.close(`${instance}-${key}`)
  }, [instance])

  return <Example title="Live activities" containerClassName="island-examples">
    <div className="island-example-grid">
      {activities.map(({ key, label, hint, icon: Icon, View }) => {
        const id = `${instance}-${key}`
        return <button {...glassContact} type="button" key={key} className="island-example-button" data-activity={key} aria-label={label}
          onClick={() => toast.add({
            id,
            timeout: 0,
            title: <span className="island-activity-title" data-activity={key}><Icon aria-hidden />{label}</span>,
            description: <View id={id} />,
          })}>
          <span className="island-example-icon"><Icon size={19} aria-hidden /></span>
          <span className="island-example-copy"><strong>{label}</strong><span>{hint}</span></span>
          <ArrowUpRight className="island-example-arrow" size={15} aria-hidden />
        </button>
      })}
    </div>
  </Example>
}

function useCountdown(duration: number, autoStart = false) {
  const [remaining, setRemaining] = useState(autoStart ? duration : 0)
  const [end, setEnd] = useState<number | null>(() => autoStart ? Date.now() + duration * 1000 : null)
  const pausedFor = useRef(0)
  useEffect(() => {
    if (end === null) return
    const interval = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setRemaining(next)
      if (next === 0) setEnd(null)
    }, 100)
    return () => window.clearInterval(interval)
  }, [end])

  function start(milliseconds = duration * 1000) {
    setRemaining(Math.ceil(milliseconds / 1000))
    setEnd(Date.now() + milliseconds)
  }

  function pause() {
    if (end === null) return
    pausedFor.current = Math.max(0, end - Date.now())
    setRemaining(Math.ceil(pausedFor.current / 1000))
    setEnd(null)
  }

  return { remaining, running: end !== null, start, pause, resume: () => start(remaining ? pausedFor.current : undefined) }
}

function ActivityButton({ children, onClick, label }: { children: ReactNode; onClick: () => void; label?: string }) {
  return <Button type="button" size="xs" variant="ghost" className="island-activity-button" onClick={onClick} aria-label={label}>
    {children}
  </Button>
}

function AlarmActivity({ id }: { id: string }) {
  const alarm = useCountdown(5)
  return <span className="island-activity" data-activity="alarm">
    <span className="island-activity-readout"><strong>07:00</strong><span>{alarm.running ? `Snoozed · ${alarm.remaining}s` : "Ringing"}</span></span>
    <span className="island-activity-controls">
      {alarm.running
        ? <ActivityButton onClick={alarm.pause}>Ring now</ActivityButton>
        : <ActivityButton onClick={() => alarm.start()}>Snooze 5s</ActivityButton>}
      <ActivityButton onClick={() => toast.close(id)}>Stop alarm</ActivityButton>
    </span>
  </span>
}

const tracks = ["Blue Hour", "Low Tide", "Night Drive"]

function MusicActivity() {
  const [track, setTrack] = useState(0)
  const [playing, setPlaying] = useState(false)
  return <span className="island-activity" data-activity="music" data-playing={playing}>
    <span className="island-activity-readout"><strong>{tracks[track]}</strong><span>{playing ? "Playing" : "Paused"}</span></span>
    <span className="island-activity-controls">
      <span className="island-equalizer" aria-hidden="true">
        {[6, 13, 19, 11, 16].map((height, index) => <span key={height} style={{ height, animationDelay: `${index * -110}ms` }} />)}
      </span>
      <ActivityButton label={playing ? "Pause playback" : "Play track"} onClick={() => setPlaying(value => !value)}>
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      </ActivityButton>
      <ActivityButton label="Next track" onClick={() => setTrack(value => (value + 1) % tracks.length)}>
        <SkipForward aria-hidden />
      </ActivityButton>
    </span>
  </span>
}

function TimerActivity() {
  const duration = 20
  const timer = useCountdown(duration, true)
  return <span className="island-activity" data-activity="timer">
    <span className="island-activity-readout">
      <strong aria-live="off">00:{String(timer.remaining).padStart(2, "0")}</strong>
      <span>{timer.running ? "Counting down" : timer.remaining ? "Paused" : "Timer finished"}</span>
    </span>
    <span className="island-activity-progress" aria-hidden="true">
      <span style={{ scale: `${timer.remaining / duration} 1` }} />
    </span>
    <span className="island-activity-controls">
      <ActivityButton onClick={timer.running ? timer.pause : timer.resume}>
        {timer.running ? "Pause timer" : timer.remaining ? "Resume timer" : "Start again"}
      </ActivityButton>
      <ActivityButton label="Reset timer" onClick={() => timer.start()}><TimerReset aria-hidden /></ActivityButton>
    </span>
  </span>
}

function ReminderActivity() {
  const [done, setDone] = useState(false)
  return <span className="island-activity" data-activity="reminder">
    <span className="island-activity-readout">
      <strong>{done ? "Completed" : "Water the plants"}</strong><span>{done ? "Reminder checked off" : "Today · 6:00 PM"}</span>
    </span>
    <span className="island-activity-controls">
      <ActivityButton onClick={() => setDone(value => !value)}>{done ? "Undo" : <><Check aria-hidden />Mark done</>}</ActivityButton>
    </span>
  </span>
}

function PulseActivity() {
  const pulse = useCountdown(3)
  const [started, setStarted] = useState(false)
  return <span className="island-activity" data-activity="pulse" data-measuring={pulse.running}>
    <span className="island-activity-readout">
      <strong>{pulse.running ? "Measuring…" : started ? "72 BPM" : "Ready"}</strong>
      <span>{pulse.running ? `${pulse.remaining}s remaining` : started ? "Simulated resting pulse" : "Simulated reading"}</span>
    </span>
    <span className="island-activity-controls">
      <span className="island-pulse-indicator"><Activity size={17} aria-hidden /></span>
      {pulse.running ? <ActivityButton onClick={() => { pulse.pause(); setStarted(false) }}>Cancel</ActivityButton>
        : <ActivityButton onClick={() => { setStarted(true); pulse.start() }}>{started ? "Measure again" : "Measure pulse"}</ActivityButton>}
    </span>
  </span>
}

const sizes = {
  small: { title: "Saved" },
  medium: { title: "Changes synced", description: "Your latest changes are available on all devices." },
  large: {
    title: "Your workspace is ready",
    description: "The component registry, theme and last three projects have been restored. You can keep working while the remaining previews update in the background.",
  },
}

function ToastSizes() {
  const id = useId()
  useEffect(() => () => { toast.close(id) }, [id])

  function show(islandSize: keyof typeof sizes) {
    toast.add({ id, timeout: 0, data: { islandSize }, description: undefined, ...sizes[islandSize] })
  }

  return <Example title="Resize the same island">
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => show("small")}>Small</Button>
      <Button variant="outline" onClick={() => show("medium")}>Medium</Button>
      <Button variant="outline" onClick={() => show("large")}>Large</Button>
    </div>
  </Example>
}

function ToastBurst() {
  const batch = useId()
  const savedId = `${batch}-saved`
  const syncId = `${batch}-sync`
  const backupId = `${batch}-backup`
  useEffect(() => () => {
    toast.close(savedId)
    toast.close(syncId)
    toast.close(backupId)
  }, [savedId, syncId, backupId])

  function show() {
    toast.add({ id: savedId, title: "Changes saved", type: "success" })
    toast.add({ id: syncId, title: "Sync complete", description: "Your other devices are up to date.", type: "info" })
    toast.add({
      id: backupId,
      title: "Backup ready",
      description: "A new copy of your workspace is available.",
      type: "success",
      actionProps: { children: "Mark read", onClick: () => toast.close(backupId) },
    })
  }

  return <Example title="Grouped notifications">
    <Button variant="outline" className="w-fit" onClick={show}>Send three at once</Button>
  </Example>
}

function ToastBasic() {
  return (
    <Example title="Basic" className="items-center justify-center">
      <Button
        variant="outline"
        className="w-fit"
        onClick={() =>
          toast.add({
            title: "Event created",
            description: "Sunday, December 3 at 9:00 AM",
          })
        }
      >
        Show Toast
      </Button>
    </Example>
  )
}

function ToastWithAction() {
  function showToast() {
    const id = toast.add({
      title: "Event created",
      description: "You can undo this action.",
      actionProps: {
        children: "Undo",
        onClick() {
          toast.close(id)
          toast.add({
            description: "Event creation undone.",
          })
        },
      },
    })
  }

  return (
    <Example title="With Action" className="items-center justify-center">
      <Button variant="outline" className="w-fit" onClick={showToast}>
        Show Toast
      </Button>
    </Example>
  )
}

function ToastPromise() {
  function showToast() {
    toast.promise(
      new Promise<{ name: string }>((resolve) => {
        window.setTimeout(() => resolve({ name: "Event" }), 2000)
      }),
      {
        loading: "Creating event…",
        success: (data) => ({
          title: `${data.name} created`,
          description: "The event was added to your calendar.",
        }),
        error: "Could not create event.",
      }
    )
  }

  return (
    <Example title="Promise" className="items-center justify-center">
      <Button variant="outline" className="w-fit" onClick={showToast}>
        Create Event
      </Button>
    </Example>
  )
}
