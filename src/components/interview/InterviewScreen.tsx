"use client";

import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher, useScreenState } from "@/components/dev/StateSwitcher";
import { INTERVIEW_STATES, WORKSPACE_STATES, type InterviewState } from "@/data/interview";
import { Answers } from "./Answers";
import { MicCheck } from "./MicCheck";
import { Overview } from "./Overview";
import { Processing } from "./Processing";
import { Result } from "./Result";
import { Workspace } from "./Workspace";

/** /interview/[id] — one screen per Paper artboard (I01–I15), picked with ?state=. */
export function InterviewScreen() {
  const raw = useScreenState<InterviewState>("overview");
  const state: InterviewState = INTERVIEW_STATES.some((s) => s.value === raw) ? raw : "overview";

  let screen: React.ReactNode;
  if (state === "mic-check") screen = <MicCheck />;
  else if (WORKSPACE_STATES.includes(state)) screen = <Workspace key={state} initial={state} />;
  else
    screen = (
      <AppShell active="groups">
        {state === "overview" && <Overview />}
        {state === "locked" && <Overview locked />}
        {state === "processing" && <Processing />}
        {(state === "passed" || state === "try-again") && <Result key={state} kind={state} />}
        {state === "answers" && <Answers />}
      </AppShell>
    );

  return (
    <>
      {screen}
      <StateSwitcher states={INTERVIEW_STATES} />
    </>
  );
}
