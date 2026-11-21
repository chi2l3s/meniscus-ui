"use client"

import { useEffect, useId } from "react"
import {
  Example,
  ExampleWrapper,
} from "@/examples/layout"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export default function ToastExample() {
  return (
    <ExampleWrapper>
      <ToastSizes />
      <ToastBurst />
      <ToastBasic />
      <ToastWithAction />
      <ToastPromise />
    </ExampleWrapper>
  )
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
