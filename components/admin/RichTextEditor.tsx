"use client";

import { useEffect, useRef } from "react";

const quillModulePromise = import("quill");

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something...",
  minHeight = "180px",
}: RichTextEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    let editor: {
      root: HTMLElement;
      on: (event: string, handler: () => void) => void;
      off: (event: string, handler: () => void) => void;
      getModule: (name: string) => unknown;
      clipboard: { dangerouslyPasteHTML: (html: string) => void };
    } | null = null;
    let handleChange: (() => void) | null = null;
    let toolbarEl: HTMLElement | null = null;

    quillModulePromise.then(({ default: Quill }) => {
      const container = containerRef.current;
      if (cancelled || !container) return;

      // Quill inserts the toolbar as a sibling before the container (in
      // container.parentNode), not as a child, so clearing the container
      // alone leaves stale toolbars behind on remount. Remove any leftovers
      // before creating the single instance owned by this component.
      container.parentElement?.querySelectorAll(":scope > .ql-toolbar").forEach((el) => el.remove());
      container.replaceChildren();

      const instance = new Quill(container, {
        theme: "snow",
        placeholder,
        modules: {
          toolbar: [
            [{ header: [2, 3, false] }],
            ["bold", "italic", "underline"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["blockquote", "link"],
            ["clean"],
          ],
        },
      });

      editor = instance;
      toolbarEl = (instance.getModule("toolbar") as { container: HTMLElement }).container;
      // Assigning root.innerHTML directly leaves Quill's internal Delta/Parchment
      // tree out of sync with the DOM, which breaks selection and editing.
      // Route initial content through the clipboard so Quill builds its model.
      instance.clipboard.dangerouslyPasteHTML(valueRef.current);
      instance.root.style.minHeight = minHeight;
      handleChange = () => {
        const html = instance.root.innerHTML;
        onChangeRef.current(html === "<p><br></p>" ? "" : html);
      };
      instance.on("text-change", handleChange);
    });

    const container = containerRef.current;
    return () => {
      cancelled = true;
      if (editor && handleChange) editor.off("text-change", handleChange);
      toolbarEl?.remove();
      if (container) container.replaceChildren();
    };
  }, [minHeight, placeholder]);

  return <div ref={containerRef} className="admin-rich-text bg-white text-sm" />;
}
