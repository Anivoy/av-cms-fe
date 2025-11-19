import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { GenreForm, genreSchema } from "@/schemas/genreSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";

interface Genre {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
}

export default function Genre() {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const genreColumns: Column<Genre>[] = [
    {
      key: "name",
      label: "Genre Name",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true
    },
    {
      key: "description",
      label: "Description",
      sortable: false,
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

  const [selected, setSelected] = useState<Genre | null>(null);

  const genreApi = useApi<Genre>("genre");

  const { data: response, isLoading: isLoadingGenre } = genreApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const genres = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const createMutation = genreApi.useCreate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Genre",
          message: `New ${data?.name ? `"${data?.name} "` : ""}genre has been created successfully.`
        });
        closeModal("form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Creating Genre",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const updateMutation = genreApi.useUpdate({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update Genre",
          message: `${data?.name ? `"${data?.name} "` : ""}genre has been updated successfully.`
        });
        closeModal("form");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Updating Genre",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const deleteMutation = genreApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Genre",
          message: `Genre has been deleted successfully.`
        });
        closeModal("delete");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Genre",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const defaultValues: GenreForm = {
    name: "",
    description: "",
  }

  const { register, handleSubmit, formState: { errors }, reset } = useForm<GenreForm>({
    resolver: zodResolver(genreSchema),
    defaultValues
  });

  const onSubmit: SubmitHandler<GenreForm> = async (values) => {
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
        title: "Error Deleting Genre",
        message: "There's no genre selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);

  }

  const { isOpen, openModal, closeModal } = useModal("genreGroup");

  const handleCreate = () => {
    setSelected(null);
    openModal("form");
  };

  const handleEdit = (row: Genre) => {
    setSelected(row);
    openModal("form");
  };

  const handleDelete = (row: Genre) => {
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

  const handlePaginationChange = (newPage: number, newLimit: number) => {
    setPage(newPage);
    setLimit(newLimit);
  };

  const handleSortChange = (newSortBy: string | null, newSortOrder: 'asc' | 'desc' | null) => {
    setSortBy(newSortBy || undefined);
    setSortOrder(newSortOrder || undefined);
  };

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  };

  const handleGlobalSearchChange = (value: string) => {
    setGlobalSearch(value);
    setPage(1); // Reset to first page when searching
  };

  useEffect(() => {
    if (selected) {
      reset({
        name: selected.name,
        description: selected.description ?? "",
      });
    } else {
      reset(defaultValues);
    }
  }, [selected]);

  return (
    <>
      <PageMeta
        title="Genre - Anivoy Admin"
        description="List of difficulties for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Genre" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={genreColumns}
          data={genres}
          isLoading={isLoadingGenre}
          onCreate={handleCreate}
          onImport={handleImport}

          serverSide={true}
          pagination={meta}
          onPaginationChange={handlePaginationChange}
          onSortChange={handleSortChange}
          onFilterChange={handleFilterChange}
          globalSearchValue={globalSearch}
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

      <Modal isOpen={isOpen("form")} onClose={() => closeModal("form")} className="max-w-[700px] m-4">
        <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">

          <div className="px-2 pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              {selected ? "Edit Genre" : "Create Genre"}
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              {selected
                ? "Update genre settings."
                : "Create a new genre."}
            </p>
          </div>

          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
            <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3">

              <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">

                <div className="col-span-2 lg:col-span-1">
                  <Label>Name</Label>
                  <Input
                    type="text"
                    placeholder="Enter genre name"
                    {...register("name")}
                    error={!!errors.name}
                    hint={errors.name?.message || ""}
                  />
                </div>

                <div className="col-span-2">
                  <Label>Description</Label>
                  <TextArea
                    placeholder="Enter genre description"
                    {...register("description")}
                  />
                </div>

              </div>
            </div>

            <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
              <Button size="sm" variant="outline" onClick={() => {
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
              Delete Genre
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.name}"</b> genre?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button size="sm" variant="outline" onClick={() => {
              closeModal("delete")
              setSelected(null);
            }}>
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
