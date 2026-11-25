import { MemoryView } from "@/components/memory-view";
import PrivatePage from "@/components/private-page";

export default function PeoplePage() {
  return <PrivatePage><MemoryView view="people" /></PrivatePage>;
}
