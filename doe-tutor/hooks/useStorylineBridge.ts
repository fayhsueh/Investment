"use client";

import { useEffect } from "react";

export interface StorylineContext {
  learnerName?: string;
  scenarioOverride?: string;
  slideLabel?: string;
}

export function useStorylineBridge(
  onContext: (ctx: StorylineContext) => void
) {
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.data?.source === "storyline-tutor-bridge") {
        onContext({
          learnerName: event.data.learnerName,
          scenarioOverride: event.data.scenarioId,
          slideLabel: event.data.slideLabel,
        });
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [onContext]);
}

export function notifyStorylineComplete() {
  if (typeof window !== "undefined" && window.parent !== window) {
    window.parent.postMessage(
      { source: "doe-tutor", event: "activity-complete" },
      "*"
    );
  }
}
