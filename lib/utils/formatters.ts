export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatTime(time: string): string {
  return time.slice(0, 5) // "HH:MM" from "HH:MM:SS"
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Guten Morgen'
  if (hour < 18) return 'Guten Tag'
  return 'Guten Abend'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    offen: 'Offen',
    in_bearbeitung: 'In Bearbeitung',
    abgeschlossen: 'Abgeschlossen',
    storniert: 'Storniert',
  }
  return labels[status] || status
}

export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    normal: 'Normal',
    hoch: 'Hoch',
    notfall: 'Notfall',
  }
  return labels[priority] || priority
}

export function getAbsenceLabel(type: string): string {
  const labels: Record<string, string> = {
    urlaub: 'Urlaub',
    krank: 'Krank',
    notdienst: 'Notdienst',
    sonstiges: 'Sonstiges',
  }
  return labels[type] || type
}
