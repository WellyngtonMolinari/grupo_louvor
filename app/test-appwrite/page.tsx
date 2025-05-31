'use client'

import { useEffect, useState } from 'react'
import { account } from '@/lib/appwrite'

export default function TestAppwritePage() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const run = async () => {
      try {
        // cria sessão anônima
        await account.createAnonymousSession();
        const userInfo = await account.get();
        setUser(userInfo);
      } catch (err) {
        console.error(err);
        setUser(null);
      }
    };

    run();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Conexão com Appwrite</h1>
      <pre className="bg-gray-100 p-4 mt-4 rounded">
        {user ? JSON.stringify(user, null, 2) : 'Erro ao conectar ou autenticar'}
      </pre>
    </div>
  );
}
