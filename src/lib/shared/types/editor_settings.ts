export type SettingsCategory =
  | "theme"
  | "layout"
  | "files"
  | "git"
  | "misc"
  | "vim"
  | "hotkeys";

export type HeadingFilenameDelimiter = "spaces" | "hyphens";

export type TextFileLayout = "full_width" | "centered";

export const TEXT_FILE_LAYOUTS = [
  { value: "full_width", label: "Full width" },
  { value: "centered", label: "Centered" },
] as const;

export type EditorSettings = {
  attachment_folder: string;
  store_attachments_with_note: boolean;
  show_hidden_files: boolean;
  autosave_enabled: boolean;
  autosave_delay_ms: number;
  git_autocommit_enabled: boolean;
  show_vault_dashboard_on_open: boolean;
  max_open_tabs: number;
  editor_max_width_ch: number;
  text_file_layout: TextFileLayout;
  text_file_word_wrap: boolean;
  editor_zoom: number;
  line_numbers_enabled: boolean;
  heading_filename_delimiter: HeadingFilenameDelimiter;
  vim_mode_enabled: boolean;
  // macOS only: while Vim mode is on, a held letter repeats instead of
  // opening the accent menu.
  vim_repeat_held_keys: boolean;
};

export const DEFAULT_EDITOR_SETTINGS: EditorSettings = {
  attachment_folder: ".assets",
  store_attachments_with_note: false,
  show_hidden_files: false,
  autosave_enabled: true,
  autosave_delay_ms: 2000,
  git_autocommit_enabled: false,
  show_vault_dashboard_on_open: true,
  max_open_tabs: 5,
  editor_max_width_ch: 85,
  text_file_layout: "full_width",
  text_file_word_wrap: false,
  editor_zoom: 1,
  line_numbers_enabled: false,
  heading_filename_delimiter: "spaces",
  vim_mode_enabled: false,
  vim_repeat_held_keys: true,
};

export const SETTINGS_KEY = "editor" as const;

export const GLOBAL_ONLY_SETTING_KEYS: readonly (keyof EditorSettings)[] = [
  "show_vault_dashboard_on_open",
  "git_autocommit_enabled",
  "autosave_enabled",
  "autosave_delay_ms",
  "editor_max_width_ch",
  "text_file_layout",
  "text_file_word_wrap",
  "editor_zoom",
  "line_numbers_enabled",
  "heading_filename_delimiter",
  "vim_mode_enabled",
  "vim_repeat_held_keys",
] as const;

const GLOBAL_ONLY_SET = new Set<string>(GLOBAL_ONLY_SETTING_KEYS);

export function omit_global_only_keys(
  record: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (!GLOBAL_ONLY_SET.has(key)) {
      result[key] = value;
    }
  }
  return result;
}

export async function apply_global_only_overrides(
  base: EditorSettings,
  get_setting: (key: string) => Promise<unknown>,
): Promise<EditorSettings> {
  const result = { ...base };
  for (const key of GLOBAL_ONLY_SETTING_KEYS) {
    const global_value = await get_setting(key);
    if (typeof global_value === typeof base[key]) {
      (result as Record<string, unknown>)[key] = global_value;
    }
  }
  return result;
}
