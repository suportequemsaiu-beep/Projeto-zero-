import {
  IconCalendar,
  IconHabit,
  IconHome,
  IconMore,
  IconNote,
  IconPalette,
  IconTarget,
  IconTasks,
  IconUser,
  IconWallet,
} from "@/components/icons";
import type { NavIcon as NavIconName } from "./nav-config";

const MAP = {
  home: IconHome,
  calendar: IconCalendar,
  tasks: IconTasks,
  habit: IconHabit,
  target: IconTarget,
  note: IconNote,
  wallet: IconWallet,
  palette: IconPalette,
  user: IconUser,
  more: IconMore,
} as const;

export function NavIcon({ name }: { name: NavIconName }) {
  const Icon = MAP[name];
  return <Icon />;
}
