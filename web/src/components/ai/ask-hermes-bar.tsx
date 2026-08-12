"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function AskHermesBar() {
  const [value, setValue] = useState("");
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/hermes?q=${encodeURIComponent(q)}` : "/hermes");
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-2 pl-4 shadow-lg shadow-black/20">
      <Sparkles className="size-4 shrink-0 text-accent" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask Hermes anything..."
        className="h-11 flex-1 border-none bg-transparent px-0 text-[15px] focus-visible:ring-0"
      />
      <Button type="submit" variant="primary" size="icon" aria-label="Ask Hermes" className="rounded-xl">
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}
