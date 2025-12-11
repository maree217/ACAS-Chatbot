import { SidebarMeta } from "./types";

export const ACAS_COLORS = {
  DEEP_BLUE: '#003078',
  LIGHT_BLUE: '#1d70b8',
  GREEN: '#00703c',
  YELLOW: '#ffdd00',
  TEXT_DARK: '#0b0c0c',
  TEXT_LIGHT: '#ffffff',
  GREY_BG: '#f3f2f1',
  BORDER_GREY: '#b1b4b6',
};

export const INITIAL_SUGGESTIONS = [
  "What are the new day-one rights under the Employment Rights Bill?",
  "Can my employer fire me during probation?",
  "What is early conciliation?",
  "What are my rights on a zero-hours contract?"
];

export const INITIAL_META: SidebarMeta = {
  sources: [],
  confidence: 0
};

export const DISCLAIMER_TEXT = "This is an AI prototype. Information provided is for demonstration purposes and does not constitute legal advice.";
