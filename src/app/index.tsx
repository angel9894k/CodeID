import { Link } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors, type ThemeColors } from '@/constants/theme';
import { useAppTheme } from '@/contexts/app-theme-context';
import { useDataItems } from '@/contexts/data-context';
import { useUserProfile } from '@/contexts/user-profile-context';
import { useScreenEntranceAnimation } from '@/hooks/use-screen-entrance-animation';

const shareOptions = ['Nombre completo', 'RFC', 'CURP', 'Teléfono', 'Correo'];
type ProfilePage = 'menu' | 'user' | 'settings' | 'info' | null;

export default function HomeScreen() {
  const { colorScheme, isTransitioning, preferenceError, setColorScheme } = useAppTheme();
  const colors = AppColors[colorScheme];
  const styles = useMemo(() => createStyles(colors), [colors]);
  const screenEntranceStyle = useScreenEntranceAnimation();
  const { items, setActiveCategory } = useDataItems();
  const { userName, nameError, saveUserName } = useUserProfile();
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedFields, setSelectedFields] = useState(['Nombre completo', 'RFC']);
  const [duration, setDuration] = useState('10 min');
  const [profilePage, setProfilePage] = useState<ProfilePage>(null);
  const [exportMessage, setExportMessage] = useState('');
  const [exportError, setExportError] = useState('');
  const [profileProgress] = useState(() => new Animated.Value(1));
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameMessage, setNameMessage] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const nameValue = nameDraft ?? userName;

  function showProfilePage(page: Exclude<ProfilePage, null>) {
    profileProgress.stopAnimation();
    profileProgress.setValue(0);
    setProfilePage(page);
    Animated.timing(profileProgress, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  async function saveProfileName() {
    setNameMessage('');
    setIsSavingName(true);
    const saved = await saveUserName(nameValue);
    setIsSavingName(false);
    if (saved) {
      setNameDraft(nameValue.trim());
      setNameMessage('Nombre guardado.');
    }
  }

  async function exportData() {
    setExportMessage('');
    setExportError('');

    try {
      const timestamp = new Date().toISOString();
      const filename = `coreid-respaldo-${timestamp.slice(0, 10)}.json`;
      const backup = JSON.stringify(
        {
          format: 'CoreID backup',
          version: 1,
          exportedAt: timestamp,
          items,
        },
        null,
        2,
      );

      if (Platform.OS === 'web') {
        const fileUrl = URL.createObjectURL(
          new Blob([backup], { type: 'application/json;charset=utf-8' }),
        );
        const link = document.createElement('a');
        link.href = fileUrl;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
      } else {
        if (!(await Sharing.isAvailableAsync())) {
          throw new Error('La opción para compartir archivos no está disponible en este dispositivo.');
        }

        const file = new File(Paths.cache, filename);
        file.create({ overwrite: true });
        await file.write(backup);
        await Sharing.shareAsync(file.uri, {
          dialogTitle: 'Exportar datos de CoreID',
          mimeType: 'application/json',
          UTI: 'public.json',
        });
      }

      setExportMessage('El archivo de respaldo está listo para guardar o compartir.');
    } catch (error) {
      console.error('No se pudieron exportar los datos.', error);
      setExportError(
        error instanceof Error ? error.message : 'No se pudieron exportar los datos.',
      );
    }
  }

  function toggleField(field: string) {
    setSelectedFields((current) =>
      current.includes(field) ? current.filter((item) => item !== field) : [...current, field],
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <Animated.View style={[styles.screenTransition, screenEntranceStyle]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <Image
              resizeMode="contain"
              source={require('@/assets/images/coreid-mark.png')}
              style={styles.brandLogo}
            />
            <Text style={styles.brandName}>CoreID</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir menú de usuario"
            accessibilityState={{ expanded: profilePage !== null }}
            onPress={() => setProfilePage('menu')}
            style={styles.avatar}>
            <View style={styles.menuIcon}>
              <View style={styles.menuIconLine} />
              <View style={styles.menuIconLine} />
              <View style={styles.menuIconLine} />
            </View>
          </Pressable>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Hola, {userName}</Text>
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
            <Pressable
              accessibilityRole="link"
              onPress={() => setActiveCategory('Todos')}
              style={styles.seeAll}>
              <Text style={styles.seeAllText}>Ver todas</Text>
              <Text style={styles.seeAllArrow}>›</Text>
            </Pressable>
          </Link>
        </View>

        <Link href="/explore" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Ver fichas de Identidad personal"
            onPress={() => setActiveCategory('Identidad')}
            style={styles.summaryCard}>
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
          </Pressable>
        </Link>
        <Link href="/explore" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Ver fichas de Finanzas"
            onPress={() => setActiveCategory('Finanzas')}
            style={styles.summaryCard}>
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
          </Pressable>
        </Link>
        <Link href="/explore" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Ver fichas de Accesos cotidianos"
            onPress={() => setActiveCategory('Accesos')}
            style={styles.summaryCard}>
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
          </Pressable>
        </Link>

        </ScrollView>
      </Animated.View>

      <Modal
        animationType="fade"
        onRequestClose={() => setProfilePage(null)}
        transparent
        visible={profilePage !== null}>
        <View style={styles.profileBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar menú de usuario"
            onPress={() => setProfilePage(null)}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            style={[
              styles.profilePanel,
              {
                opacity: profileProgress,
                transform: [
                  {
                    translateX: profileProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [10, 0],
                    }),
                  },
                ],
              },
            ]}>
            {profilePage === 'menu' ? (
              <>
                <Text style={styles.profileMenuTitle}>Mi cuenta</Text>
                {([
                  ['user', 'Usuario'],
                  ['settings', 'Configuración'],
                  ['info', 'Información'],
                ] as const).map(([page, label]) => (
                  <Pressable
                    accessibilityRole="button"
                    key={page}
                    onPress={() => {
                      setExportMessage('');
                      setExportError('');
                      setNameMessage('');
                      if (page === 'user') setNameDraft(userName);
                      showProfilePage(page);
                    }}
                    style={({ pressed }) => [
                      styles.profileMenuRow,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={styles.profileMenuText}>{label}</Text>
                    <Text style={styles.profileMenuArrow}>›</Text>
                  </Pressable>
                ))}
              </>
            ) : (
              <>
                <View style={styles.profilePanelHeader}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Volver al menú"
                    onPress={() => showProfilePage('menu')}
                    style={styles.profileBackButton}>
                    <Text style={styles.profileBackText}>‹</Text>
                  </Pressable>
                  <Text style={styles.profilePanelTitle}>
                    {profilePage === 'user'
                      ? 'Usuario'
                      : profilePage === 'settings'
                        ? 'Configuración'
                        : 'Información'}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Cerrar"
                    onPress={() => setProfilePage(null)}
                    style={styles.profileCloseButton}>
                    <Text style={styles.profileCloseText}>×</Text>
                  </Pressable>
                </View>
                <ScrollView
                  contentContainerStyle={styles.profilePanelContent}
                  showsVerticalScrollIndicator={false}>
                  {profilePage === 'user' && (
                    <View style={styles.userForm}>
                      <Text style={styles.userFormLabel}>Nombre</Text>
                      <TextInput
                        accessibilityLabel="Tu nombre"
                        autoCapitalize="words"
                        autoComplete="name"
                        maxLength={40}
                        onChangeText={(name) => {
                          setNameDraft(name);
                          setNameMessage('');
                        }}
                        onSubmitEditing={() => void saveProfileName()}
                        placeholder="Escribe tu nombre"
                        placeholderTextColor={colors.muted}
                        returnKeyType="done"
                        style={styles.userNameInput}
                        value={nameValue}
                      />
                      <Pressable
                        accessibilityRole="button"
                        disabled={!nameValue.trim() || isSavingName}
                        onPress={() => void saveProfileName()}
                        style={({ pressed }) => [
                          styles.exportButton,
                          (!nameValue.trim() || isSavingName) && styles.saveNameDisabled,
                          pressed && !isSavingName && styles.pressed,
                        ]}>
                        <Text
                          style={[
                            styles.exportButtonText,
                            (!nameValue.trim() || isSavingName) && styles.saveNameDisabledText,
                          ]}>
                          {isSavingName ? 'Guardando…' : 'Guardar nombre'}
                        </Text>
                      </Pressable>
                      {nameError && (
                        <Text accessibilityRole="alert" style={styles.feedbackError}>
                          {nameError}
                        </Text>
                      )}
                      {!!nameMessage && (
                        <Text accessibilityRole="alert" style={styles.feedbackSuccess}>
                          {nameMessage}
                        </Text>
                      )}
                    </View>
                  )}
                  {profilePage === 'settings' && (
                    <>
                      <View style={styles.settingRow}>
                        <View>
                          <Text style={styles.settingTitle}>Modo</Text>
                          <Text style={styles.settingDescription}>
                            {colorScheme === 'dark' ? 'Oscuro' : 'Claro'}
                          </Text>
                        </View>
                        <Pressable
                          accessibilityRole="switch"
                          accessibilityLabel="Modo oscuro"
                          accessibilityState={{
                            checked: colorScheme === 'dark',
                            disabled: isTransitioning,
                          }}
                          disabled={isTransitioning}
                          onPress={() =>
                            void setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')
                          }
                          style={[
                            styles.switchTrack,
                            colorScheme === 'dark' && styles.switchTrackActive,
                          ]}>
                          <View style={styles.switchThumb} />
                        </Pressable>
                      </View>
                      {preferenceError && (
                        <Text accessibilityRole="alert" style={styles.feedbackError}>
                          {preferenceError}
                        </Text>
                      )}
                      <View style={styles.exportSection}>
                        <Text style={styles.settingTitle}>Extraer datos</Text>
                        <Text style={styles.settingDescription}>
                          Crea un archivo para guardar o compartir tus fichas.
                        </Text>
                        <Text style={styles.sensitiveNotice}>
                          El respaldo incluye información confidencial, como correos,
                          contraseñas y datos financieros.
                        </Text>
                        <Text style={styles.sensitiveNotice}>
                          Incluye las fichas de esta sesión; actualmente, la app no las conserva
                          después de cerrarse.
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => void exportData()}
                          style={({ pressed }) => [
                            styles.exportButton,
                            pressed && styles.pressed,
                          ]}>
                          <Text style={styles.exportButtonText}>Exportar datos</Text>
                        </Pressable>
                        {!!exportMessage && (
                          <Text accessibilityRole="alert" style={styles.feedbackSuccess}>
                            {exportMessage}
                          </Text>
                        )}
                        {!!exportError && (
                          <Text accessibilityRole="alert" style={styles.feedbackError}>
                            {exportError}
                          </Text>
                        )}
                      </View>
                    </>
                  )}
                  {profilePage === 'info' && (
                    <View style={styles.aboutContent}>
                      <Text style={styles.aboutTitle}>Acerca de la aplicación</Text>
                      <Text style={styles.aboutBody}>
                        Esta aplicación está diseñada para facilitar la gestión y organización
                        de datos de manera segura, práctica y sencilla. Nuestro objetivo es
                        ofrecer una herramienta intuitiva que permita a los usuarios
                        administrar su información de forma eficiente.
                      </Text>
                      <Text style={styles.aboutDevelopers}>Desarrolladores:</Text>
                      <Text style={styles.aboutBody}>
                        - Angel Gabriel Marquez Solis{'\n'}
                        - Angel Raul Galindo Gamez{'\n'}
                        - Jesus Martin Felix Arellano
                      </Text>
                      <Text style={styles.aboutCopyright}>
                        © 2026. Todos los derechos reservados.
                      </Text>
                    </View>
                  )}
                </ScrollView>
              </>
            )}
          </Animated.View>
        </View>
      </Modal>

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

function createStyles(colors: ThemeColors) {
  const ink = colors.text;
  const muted = colors.muted;
  const accent = colors.accent;
  const paper = colors.background;

  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: paper,
  },
  screenTransition: {
    flex: 1,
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
  brandLogo: {
    width: 32,
    height: 32,
    borderRadius: 11,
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
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    alignItems: 'center',
    gap: 3,
  },
  menuIconLine: {
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: accent,
  },
  greeting: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  eyebrow: {
    color: accent,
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
    backgroundColor: colors.darkSurface,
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
    backgroundColor: colors.deepSurface,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 6,
  },
  secureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.darkText,
  },
  securePillText: {
    color: colors.darkMuted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  shareTitle: {
    color: colors.darkText,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginTop: 13,
  },
  shareDescription: {
    color: colors.darkMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
    maxWidth: 200,
  },
  shareButton: {
    alignSelf: 'flex-start',
    marginTop: 13,
    borderRadius: 10,
    backgroundColor: colors.buttonSurface,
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
    color: accent,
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
    backgroundColor: colors.qrSurface,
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
    borderColor: accent,
    borderRadius: 3,
  },
  qrCornerSmall: {
    width: 6,
    height: 6,
    borderRadius: 2,
    backgroundColor: colors.darkText,
    alignSelf: 'center',
  },
  qrCaption: {
    color: colors.darkMuted,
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
    color: accent,
    fontSize: 12,
    fontWeight: '700',
  },
  seeAllArrow: {
    color: accent,
    fontSize: 20,
    lineHeight: 20,
  },
  summaryCard: {
    minHeight: 69,
    backgroundColor: colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryIconText: {
    color: accent,
    fontSize: 12,
    fontWeight: '800',
  },
  bankIcon: {
    backgroundColor: colors.raised,
  },
  bankIconText: {
    color: accent,
    fontSize: 17,
  },
  accessIcon: {
    backgroundColor: colors.raised,
  },
  accessIconText: {
    color: accent,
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
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCountText: {
    color: muted,
    fontSize: 11,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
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
    backgroundColor: colors.surface,
    alignSelf: 'center',
    marginBottom: 21,
  },
  modalEyebrow: {
    color: accent,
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
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  fieldOption: {
    minHeight: 46,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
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
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: accent,
    borderColor: accent,
  },
  checkmark: {
    color: colors.onAccent,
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
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: colors.surface,
    minWidth: 70,
    alignItems: 'center',
    paddingVertical: 9,
  },
  durationSelected: {
    borderColor: accent,
    backgroundColor: colors.raised,
  },
  durationText: {
    color: muted,
    fontSize: 12,
    fontWeight: '600',
  },
  durationTextSelected: {
    color: accent,
  },
  modalButton: {
    backgroundColor: accent,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 19,
  },
  modalButtonText: {
    color: colors.onAccent,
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
  profileBackdrop: {
    flex: 1,
    alignItems: 'flex-end',
    backgroundColor: colors.overlay,
  },
  profilePanel: {
    width: '78%',
    maxWidth: 330,
    maxHeight: '82%',
    marginTop: 62,
    marginRight: 16,
    borderRadius: 18,
    backgroundColor: paper,
    padding: 16,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  profileMenuTitle: {
    color: ink,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 5,
  },
  profileMenuRow: {
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileMenuText: {
    color: ink,
    fontSize: 14,
    fontWeight: '600',
  },
  profileMenuArrow: {
    color: muted,
    fontSize: 21,
    lineHeight: 24,
  },
  profilePanelHeader: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileBackButton: {
    width: 32,
    height: 32,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  profileBackText: {
    color: accent,
    fontSize: 27,
    lineHeight: 30,
  },
  profilePanelTitle: {
    flex: 1,
    color: ink,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 4,
  },
  profileCloseButton: {
    width: 32,
    height: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  profileCloseText: {
    color: muted,
    fontSize: 24,
    lineHeight: 28,
  },
  profilePanelContent: {
    paddingTop: 10,
    paddingBottom: 4,
  },
  userForm: {
    gap: 8,
  },
  userFormLabel: {
    color: ink,
    fontSize: 13,
    fontWeight: '700',
  },
  userNameInput: {
    minHeight: 45,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
    color: ink,
    fontSize: 13,
    paddingHorizontal: 12,
  },
  saveNameDisabled: {
    backgroundColor: colors.disabledSurface,
  },
  saveNameDisabledText: {
    color: muted,
  },
  settingRow: {
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingTitle: {
    color: ink,
    fontSize: 13,
    fontWeight: '700',
  },
  settingDescription: {
    color: muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  switchTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    paddingHorizontal: 3,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  switchTrackActive: {
    backgroundColor: accent,
    alignItems: 'flex-end',
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: paper,
  },
  exportSection: {
    paddingTop: 15,
  },
  sensitiveNotice: {
    color: muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 9,
  },
  exportButton: {
    minHeight: 43,
    borderRadius: 11,
    backgroundColor: accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 13,
  },
  exportButtonText: {
    color: colors.onAccent,
    fontSize: 12,
    fontWeight: '700',
  },
  feedbackSuccess: {
    color: muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 9,
  },
  feedbackError: {
    color: ink,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 8,
  },
  aboutContent: {
    paddingBottom: 6,
  },
  aboutTitle: {
    color: ink,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
    marginBottom: 9,
  },
  aboutBody: {
    color: ink,
    fontSize: 12,
    lineHeight: 18,
  },
  aboutDevelopers: {
    color: ink,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 6,
  },
  aboutCopyright: {
    color: muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 14,
  },
  pressed: {
    opacity: 0.82,
  },
  });
}
