import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { AncientCard } from "@/components/canis/AncientCard";
import { Overlay } from "@/components/canis/Overlay";


export function Home() {
  return (
    <WebglBoundary>
      <CanisApp />
    </WebglBoundary>
  );
}

function CanisApp() {
  const [View, setView] = useState<ComponentType | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void import("@/components/canis/Field")
      .then((mod) => {
        if (live) setView(() => mod.Field);
      })
      .catch((error: unknown) => {
        if (!live) return;
        setFailed(error instanceof Error ? error.message : "Impossibile aprire il campo");
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <main className="canis-app">
      <div className="canis-stage" aria-hidden="true">
        {failed ? <p className="boot-msg">{failed}</p> : View ? <View /> : <p className="boot-msg">Apro il campo…</p>}
      </div>
      <Overlay />
      <AncientCard />
    </main>
  );
}

class WebglBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message || "WebGL non disponibile" };
  }

  render() {
    if (this.state.message) {
      return (
        <main className="canis-app">
          <p className="boot-msg">{this.state.message}</p>
        </main>
      );
    }
    return this.props.children;
  }
}
