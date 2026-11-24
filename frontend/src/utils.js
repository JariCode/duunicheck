export const stages = ['Kiinnostava', 'Lähetetty', 'Haastattelu sovittu', 'Hyväksytty', 'Hylätty']
export const normalizeStage = (status) =>
  ({ 'Odottaa vastausta': 'Lähetetty', Haastattelu: 'Haastattelu sovittu', Tarjous: 'Lähetetty' })[status] || status
// Event types offered for new events. "Hakemus jätetty" meant the same as "Lähetetty" and is no
// longer offered, but old events of that type stay as they are and still count as sent (sentTypes).
export const eventTypes = [
  'Lähetetty',
  'Vastaus saatu',
  'Haastattelu sovittu',
  'Haastattelu pidetty',
  'Tarjous',
  'Hyväksytty',
  'Hylätty',
  'Muu tapahtuma',
]
export const sentTypes = ['Lähetetty', 'Hakemus jätetty']
export const responseTypes = [
  'Vastaus saatu',
  'Haastattelu',
  'Haastattelu sovittu',
  'Haastattelu pidetty',
  'Tarjous',
  'Hyväksytty',
  'Hylätty',
]
export const firstResponseDate = (events = []) =>
  events
    .filter((event) => responseTypes.includes(event.type) && event.date)
    .map((event) => event.date)
    .sort()[0] || ''
export const tone = (status) =>
  ({
    Kiinnostava: 'applications',
    Lähetetty: 'sent',
    'Haastattelu sovittu': 'interviews',
    Hyväksytty: 'accepted',
    Hylätty: 'rejected',
  })[normalizeStage(status)] || 'applications'
export const today = () => {
  const value = new Date()
  return new Date(value.getTime() - value.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export const makeEvent = (type, date, note = '') => ({ id: Date.now() + Math.random(), type, date, note })
export const dateLabel = (value) =>
  value
    ? new Intl.DateTimeFormat('fi-FI', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(value + 'T12:00:00'),
      )
    : 'Ei päivämäärää'
export const safeHttpUrl = (value) => {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}
// Link text for printouts. The browser adds a trailing slash after a bare domain (url.href),
// so it is dropped from the shown text along with the scheme. The href stays as it is.
export const displayUrl = (url) =>
  String(url || '').replace(/^https?:\/\//i, '').replace(/\/$/, '')
