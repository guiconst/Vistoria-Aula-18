import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase, BUCKET, TABELA } from '../lib/supabase'
import { tirarFoto, pegarLocalizacao, notificarLacre } from '../lib/native'

export default function Vistorias() {
  const { user, signOut } = useAuth()
  const [placa, setPlaca] = useState('')
  const [avaria, setAvaria] = useState('')
  const [foto, setFoto] = useState(null) // { dataUrl, blob, format }
  const [coords, setCoords] = useState(null)
  const [lista, setLista] = useState([])
  const [msg, setMsg] = useState(null) // { tipo: 'ok' | 'erro', texto }
  const [busy, setBusy] = useState(false)

  const carregar = useCallback(async () => {
    const { data, error } = await supabase.from(TABELA).select('*').order('criado_em', { ascending: false })
    if (error) setMsg({ tipo: 'erro', texto: error.message })
    else setLista(data)
  }, [])

  useEffect(() => { carregar() }, [carregar])

  async function acionarCamera() {
    try { setFoto(await tirarFoto()) }
    catch (e) { if (!String(e?.message).toLowerCase().includes('cancel')) setMsg({ tipo: 'erro', texto: 'Câmera: ' + e.message }) }
  }

  async function acionarGps() {
    try { setCoords(await pegarLocalizacao()); setMsg(null) }
    catch (e) { setMsg({ tipo: 'erro', texto: 'GPS: ' + e.message }) }
  }

  async function salvar(e) {
    e.preventDefault()
    if (!foto) return setMsg({ tipo: 'erro', texto: 'Capture a foto do veículo.' })
    if (!coords) return setMsg({ tipo: 'erro', texto: 'Capture a localização GPS.' })
    setBusy(true); setMsg(null)
    try {
      const ext = foto.format === 'jpeg' ? 'jpg' : foto.format
      const caminho = `${user.id}/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(caminho, foto.blob, { contentType: `image/${foto.format}` })
      if (upErr) throw upErr
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(caminho)

      const placaFmt = placa.trim().toUpperCase()
      const { error: dbErr } = await supabase.from(TABELA).insert({
        user_id: user.id,
        placa_veiculo: placaFmt,
        avaria_detectada: avaria.trim(),
        foto_url: pub.publicUrl,
        latitude: coords.latitude,
        longitude: coords.longitude,
      })
      if (dbErr) throw dbErr

      await notificarLacre(placaFmt)
      setMsg({ tipo: 'ok', texto: 'Vistoria lacrada e salva na nuvem.' })
      setPlaca(''); setAvaria(''); setFoto(null); setCoords(null)
      carregar()
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err.message })
    } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-neutral-950 pb-12">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/10 bg-neutral-950/90 px-4 py-3 backdrop-blur">
        <img src="/icon.svg" alt="" className="h-10 w-10 rounded-xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-extrabold leading-tight text-white">AutoVistoria<span className="text-red-500"> 360</span></h1>
          <p className="truncate text-[11px] text-neutral-400">{user.email}</p>
        </div>
        <button onClick={signOut} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-neutral-200">Sair</button>
      </header>

      <form onSubmit={salvar} className="card fade-in m-4 space-y-4">
        <h2 className="text-lg font-extrabold">Nova vistoria</h2>

        <div>
          <label className="label" htmlFor="placa">Placa do veículo</label>
          <input id="placa" className="input font-mono uppercase tracking-widest" required maxLength={8} placeholder="ABC1D23" value={placa} onChange={(e) => setPlaca(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="avaria">Avaria detectada</label>
          <textarea id="avaria" className="input" required rows={3} placeholder="Ex.: risco na porta direita" value={avaria} onChange={(e) => setAvaria(e.target.value)} />
        </div>

        <div>
          <span className="label">Foto</span>
          {foto
            ? <img src={foto.dataUrl} alt="Foto da vistoria" className="mb-2 max-h-64 w-full rounded-2xl object-cover" />
            : <div className="mb-2 flex h-36 items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 text-sm text-neutral-400">Nenhuma foto capturada</div>}
          <button type="button" className="btn-dark w-full" onClick={acionarCamera}>{foto ? 'Tirar outra foto' : 'Tirar foto do veículo'}</button>
        </div>

        <div>
          <span className="label">Localização</span>
          {coords && (
            <p className="mb-2 rounded-xl bg-neutral-100 px-3 py-2.5 font-mono text-xs text-neutral-700">
              Lat {coords.latitude.toFixed(6)} · Lng {coords.longitude.toFixed(6)}
            </p>
          )}
          <button type="button" className="btn-line w-full" onClick={acionarGps}>{coords ? 'Atualizar localização' : 'Capturar localização GPS'}</button>
        </div>

        {msg && <p className={`rounded-lg px-3 py-2 text-sm ${msg.tipo === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.texto}</p>}
        <button className="btn-red w-full" disabled={busy}>{busy ? 'Enviando…' : 'Lacrar e salvar vistoria'}</button>
      </form>

      <section className="px-4">
        <h2 className="mb-3 text-base font-extrabold text-white">Vistorias registradas <span className="text-red-500">({lista.length})</span></h2>
        {lista.length === 0 && <p className="rounded-2xl border border-white/10 p-4 text-sm text-neutral-400">Nenhuma vistoria ainda. Preencha o formulário acima para registrar a primeira.</p>}
        <ul className="space-y-4">
          {lista.map((v) => (
            <li key={v.id} className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/20">
              <div className="relative">
                <img src={v.foto_url} alt={`Veículo ${v.placa_veiculo}`} className="h-48 w-full object-cover" loading="lazy" />
                <span className="absolute left-3 top-3 rounded-lg bg-neutral-950/85 px-2.5 py-1 font-mono text-sm font-bold tracking-widest text-white">{v.placa_veiculo}</span>
                <span className="absolute right-3 top-3 rounded-lg bg-red-600 px-2 py-1 text-[11px] font-bold text-white">Lacrada</span>
              </div>
              <div className="space-y-1.5 p-4 text-sm">
                <p className="font-medium">{v.avaria_detectada}</p>
                <p className="font-mono text-xs text-neutral-500">{v.latitude.toFixed(5)}, {v.longitude.toFixed(5)}</p>
                <p className="text-xs text-neutral-400">{new Date(v.criado_em).toLocaleString('pt-BR')}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
