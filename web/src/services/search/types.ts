export type SearchCategory = "navigation" | "crm" | "brain" | "projects" | "automations";

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  category: SearchCategory;
  href: string;
}
