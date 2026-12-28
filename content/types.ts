export type LabText = { name: string; caption: string; why: string; watch: string; prompt: string; warning?: string };
export type NoteText = { name: string; caption: string; title: string; points: readonly string[]; takeaway: string };
export type Course = { labs: readonly LabText[]; cards: readonly NoteText[] };
