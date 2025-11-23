import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { DifficultyForm, difficultySchema } from "@/schemas/difficultySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";

export interface Difficulty {
  id: string;
  name: string;
  description?: string;
  colorCode?: string;
  multiplier?: number;
}

export default function Difficulty() {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const dfficultyColumns: Column<Difficulty>[] = [
    {
      key: "name",
      label: "Difficulty Name",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true
    },
    {
      key: "multiplier",
      label: "Score Multiplier",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true,
      render: (value) => value || "-",
    },
    {
      key: "description",
      label: "Description",
      sortable: false,
      filterable: true,
      filterType: "text",
      noWrap: true,
      render: (value) => value || "-",
    },
    {
      key: "colorCode",
      label: "Color Code",
      sortable: false,
      filterable: true,
      filterType: "text",
      noWrap: true,
      render: (value) => value ? (
        <Badge variant="solid" color="dark" size="sm">
          {value}
        </Badge>
      ) : "-",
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

  const [selected, setSelected] = useState<Difficulty | null>(null);

  const difficultyApi = useApi<Difficulty>("difficulty");

  const { data: response, isLoading: isLoadingDifficulty } = difficultyApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const difficulties = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const createMutation = difficultyApi.useCreate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Difficulty",
          message: `New ${data?.name ? `"${data?.name} "` : ""}difficulty has been created successfully.`
        });
        closeModal("form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Creating Difficulty",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const updateMutation = difficultyApi.useUpdate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update Difficulty",
          message: `${data?.name ? `"${data?.name} "` : ""}difficulty has been updated successfully.`
        });
        closeModal("form");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Updating Difficulty",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const deleteMutation = difficultyApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Difficulty",
          message: `Difficulty has been deleted successfully.`
        });
        closeModal("delete");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Difficulty",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const defaultValues: DifficultyForm = {
    name: "",
    multiplier: 1,
    description: "",
    colorCode: "",
  }

  const { register, handleSubmit, formState: { errors }, reset } = useForm<DifficultyForm>({
    resolver: zodResolver(difficultySchema),
    defaultValues
  });

  const onSubmit: SubmitHandler<DifficultyForm> = async (values) => {
    if (selected) {
      await updateMutation.mutateAsync({ id: selected.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  const onClose = (key: string, cb?: () => void) => {
    closeModal(key);
    setSelected(null);
    if (cb) cb();
  }

  const onDelete = async (id: string | number) => {
    if (!selected) {
      toastAlert({
        variant: "error",
        title: "Error Deleting Difficulty",
        message: "There's no difficulty selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);

  }

  const { isOpen, openModal, closeModal } = useModal("difficultyGroup");

  const handleCreate = () => {
    setSelected(null);
    openModal("form");
  };

  const handleEdit = (row: Difficulty) => {
    setSelected(row);
    openModal("form");
  };

  const handleDelete = (row: Difficulty) => {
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
        multiplier: selected.multiplier ?? 1,
        description: selected.description ?? "",
        colorCode: selected.colorCode ?? "",
      });
    } else {
      reset(defaultValues);
    }
  }, [selected]);

  return (
    <>
      <PageMeta
        title="Difficulty - Anivoy Admin"
        description="List of difficulties for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Difficulty" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={dfficultyColumns}
          data={difficulties}
          isLoading={isLoadingDifficulty}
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
                variant="outline"
                startIcon={<PencilIcon className="size-4 -ml-[2px]" />}
                onClick={() => handleEdit(row)}
              >
                Edit
              </Button>

              <Button
                size="xs"
                variant="outline"
                startIcon={<TrashBinIcon className="size-4 -ml-[2px]" />}
                onClick={() => handleDelete(row)}
              >
                Delete
              </Button>
            </div>
          )} />
      </div>

      <Modal
        isOpen={isOpen("form")}
        onClose={() => onClose("form", () => reset(defaultValues))}
        className="max-w-[700px] m-4"
      >
        <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">

          <div className="px-2 pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              {selected ? "Edit Difficulty" : "Create Difficulty"}
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              {selected
                ? "Update difficulty settings."
                : "Create a new difficulty."}
            </p>
          </div>

          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
            <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3">

              <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">

                <div className="col-span-2 lg:col-span-1">
                  <Label>Name</Label>
                  <Input
                    type="text"
                    placeholder="Enter difficulty name"
                    {...register("name")}
                    error={!!errors.name}
                    hint={errors.name?.message || ""}
                  />
                </div>

                <div className="col-span-2 lg:col-span-1">
                  <Label>Multiplier</Label>
                  <Input
                    type="number"
                    placeholder="Enter difficulty multiplier"
                    step={0.1}
                    {...register("multiplier", { valueAsNumber: true })}
                    error={!!errors.multiplier}
                    hint={errors.multiplier?.message || ""}
                  />
                </div>

                <div className="col-span-2">
                  <Label>Color Code</Label>
                  <Input
                    type="text"
                    placeholder="Enter difficulty color code"
                    {...register("colorCode")}
                  />
                </div>

                <div className="col-span-2">
                  <Label>Description</Label>
                  <TextArea
                    placeholder="Enter difficulty description"
                    {...register("description")}
                  />
                </div>

              </div>
            </div>

            <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onClose("form", () => reset(defaultValues))}
              >
                Cancel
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

      <Modal isOpen={isOpen("delete")} onClose={() => onClose("delete")} className="max-w-lg m-4">
        <div className="no-scrollbar relative w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">

          <div className="pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              Delete Difficulty
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.name}"</b> difficulty?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onClose("delete", () => reset(defaultValues))}
            >
              Cancel
            </Button>
            <Button size="sm" type="button" loading={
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
