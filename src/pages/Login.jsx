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
    <main className="flex min-h-screen flex-col justify-center bg-neutral-950 px-6 py-10">
      <div className="mx-auto w-full max-w-sm">
        <p className="font-mono text-xs text-red-500">Aluno #10</p>
        <h1 className="mt-1 text-3xl font-extrabold leading-tight text-white">AutoVistoria 360</h1>
        <p className="mt-2 text-sm text-neutral-400">Registre o estado do veículo na retirada e na devolução, com foto e GPS.</p>

        <form onSubmit={enviar} className="mt-8 space-y-3 rounded-2xl bg-white p-5">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-neutral-100 p-1 text-sm font-bold">
            {['login', 'cadastro'].map((m) => (
              <button type="button" key={m} onClick={() => { setModo(m); setErro('') }}
                className={`rounded-md py-2 ${modo === m ? 'bg-neutral-900 text-white' : 'text-neutral-500'}`}>
                {m === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>
          <input className="input" type="email" required placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" type="password" required minLength={6} placeholder="Senha (mín. 6 caracteres)" value={senha} onChange={(e) => setSenha(e.target.value)} />
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          {info && <p className="text-sm text-emerald-700">{info}</p>}
          <button className="btn-red w-full" disabled={busy}>{busy ? 'Aguarde…' : modo === 'login' ? 'Entrar' : 'Criar conta'}</button>
        </form>
      </div>
    </main>
  )
}
