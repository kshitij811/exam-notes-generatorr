import React, { useState } from "react";
import { motion as Motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { auth, isFirebaseConfigured, provider } from "../utils/firebase";
import axios from "axios"
import { serverUrl } from "../config";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const getGoogleAuthErrorMessage = (error) => {
  const errorMessages = {
    "auth/unauthorized-domain": "Add this site's domain to Firebase Authentication > Settings > Authorized domains.",
    "auth/invalid-continue-uri": "Firebase rejected this app URL. Check Authentication > Settings > Authorized domains.",
    "auth/operation-not-allowed": "Enable Google under Firebase Authentication > Sign-in method.",
    "auth/invalid-api-key": "The Firebase API key is invalid. Check VITE_FIREBASE_API_KEY in client/.env.local.",
    "auth/network-request-failed": "Firebase could not be reached. Check your connection, firewall, or browser extensions.",
    "auth/popup-blocked": "Allow popups for localhost, then try Google sign-in again.",
    "auth/popup-closed-by-user": "The Google sign-in window was closed before sign-in completed."
  };

  return errorMessages[error.code] ?? `Google sign-in failed (${error.code ?? "unknown"}). Check the browser console for details.`;
};

function Auth() {
  const dispatch=useDispatch()
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [authError, setAuthError] = useState("")

  const handleGoogleAuth=async ()=>{
    if (!isFirebaseConfigured || isSigningIn) return

    setIsSigningIn(true)
    setAuthError("")
    try {
      const response = await signInWithPopup(auth, provider)
      const { displayName: name, email } = response.user
      const result = await axios.post(serverUrl + "/api/auth/google", { name, email }, {
        withCredentials: true
      })
      dispatch(setUserData(result.data))
    } catch (error) {
      if (error.code?.startsWith("auth/")) {
        console.error("Google sign-in failed:", error)
        setAuthError(getGoogleAuthErrorMessage(error))
      } else {
        console.error("Google sign-in succeeded, but app session creation failed:", error)
        setAuthError("Google verified your account, but the app could not create a session. Check that the local backend and database are running, then try again.")
      }
    } finally {
      setIsSigningIn(false)
    }
  }
  return (
    <div className="min-h-screen overflow-hidden bg-white text-black px-8">
      <Motion.header
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5 }}
        className="max-w-7xl mx-auto mt-8 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 px-8 py-6 shadow-[0_20px_45px_rgba(0,0,0,0.6)]"
      >
        <h1 className="text-2xl font-bold bg-linear-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
          ExamNotes AI
        </h1>
        <p className="text-sm text-gray-300 mt-1">
          AI-powered exam-oriented notes & revision
        </p>
      </Motion.header>

      <main className="max-w-7xl mx-auto py-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        {/* LEFT CONTENT */}
        <Motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight bg-gradient-to-br from-black/90 via-black/60 to-black/90 bg-clip-text text-transparent">
            Unlock Smart <br /> AI Notes
          </h1>

          <Motion.button
          onClick={handleGoogleAuth}
            disabled={!isFirebaseConfigured || isSigningIn}
            whileHover={{
              y: -10,
              rotateX: 8,
              rotateY: -8,
              scale: 1.07,
            }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="mt-10 px-10 py-3 rounded-xl
                flex items-center gap-3
                bg-gradient-to-br from-black/90 via-black/80 to-black/90 border border-white/10
                text-white font-semibold text-lg disabled:cursor-not-allowed disabled:opacity-50
                shadow-[0_25px_60px_rgba(0,0,0,0.7)]"
          >
            <FcGoogle size={22} />
            {!isFirebaseConfigured
              ? "Google sign-in unavailable"
              : isSigningIn
                ? "Waiting for Google..."
                : "Continue with Google"}
          </Motion.button>

          {authError && (
            <p role="alert" className="mt-3 max-w-xl text-sm text-red-700">
              {authError}
            </p>
          )}

          {!isFirebaseConfigured && (
            <p role="status" className="mt-3 text-sm text-gray-500">
              Set VITE_FIREBASE_API_KEY in client/.env.local and restart the
              development server to enable Google sign-in.
            </p>
          )}

          <p
            className=" mt-6 max-w-xl text-lg
                bg-gradient-to-br from-gray-700 via-gray-500/80 to-gray-700
                bg-clip-text text-transparent"
          >
            You get <span className="font-semibold">100 FREE credits</span> to
            create exam notes, project notes, charts, graphs and download clean
            PDFs - instantly using AI.
          </p>

          <p className="mt-4 text-sm text-gray-500">
            {" "}
            Start with 50 free credits • Upgrade anytime for more credits •
            Instant access
          </p>
        </Motion.div>

        {/* RIGHT CONTENT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <Feature
            icon="🎁"
            title="100 Free Credits"
            des="Start with 100 credits to generate notes without paying."
          />
          <Feature
            icon="📘"
            title="Exam Notes"
            des="High-yield, revision-ready
exam-oriented notes."
          />
          <Feature
            icon="📁"
            title="Project Notes"
            des="Well-structured documentation for
assignments and projects"
          />
          <Feature
            icon="📊"
            title="Charts & Graphs"
            des="Auto-generated diagrams, charts and
flow graphs."
          />
          <Feature
            icon="⬇️"
            title="Free PDF Download"
            des="Download clean, printable PDFs
instantly."
          />
        </div>
      </main>
    </div>
  );
}

function Feature({ icon, title, des }) {
  return (
    <Motion.div
      whileHover={{ y: -12, rotateX: 8, rotateY: -8, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
      className="relative rounded-2xl p-6
bg-gradient-to-br from-black/90 via-black/80 to-black/90
backdrop-blur-2xl
border border-white/10
shadow-[0_30px_80px_rgba(0,0,0,0.7)]
text-white"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div
        className=" absolute inset-0 rounded-2xl
bg-gradient-to-br from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity
pointer-events-none"
      />
      <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
        <div className="text-4xl mb-3">{icon}</div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className=" text-gray-300 text-sm leading-relaxed">{des}</p>
      </div>
    </Motion.div>
  );
}
export default Auth;
