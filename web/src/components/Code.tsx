// CodeMirror 6 editors with Go highlighting (Gno is Go-shaped), themed in
// ink, brass and oxblood.
import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { go } from "@codemirror/lang-go";
import { HighlightStyle, syntaxHighlighting, indentUnit, bracketMatching } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const style = HighlightStyle.define([
  { tag: t.keyword, color: "#e0a35a" },
  { tag: [t.string, t.special(t.string)], color: "#c9b27a" },
  { tag: t.comment, color: "#8a7a62", fontStyle: "italic" },
  { tag: [t.number, t.bool, t.null], color: "#d98a6a" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#f0e2c4" },
  { tag: t.typeName, color: "#b9c48a" },
  { tag: t.definition(t.variableName), color: "#f3d9a6" },
  { tag: t.operator, color: "#b08d57" },
]);

const theme = EditorView.theme(
  {
    "&": { backgroundColor: "#17120e", color: "#e8dcc2", fontSize: "13.5px", height: "100%" },
    ".cm-content": { fontFamily: "var(--mono)", caretColor: "#f3c77a" },
    ".cm-gutters": { backgroundColor: "#120e0b", color: "#6e5d48", border: "none" },
    ".cm-activeLine": { backgroundColor: "#221a13" },
    ".cm-activeLineGutter": { backgroundColor: "#221a13" },
    "&.cm-focused .cm-cursor": { borderLeftColor: "#f3c77a" },
    "&.cm-focused .cm-selectionBackground, ::selection": { backgroundColor: "#5e1a1d !important" },
    ".cm-scroller": { overflow: "auto" },
  },
  { dark: true },
);

interface Props {
  value: string;
  onChange?: (v: string) => void;
  readOnly?: boolean;
  label: string;
}

export function CodeEditor({ value, onChange, readOnly = false, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        highlightActiveLine(),
        bracketMatching(),
        indentUnit.of("\t"),
        go(),
        syntaxHighlighting(style),
        theme,
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorState.readOnly.of(readOnly),
        EditorView.contentAttributes.of({ "aria-label": label }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) change.current?.(u.state.doc.toString());
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current! });
    return () => view.current?.destroy();
    // The editor owns its document after creation; external resets go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, label]);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
    }
  }, [value]);

  return <div className="code-editor" ref={host} />;
}
