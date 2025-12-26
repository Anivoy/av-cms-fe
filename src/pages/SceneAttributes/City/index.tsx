import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { CityForm, citySchema } from "@/schemas/citySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import Select from "@/components/form/Select";

import type { Prefecture } from "@/types/prefecture";
import type { City } from "@/types/city";

export default function City() {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const cityColumns: Column<City>[] = [
    {
      key: "prefectureId",
      label: "Prefecture Name",
      sortable: false,
      filterable: false,
      filterType: "text",
      render: (_, row) => row?.prefecture?.name || "-",
    },
    {
      key: "name",
      label: "City Name",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true
    },
    
    {
      key: "createdAt",
      label: "Created Date",
      sortable: true,
      filterable: true,
      filterType: "date",
      render: (value) => new Date(value).toLocaleDateString("en-ID", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    },
  ];

  const [selected, setSelected] = useState<City | null>(null);

  const regionApi = useApi<Prefecture>("prefecture");
    const { data: prefectureOptions = [], refetch: fetchPrefectureOptions } = regionApi.useFetchList({
      limit: 0,
      sortOrder: "asc"
    }, { queryOptions: { enabled: false } });

  const cityApi = useApi<City>("city");

  const { data: response, isLoading: isLoadingCity } = cityApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const citys = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const createMutation = cityApi.useCreate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create City",
          message: `New ${data?.name ? `"${data?.name} "` : ""}city has been created successfully.`
        });
        closeModal("form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Creating City",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const updateMutation = cityApi.useUpdate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update City",
          message: `${data?.name ? `"${data?.name} "` : ""}city has been updated successfully.`
        });
        closeModal("form");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Updating City",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const deleteMutation = cityApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete City",
          message: `City has been deleted successfully.`
        });
        closeModal("delete");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting City",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const defaultValues: Partial<CityForm> = {
    name: "",
    prefectureId: undefined
  }

  const { control, register, handleSubmit, formState: { errors }, reset } = useForm<CityForm>({
    resolver: zodResolver(citySchema),
    defaultValues
  });

  const onSubmit: SubmitHandler<CityForm> = async (values) => {
    if (selected) {
      await updateMutation.mutateAsync({ id: selected.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  const onDelete = async (id: string | number) => {
    if (!selected) {
      toastAlert({
        variant: "error",
        title: "Error Deleting City",
        message: "There's no city selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);

  }

  const { isOpen, openModal, closeModal } = useModal("cityGroup");

  const handleCreate = () => {
    setSelected(null);
    openModal("form");
  };

  const handleEdit = (row: City) => {
    setSelected(row);
    openModal("form");
  };

  const handleDelete = (row: City) => {
    console.log("delete")
    setSelected(row);
    openModal("delete");
  }

  const handleImport = () => {
    toastAlert({
      variant: "info",
      title: "Coming Soon",
      message: "Import feature is coming soon."
    })
  };

  const handleGlobalSearchChange = useCallback((value: string) => {
    setGlobalSearch(value);
  }, []);

  const handleFilterChange = useCallback((filters: Record<string, any>) => {
    setFilters(filters);
  }, []);

  const handleSortChange = useCallback((sortBy: string | null, sortOrder: 'asc' | 'desc' | null) => {
    setSortBy(sortBy || undefined);
    setSortOrder(sortOrder || undefined);
  }, []);

  const handlePaginationChange = useCallback((page: number, limit: number) => {
    setPage(page);
    setLimit(limit);
  }, []);

  useEffect(() => {
    if (selected) {
      reset({
        name: selected.name,
        prefectureId: selected.prefecture.id
      });
    }
  }, [selected]);

  useEffect(() => {
    if (isOpen("form") && prefectureOptions.length === 0) {
      fetchPrefectureOptions();
    }

    if (!isOpen("form")) {
      reset(defaultValues);
      setSelected(null);
    }
  }, [isOpen("form")]);

  return (
    <>
      <PageMeta
        title="City - Anivoy Admin"
        description="List of cities for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of City" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={cityColumns}
          data={citys}
          isLoading={isLoadingCity}
          onCreate={handleCreate}
          onImport={handleImport}

          serverSide={true}
          pagination={meta}
          onPaginationChange={handlePaginationChange}
          onSortChange={handleSortChange}
          onFilterChange={handleFilterChange}
          onGlobalSearchChange={handleGlobalSearchChange}

          actions={(row) => (
            <div className="flex items-center gap-2">
              <Button
                size="xs"
                variant="outlined"
                startIcon={<PencilIcon className="size-4 -ml-[2px]" />}
                onClick={() => handleEdit(row)}
              >
                Edit
              </Button>

              <Button
                size="xs"
                color="error"
                variant="outlined"
                startIcon={<TrashBinIcon className="size-4 -ml-[2px]" />}
                onClick={() => handleDelete(row)}
              >
                Delete
              </Button>
            </div>
          )} />
      </div>

    
      <Modal isOpen={isOpen("form")} onClose={() => closeModal("form")} className="max-w-lg m-4">
        <div className="no-scrollbar relative w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">

          <div className="px-2 pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              {selected ? "Edit City" : "Create City"}
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              {selected
                ? "Update region settings."
                : "Create a new region."}
            </p>
          </div>

          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
            <div className="custom-scrollbar h-48 overflow-y-auto px-2 pb-3">

              <div className="grid grid-cols-1 gap-x-6 gap-y-5">

                <div className="col-span-2">
                  <Label>Name</Label>
                  <Input
                    type="text"
                    placeholder="Enter region name"
                    {...register("name")}
                    error={!!errors.name}
                    hint={errors.name?.message || ""}
                  />
                </div>

                <div className="col-span-2">
                  <Label>Prefecture</Label>
                  <Controller
                    name="prefectureId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={prefectureOptions.map((d) => ({ value: d.id, label: d.name }))}
                        placeholder="Select prefecture"
                        value={field.value}
                        onChange={field.onChange}
                        clearable
                        searchable
                      />
                    )}
                  />
                </div>

              </div>
            </div>

            <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
              <Button size="sm" variant="outlined" onClick={() => {
                closeModal("form");
                reset(defaultValues);
                setSelected(null);
              }}>
                Close
              </Button>
              <Button size="sm" type="submit" loading={
                createMutation.isPending || updateMutation.isPending
              }>
                {selected ? "Save Changes" : "Create"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal isOpen={isOpen("delete")} onClose={() => closeModal("delete")} className="max-w-lg m-4">
        <div className="no-scrollbar relative w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">

          <div className="pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              Delete City
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.name}"</b> city?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button size="sm" variant="outlined" onClick={() => {
              closeModal("delete")
              setSelected(null);
            }}>
              Cancel
            </Button>
            <Button size="sm" color="error" type="button" loading={
              deleteMutation.isPending
            }
              onClick={() => selected && onDelete(selected.id)}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
