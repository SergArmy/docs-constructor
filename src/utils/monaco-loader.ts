/**
 * Утилита для ленивой загрузки Monaco Editor
 * Используется для уменьшения начального размера бандла
 */

export async function loadMonaco() {
  const monaco = await import('monaco-editor/esm/vs/editor/editor.api.js');
  return monaco;
}

export type Monaco = Awaited<ReturnType<typeof loadMonaco>>;

