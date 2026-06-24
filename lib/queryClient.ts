// React Query client configuration placeholder
// Will be used in Phase 2 when API integration is added
export const queryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 2,
    },
  },
};
