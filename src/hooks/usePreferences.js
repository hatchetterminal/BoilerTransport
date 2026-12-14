import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  applyPreferenceChange,
  normalizePreferences,
  readPreferences,
  STORAGE_KEY,
} from '@/lib/preferences';

const queryKey = ['preferences', STORAGE_KEY];
const readLocal = () => {
  try {
    return readPreferences(window.localStorage);
  } catch {
    return normalizePreferences(null);
  }
};

export const usePreferences = () => {
  const queryClient = useQueryClient();
  const pending = useIsMutating({ mutationKey: queryKey });
  const preferencesQuery = useQuery({
    queryKey,
    queryFn: readLocal,
    initialData: readLocal,
    retry: false,
    staleTime: Infinity,
  });
  const mutation = useMutation({
    mutationKey: queryKey,
    scope: { id: 'preferences:local' },
    mutationFn: async (change) => applyPreferenceChange(window.localStorage, change),
    onSuccess: (saved, change) => {
      queryClient.setQueryData(queryKey, saved);
      if (change.successMessage) toast.success(change.successMessage);
    },
    onError: (_error, change) => {
      if (!change.remove) toast.error('Your changes could not be saved');
    },
  });

  return {
    preferences: preferencesQuery.data,
    isLoadingPreferences: preferencesQuery.isLoading,
    preferencesError: preferencesQuery.error,
    isSavingPreferences: pending > 0,
    usesLocalStorage: true,
    updatePreferences: (patch, successMessage = 'Settings saved') =>
      mutation.mutate({ patch, successMessage }),
    toggleFavorite: (field, itemId) => mutation.mutate({ toggle: { field, itemId } }),
    removePreferences: () =>
      mutation.mutateAsync({ remove: true, successMessage: 'Saved Boiler Transport data removed' }),
  };
};
