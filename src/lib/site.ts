import { BrainCircuit, Code2, Cpu } from "lucide-react";

export const SKILL_GROUPS = [
  { key: "software", title: "Software Development", icon: Code2 },
  { key: "ai_ml", title: "AI and Machine Learning", icon: BrainCircuit },
  { key: "hardware", title: "Hardware and Electronics", icon: Cpu },
];

export const CATEGORY_LABEL: Record<string, string> = {
  software: "Software / Web",
  ai_ml: "AI and Machine Learning",
  hardware: "Hardware and Electronics",
  other: "Other",
};

export const STATUS_LABEL: Record<string, string> = {
  completed: "COMPLETED",
  in_progress: "IN PROGRESS",
  planned: "PLANNED",
};

export const TYPE_LABEL: Record<string, string> = {
  internship: "INTERNSHIP",
  job: "JOB",
  technical_role: "TECHNICAL ROLE",
  college_responsibility: "COLLEGE RESPONSIBILITY",
  leadership: "LEADERSHIP",
};

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

export function fmt(d: string | null) {
  if (!d) return "";
  const [y, m] = d.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y}`;
}

export function short(text: string | null, max: number) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

export function isPdf(url: string) {
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}
