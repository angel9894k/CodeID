import { useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppColors, type ThemeColors } from '@/constants/theme';
import { useAppTheme } from '@/contexts/app-theme-context';
import {
  useDataItems,
  type DataCategory,
  type DataFilter,
  type DataItem,
} from '@/contexts/data-context';
import { useScreenEntranceAnimation } from '@/hooks/use-screen-entrance-animation';

const categories = ['Todos', 'Identidad', 'Finanzas', 'Contacto', 'Accesos', 'Correos'] as const;
const editCategories: DataCategory[] = [
  'Identidad',
  'Finanzas',
  'Contacto',
  'Accesos',
  'Correos',
];

export default function DataScreen() {
  const { colorScheme } = useAppTheme();
  const colors = AppColors[colorScheme];
  const styles = useMemo(() => createStyles(colors), [colors]);
  const screenEntranceStyle = useScreenEntranceAnimation();
  const { items, setItems, activeCategory, setActiveCategory } = useDataItems();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<DataItem | null>(null);
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [bank, setBank] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [category, setCategory] = useState<DataCategory>('Identidad');
  const [filterProgress] = useState(() => new Animated.Value(1));

  const visibleItems = useMemo(
    () =>
      activeCategory === 'Todos'
        ? items
        : items.filter((item) => item.category === activeCategory),
    [activeCategory, items],
  );

  function openNewItem() {
    setEditingId(null);
    setTitle('');
    setValue('');
    setBank('');
    setPassword('');
    setPasswordVisible(false);
    setCategory('Identidad');
    setModalOpen(true);
  }

  function openEditItem(item: DataItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setValue(item.value);
    setBank(item.bank ?? '');
    setPassword(item.password ?? '');
    setPasswordVisible(false);
    setCategory(item.category);
    setModalOpen(true);
  }

  function requestDeleteItem() {
    const item = items.find((current) => current.id === editingId);
    if (!item) return;

    setItemToDelete(item);
    setPasswordVisible(false);
    setModalOpen(false);
  }

  function cancelDeleteItem() {
    setItemToDelete(null);
    setModalOpen(true);
  }

  function confirmDeleteItem() {
    if (!itemToDelete) return;

    setItems((current) => current.filter((item) => item.id !== itemToDelete.id));
    setItemToDelete(null);
  }

  function saveItem() {
    const cleanTitle = title.trim();
    const cleanValue = value.trim();
    const cleanBank = bank.trim();
    const cleanPassword = password.trim();
    if (
      !cleanTitle ||
      !cleanValue ||
      (category === 'Finanzas' && !cleanBank) ||
      (category === 'Correos' && !cleanPassword)
    ) {
      return;
    }

    if (editingId) {
      setItems((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: cleanTitle,
                value: cleanValue,
                category,
                bank: category === 'Finanzas' ? cleanBank : undefined,
                password: category === 'Correos' ? cleanPassword : undefined,
              }
            : item,
        ),
      );
    } else {
      setItems((current) => [
        {
          id: `${Date.now()}`,
          category,
          title: cleanTitle,
          value: cleanValue,
          ...(category === 'Finanzas' ? { bank: cleanBank } : {}),
          ...(category === 'Correos' ? { password: cleanPassword } : {}),
        },
        ...current,
      ]);
      setActiveCategory('Todos');
    }

    setModalOpen(false);
  }

  const formIsValid =
    title.trim().length > 0 &&
    value.trim().length > 0 &&
    (category !== 'Finanzas' || bank.trim().length > 0) &&
    (category !== 'Correos' || password.trim().length > 0);

  function changeFilter(filter: DataFilter) {
    if (filter === activeCategory) return;

    filterProgress.stopAnimation();
    filterProgress.setValue(0);
    setActiveCategory(filter);
    Animated.timing(filterProgress, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <Animated.View style={[styles.screenTransition, screenEntranceStyle]}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>TU INFORMACIÓN</Text>
            <Text style={styles.title}>Mis fichas</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={openNewItem}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
            <Text style={styles.addButtonPlus}>＋</Text>
            <Text style={styles.addButtonText}>Agregar</Text>
          </Pressable>
        </View>

        <View style={styles.introCard}>
          <View style={styles.introIcon}>
            <Text style={styles.introIconText}>✓</Text>
          </View>
          <View style={styles.introCopy}>
            <Text style={styles.introTitle}>Organiza lo que usas a diario</Text>
            <Text style={styles.introText}>
              Tus datos se muestran protegidos. Edita cada ficha cuando lo necesites.
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.filters}
          horizontal
          showsHorizontalScrollIndicator={false}>
          {categories.map((filter) => {
            const selected = filter === activeCategory;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                key={filter}
                onPress={() => changeFilter(filter)}
                style={[styles.filter, selected && styles.filterSelected]}>
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Animated.View
          style={[
            styles.categoryContent,
            {
              opacity: filterProgress,
              transform: [
                {
                  translateY: filterProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0],
                  }),
                },
              ],
            },
          ]}>
          <View style={styles.listHeading}>
            <Text style={styles.listTitle}>Tus datos</Text>
            <Text style={styles.itemCount}>{visibleItems.length} elementos</Text>
          </View>

          {visibleItems.length > 0 ? (
            visibleItems.map((item) => (
              <View key={item.id} style={styles.dataCard}>
                <View style={styles.cardContent}>
                  <View style={styles.dataCardTop}>
                    <Text style={styles.dataCategory}>{item.category}</Text>
                    <View style={styles.lockBadge}>
                      <Text style={styles.lockText}>PROTEGIDO</Text>
                    </View>
                  </View>
                  <Text style={styles.dataTitle}>{item.title}</Text>
                  {item.bank && <Text style={styles.dataValue}>{item.bank}</Text>}
                  <Text style={styles.dataValue}>{item.value}</Text>
                  {item.password && (
                    <Text style={styles.dataValue}>Contraseña: ••••••••</Text>
                  )}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Editar ${item.title}`}
                  onPress={() => openEditItem(item)}
                  style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
                  <Text style={styles.editIcon}>✎</Text>
                </Pressable>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No hay fichas en esta categoría</Text>
              <Text style={styles.emptyText}>Agrega un dato para tenerlo a la mano.</Text>
            </View>
          )}
        </Animated.View>

        <Text style={styles.demoNote}>
          Datos de ejemplo · CoreID te ayudará a guardarlos de forma segura.
        </Text>
        </ScrollView>
      </Animated.View>

      <Modal
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
        transparent
        visible={modalOpen}>
        <View style={styles.modalBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            onPress={() => setModalOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalEyebrow}>{editingId ? 'EDITAR FICHA' : 'NUEVA FICHA'}</Text>
            <Text style={styles.modalTitle}>
              {editingId ? 'Actualiza tu dato' : 'Agrega un dato'}
            </Text>
            <Text style={styles.inputLabel}>Categoría</Text>
            <View style={styles.categoryOptions}>
              {editCategories.map((option) => (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: category === option }}
                  key={option}
                  onPress={() => {
                    setCategory(option);
                    if (option !== 'Correos') setPasswordVisible(false);
                  }}
                  style={[
                    styles.categoryOption,
                    category === option && styles.categorySelected,
                  ]}>
                  <Text
                    style={[
                      styles.categoryOptionText,
                      category === option && styles.categoryTextSelected,
                    ]}>
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.inputLabel}>
              {category === 'Finanzas' ? 'Nombre' : 'Nombre del dato'}
            </Text>
            <TextInput
              onChangeText={setTitle}
              placeholder={
                category === 'Finanzas'
                  ? 'Ej. Cuenta principal'
                  : 'Ej. RFC, correo, acceso de casa'
              }
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={title}
            />
            {category === 'Finanzas' && (
              <>
                <Text style={styles.inputLabel}>Banco</Text>
                <TextInput
                  onChangeText={setBank}
                  placeholder="Escribe el nombre del banco"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  value={bank}
                />
              </>
            )}
            <Text style={styles.inputLabel}>
              {category === 'Finanzas'
                ? 'CLABE Tarjeta o Cuenta'
                : category === 'Correos'
                  ? 'Correo'
                  : 'Información'}
            </Text>
            <TextInput
              autoCapitalize={category === 'Correos' ? 'none' : 'sentences'}
              keyboardType={category === 'Correos' ? 'email-address' : 'default'}
              onChangeText={setValue}
              placeholder={
                category === 'Finanzas'
                  ? 'Escribe la CLABE, tarjeta o cuenta'
                  : category === 'Correos'
                    ? 'Escribe el correo'
                    : 'Escribe el dato o una nota'
              }
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={value}
            />
            {category === 'Correos' && (
              <>
                <View style={styles.passwordLabelRow}>
                  <Text style={[styles.inputLabel, styles.passwordLabel]}>Contraseña</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onPress={() => setPasswordVisible((visible) => !visible)}
                    style={({ pressed }) => [styles.passwordToggle, pressed && styles.pressed]}>
                    <Text style={styles.passwordToggleText}>
                      {passwordVisible ? 'Ocultar' : 'Mostrar'}
                    </Text>
                  </Pressable>
                </View>
                <TextInput
                  autoCapitalize="none"
                  onChangeText={setPassword}
                  placeholder="Escribe la contraseña"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!passwordVisible}
                  style={styles.input}
                  value={password}
                />
              </>
            )}
            <View style={styles.formActions}>
              <Pressable
                accessibilityRole="button"
                disabled={!formIsValid}
                onPress={saveItem}
                style={({ pressed }) => [
                  styles.saveButton,
                  styles.saveButtonInRow,
                  !formIsValid && styles.saveButtonDisabled,
                  pressed && formIsValid && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.saveButtonText,
                    !formIsValid && styles.saveButtonTextDisabled,
                  ]}>
                  {editingId ? 'Guardar cambios' : 'Guardar ficha'}
                </Text>
              </Pressable>
              {editingId && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Borrar ${title}`}
                  onPress={requestDeleteItem}
                  style={({ pressed }) => [
                    styles.deleteFromEditButton,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.deleteFromEditText}>Borrar</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.modalFootnote}>Esta interfaz es una vista previa del producto.</Text>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={cancelDeleteItem}
        transparent
        visible={itemToDelete !== null}>
        <View style={styles.deleteBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancelar eliminación"
            onPress={cancelDeleteItem}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.deleteSheet}>
            <Text style={styles.modalEyebrow}>ELIMINAR FICHA</Text>
            <Text style={styles.modalTitle}>¿Borrar este dato?</Text>
            <Text style={styles.deleteMessage}>
              {itemToDelete
                ? `Se eliminará "${itemToDelete.title}" y no podrás recuperarlo.`
                : ''}
            </Text>
            <View style={styles.deleteActions}>
              <Pressable
                accessibilityRole="button"
                onPress={cancelDeleteItem}
                style={({ pressed }) => [styles.cancelDeleteButton, pressed && styles.pressed]}>
                <Text style={styles.cancelDeleteText}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={confirmDeleteItem}
                style={({ pressed }) => [styles.confirmDeleteButton, pressed && styles.pressed]}>
                <Text style={styles.confirmDeleteText}>Borrar dato</Text>
              </Pressable>
            </View>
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
    paddingTop: 16,
    paddingBottom: 26,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },
  eyebrow: {
    color: accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.15,
    marginBottom: 5,
  },
  title: {
    color: ink,
    fontSize: 29,
    lineHeight: 35,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  addButton: {
    minHeight: 39,
    borderRadius: 11,
    backgroundColor: accent,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addButtonPlus: {
    color: colors.onAccent,
    fontSize: 19,
    lineHeight: 21,
    fontWeight: '400',
  },
  addButtonText: {
    color: colors.onAccent,
    fontSize: 12,
    fontWeight: '700',
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: colors.surface,
    borderRadius: 15,
    marginBottom: 20,
  },
  introIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  introIconText: {
    color: accent,
    fontSize: 17,
    fontWeight: '800',
  },
  introCopy: {
    flex: 1,
  },
  introTitle: {
    color: ink,
    fontSize: 12,
    fontWeight: '700',
  },
  introText: {
    color: muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  filters: {
    gap: 8,
    paddingBottom: 20,
  },
  filter: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  filterSelected: {
    borderColor: accent,
    backgroundColor: accent,
  },
  filterText: {
    color: muted,
    fontSize: 11,
    fontWeight: '600',
  },
  filterTextSelected: {
    color: colors.onAccent,
  },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  categoryContent: {
    flexGrow: 1,
  },
  listTitle: {
    color: ink,
    fontSize: 17,
    fontWeight: '700',
  },
  itemCount: {
    color: muted,
    fontSize: 11,
  },
  dataCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 13,
    marginBottom: 9,
  },
  cardContent: {
    flex: 1,
  },
  dataCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  dataCategory: {
    color: accent,
    fontSize: 10,
    fontWeight: '700',
  },
  lockBadge: {
    borderRadius: 5,
    backgroundColor: colors.raised,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  lockText: {
    color: muted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  dataTitle: {
    color: ink,
    fontSize: 13,
    fontWeight: '700',
  },
  dataValue: {
    color: muted,
    fontSize: 12,
    marginTop: 4,
  },
  editButton: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  editIcon: {
    color: accent,
    fontSize: 19,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 24,
  },
  emptyTitle: {
    color: ink,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyText: {
    color: muted,
    fontSize: 11,
    marginTop: 5,
  },
  demoNote: {
    color: muted,
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 15,
    marginTop: 13,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  deleteBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: colors.overlay,
  },
  deleteSheet: {
    backgroundColor: paper,
    borderRadius: 20,
    padding: 22,
  },
  deleteMessage: {
    color: muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: -7,
  },
  deleteActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 22,
  },
  cancelDeleteButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 11,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelDeleteText: {
    color: ink,
    fontSize: 13,
    fontWeight: '700',
  },
  confirmDeleteButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 11,
    backgroundColor: colors.deleteSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDeleteText: {
    color: colors.deleteText,
    fontSize: 13,
    fontWeight: '700',
  },
  modalSheet: {
    backgroundColor: paper,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 26,
  },
  modalHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surface,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalEyebrow: {
    color: accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  modalTitle: {
    color: ink,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 5,
    marginBottom: 15,
  },
  inputLabel: {
    color: ink,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 7,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  passwordLabel: {
    marginBottom: 0,
  },
  passwordToggle: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  passwordToggleText: {
    color: accent,
    fontSize: 11,
    fontWeight: '700',
  },
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 15,
  },
  categoryOption: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  categorySelected: {
    borderColor: accent,
    backgroundColor: accent,
  },
  categoryOptionText: {
    color: muted,
    fontSize: 10,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: colors.onAccent,
  },
  input: {
    minHeight: 45,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
    color: ink,
    fontSize: 13,
    paddingHorizontal: 12,
    marginBottom: 13,
  },
  saveButton: {
    minHeight: 47,
    borderRadius: 12,
    backgroundColor: accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  formActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  saveButtonInRow: {
    flex: 1,
  },
  deleteFromEditButton: {
    flex: 1,
    minHeight: 47,
    borderRadius: 12,
    backgroundColor: colors.deleteSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteFromEditText: {
    color: colors.deleteText,
    fontSize: 13,
    fontWeight: '700',
  },
  saveButtonDisabled: {
    backgroundColor: colors.disabledSurface,
  },
  saveButtonText: {
    color: colors.onAccent,
    fontSize: 13,
    fontWeight: '700',
  },
  saveButtonTextDisabled: {
    color: colors.disabledText,
  },
  modalFootnote: {
    color: muted,
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 9,
  },
  pressed: {
    opacity: 0.82,
  },
  });
}
