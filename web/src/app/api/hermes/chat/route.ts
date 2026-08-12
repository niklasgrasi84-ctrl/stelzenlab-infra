import { NextRequest } from "next/server";
import type { AIMessage } from "@/types";
import { getAIProvider } from "@/services/ai/ai.service";

export const runtime = "nodejs";

/**
 * Streams Hermes' reply as plain text chunks. The client never talks to
 * HermesProvider/MockAIProvider directly — only to this route, which is
 * the one place that resolves the active AI provider (see
 * services/ai/ai.service.ts). Keeps HERMES_API_KEY server-side.
 */
export async function POST(req: NextRequest) {
  let messages: AIMessage[];
  try {
    const body = await req.json();
    messages = body.messages;
    if (!Array.isArray(messages)) throw new Error("invalid body");
  } catch {
    return new Response("Invalid request body", { status: 400 });
  }

  const provider = getAIProvider();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const chunk of provider.stream(messages)) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(err instanceof Error ? `\n\n[Hermes error: ${err.message}]` : "\n\n[Hermes error]")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
