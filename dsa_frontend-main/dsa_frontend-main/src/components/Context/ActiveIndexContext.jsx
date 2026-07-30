import { createContext, useContext, useState } from "react";

const ActiveIndexContext = createContext();

export const ActiveIndexProvider = ({ children }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <ActiveIndexContext.Provider value={{ activeIndex, setActiveIndex }}>
      {children}
    </ActiveIndexContext.Provider>
  );
};

export const useActiveIndex = () => useContext(ActiveIndexContext);
