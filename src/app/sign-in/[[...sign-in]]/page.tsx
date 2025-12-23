import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <SignIn
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "shadow-xl border border-slate-200",
            headerTitle: "text-slate-900",
            headerSubtitle: "text-slate-600",
            socialButtonsBlockButton:
              "border-slate-200 hover:bg-slate-50 text-slate-700",
            formFieldInput:
              "border-slate-200 focus:border-slate-400 focus:ring-slate-400",
            formButtonPrimary:
              "bg-slate-900 hover:bg-slate-800 text-white",
            footerActionLink: "text-slate-600 hover:text-slate-900",
          },
        }}
      />
    </div>
  );
}
