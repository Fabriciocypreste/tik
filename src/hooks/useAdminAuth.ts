
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface AdminUser {
  id: string;
  email: string;
  role: string;
  permissions: string[];
}

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAdminStatus();

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        await checkAdminStatus();
      } else if (event === 'SIGNED_OUT') {
        setIsAdmin(false);
        setAdminUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAdminStatus = async () => {
    try {
      setIsLoading(true);
      
      // Verificar se o usuário está logado
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        setIsAdmin(false);
        setAdminUser(null);
        return;
      }

      // Verificar se é administrador na tabela de usuários
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.error('Erro ao verificar perfil do usuário:', error);
        // Para desenvolvimento, permitir admin sem verificação
        const isDevAdmin = checkDevAdmin(session.user.email);
        setIsAdmin(isDevAdmin);
        if (isDevAdmin) {
          setAdminUser({
            id: session.user.id,
            email: session.user.email || '',
            role: 'admin',
            permissions: ['edit_content', 'manage_site', 'view_analytics']
          });
        }
        return;
      }

      const userIsAdmin = profile?.role === 'admin' || profile?.role === 'super_admin';
      setIsAdmin(userIsAdmin);
      
      if (userIsAdmin) {
        setAdminUser({
          id: profile.id,
          email: profile.email || session.user.email || '',
          role: profile.role,
          permissions: profile.permissions || ['edit_content']
        });
      } else {
        setAdminUser(null);
      }

    } catch (error) {
      console.error('Erro ao verificar status de admin:', error);
      
      // Fallback para desenvolvimento
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const isDevAdmin = checkDevAdmin(session.user.email);
        setIsAdmin(isDevAdmin);
        if (isDevAdmin) {
          setAdminUser({
            id: session.user.id,
            email: session.user.email || '',
            role: 'dev_admin',
            permissions: ['edit_content', 'manage_site', 'view_analytics']
          });
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Verificação de admin para desenvolvimento
  const checkDevAdmin = (email?: string) => {
    if (!email) return false;
    
    // Emails que são admin por padrão para desenvolvimento
    const devAdmins = [
      'admin@rmjconcept.com',
      'dev@rmjconcept.com',
      'test@admin.com'
    ];
    
    return devAdmins.includes(email.toLowerCase());
  };

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    
    setIsAdmin(false);
    setAdminUser(null);
  };

  const hasPermission = (permission: string): boolean => {
    if (!isAdmin || !adminUser) return false;
    return adminUser.permissions.includes(permission) || adminUser.role === 'super_admin';
  };

  return {
    isAdmin,
    adminUser,
    isLoading,
    checkAdminStatus,
    login,
    logout,
    hasPermission
  };
}
