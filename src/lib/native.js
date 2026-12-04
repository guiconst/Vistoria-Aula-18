import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { LocalNotifications } from '@capacitor/local-notifications'

/** Abre a câmera nativa e devolve { dataUrl, blob, format } */
export async function tirarFoto() {
  const photo = await Camera.getPhoto({
    quality: 80,
    allowEditing: false,
    resultType: CameraResultType.Base64,
    source: CameraSource.Camera,
  })
  const format = photo.format || 'jpeg'
  const dataUrl = `data:image/${format};base64,${photo.base64String}`
  const blob = await (await fetch(dataUrl)).blob()
  return { dataUrl, blob, format }
}

/** Lê latitude/longitude do GPS do aparelho */
export async function pegarLocalizacao() {
  try { await Geolocation.requestPermissions() } catch { /* web: ignora */ }
  const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000 })
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude }
}

/** Regra nativa do card: alerta local confirmando o lacre digital da vistoria */
export async function notificarLacre(placa) {
  try {
    const perm = await LocalNotifications.requestPermissions()
    if (perm.display !== 'granted') return false
    await LocalNotifications.schedule({
      notifications: [{
        id: Math.floor(Date.now() % 2147483647),
        title: 'Lacre digital confirmado',
        body: `A vistoria do veículo ${placa} foi lacrada com foto e GPS.`,
        schedule: { at: new Date(Date.now() + 1000) },
      }],
    })
    return true
  } catch (e) {
    console.warn('Notificação indisponível', e)
    return false
  }
}
