import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import axiosClient from '../api/axiosClient';
type AuthContextType = { isAuthenticated: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void; };
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
 const [isAuthenticated,setIsAuthenticated]=useState(()=>Boolean(sessionStorage.getItem('token')));
 useEffect(()=>{const unauthorized=()=>{sessionStorage.removeItem('token');sessionStorage.removeItem('isLoggedIn');setIsAuthenticated(false);};window.addEventListener('jsonut:unauthorized',unauthorized);return()=>window.removeEventListener('jsonut:unauthorized',unauthorized);},[]);
 const login=async(email:string,password:string)=>{
  const response=await axiosClient.post('/api/users/login',{email:email.trim(),password});
  if(!response.data?.success||!response.data?.data?.token||response.data.data.user?.role!=='admin')throw new Error(response.data?.message||'Respons login tidak valid.');
  sessionStorage.setItem('token',response.data.data.token);sessionStorage.setItem('isLoggedIn','true');setIsAuthenticated(true);
 };
 const logout=()=>{if(sessionStorage.getItem('token'))axiosClient.post('/api/users/logout').catch(()=>undefined);sessionStorage.removeItem('token');sessionStorage.removeItem('isLoggedIn');setIsAuthenticated(false);};
 return <AuthContext.Provider value={{isAuthenticated,login,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const context=useContext(AuthContext);if(!context)throw new Error('useAuth harus digunakan di dalam AuthProvider.');return context;}
