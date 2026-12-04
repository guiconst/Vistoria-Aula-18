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
    <div className="mx-auto min-h-screen max-w-lg pb-12">
      <header className="flex items-center justify-between bg-neutral-950 px-5 py-4 text-white">
        <div>
          <h1 className="text-lg font-extrabold">AutoVistoria 360</h1>
          <p className="font-mono text-[11px] text-neutral-400">{user.email}</p>
        </div>
        <button onClick={signOut} className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-bold">Sair</button>
      </header>

      <form onSubmit={salvar} className="m-4 space-y-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-extrabold">Nova vistoria</h2>
        <input className="input uppercase" required maxLength={8} placeholder="Placa (ex.: ABC1D23)" value={placa} onChange={(e) => setPlaca(e.target.value)} />
        <textarea className="input" required rows={3} placeholder="Avaria detectada (ex.: risco na porta direita)" value={avaria} onChange={(e) => setAvaria(e.target.value)} />

        {foto && <img src={foto.dataUrl} alt="Foto da vistoria" className="max-h-64 w-full rounded-lg object-cover" />}
        <button type="button" className="btn-dark w-full" onClick={acionarCamera}>{foto ? 'Tirar outra foto' : 'Tirar foto do veículo'}</button>

        <button type="button" className="btn-line w-full" onClick={acionarGps}>Capturar localização GPS</button>
        {coords && (
          <p className="rounded-lg bg-neutral-100 px-3 py-2 font-mono text-xs">
            Lat {coords.latitude.toFixed(6)} · Lng {coords.longitude.toFixed(6)}
          </p>
        )}

        {msg && <p className={`text-sm ${msg.tipo === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>{msg.texto}</p>}
        <button className="btn-red w-full" disabled={busy}>{busy ? 'Enviando…' : 'Lacrar e salvar vistoria'}</button>
      </form>

      <section className="px-4">
        <h2 className="mb-2 font-extrabold">Vistorias registradas ({lista.length})</h2>
        {lista.length === 0 && <p className="text-sm text-neutral-500">Nenhuma vistoria ainda. Preencha o formulário acima para registrar a primeira.</p>}
        <ul className="space-y-3">
          {lista.map((v) => (
            <li key={v.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <img src={v.foto_url} alt={`Veículo ${v.placa_veiculo}`} className="h-44 w-full object-cover" loading="lazy" />
              <div className="space-y-1 p-3 text-sm">
                <p className="font-mono text-base font-bold">{v.placa_veiculo}</p>
                <p>{v.avaria_detectada}</p>
                <p className="font-mono text-xs text-neutral-500">{v.latitude.toFixed(5)}, {v.longitude.toFixed(5)} · {new Date(v.criado_em).toLocaleString('pt-BR')}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
