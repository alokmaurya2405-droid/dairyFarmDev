import { createContext, useContext, useState } from 'react';

const MenuContext = createContext(null);

export function MenuProvider({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <MenuContext.Provider value={{ open, setOpen }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used inside MenuProvider');
  }
  return context;
}
