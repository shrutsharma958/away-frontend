import React from 'react'
import { AuthProvider } from './contexts/authContext'
const App = () => {
  return (
    <AuthProvider>
      <h1>hello</h1>
    </AuthProvider>
  )
}

export default App
