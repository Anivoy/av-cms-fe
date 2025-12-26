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
import { PrefectureForm, prefectureSchema } from "@/schemas/prefectureSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import Select from "@/components/form/Select";

import type { Prefecture } from "@/types/prefecture";
import type { Region } from "@/types/region";

export default function Prefecture() {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const prefectureColumns: Column<Prefecture>[] = [
    {
      key: "regionId",
      label: "Region Name",
      sortable: false,
      filterable: false,
      filterType: "text",
      render: (_, row) => row?.region?.name || "-",
    },
    {
      key: "name",
      label: "Prefecture Name",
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

  const [selected, setSelected] = useState<Prefecture | null>(null);

  const regionApi = useApi<Region>("region");
  const { data: regionOptions = [], refetch: fetchRegionOptions } = regionApi.useFetchList({
    limit: 0,
    sortOrder: "asc"
  }, { queryOptions: { enabled: false } });

  const prefectureApi = useApi<Prefecture>("prefecture");

  const { data: response, isLoading: isLoadingPrefecture } = prefectureApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const prefectures = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const createMutation = prefectureApi.useCreate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Prefecture",
          message: `New ${data?.name ? `"${data?.name} "` : ""}prefecture has been created successfully.`
        });
        closeModal("form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Creating Prefecture",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const updateMutation = prefectureApi.useUpdate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update Prefecture",
          message: `${data?.name ? `"${data?.name} "` : ""}prefecture has been updated successfully.`
        });
        closeModal("form");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Updating Prefecture",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const deleteMutation = prefectureApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Prefecture",
          message: `Prefecture has been deleted successfully.`
        });
        closeModal("delete");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Prefecture",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const defaultValues: PrefectureForm = {
    name: "",
    regionId: ""
  }

  const { control, register, handleSubmit, formState: { errors }, reset } = useForm<PrefectureForm>({
    resolver: zodResolver(prefectureSchema),
    defaultValues
  });

  const onSubmit: SubmitHandler<PrefectureForm> = async (values) => {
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
        title: "Error Deleting Prefecture",
        message: "There's no prefecture selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);

  }

  const { isOpen, openModal, closeModal } = useModal("prefectureGroup");

  const handleCreate = () => {
    setSelected(null);
    openModal("form");
  };

  const handleEdit = (row: Prefecture) => {
    setSelected(row);
    openModal("form");
  };

  const handleDelete = (row: Prefecture) => {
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
        regionId: selected.region.id
      });
    }
  }, [selected]);

  useEffect(() => {
    if (isOpen("form") && regionOptions.length === 0) {
      fetchRegionOptions();
    }

    if (!isOpen("form")) {
      reset(defaultValues);
      setSelected(null);
    }
  }, [isOpen("form")]);

  return (
    <>
      <PageMeta
        title="Prefecture - Anivoy Admin"
        description="List of prefectures for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Prefecture" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={prefectureColumns}
          data={prefectures}
          isLoading={isLoadingPrefecture}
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
              {selected ? "Edit Prefecture" : "Create Prefecture"}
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
                  <Label>Region</Label>
                  <Controller
                    name="regionId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={regionOptions.map((d) => ({ value: d.id, label: d.name }))}
                        placeholder="Select region"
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
              Delete Prefecture
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.name}"</b> prefecture?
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
