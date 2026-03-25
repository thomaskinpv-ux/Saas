'use client'

import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, borderBottomWidth: 1, borderColor: '#ddd', paddingBottom: 10 },
  title: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: '#FF6B2B' },
  subtitle: { fontSize: 10, color: '#666', marginTop: 4 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 8, color: '#333', borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: '#666', width: '30%' },
  value: { color: '#333', width: '70%' },
  table: { borderWidth: 1, borderColor: '#ddd' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f5f5f5', padding: 6, borderBottomWidth: 1, borderColor: '#ddd' },
  tableRow: { flexDirection: 'row', padding: 6, borderBottomWidth: 1, borderColor: '#eee' },
  tableCell: { flex: 1 },
  tableCellRight: { flex: 1, textAlign: 'right' },
  signature: { marginTop: 20, borderTopWidth: 1, borderColor: '#ddd', paddingTop: 10 },
  signatureImage: { height: 60, width: 200, marginTop: 8 },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', color: '#999', fontSize: 8 },
})

interface PDFTemplateProps {
  job: any
  customer: any
  materials: any[]
  signature: any
}

export default function PDFTemplate({ job, customer, materials, signature }: PDFTemplateProps) {
  const total = materials.reduce((sum: number, m: any) => sum + (m.unit_price || 0) * m.quantity, 0)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>DispoPilot</Text>
            <Text style={styles.subtitle}>Arbeitszettel / Auftragsnachweis</Text>
          </View>
          <View style={{ alignItems: 'flex-end' as any }}>
            <Text style={{ fontSize: 8, color: '#999' }}>Datum: {new Date().toLocaleDateString('de-DE')}</Text>
            <Text style={{ fontSize: 8, color: '#999' }}>Auftrag: {job.id?.slice(0, 8)}</Text>
          </View>
        </View>

        {/* Job Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Auftrag</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Titel:</Text>
            <Text style={styles.value}>{job.title}</Text>
          </View>
          {job.description && (
            <View style={styles.row}>
              <Text style={styles.label}>Beschreibung:</Text>
              <Text style={styles.value}>{job.description}</Text>
            </View>
          )}
          {job.scheduled_date && (
            <View style={styles.row}>
              <Text style={styles.label}>Datum:</Text>
              <Text style={styles.value}>{new Date(job.scheduled_date).toLocaleDateString('de-DE')}</Text>
            </View>
          )}
          {job.address && (
            <View style={styles.row}>
              <Text style={styles.label}>Adresse:</Text>
              <Text style={styles.value}>{[job.address, job.zip, job.city].filter(Boolean).join(', ')}</Text>
            </View>
          )}
        </View>

        {/* Customer */}
        {customer && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kunde</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Name:</Text>
              <Text style={styles.value}>{customer.name}</Text>
            </View>
            {customer.company && (
              <View style={styles.row}>
                <Text style={styles.label}>Firma:</Text>
                <Text style={styles.value}>{customer.company}</Text>
              </View>
            )}
          </View>
        )}

        {/* Materials */}
        {materials.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Material</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableCell, { fontFamily: 'Helvetica-Bold' }]}>Material</Text>
                <Text style={[styles.tableCellRight, { fontFamily: 'Helvetica-Bold' }]}>Menge</Text>
                <Text style={[styles.tableCellRight, { fontFamily: 'Helvetica-Bold' }]}>Einzelpreis</Text>
                <Text style={[styles.tableCellRight, { fontFamily: 'Helvetica-Bold' }]}>Gesamt</Text>
              </View>
              {materials.map((m: any, i: number) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{m.name}</Text>
                  <Text style={styles.tableCellRight}>{m.quantity} {m.unit}</Text>
                  <Text style={styles.tableCellRight}>
                    {m.unit_price ? `${m.unit_price.toFixed(2)} EUR` : '—'}
                  </Text>
                  <Text style={styles.tableCellRight}>
                    {m.unit_price ? `${(m.unit_price * m.quantity).toFixed(2)} EUR` : '—'}
                  </Text>
                </View>
              ))}
              {total > 0 && (
                <View style={[styles.tableRow, { backgroundColor: '#f5f5f5' }]}>
                  <Text style={[styles.tableCell, { fontFamily: 'Helvetica-Bold' }]}>Gesamt</Text>
                  <Text style={styles.tableCellRight}></Text>
                  <Text style={styles.tableCellRight}></Text>
                  <Text style={[styles.tableCellRight, { fontFamily: 'Helvetica-Bold' }]}>
                    {total.toFixed(2)} EUR
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Signature */}
        {signature && (
          <View style={styles.signature}>
            <Text style={styles.sectionTitle}>Kundenunterschrift</Text>
            <Text>Unterschrieben von: {signature.customer_name}</Text>
            <Text style={{ fontSize: 8, color: '#999' }}>
              am {new Date(signature.signed_at).toLocaleDateString('de-DE')} um {new Date(signature.signed_at).toLocaleTimeString('de-DE')}
            </Text>
            {signature.signature_data && (
              <Image src={signature.signature_data} style={styles.signatureImage} />
            )}
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Erstellt mit DispoPilot — Einsatzplanung für SHK-Betriebe
        </Text>
      </Page>
    </Document>
  )
}
