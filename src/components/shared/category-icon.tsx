import {
  Briefcase,
  Compass,
  GraduationCap,
  HeartPulse,
  Home,
  Sparkles,
  Tag,
  Users,
  Wallet,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  sparkles: Sparkles,
  "heart-pulse": HeartPulse,
  users: Users,
  "graduation-cap": GraduationCap,
  briefcase: Briefcase,
  wallet: Wallet,
  compass: Compass,
  home: Home,
  tag: Tag,
};

export function CategoryIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Tag;
  return <Icon className={className} aria-hidden="true" />;
}
