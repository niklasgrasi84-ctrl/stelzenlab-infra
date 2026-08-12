import type { Metadata } from "next";
import { HermesChat } from "@/components/ai/hermes-chat";
import { getAIStatus } from "@/services/ai/ai.service";

export const metadata: Metadata = { title: "Hermes" };

export default async function HermesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [status, params] = await Promise.all([Promise.resolve(getAIStatus()), searchParams]);

  return <HermesChat status={status} initialQuery={params.q} />;
}
