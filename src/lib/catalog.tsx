import {
  Footprints,
  BookOpen,
  Coins,
  Brain,
  Moon,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";

export interface Category {
  id: string;
  name: string;
  Icon: LucideIcon;
  templates: string[];
}

// Replaces the prototype's emojis with a coherent, bundled icon set.
export const CATEGORIES: Category[] = [
  { id: "move", name: "Move", Icon: Footprints, templates: ["Walk 10 minutes", "Do 5 push-ups", "Stretch for 2 minutes"] },
  { id: "read", name: "Read", Icon: BookOpen, templates: ["Read one page", "Read for 10 minutes"] },
  { id: "save", name: "Save", Icon: Coins, templates: ["Set aside $1", "Log one expense"] },
  { id: "learn", name: "Learn", Icon: Brain, templates: ["Study for 10 minutes", "Review one flashcard set"] },
  { id: "rest", name: "Rest", Icon: Moon, templates: ["Lights out by 11pm", "No screens 30 min before bed"] },
  { id: "connect", name: "Connect", Icon: MessageCircle, templates: ["Message a friend", "Call someone I love"] },
];

export const CUES = [
  "after morning coffee",
  "right after I wake up",
  "on my lunch break",
  "before bed",
  "when I get home",
];

export const TITLE_SUGGESTIONS = [
  "Get stronger",
  "Read more",
  "Sleep better",
  "Save money",
  "Learn Spanish",
  "Call family",
];

export function categoryById(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
