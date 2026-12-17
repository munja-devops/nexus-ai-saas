import { useState } from 'react';
import { getErrorMessage } from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Runs an AI tool call and keeps result/loading/error + the credit counter in sync
export default function useTool(apiFn) {
  const { refreshUser } = useAuth();
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = async (payload) => {
    setLoading(true); setError(''); setResult('');
    try {
      const { data } = await apiFn(payload);
      setResult(data.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      refreshUser();
    }
  };
  return { result, loading, error, run };
}
