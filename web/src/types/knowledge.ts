import type { ID, ISODateString } from "./common";

export type KnowledgeCategory =
  | "knowledge"
  | "documents"
  | "sops"
  | "projects"
  | "company_information"
  | "technical_documentation"
  | "ai_memory";

export interface KnowledgeItem {
  id: ID;
  title: string;
  category: KnowledgeCategory;
  summary?: string;
  updatedAt: ISODateString;
  authorId?: ID;
}

/** Alias kept distinct from KnowledgeItem for future doc-store-specific fields (versions, file type, etc.). */
export interface CompanyDocument extends KnowledgeItem {
  fileType?: string;
}
