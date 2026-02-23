export type PaginatedListOptions<TFilters, TScope extends object = {}> = TScope & {
  page: number;
  limit: number;
  filters: TFilters;
};

export type GetByScopeOptions<TScope extends object = { id: bigint }> = TScope;

export type DeleteOptions<TScope extends object = { id: bigint }> = TScope;

export type CreateOptions<TData, TScope extends object = {}> = TScope & {
  data: TData;
};

export type UpdateOptions<TData, TScope extends object = { id: bigint }> = TScope & {
  data: TData;
};

export type BasicListItem<TId = bigint, TName = string> = {
  id: TId;
  name: TName;
};
