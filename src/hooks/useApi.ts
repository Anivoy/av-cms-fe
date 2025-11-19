import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { AxiosRequestConfig } from 'axios';
import { axiosInstance } from '@/lib/axios';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  meta?: {
    total?: number;
    totalPages?: number;
    page?: number;
    limit?: number;
    [key: string]: any;
  };
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface UseApiOptions<TData = any, TError = ApiError> {
  // Query options
  queryOptions?: Omit<UseQueryOptions<TData, TError>, 'queryKey' | 'queryFn'>;

  // Mutation options
  mutationOptions?: Omit<UseMutationOptions<TData, TError, any>, 'mutationFn'>;

  // Invalidation settings
  invalidateQueries?: string[] | string; // Query keys to invalidate on mutation
  invalidateExact?: boolean; // If true, invalidate exact match only

  // Cache settings
  staleTime?: number; // Default: 5 minutes

  // Custom path
  path?: string | ((id?: string | number) => string);
}

export interface CreateOptions<TData = any, TError = ApiError> extends UseApiOptions<TData, TError> {
  withFiles?: boolean;
}

export interface UpdateOptions<TData = any, TError = ApiError> extends UseApiOptions<TData, TError> {
  withFiles?: boolean;
}

const getPath = (
  baseKey: string,
  customPath?: string | ((id?: string | number) => string),
  id?: string | number
): string => {
  if (customPath) {
    if (typeof customPath === 'function') {
      return customPath(id);
    }
    return customPath;
  }
  return id !== undefined ? `/${baseKey}/id/${id}` : `/${baseKey}`;
};

const toFormData = (data: Record<string, any>): FormData => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    // Handle File or FileList
    if (value instanceof File) {
      formData.append(key, value);
    } else if (value instanceof FileList) {
      Array.from(value).forEach(file => {
        formData.append(key, file);
      });
    } else if (Array.isArray(value)) {
      // Handle array of files
      if (value.length > 0 && value[0] instanceof File) {
        value.forEach(file => {
          formData.append(key, file);
        });
      } else {
        // Handle regular arrays
        value.forEach((item, index) => {
          if (typeof item === 'object' && !(item instanceof File)) {
            formData.append(`${key}[${index}]`, JSON.stringify(item));
          } else {
            formData.append(`${key}[${index}]`, item);
          }
        });
      }
    } else if (typeof value === 'object' && !(value instanceof Blob)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, value);
    }
  });

  return formData;
};

