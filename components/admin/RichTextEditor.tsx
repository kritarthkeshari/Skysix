"use client";

import { useEffect, useRef } from "react";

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
  const editorRef = useRef<{
    root: HTMLElement;
    on: (event: string, handler: () => void) => void;
    off: (event: string, handler: () => void) => void;
  } | null>(null);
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
    let handleChange: (() => void) | null = null;

    import("quill").then(({ default: Quill }) => {
      const container = containerRef.current;
      if (cancelled || !container || editorRef.current) return;

      // Quill appends its toolbar to the container. Clear stale generated nodes
      // before creating the single instance owned by this component.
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

      editorRef.current = instance;
      instance.root.innerHTML = valueRef.current;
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
      if (editorRef.current && handleChange) editorRef.current.off("text-change", handleChange);
      editorRef.current = null;
      if (container) container.replaceChildren();
    };
  }, [minHeight, placeholder]);

  return <div ref={containerRef} className="admin-rich-text bg-white text-sm" />;
}
