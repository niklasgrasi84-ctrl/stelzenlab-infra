import type { ID, ISODateString } from "./common";

export type ProjectStatus = "planning" | "active" | "exploration" | "paused" | "done";

export interface ProjectTask {
  id: ID;
  title: string;
  done: boolean;
  assigneeId?: ID;
  dueAt?: ISODateString;
}

export interface ProjectNote {
  id: ID;
  authorId: ID;
  body: string;
  createdAt: ISODateString;
}

export interface ProjectActivityItem {
  id: ID;
  label: string;
  createdAt: ISODateString;
}

export interface Project {
  id: ID;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerId: ID;
  tags?: string[];
  tasks: ProjectTask[];
  notes: ProjectNote[];
  activity: ProjectActivityItem[];
  relatedAutomationIds?: ID[];
  relatedCrmIds?: ID[];
  aiContext?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}
