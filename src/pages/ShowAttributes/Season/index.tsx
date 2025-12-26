import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { SeasonForm, seasonSchema } from "@/schemas/seasonSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";

type Quarter = "Spring" | "Summer" | "Fall" | "Winter";

export interface Season {
  id: string;
  name: string;
  quarter: Quarter;
  year: number;
  createdAt: string;
}

function getCurrentSeason(): Quarter {
  const month = new Date().getMonth() + 1;

  if (month >= 3 && month <= 5) return "Spring";
  if (month >= 6 && month <= 8) return "Summer";
  if (month >= 9 && month <= 11) return "Fall";

  return "Winter";
}


export default function Season() {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const seasonColumns: Column<Season>[] = [
    {
      key: "name",
      label: "Season Name",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true
    },
    {
      key: "quarter",
      label: "Quarter",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true
    },
    {
      key: "year",
      label: "Year",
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

  const [selected, setSelected] = useState<Season | null>(null);

  const seasonApi = useApi<Season>("season");

  const { data: response, isLoading: isLoadingSeason } = seasonApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const seasons = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const createMutation = seasonApi.useCreate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Season",
          message: `New ${data?.name ? `"${data?.name} "` : ""}season has been created successfully.`
        });
        closeModal("form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Creating Season",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const updateMutation = seasonApi.useUpdate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update Season",
          message: `${data?.name ? `"${data?.name} "` : ""}season has been updated successfully.`
        });
        closeModal("form");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Updating Season",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const deleteMutation = seasonApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Season",
          message: `Season has been deleted successfully.`
        });
        closeModal("delete");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Season",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const defaultValues: SeasonForm = {
    year: new Date().getFullYear(),
    quarter: getCurrentSeason(),
  }

  const { register, control, handleSubmit, formState: { errors }, reset } = useForm<SeasonForm>({
    resolver: zodResolver(seasonSchema),
    defaultValues
  });

  const onSubmit: SubmitHandler<SeasonForm> = async (values) => {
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
        title: "Error Deleting Season",
        message: "There's no season selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);

  }

  const { isOpen, openModal, closeModal } = useModal("seasonGroup");

  const handleCreate = () => {
    setSelected(null);
    openModal("form");
  };

  const handleEdit = (row: Season) => {
    setSelected(row);
    openModal("form");
  };

  const handleDelete = (row: Season) => {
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
        year: selected.year,
        quarter: selected.quarter,
      });
    } else {
      reset(defaultValues);
    }
  }, [selected]);

  return (
    <>
      <PageMeta
        title="Season - Anivoy Admin"
        description="List of seasons for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Season" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={seasonColumns}
          data={seasons}
          isLoading={isLoadingSeason}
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
              {selected ? "Edit Season" : "Create Season"}
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              {selected
                ? "Update season settings."
                : "Create a new season."}
            </p>
          </div>

          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
            <div className="custom-scrollbar h-32 overflow-y-auto px-2 pb-3">

              <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">

                <div className="col-span-1">
                  <Label>Quarter</Label>
                  <Controller
                    name="quarter"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={[
                          { value: "Spring", label: "Spring" },
                          { value: "Summer", label: "Summer" },
                          { value: "Winter", label: "Winter" },
                          { value: "Fall", label: "Fall" },
                        ]}
                        placeholder="Select quarter"
                        value={field.value}
                        onChange={field.onChange}
                        clearable
                      />
                    )}
                  />
                </div>

                <div className="col-span-1">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    placeholder="Enter year"
                    {...register("year", { valueAsNumber: true })}
                    error={!!errors.year}
                    hint={errors.year?.message || ""}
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
              Delete Season
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.name}"</b> season?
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
