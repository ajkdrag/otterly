import type { TextFileLayout } from "$lib/shared/types/editor_settings";

export function apply_editor_width(
  width_ch: number,
  text_file_layout: TextFileLayout,
  text_file_word_wrap: boolean,
): void {
  if (typeof document === "undefined") return;

  const style = document.documentElement.style;
  style.setProperty(
    "--text-file-white-space",
    text_file_word_wrap ? "break-spaces" : "pre",
  );
  style.setProperty("--editor-max-width", `min(${String(width_ch)}ch, 90%)`);
  style.setProperty(
    "--text-file-max-width",
    text_file_layout === "centered" ? "var(--editor-max-width)" : "none",
  );
}
