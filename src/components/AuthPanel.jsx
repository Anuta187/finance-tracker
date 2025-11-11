import { useState } from "react";

export default function AuthPanel({ onLogin, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "login") await onLogin(email, password);
      else await onRegister(email, password);
    } catch (e) {
      setErr("Ошибка: " + e.message.replace(/["{}]/g, ""));
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 bg-white rounded-2xl shadow p-6 space-y-4">
      <h1 className="text-2xl font-semibold text-center">Вход в аккаунт</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="text-sm text-slate-600">Email</label>
          <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="text-sm text-slate-600">Пароль</label>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6}/>
        </div>
        {err && <p className="text-rose-600 text-sm">{err}</p>}
        <button className="btn w-full" type="submit">
          {mode === "login" ? "Войти" : "Зарегистрироваться"}
        </button>
      </form>
      <div className="text-center text-sm text-slate-500">
        {mode === "login" ? (
          <>
            Нет аккаунта?{" "}
            <button className="text-indigo-600" onClick={() => setMode("register")}>Регистрация</button>
          </>
        ) : (
          <>
            Уже есть аккаунт?{" "}
            <button className="text-indigo-600" onClick={() => setMode("login")}>Войти</button>
          </>
        )}
      </div>
    </div>
  );
}
