import { Link } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ink = '#142B3A';
const muted = '#71808B';
const green = '#137C70';
const paper = '#F5F7F6';

const shareOptions = ['Nombre completo', 'RFC', 'CURP', 'Teléfono', 'Correo'];

export default function HomeScreen() {
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedFields, setSelectedFields] = useState(['Nombre completo', 'RFC']);
  const [duration, setDuration] = useState('10 min');

  function toggleField(field: string) {
    setSelectedFields((current) =>
      current.includes(field) ? current.filter((item) => item !== field) : [...current, field],
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>C</Text>
            </View>
            <Text style={styles.brandName}>CoreID</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Perfil de Alex" style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </Pressable>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.eyebrow}>TU ESPACIO PERSONAL</Text>
          <Text style={styles.greetingTitle}>Hola, Alex</Text>
          <Text style={styles.greetingSubtitle}>Tu información, siempre bajo tu control.</Text>
        </View>

        <View style={styles.shareCard}>
          <View style={styles.shareCardCopy}>
            <View style={styles.securePill}>
              <View style={styles.secureDot} />
              <Text style={styles.securePillText}>COMPARTIR CON SEGURIDAD</Text>
            </View>
            <Text style={styles.shareTitle}>Comparte solo{'\n'}lo necesario.</Text>
            <Text style={styles.shareDescription}>
              Crea un código temporal para compartir en persona.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShareOpen(true)}
              style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}>
              <Text style={styles.shareButtonText}>Crear código QR</Text>
              <Text style={styles.shareButtonArrow}>›</Text>
            </Pressable>
          </View>
          <View style={styles.qrTile} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={styles.qrFrame}>
              <Text style={styles.qrMark}>QR</Text>
              <View style={styles.qrCornerRow}>
                <View style={styles.qrCorner} />
                <View style={styles.qrCornerSmall} />
              </View>
              <View style={styles.qrCornerRow}>
                <View style={styles.qrCornerSmall} />
                <View style={styles.qrCorner} />
              </View>
            </View>
            <Text style={styles.qrCaption}>TEMPORAL</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Tus fichas</Text>
            <Text style={styles.sectionSubtitle}>Todo lo importante, en un solo lugar.</Text>
          </View>
          <Link href="/explore" asChild>
            <Pressable accessibilityRole="link" style={styles.seeAll}>
              <Text style={styles.seeAllText}>Ver todas</Text>
              <Text style={styles.seeAllArrow}>›</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Text style={styles.summaryIconText}>ID</Text>
          </View>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryTitle}>Identidad personal</Text>
            <Text style={styles.summaryDetail}>CURP · RFC · Identificación</Text>
          </View>
          <View style={styles.summaryCount}>
            <Text style={styles.summaryCountText}>3</Text>
          </View>
        </View>
        <View style={styles.summaryCard}>
          <View style={[styles.summaryIcon, styles.bankIcon]}>
            <Text style={[styles.summaryIconText, styles.bankIconText]}>$</Text>
          </View>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryTitle}>Datos bancarios</Text>
            <Text style={styles.summaryDetail}>CLABE · Cuenta</Text>
          </View>
          <View style={styles.summaryCount}>
            <Text style={styles.summaryCountText}>2</Text>
          </View>
        </View>
        <View style={styles.summaryCard}>
          <View style={[styles.summaryIcon, styles.accessIcon]}>
            <Text style={[styles.summaryIconText, styles.accessIconText]}>⌂</Text>
          </View>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryTitle}>Accesos cotidianos</Text>
            <Text style={styles.summaryDetail}>Casa · Vehículo</Text>
          </View>
          <View style={styles.summaryCount}>
            <Text style={styles.summaryCountText}>2</Text>
          </View>
        </View>

        <View style={styles.privacyNote}>
          <View style={styles.privacyIcon}>
            <Text style={styles.privacyIconText}>✓</Text>
          </View>
          <Text style={styles.privacyText}>
            <Text style={styles.privacyStrong}>Tus datos son tuyos. </Text>
            Tú decides qué compartir y por cuánto tiempo.
          </Text>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={() => setShareOpen(false)}
        transparent
        visible={shareOpen}>
        <View style={styles.modalBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            onPress={() => setShareOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalEyebrow}>COMPARTIR EN PERSONA</Text>
            <Text style={styles.modalTitle}>¿Qué quieres compartir?</Text>
            <Text style={styles.modalSubtitle}>
              Selecciona solo los datos que necesitan ver.
            </Text>
            <View style={styles.fieldOptions}>
              {shareOptions.map((field) => {
                const selected = selectedFields.includes(field);
                return (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    key={field}
                    onPress={() => toggleField(field)}
                    style={styles.fieldOption}>
                    <Text style={styles.fieldOptionText}>{field}</Text>
                    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                      {selected && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.durationLabel}>El código estará disponible por</Text>
            <View style={styles.durationOptions}>
              {['5 min', '10 min', '30 min'].map((option) => (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: duration === option }}
                  key={option}
                  onPress={() => setDuration(option)}
                  style={[styles.durationOption, duration === option && styles.durationSelected]}>
                  <Text
                    style={[
                      styles.durationText,
                      duration === option && styles.durationTextSelected,
                    ]}>
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShareOpen(false)}
              style={({ pressed }) => [styles.modalButton, pressed && styles.pressed]}>
              <Text style={styles.modalButtonText}>Guardar selección</Text>
            </Pressable>
            <Text style={styles.modalFootnote}>
              La generación del código QR se conectará en una próxima versión.
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: paper,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 28,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ink,
  },
  brandMarkText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  brandName: {
    color: ink,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DCEAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: green,
    fontSize: 15,
    fontWeight: '700',
  },
  greeting: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  eyebrow: {
    color: green,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.15,
    marginBottom: 6,
  },
  greetingTitle: {
    color: ink,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  greetingSubtitle: {
    color: muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 3,
  },
  shareCard: {
    minHeight: 222,
    backgroundColor: ink,
    borderRadius: 22,
    padding: 19,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  shareCardCopy: {
    flex: 1,
    paddingRight: 4,
  },
  securePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#26414A',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 6,
  },
  secureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#72D0AD',
  },
  securePillText: {
    color: '#C4DED7',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  shareTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginTop: 13,
  },
  shareDescription: {
    color: '#C1CDD1',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
    maxWidth: 200,
  },
  shareButton: {
    alignSelf: 'flex-start',
    marginTop: 13,
    borderRadius: 10,
    backgroundColor: '#E8F4EF',
    paddingHorizontal: 11,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  shareButtonText: {
    color: ink,
    fontSize: 11,
    fontWeight: '700',
  },
  shareButtonArrow: {
    color: green,
    fontSize: 18,
    lineHeight: 18,
    fontWeight: '600',
  },
  qrTile: {
    width: 75,
    alignSelf: 'center',
    alignItems: 'center',
    marginLeft: 7,
  },
  qrFrame: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    padding: 10,
    justifyContent: 'space-between',
  },
  qrMark: {
    color: ink,
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '800',
    alignSelf: 'center',
  },
  qrCornerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  qrCorner: {
    width: 12,
    height: 12,
    borderWidth: 3,
    borderColor: green,
    borderRadius: 3,
  },
  qrCornerSmall: {
    width: 6,
    height: 6,
    borderRadius: 2,
    backgroundColor: '#C3DDD3',
    alignSelf: 'center',
  },
  qrCaption: {
    color: '#BDD5CE',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
    marginBottom: 13,
  },
  sectionTitle: {
    color: ink,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: muted,
    fontSize: 11,
    marginTop: 3,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 8,
    paddingLeft: 8,
  },
  seeAllText: {
    color: green,
    fontSize: 12,
    fontWeight: '700',
  },
  seeAllArrow: {
    color: green,
    fontSize: 20,
    lineHeight: 20,
  },
  summaryCard: {
    minHeight: 69,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E9EEEB',
    paddingHorizontal: 12,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#E6F2EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryIconText: {
    color: green,
    fontSize: 12,
    fontWeight: '800',
  },
  bankIcon: {
    backgroundColor: '#F6EFE3',
  },
  bankIconText: {
    color: '#AC7A2B',
    fontSize: 17,
  },
  accessIcon: {
    backgroundColor: '#EDF0F7',
  },
  accessIconText: {
    color: '#66769A',
    fontSize: 21,
  },
  summaryInfo: {
    flex: 1,
    marginLeft: 11,
  },
  summaryTitle: {
    color: ink,
    fontSize: 13,
    fontWeight: '700',
  },
  summaryDetail: {
    color: muted,
    fontSize: 10,
    marginTop: 4,
  },
  summaryCount: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F2F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCountText: {
    color: '#62716A',
    fontSize: 11,
    fontWeight: '700',
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF3EF',
    borderRadius: 13,
    padding: 12,
    marginTop: 8,
  },
  privacyIcon: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#D2E8DD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  privacyIconText: {
    color: green,
    fontSize: 12,
    fontWeight: '800',
  },
  privacyText: {
    flex: 1,
    color: '#53675F',
    fontSize: 10,
    lineHeight: 15,
  },
  privacyStrong: {
    color: ink,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(12, 26, 34, 0.45)',
  },
  modalSheet: {
    backgroundColor: paper,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 28,
  },
  modalHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4DCDA',
    alignSelf: 'center',
    marginBottom: 21,
  },
  modalEyebrow: {
    color: green,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  modalTitle: {
    color: ink,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '700',
    marginTop: 6,
  },
  modalSubtitle: {
    color: muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
    marginBottom: 15,
  },
  fieldOptions: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  fieldOption: {
    minHeight: 46,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E7ECE9',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldOptionText: {
    color: ink,
    fontSize: 13,
    fontWeight: '500',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C8D2CD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: green,
    borderColor: green,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  durationLabel: {
    color: ink,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 17,
    marginBottom: 9,
  },
  durationOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  durationOption: {
    borderWidth: 1,
    borderColor: '#DCE4E0',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    minWidth: 70,
    alignItems: 'center',
    paddingVertical: 9,
  },
  durationSelected: {
    borderColor: green,
    backgroundColor: '#E6F2EE',
  },
  durationText: {
    color: muted,
    fontSize: 12,
    fontWeight: '600',
  },
  durationTextSelected: {
    color: green,
  },
  modalButton: {
    backgroundColor: green,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 19,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalFootnote: {
    color: muted,
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 10,
  },
  pressed: {
    opacity: 0.82,
  },
});
