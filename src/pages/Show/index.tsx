import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { ShowForm } from "@/schemas/showSchema";
import { useCallback, useState } from "react";
import { SubmitHandler } from "react-hook-form";
import ShowFormModal from "./ShowFormModal";

export interface Difficulty {
  id: string;
  name: string;
  colorCode: string;
}

export interface SeasonInfo {
  id: string;
  name: string;
  year: number;
  quarter: string;
}

export interface Genre {
  id: string;
  name: string;
}

export interface Show {
  id: string;
  title: string;
  alternativeTitle?: string | null;
  cover?: string | null;
  synopsis?: string | null;
  type?: "Series" | "Movie" | null;
  createdAt: string;
  updatedAt: string;
  difficulty?: Difficulty | null;
  season?: SeasonInfo | null;
  genres?: Genre[] | null;
}

export default function Show() {
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const showColumns: Column<Show>[] = [
    {
      key: "cover",
      label: "Cover",
      sortable: false,
      filterable: false,
      noWrap: true,
      render: (value, row) => (
        <div className="w-12 aspect-square">
          <img className="w-full h-full object-cover object-center rounded-full" src={value} alt={row.title} />
        </div>
      )
    },
    {
      key: "title",
      label: "Title",
      sortable: true,
      filterable: true,
      filterType: "text",
      // noWrap: true,
    },
    {
      key: "alternativeTitle",
      label: "Alt Title",
      sortable: true,
      filterable: true,
      filterType: "text",
      // noWrap: true,
      render: (value) => value || "-",
    },
    {
      key: "type",
      label: "Type",
      sortable: false,
      filterable: true,
      filterType: "text",
      noWrap: true,
      render: (value) => value || "-",
    },
    {
      key: "show",
      label: "Overall Difficulty",
      sortable: false,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.difficulty?.name || "-",
    },
    {
      key: "season",
      label: "Season",
      sortable: false,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.season?.name || "-",
    },
    {
      key: "genres",
      label: "Genres",
      sortable: false,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.genres ? (
        <div className="flex flex-wrap gap-1.5 min-w-48">
          {row.genres.map((g) => (
            <Badge key={g.name} variant="solid" color="primary" size="sm">
              {g.name}
            </Badge>
          ))}
        </div>
      ) : "-",
    },
    {
      key: "createdAt",
      label: "Created Date",
      sortable: true,
      filterable: true,
      filterType: "date",
      render: (value) =>
        new Date(value).toLocaleDateString("en-ID", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
    },
  ];

  const [selected, setSelected] = useState<Show | null>(null);

  const showApi = useApi<Show>("show");

  const { data: response, isLoading: isLoadingShow } = showApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const shows = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const createMutation = showApi.useCreate<ShowForm, Show>({
    withFiles: true,
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Show",
          message: `New ${data?.title ? `"${data?.title} "` : ""}show has been created successfully.`
        });
        onClose("show-form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Creating Show",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const updateMutation = showApi.useUpdate<ShowForm, Show>({
    withFiles: true,
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update Show",
          message: `${data?.title ? `"${data?.title} "` : ""}show has been updated successfully.`
        });
        onClose("show-form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Updating Show",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const deleteMutation = showApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Show",
          message: `Show has been deleted successfully.`
        });
        onClose("show-form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Show",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const onSubmit: SubmitHandler<ShowForm> = async (values) => {
    if (selected) {
      await updateMutation.mutateAsync({ id: selected.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  const onClose = (key: string) => {
    closeModal(key);
    setSelected(null);
  }

  const onDelete = async (id: string | number) => {
    if (!selected) {
      toastAlert({
        variant: "error",
        title: "Error Deleting Show",
        message: "There's no show selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);
  }

  const { isOpen, openModal, closeModal } = useModal("showGroup");

  const handleCreate = () => {
    setSelected(null);
    openModal("show-form");
  };

  const handleEdit = (row: Show) => {
    setSelected(row);
    openModal("show-form");
  };

  const handleDelete = (row: Show) => {
    setSelected(row);
    openModal("show-delete");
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

  return (
    <>
      <PageMeta
        title="Show - Anivoy Admin"
        description="List of difficulties for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Show" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={showColumns}
          data={shows}
          isLoading={isLoadingShow}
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

      <ShowFormModal
        isOpen={isOpen("show-form")}
        isLoading={createMutation.isPending || updateMutation.isPending}
        onSubmit={onSubmit}
        onClose={() => onClose("show-form")}
        selected={selected}
      />

      <Modal
        isOpen={isOpen("show-delete")}
        onClose={() => closeModal("show-delete")}
        className="max-w-lg m-4"
      >
        <div className="no-scrollbar relative w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">

          <div className="pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              Delete Show
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.title}"</b> show?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button size="sm" variant="outline" onClick={() => {
              closeModal("show-delete")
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
