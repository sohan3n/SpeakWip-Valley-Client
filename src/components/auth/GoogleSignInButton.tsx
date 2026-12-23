"use client";

import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

const HAS_GOOGLE_CLIENT_ID = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

export function GoogleSignInButton({
  onSuccessUser,
}: {
  onSuccessUser: (user: AuthUser) => void;
}) {
  if (!HAS_GOOGLE_CLIENT_ID) {
    return (
      <div className="rounded-lg border border-dashed px-3 py-2 text-center text-xs text-muted-foreground">
        Google Sign-In activates once <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code>{" "}
        is configured.
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          try {
            if (!credentialResponse.credential) {
              toast.error("No Google token received.");
              return;
            }
            const data = await apiFetch<{
              success: boolean;
              message: string;
              user: AuthUser;
            }>("/api/auth/google", {
              method: "POST",
              body: JSON.stringify({
                idToken: credentialResponse.credential,
              }),
            });
            toast.success(data.message || "Signed in with Google!");
            onSuccessUser(data.user);
          } catch (error) {
            toast.error(
              error instanceof Error
                ? error.message
                : "Google sign-in failed."
            );
          }
        }}
        onError={() => toast.error("Google sign-in was cancelled or failed.")}
        theme="outline"
        size="large"
        width="320"
      />
    </div>
  );
}