import type { UIStore } from "$lib/app";
import { apply_editor_width } from "$lib/shared/utils/apply_editor_width";

export function create_editor_width_reactor(ui_store: UIStore): () => void {
  return $effect.root(() => {
    // A theme can override the Layout setting. This is the only writer of
    // --editor-max-width.
    $effect(() => {
      const theme = ui_store.active_theme;
      const settings = ui_store.editor_settings;
      apply_editor_width(
        theme.editor_max_width_ch ?? settings.editor_max_width_ch,
        theme.text_file_layout === "inherit"
          ? settings.text_file_layout
          : theme.text_file_layout,
        settings.text_file_word_wrap,
      );
    });
  });
}
