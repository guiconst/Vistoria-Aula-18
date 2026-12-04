import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, signIn, signUp } = useAuth()
  const [modo, setModo] = useState('login')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function enviar(e) {
    e.preventDefault()
    setErro(''); setInfo(''); setBusy(true)
    const fn = modo === 'login' ? signIn : signUp
    const { data, error } = await fn(email.trim(), senha)
    setBusy(false)
    if (error) return setErro(error.message)
    if (modo === 'cadastro' && !data.session) {
      setInfo('Conta criada. Confirme o e-mail enviado pelo Supabase e depois entre.')
      setModo('login')
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-neutral-950 px-6 py-10">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-red-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-red-800/20 blur-3xl" />

      <div className="fade-in relative mx-auto w-full max-w-sm">
        <img src="/icon.svg" alt="" className="h-20 w-20 rounded-[22px] shadow-2xl shadow-red-600/20 ring-1 ring-white/10" />
        <h1 className="mt-6 text-4xl font-extrabold leading-none tracking-tight text-white">AutoVistoria<span className="text-red-500"> 360</span></h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">Laudo fotográfico do veículo na retirada e na devolução, com foto, GPS e lacre digital.</p>

        <form onSubmit={enviar} className="card mt-8 space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1 text-sm font-bold">
            {['login', 'cadastro'].map((m) => (
              <button type="button" key={m} onClick={() => { setModo(m); setErro('') }}
                className={`rounded-lg py-2.5 transition ${modo === m ? 'bg-neutral-900 text-white shadow' : 'text-neutral-500'}`}>
                {m === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="email">E-mail</label>
            <input id="email" className="input" type="email" required placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="senha">Senha</label>
            <input id="senha" className="input" type="password" required minLength={6} placeholder="Mínimo de 6 caracteres" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
          {info && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{info}</p>}
          <button className="btn-red w-full" disabled={busy}>{busy ? 'Aguarde…' : modo === 'login' ? 'Entrar' : 'Criar conta'}</button>
        </form>
      </div>
    </main>
  )
}
