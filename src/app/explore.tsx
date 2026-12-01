import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type DataCategory = 'Identidad' | 'Finanzas' | 'Contacto' | 'Accesos';
type DataItem = {
  id: string;
  category: DataCategory;
  title: string;
  value: string;
};

const categories = ['Todos', 'Identidad', 'Finanzas', 'Contacto', 'Accesos'] as const;
const editCategories: DataCategory[] = ['Identidad', 'Finanzas', 'Contacto', 'Accesos'];
const ink = '#142B3A';
const muted = '#71808B';
const green = '#137C70';
const paper = '#F5F7F6';

const initialItems: DataItem[] = [
  { id: 'curp', category: 'Identidad', title: 'CURP', value: 'RIVA••••••HDF' },
  { id: 'rfc', category: 'Identidad', title: 'RFC', value: 'RIVA••••••X08' },
  { id: 'clabe', category: 'Finanzas', title: 'CLABE interbancaria', value: '•••• •••• •••• 4821' },
  { id: 'email', category: 'Contacto', title: 'Correo electrónico', value: 'alex.r•••@correo.com' },
  { id: 'phone', category: 'Contacto', title: 'Teléfono', value: '+52 55 •••• 2048' },
  { id: 'home', category: 'Accesos', title: 'Casa · Puerta principal', value: 'Acceso guardado' },
  { id: 'car', category: 'Accesos', title: 'Vehículo · Auto', value: 'Acceso guardado' },
];

export default function DataScreen() {
  const [items, setItems] = useState(initialItems);
  const [activeFilter, setActiveFilter] = useState<(typeof categories)[number]>('Todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [category, setCategory] = useState<DataCategory>('Identidad');

  const visibleItems = useMemo(
    () =>
      activeFilter === 'Todos'
        ? items
        : items.filter((item) => item.category === activeFilter),
    [activeFilter, items],
  );

  function openNewItem() {
    setEditingId(null);
    setTitle('');
    setValue('');
    setCategory('Identidad');
    setModalOpen(true);
  }

  function openEditItem(item: DataItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setValue(item.value);
    setCategory(item.category);
    setModalOpen(true);
  }

  function saveItem() {
    const cleanTitle = title.trim();
    const cleanValue = value.trim();
    if (!cleanTitle || !cleanValue) return;

    if (editingId) {
      setItems((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...item, title: cleanTitle, value: cleanValue, category }
            : item,
        ),
      );
    } else {
      setItems((current) => [
        { id: `${Date.now()}`, category, title: cleanTitle, value: cleanValue },
        ...current,
      ]);
      setActiveFilter('Todos');
    }

    setModalOpen(false);
  }

  const formIsValid = title.trim().length > 0 && value.trim().length > 0;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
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
            const selected = filter === activeFilter;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filter, selected && styles.filterSelected]}>
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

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
                <Text style={styles.dataValue}>{item.value}</Text>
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

        <Text style={styles.demoNote}>
          Datos de ejemplo · CoreID te ayudará a guardarlos de forma segura.
        </Text>
      </ScrollView>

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
                  onPress={() => setCategory(option)}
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
            <Text style={styles.inputLabel}>Nombre del dato</Text>
            <TextInput
              onChangeText={setTitle}
              placeholder="Ej. RFC, correo, acceso de casa"
              placeholderTextColor="#9AA6A2"
              style={styles.input}
              value={title}
            />
            <Text style={styles.inputLabel}>Información</Text>
            <TextInput
              onChangeText={setValue}
              placeholder="Escribe el dato o una nota"
              placeholderTextColor="#9AA6A2"
              style={styles.input}
              value={value}
            />
            <Pressable
              accessibilityRole="button"
              disabled={!formIsValid}
              onPress={saveItem}
              style={({ pressed }) => [
                styles.saveButton,
                !formIsValid && styles.saveButtonDisabled,
                pressed && formIsValid && styles.pressed,
              ]}>
              <Text style={styles.saveButtonText}>
                {editingId ? 'Guardar cambios' : 'Guardar ficha'}
              </Text>
            </Pressable>
            <Text style={styles.modalFootnote}>Esta interfaz es una vista previa del producto.</Text>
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
    color: green,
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
    backgroundColor: green,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addButtonPlus: {
    color: '#FFFFFF',
    fontSize: 19,
    lineHeight: 21,
    fontWeight: '400',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#E8F2ED',
    borderRadius: 15,
    marginBottom: 20,
  },
  introIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#D5E9DF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  introIconText: {
    color: green,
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
    color: '#62746B',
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
    borderColor: '#E1E8E4',
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  filterSelected: {
    borderColor: ink,
    backgroundColor: ink,
  },
  filterText: {
    color: '#62716A',
    fontSize: 11,
    fontWeight: '600',
  },
  filterTextSelected: {
    color: '#FFFFFF',
  },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9EEEB',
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
    color: green,
    fontSize: 10,
    fontWeight: '700',
  },
  lockBadge: {
    borderRadius: 5,
    backgroundColor: '#F1F5F2',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  lockText: {
    color: '#77857D',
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
    backgroundColor: '#F4F7F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  editIcon: {
    color: green,
    fontSize: 19,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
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
    backgroundColor: 'rgba(12, 26, 34, 0.45)',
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
    backgroundColor: '#D4DCDA',
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalEyebrow: {
    color: green,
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
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 15,
  },
  categoryOption: {
    borderWidth: 1,
    borderColor: '#DCE4E0',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  categorySelected: {
    borderColor: green,
    backgroundColor: '#E6F2EE',
  },
  categoryOptionText: {
    color: muted,
    fontSize: 10,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: green,
  },
  input: {
    minHeight: 45,
    borderWidth: 1,
    borderColor: '#E0E7E3',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    color: ink,
    fontSize: 13,
    paddingHorizontal: 12,
    marginBottom: 13,
  },
  saveButton: {
    minHeight: 47,
    borderRadius: 12,
    backgroundColor: green,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveButtonDisabled: {
    backgroundColor: '#A8B9B2',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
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
