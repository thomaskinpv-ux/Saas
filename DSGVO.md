# DSGVO-Hinweise DispoPilot

## Datenspeicherung
Alle Daten werden auf Supabase-Servern in Frankfurt, Deutschland (eu-central-1) gespeichert.

## Auftragsverarbeitung
Vor Go-Live DPA mit Supabase abschließen: https://supabase.com/privacy

## Datentrennung
Row Level Security (RLS) ist auf allen Tabellen aktiv. Kein Betrieb kann auf Daten eines anderen Betriebs zugreifen.

## Löschung
Soft-Delete via deleted_at Timestamp. Löschroutine für Daten > 3 Jahre implementieren.

## Verschlüsselung
- At rest: AES-256 (Supabase Standard)
- In transit: TLS 1.3
- Passwörter: bcrypt via Supabase Auth

## Fotos
Privater Supabase Storage Bucket. Zugriff nur mit gültigem JWT des jeweiligen Betriebs.
