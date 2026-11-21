import { cn } from "cn"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      className={cn("size-4", className)}
      {...props}
    >
      {Array.from({ length: 12 }, (_, index) => (
        <path key={index} d="M12 2.75v4" transform={`rotate(${index * 30} 12 12)`} opacity={(index + 1) / 12}/>
      ))}
    </svg>
  )
}

export { Spinner }
