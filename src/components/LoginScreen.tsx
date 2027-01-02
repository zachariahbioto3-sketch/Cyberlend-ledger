import { useState } from "react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { login, register, getApiBaseUrl, setApiBaseUrl, ApiError } from "../utils/api"

interface LoginScreenProps {
  onSuccess: () => void
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [mode, setMode] = useState<"login" | "register" | "server">("login")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [serverUrl, setServerUrl] = useState(getApiBaseUrl())
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const handleSubmit = async () => {
    if (!username.trim() || !password) {
      setError("Enter a username and password")
      return
    }
    setError("")
    setBusy(true)
    try {
      if (mode === "register") {
        await register(username.trim(), password)
      } else {
        await login(username.trim(), password)
      }
      onSuccess()
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message)
      } else {
        setError("Could not reach the server. Check the server address and your connection.")
      }
    } finally {
      setBusy(false)
    }
  }

  const handleSaveServer = () => {
    setApiBaseUrl(serverUrl.trim())
    setMode("login")
    setError("")
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4" style={{ background: "var(--background)" }}>
      <div className="card-surface p-6 max-w-sm w-full flex flex-col gap-4">
        {mode === "server" ? (
          <>
            <div>
              <h3 className="font-heading text-base font-semibold text-[var(--text-primary)]">Server address</h3>
              <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                The address of your Cyberlend backend, e.g. http://192.168.1.20:5000
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-server-url">Server URL</Label>
              <Input
                id="login-server-url"
                autoFocus
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                placeholder="http://192.168.1.20:5000"
              />
            </div>
            <Button onClick={handleSaveServer}>Save</Button>
            <button className="text-xs text-center text-[var(--text-muted)] underline" onClick={() => setMode("login")}>
              Back
            </button>
          </>
        ) : (
          <>
            <div>
              <h3 className="font-heading text-base font-semibold text-[var(--text-primary)]">
                {mode === "register" ? "Create an account" : "Sign in"}
              </h3>
              <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">Cyberlend Ledger</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-username">Username</Label>
              <Input
                id="login-username"
                autoFocus
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError("") }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError("") }}
                onKeyDown={(e) => { if (e.key === "Enter") handleSubmit() }}
              />
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}

            <Button onClick={handleSubmit} disabled={busy}>
              {mode === "register" ? "Create account" : "Sign in"}
            </Button>

            <button
              className="text-xs text-center text-[var(--text-muted)] underline"
              onClick={() => { setMode(mode === "register" ? "login" : "register"); setError("") }}
            >
              {mode === "register" ? "Already have an account? Sign in" : "New lender? Create an account"}
            </button>
            <button className="text-xs text-center text-[var(--text-muted)] underline" onClick={() => setMode("server")}>
              Server: {getApiBaseUrl()}
            </button>
          </>
        )}
      </div>
    </div>
  )
}