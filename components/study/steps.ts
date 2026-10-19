import { Compass, BookOpenText, Network, Microscope, Layers, Trophy, type LucideIcon } from "lucide-react";

export type StepId = "overview" | "story" | "visual" | "deep" | "cards" | "quiz";

export interface StepInfo {
    id: StepId;
    label: string;
    blurb: string;
    minutes: number;
    icon: LucideIcon;
}

export const STEPS: StepInfo[] = [
    { id: "overview", label: "Overview", blurb: "The paper in 2 minutes", minutes: 2, icon: Compass },
    { id: "story", label: "Story mode", blurb: "The research as a story", minutes: 3, icon: BookOpenText },
    { id: "visual", label: "Visual map", blurb: "Concepts and how it works", minutes: 2, icon: Network },
    { id: "deep", label: "Deep dive", blurb: "Method, results, limits", minutes: 3, icon: Microscope },
    { id: "cards", label: "Flashcards", blurb: "Key terms to remember", minutes: 2, icon: Layers },
    { id: "quiz", label: "Quiz", blurb: "Test what you learned", minutes: 3, icon: Trophy },
];
