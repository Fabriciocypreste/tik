
import React, { useState, useEffect } from 'react';
import InlineEditor from './InlineEditor';
import { useAdminAuth } from '../../hooks/useAdminAuth';

interface VisualEditorProps {
  children: React.ReactNode;
}

export default function VisualEditor({ children }: VisualEditorProps) {
  const { isAdmin, isLoading } = useAdminAuth();
  const [isEditMode, setIsEditMode] = useState(false);

  // Não renderizar nada enquanto carrega
  if (isLoading) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Conteúdo da página */}
      {children}
      
      {/* Editor inline apenas para admins */}
      {isAdmin && (
        <InlineEditor 
          isEditMode={isEditMode}
          onToggleEditMode={setIsEditMode}
          isAdmin={isAdmin}
        />
      )}
    </>
  );
}
