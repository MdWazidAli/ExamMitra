import {
  BookOpen,
  Briefcase,
  GraduationCap,
  KeyRound,
  Ticket,
  Trophy,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  ticket: Ticket,
  trophy: Trophy,
  key: KeyRound,
  book: BookOpen,
  graduation: GraduationCap,
}

export function CategoryIcon({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const Icon = ICONS[name] ?? Briefcase
  return <Icon className={className} />
}
