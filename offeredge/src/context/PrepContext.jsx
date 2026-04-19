import { createContext, useContext, useState } from 'react'

const PrepContext = createContext(null)

export function PrepProvider({ children }) {
  const [result, setResult] = useState(null)
  const [formData, setFormData] = useState(null)

  return (
    <PrepContext.Provider value={{ result, setResult, formData, setFormData }}>
      {children}
    </PrepContext.Provider>
  )
}

export const usePrep = () => useContext(PrepContext)
