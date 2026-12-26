import type { SVGProps } from "react";

export type IconName =
  | "play" | "pause" | "stop" | "loop" | "upload" | "download"
  | "undo" | "redo" | "plus" | "trash" | "sliders" | "zoomIn" | "zoomOut"
  | "fit" | "close" | "chevron" | "warning" | "check" | "clipboard"
  | "image" | "text" | "qr" | "morse" | "headphones" | "bypass"
  | "lock" | "save" | "folder" | "reset" | "info" | "help" | "brush" | "eraser"
  | "flipH" | "flipV" | "mute" | "wave" | "camera" | "copy";

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18, ...rest }: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
    ...rest,
  };
  switch (name) {
    case "play":
      return <svg {...common}><path d="M8 5.5 18.5 12 8 18.5Z" fill="currentColor" stroke="none" /></svg>;
    case "pause":
      return <svg {...common}><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></svg>;
    case "stop":
      return <svg {...common}><rect x="6.5" y="6.5" width="11" height="11" rx="1.4" fill="currentColor" stroke="none" /></svg>;
    case "loop":
      return <svg {...common}><path d="M17 3.5 20 6.5 17 9.5" /><path d="M4 11V9a2.5 2.5 0 0 1 2.5-2.5H20" /><path d="M7 20.5 4 17.5 7 14.5" /><path d="M20 13v2a2.5 2.5 0 0 1-2.5 2.5H4" /></svg>;
    case "upload":
      return <svg {...common}><path d="M12 16V4" /><path d="m7.5 8.5 4.5-4.5 4.5 4.5" /><path d="M4 15.5v2.7A1.8 1.8 0 0 0 5.8 20h12.4a1.8 1.8 0 0 0 1.8-1.8v-2.7" /></svg>;
    case "download":
      return <svg {...common}><path d="M12 4v12" /><path d="m7.5 11.5 4.5 4.5 4.5-4.5" /><path d="M4 16.5v1.7A1.8 1.8 0 0 0 5.8 20h12.4a1.8 1.8 0 0 0 1.8-1.8v-1.7" /></svg>;
    case "undo":
      return <svg {...common}><path d="M8.5 5 4 9.5 8.5 14" /><path d="M4 9.5h10.2a5.3 5.3 0 0 1 0 10.6H10" /></svg>;
    case "redo":
      return <svg {...common}><path d="M15.5 5 20 9.5 15.5 14" /><path d="M20 9.5H9.8a5.3 5.3 0 0 0 0 10.6H14" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "trash":
      return <svg {...common}><path d="M4.5 7h15M9 7V4.8h6V7M6.5 7l.8 12.2h9.4L17.5 7M10 11v5M14 11v5" /></svg>;
    case "sliders":
      return <svg {...common}><path d="M4 7h6M14 7h6M4 17h10M18 17h2M10 4.5v5M14 14.5v5" /><circle cx="12" cy="7" r="2" /><circle cx="16" cy="17" r="2" /></svg>;
    case "zoomIn":
      return <svg {...common}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 4.5 4.5M10.5 7.5v6M7.5 10.5h6" /></svg>;
    case "zoomOut":
      return <svg {...common}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 4.5 4.5M7.5 10.5h6" /></svg>;
    case "fit":
      return <svg {...common}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>;
    case "reset":
      return <svg {...common}><path d="M4 9a8 8 0 1 1 .8 7.4" /><path d="M4 4v5h5" /></svg>;
    case "close":
      return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
    case "chevron":
      return <svg {...common}><path d="m7 9.5 5 5 5-5" /></svg>;
    case "warning":
      return <svg {...common}><path d="M12 4 21 19.5H3Z" /><path d="M12 9.5v4.7M12 17h.01" /></svg>;
    case "check":
      return <svg {...common}><path d="m5 12.5 4.3 4.3L19 6.8" /></svg>;
    case "clipboard":
      return <svg {...common}><rect x="5" y="4.5" width="14" height="16" rx="2" /><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 14h5" /></svg>;
    case "image":
      return <svg {...common}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m4 17 5-4.5 3.5 3 2.5-2 5 4" /></svg>;
    case "text":
      return <svg {...common}><path d="M5 6V4.5h14V6M12 4.5v15M8.5 19.5h7" /></svg>;
    case "qr":
      return <svg {...common}><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v3h-2zM14 18h3v2h-3zM19 19h1v1h-1z" /></svg>;
    case "morse":
      return <svg {...common}><circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none" /><path d="M9 12h7" /><circle cx="20" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="5" cy="6" r="1.2" fill="currentColor" stroke="none" /><path d="M9 6h9" /><path d="M9 18h3" /><circle cx="15.5" cy="18" r="1.2" fill="currentColor" stroke="none" /><circle cx="20" cy="18" r="1.2" fill="currentColor" stroke="none" /></svg>;
    case "headphones":
      return <svg {...common}><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" /><rect x="3.5" y="13" width="4" height="6.5" rx="1.5" /><rect x="16.5" y="13" width="4" height="6.5" rx="1.5" /></svg>;
    case "bypass":
      return <svg {...common}><path d="M4 12h3l2-5 3 10 2.5-7 1.5 2h4" /><path d="M4 20 20 4" /></svg>;
    case "lock":
      return <svg {...common}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" /></svg>;
    case "save":
      return <svg {...common}><path d="M5 4h11l3 3v13H5Z" /><path d="M8 4v5h7V4M8 20v-6h8v6" /></svg>;
    case "folder":
      return <svg {...common}><path d="M3.5 7.5V19h17V8.5h-8.2L10 5.8H3.5v1.7Z" /></svg>;
    case "info":
      return <svg {...common}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.5h.01" /></svg>;
    case "help":
      return <svg {...common}><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.2 2.4c-.8.3-.8 1.2-.8 1.8M12 16.6h.01" /></svg>;
    case "brush":
      return <svg {...common}><path d="M14.5 4.5 19.5 9.5 10 19H5v-5Z" /><path d="m12.5 6.5 5 5M5 19l4-1" /></svg>;
    case "eraser":
      return <svg {...common}><path d="m4 15 8.5-9a2 2 0 0 1 2.8 0l3.7 3.7a2 2 0 0 1 0 2.8L11 20H8l-4-4a.7.7 0 0 1 0-1Z" /><path d="m10 9.5 5.5 5.5M8 20h11" /></svg>;
    case "flipH":
      return <svg {...common}><path d="M12 3v18" strokeDasharray="2.5 2.5" /><path d="M9 7 4 12l5 5ZM15 7l5 5-5 5Z" /></svg>;
    case "flipV":
      return <svg {...common}><path d="M3 12h18" strokeDasharray="2.5 2.5" /><path d="M7 9 12 4l5 5ZM7 15l5 5 5-5Z" /></svg>;
    case "mute":
      return <svg {...common}><path d="M4 9.5h3l4-3.5v12l-4-3.5H4ZM15.5 9l5 6M20.5 9l-5 6" /></svg>;
    case "wave":
      return <svg {...common}><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" /></svg>;
    case "camera":
      return <svg {...common}><path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4Z" /><circle cx="12" cy="13.2" r="3.2" /></svg>;
    case "copy":
      return <svg {...common}><rect x="8" y="8" width="11" height="12" rx="1.8" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>;
    default:
      return null;
  }
}
