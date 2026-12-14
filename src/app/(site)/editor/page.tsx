"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Editor from "@/components/editor/Editor";
import { isWidgetType } from "@/widgets/registry";

function EditorRoute() {
  const sp = useSearchParams();
  const id = sp.get("id") || undefined;
  const tipo = sp.get("tipo");
  const type = isWidgetType(tipo) ? tipo : "raspa";
  return <Editor key={id || type} type={type} id={id} />;
}

export default function EditorPage() {
  return <Suspense fallback={null}><EditorRoute /></Suspense>;
}
