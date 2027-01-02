import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { DiversityTimeline } from "@/components/canis/DiversityTimeline";
import { Overlay } from "@/components/canis/Overlay";
import { RelationGraph } from "@/components/canis/RelationGraph";
import { TableAtlas } from "@/components/canis/TableAtlas";
import { useCanis } from "@/components/canis/store";

export function App() {
  return (
    <WebglBoundary>
      <CanisShell />
    </WebglBoundary>
  );
}

function CanisShell({ forcedFallback }: { forcedFallback?: string }) {
  const viewMode = useCanis((s) => s.viewMode);
  const [FieldView, setFieldView] = useState<ComponentType | null>(null);
  const [failed, setFailed] = useState<string | null>(forcedFallback ?? null);

  useEffect(() => {
    if (forcedFallback) {
      useCanis.getState().setViewMode("table");
      return;
    }
    let live = true;
    void import("@/components/canis/Field")
      .then((mod) => {
        if (live) setFieldView(() => mod.Field);
      })
      .catch((error: unknown) => {
        if (!live) return;
        const msg = error instanceof Error ? error.message : "WebGL";
        setFailed(msg);
        useCanis.getState().setViewMode("table");
      });
    return () => {
      live = false;
    };
  }, [forcedFallback]);

  const inspectIn3D = (index: number) => {
    const api = useCanis.getState();
    api.setViewMode("3d");
    api.select(index, true);
  };

  return (
    <main className="canis-app">
      {viewMode === "3d" && !failed ? (
        <div className="canis-stage" aria-hidden="true">
          {FieldView ? <FieldView /> : <p className="boot-msg">Preparo lo spazio 3D…</p>}
        </div>
      ) : viewMode === "graph" ? (
        <RelationGraph />
      ) : viewMode === "diversity" ? (
        <DiversityTimeline />
      ) : (
        <TableAtlas webglFailed={failed} onInspectIn3D={inspectIn3D} />
      )}
      <Overlay webglFailed={failed} />
    </main>
  );
}

class WebglBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message || "WebGL" };
  }

  render() {
    if (this.state.message) {
      return <CanisShell forcedFallback={this.state.message} />;
    }
    return this.props.children;
  }
}
