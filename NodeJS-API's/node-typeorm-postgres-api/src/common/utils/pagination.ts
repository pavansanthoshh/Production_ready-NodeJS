export const normalizePagination = (page?: unknown, limit?: unknown) => {
  const normalizedPage = Math.max(Number(page || 1), 1);
  const normalizedLimit = Math.min(Math.max(Number(limit || 20), 1), 100);

  return {
    page: normalizedPage,
    limit: normalizedLimit,
    skip: (normalizedPage - 1) * normalizedLimit
  };
};
