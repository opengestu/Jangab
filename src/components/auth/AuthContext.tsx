
import React from 'react';
import { AuthContextType } from './types';

export const AuthContext = React.createContext<AuthContextType>({
  user: null,
  loading: true,
  error: null,
  signOut: async () => {},
});

export default AuthContext;
