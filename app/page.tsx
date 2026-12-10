import { InboxDemo } from "@/components/triage/inbox-demo";
import { hasKey } from "@/lib/lab/gemini";
export const dynamic = "force-dynamic";

export default function Home() {
  return <InboxDemo liveEnabled={hasKey()} />;
}
