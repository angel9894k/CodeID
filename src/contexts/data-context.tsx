import { createContext, useContext, useState, type Dispatch, type PropsWithChildren, type SetStateAction } from 'react';

export type DataCategory = 'Identidad' | 'Finanzas' | 'Contacto' | 'Accesos' | 'Correos';
export type DataFilter = 'Todos' | DataCategory;

export type DataItem = {
  id: string;
  category: DataCategory;
  title: string;
  value: string;
  bank?: string;
  password?: string;
};

export const initialItems: DataItem[] = [
  { id: 'curp', category: 'Identidad', title: 'CURP', value: 'RIVA••••••HDF' },
  { id: 'rfc', category: 'Identidad', title: 'RFC', value: 'RIVA••••••X08' },
  { id: 'clabe', category: 'Finanzas', title: 'CLABE interbancaria', value: '•••• •••• •••• 4821' },
  { id: 'email', category: 'Contacto', title: 'Correo electrónico', value: 'alex.r•••@correo.com' },
  { id: 'phone', category: 'Contacto', title: 'Teléfono', value: '+52 55 •••• 2048' },
  { id: 'home', category: 'Accesos', title: 'Casa · Puerta principal', value: 'Acceso guardado' },
  { id: 'car', category: 'Accesos', title: 'Vehículo · Auto', value: 'Acceso guardado' },
];

type DataContextValue = {
  items: DataItem[];
  setItems: Dispatch<SetStateAction<DataItem[]>>;
  activeCategory: DataFilter;
  setActiveCategory: Dispatch<SetStateAction<DataFilter>>;
};

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState(initialItems);
  const [activeCategory, setActiveCategory] = useState<DataFilter>('Todos');

  return (
    <DataContext.Provider value={{ items, setItems, activeCategory, setActiveCategory }}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataItems() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useDataItems debe usarse dentro de DataProvider.');
  return context;
}
