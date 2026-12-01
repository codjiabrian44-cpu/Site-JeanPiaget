import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Styles du PDF
const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1f2937' },
  header: { borderBottom: '2pt solid #1e3a8a', paddingBottom: 15, marginBottom: 20 },
  schoolTitle: { fontSize: 24, fontFamily: 'Helvetica-Bold', color: '#1e3a8a', marginBottom: 5 },
  subHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  studentName: { fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#111827' },
  infoBlock: { flexDirection: 'column', gap: 3 },
  infoText: { fontSize: 11, color: '#4b5563' },
  
  title: { fontSize: 14, fontFamily: 'Helvetica-Bold', textAlign: 'center', marginBottom: 15, textTransform: 'uppercase' },

  table: { width: '100%', marginBottom: 20, borderTop: '1pt solid #d1d5db', borderLeft: '1pt solid #d1d5db' },
  row: { flexDirection: 'row' },
  th: { padding: 6, backgroundColor: '#f3f4f6', borderBottom: '1pt solid #d1d5db', borderRight: '1pt solid #d1d5db', fontFamily: 'Helvetica-Bold', textAlign: 'center' },
  td: { padding: 6, borderBottom: '1pt solid #d1d5db', borderRight: '1pt solid #d1d5db', textAlign: 'center' },
  
  colSubject: { width: '25%', textAlign: 'left' },
  colCoeff: { width: '10%' },
  colEleve: { width: '15%', fontFamily: 'Helvetica-Bold' },
  colClasse: { width: '15%' },
  colAppr: { width: '35%', textAlign: 'left', fontStyle: 'italic', color: '#4b5563' },

  footerGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTop: '2pt solid #1e3a8a', paddingTop: 15 },
  statsBox: { width: '60%', flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
  statItem: { width: '45%', marginBottom: 10 },
  statLabel: { fontSize: 9, color: '#6b7280', textTransform: 'uppercase' },
  statValue: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#111827', marginTop: 2 },
  
  signatureBox: { width: '35%', border: '1pt dashed #9ca3af', height: 80, padding: 8 },
  signatureLabel: { fontSize: 10, fontFamily: 'Helvetica-Bold', textAlign: 'center', color: '#4b5563' }
});

type BulletinProps = {
  data: {
    header: { studentName: string; className: string; termName: string; yearName: string; };
    matieres: { nom: string; coefficient: number; moyenneEleve: string; moyenneClasse: string; appreciation: string; }[];
    footer: { moyenneGenerale: string; mention: string; rang: number; effectif: number; };
  }
};

export default function BulletinPDF({ data }: BulletinProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* EN-TÊTE */}
        <View style={styles.header}>
          <Text style={styles.schoolTitle}>Collège Jean Piaget 1</Text>
          <View style={styles.subHeader}>
            <View style={styles.infoBlock}>
              <Text style={styles.studentName}>{data.header.studentName}</Text>
              <Text style={styles.infoText}>Classe : {data.header.className}</Text>
            </View>
            <View style={[styles.infoBlock, { alignItems: 'flex-end' }]}>
              <Text style={styles.infoText}>Année scolaire : {data.header.yearName}</Text>
              <Text style={styles.infoText}>{data.header.termName}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.title}>Bulletin Trimestriel de Notes</Text>

        {/* TABLEAU DES NOTES */}
        <View style={styles.table}>
          <View style={styles.row}>
            <Text style={[styles.th, styles.colSubject]}>Matière</Text>
            <Text style={[styles.th, styles.colCoeff]}>Coeff.</Text>
            <Text style={[styles.th, styles.colEleve]}>Moy. Élève</Text>
            <Text style={[styles.th, styles.colClasse]}>Moy. Classe</Text>
            <Text style={[styles.th, styles.colAppr]}>Appréciation</Text>
          </View>
          
          {data.matieres.map((m, i) => (
            <View key={i} style={styles.row}>
              <Text style={[styles.td, styles.colSubject, { fontFamily: 'Helvetica-Bold' }]}>{m.nom}</Text>
              <Text style={[styles.td, styles.colCoeff]}>{m.coefficient}</Text>
              <Text style={[styles.td, styles.colEleve]}>{m.moyenneEleve}</Text>
              <Text style={[styles.td, styles.colClasse]}>{m.moyenneClasse}</Text>
              <Text style={[styles.td, styles.colAppr]}>{m.appreciation}</Text>
            </View>
          ))}
        </View>

        {/* PIED DE PAGE : RÉSULTATS & SIGNATURE */}
        <View style={styles.footerGrid}>
          <View style={styles.statsBox}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Moyenne Générale</Text>
              <Text style={[styles.statValue, { color: '#059669', fontSize: 18 }]}>{data.footer.moyenneGenerale} / 20</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Mention</Text>
              <Text style={styles.statValue}>{data.footer.mention}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Rang</Text>
              <Text style={styles.statValue}>
                {data.footer.rang > 0 ? `${data.footer.rang}${data.footer.rang === 1 ? 'er' : 'e'} / ${data.footer.effectif}` : 'N/A'}
              </Text>
            </View>
          </View>
          
          <View style={styles.signatureBox}>
            <Text style={styles.signatureLabel}>Signature du Directeur</Text>
          </View>
        </View>

      </Page>
    </Document>
  );
}
