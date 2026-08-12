import { BookOpen, FileText, ListChecks, FolderKanban, Building2, Cpu, BrainCircuit } from "lucide-react";
import type { KnowledgeCategory } from "@/types";

export const categoryMeta: Record<KnowledgeCategory, { label: string; icon: typeof BookOpen }> = {
  knowledge: { label: "Knowledge", icon: BookOpen },
  documents: { label: "Documents", icon: FileText },
  sops: { label: "SOPs", icon: ListChecks },
  projects: { label: "Projects", icon: FolderKanban },
  company_information: { label: "Company Information", icon: Building2 },
  technical_documentation: { label: "Technical Documentation", icon: Cpu },
  ai_memory: { label: "AI Memory", icon: BrainCircuit },
};

export const knowledgeCategories = Object.keys(categoryMeta) as KnowledgeCategory[];