export const useApi = <TData = any>(baseKey: string) => {
  const queryClient = useQueryClient();
  const defaultStaleTime = 5 * 60 * 1000; // 5 minutes

  const useFetchOne = <T = TData>(
    id: string | number | null | undefined,
    options?: UseApiOptions<T>
  ) => {
    return useQuery<T, ApiError>({
      queryKey: [baseKey, id],
      queryFn: async () => {
        const path = getPath(baseKey, options?.path, id as string | number);
        const response = await axiosInstance.get<ApiResponse<T>>(path);
        return response.data.data as T;
      },
      enabled: !!id,
      staleTime: options?.staleTime ?? defaultStaleTime,
      ...options?.queryOptions,
    });
  };

  const useFetchList = <T = TData[]>(
    params?: Record<string, any>,
    options?: UseApiOptions<T>
  ) => {
    return useQuery<T, ApiError>({
      queryKey: [baseKey, params],
      queryFn: async () => {
        const path = getPath(baseKey, options?.path);
        const response = await axiosInstance.get<ApiResponse<T>>(path, { params });
        return response.data.data as T;
      },
      staleTime: options?.staleTime ?? defaultStaleTime,
      ...options?.queryOptions,
    });
  };
  
  const useFetchListWithMeta = <T = TData[]>(
    params?: Record<string, any>,
    options?: UseApiOptions<ApiResponse<T>>
  ) => {
    return useQuery<ApiResponse<T>, ApiError>({
      queryKey: [baseKey, 'withMeta', params],
      queryFn: async () => {
        const path = getPath(baseKey, options?.path);
        const response = await axiosInstance.get<ApiResponse<T>>(path, { params });
        return response.data;
      },
      staleTime: options?.staleTime ?? defaultStaleTime,
      ...options?.queryOptions,
    });
  };

  const useCreate = <TPayload = Partial<TData>, TResponse = TData>(
    options?: CreateOptions<TResponse>
  ) => {
    const {
      invalidateQueries = baseKey,
      invalidateExact = false,
      withFiles = false,
      path: customPath,
      mutationOptions,
    } = options || {};

    return useMutation<TResponse, ApiError, TPayload>({
      mutationFn: async (data) => {
        const payload = withFiles ? toFormData(data as any) : data;
        const config: AxiosRequestConfig = withFiles
          ? { headers: { 'Content-Type': 'multipart/form-data' } }
          : {};

        const path = getPath(baseKey, customPath);
        const response = await axiosInstance.post<ApiResponse<TResponse>>(
          `${path}/create`,
          payload,
          config
        );
        return response.data.data as TResponse;
      },
      onSuccess: (data, variables, context, meta) => {
        const queries = Array.isArray(invalidateQueries) ? invalidateQueries : [invalidateQueries];
        queries.forEach(key => {
          queryClient.invalidateQueries({
            queryKey: [key],
            exact: invalidateExact,
          });
        });

        mutationOptions?.onSuccess?.(data, variables, context, meta);
      },
      onError: mutationOptions?.onError,
      onMutate: mutationOptions?.onMutate,
      onSettled: mutationOptions?.onSettled,
    });
  };

  const useUpdate = <TPayload = Partial<TData>, TResponse = TData>(
    options?: UpdateOptions<TResponse>
  ) => {
    const {
      invalidateQueries = baseKey,
      invalidateExact = false,
      withFiles = false,
      path: customPath,
      mutationOptions,
    } = options || {};

    return useMutation<TResponse, ApiError, { id: string | number; data: TPayload }>({
      mutationFn: async ({ id, data }) => {
        const payload = withFiles ? toFormData(data as any) : data;
        const config: AxiosRequestConfig = withFiles
          ? { headers: { 'Content-Type': 'multipart/form-data' } }
          : {};

        const path = getPath(baseKey, customPath, id);
        const response = await axiosInstance.patch<ApiResponse<TResponse>>(
          path,
          payload,
          config
        );
        return response.data.data as TResponse;
      },
      onSuccess: (data, variables, context, meta) => {
        const queries = Array.isArray(invalidateQueries) ? invalidateQueries : [invalidateQueries];
        queries.forEach(key => {
          queryClient.invalidateQueries({
            queryKey: [key],
            exact: invalidateExact,
          });
        });

        mutationOptions?.onSuccess?.(data, variables, context, meta);
      },
      onError: mutationOptions?.onError,
      onMutate: mutationOptions?.onMutate,
      onSettled: mutationOptions?.onSettled,
    });
  };

  const useUpdateMany = <TPayload = Partial<TData>, TResponse = TData[]>(
    options?: UpdateOptions<TResponse>
  ) => {
    const {
      invalidateQueries = baseKey,
      invalidateExact = false,
      path: customPath,
      mutationOptions,
    } = options || {};

    return useMutation<TResponse, ApiError, Array<{ id: string | number; data: TPayload }>>({
      mutationFn: async (items) => {
        const path = customPath
          ? (typeof customPath === 'function' ? customPath() : customPath)
          : `/${baseKey}/batch`;
        const response = await axiosInstance.patch<ApiResponse<TResponse>>(
          path,
          { items }
        );
        return response.data.data as TResponse;
      },
      onSuccess: (data, variables, context, meta) => {
        const queries = Array.isArray(invalidateQueries) ? invalidateQueries : [invalidateQueries];
        queries.forEach(key => {
          queryClient.invalidateQueries({
            queryKey: [key],
            exact: invalidateExact,
          });
        });

        mutationOptions?.onSuccess?.(data, variables, context, meta);
      },
      onError: mutationOptions?.onError,
      onMutate: mutationOptions?.onMutate,
      onSettled: mutationOptions?.onSettled,
    });
  };

  const useDelete = <TResponse = void>(
    options?: UseApiOptions<TResponse>
  ) => {
    const {
      invalidateQueries = baseKey,
      invalidateExact = false,
      path: customPath,
      mutationOptions,
    } = options || {};

    return useMutation<TResponse, ApiError, string | number>({
      mutationFn: async (id) => {
        const path = getPath(baseKey, customPath, id);
        const response = await axiosInstance.delete<ApiResponse<TResponse>>(path);
        return response.data.data as TResponse;
      },
      onSuccess: (data, variables, context, meta) => {
        const queries = Array.isArray(invalidateQueries) ? invalidateQueries : [invalidateQueries];
        queries.forEach(key => {
          queryClient.invalidateQueries({
            queryKey: [key],
            exact: invalidateExact,
          });
        });

        mutationOptions?.onSuccess?.(data, variables, context, meta);
      },
      onError: mutationOptions?.onError,
      onMutate: mutationOptions?.onMutate,
      onSettled: mutationOptions?.onSettled,
    });
  };

  const useDeleteMany = <TResponse = void>(
    options?: UseApiOptions<TResponse>
  ) => {
    const {
      invalidateQueries = baseKey,
      invalidateExact = false,
      path: customPath,
      mutationOptions,
    } = options || {};

    return useMutation<TResponse, ApiError, Array<string | number>>({
      mutationFn: async (ids) => {
        const path = customPath
          ? (typeof customPath === 'function' ? customPath() : customPath)
          : `/${baseKey}/batch`;
        const response = await axiosInstance.delete<ApiResponse<TResponse>>(
          path,
          { data: { ids } }
        );
        return response.data.data as TResponse;
      },
      onSuccess: (data, variables, context, meta) => {
        const queries = Array.isArray(invalidateQueries) ? invalidateQueries : [invalidateQueries];
        queries.forEach(key => {
          queryClient.invalidateQueries({
            queryKey: [key],
            exact: invalidateExact,
          });
        });

        mutationOptions?.onSuccess?.(data, variables, context, meta);
      },
      onError: mutationOptions?.onError,
      onMutate: mutationOptions?.onMutate,
      onSettled: mutationOptions?.onSettled,
    });
  };

  return {
    useFetchOne,
    useFetchList,
    useFetchListWithMeta,
    useCreate,
    useUpdate,
    useUpdateMany,
    useDelete,
    useDeleteMany,
  };
};