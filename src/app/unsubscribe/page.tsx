import { Suspense } from "react";
import UnsubscribeForm from "@/components/UnsubscribeForm";

// Opened from "Stop these emails" in a reminder. Public: no sign-in needed.
export default function Unsubscribe() {
  return (
    <Suspense>
      <UnsubscribeForm />
    </Suspense>
  );
}
