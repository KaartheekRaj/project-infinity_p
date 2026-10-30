export type MemoryScope = "her_life" | "my_life" | "relationship" | "future" | "general";
export type MemoryVisibility = "private" | "shared";
export type DatePrecision = "day" | "month" | "year" | "approx" | "age" | "unknown";

export type MemoryPerson = {
  id: string;
  fullName: string;
  preferredName?: string;
  visibility: "shared" | "vault";
  relationType?: string;
  personKind?: "person" | "pet" | "custom";
  bio?: string;
};

export type PersonRelationship = {
  id: string;
  fromPersonId: string;
  toPersonId: string;
  relationType: string;
  sinceDate?: string;
};

export type MemoryPlace = {
  id: string;
  label: string;
  lat?: number;
  lng?: number;
  precision?: "city" | "exact";
};

export type MemoryTag = {
  id: string;
  slug: string;
  label: string;
  color?: string;
};

export type MemoryMedia = {
  id: string;
  kind: "image" | "video" | "audio";
  title: string;
  storagePath: string;
  caption?: string;
};

export type MemoryLink = {
  toMemoryId: string;
  linkType: "related" | "follows" | "same_event" | "photo_of" | "reply_to" | "celebrates";
};

export type MemoryDetail = {
  module: string;
  lifePhase?: string;
  milestoneKey?: string;
  letterKind?: string;
  triggerKey?: string;
  unlockAt?: string;
};

export type Memory = {
  id: string;
  typeKey: string;
  scope: MemoryScope;
  title: string;
  description: string;
  memoryDate: string;
  datePrecision: DatePrecision;
  status: "draft" | "published" | "archived";
  visibility: MemoryVisibility;
  favorite: boolean;
  importance: number;
  emotion?: string;
  significance?: string;
  detail?: MemoryDetail;
  people: MemoryPerson[];
  places: MemoryPlace[];
  tags: MemoryTag[];
  media: MemoryMedia[];
  links: MemoryLink[];
};
