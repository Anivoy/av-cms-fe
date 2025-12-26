import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { EyeIcon, TrashBinIcon } from "@/icons";
import { useCallback, useState } from "react";
import type { Scene } from "@/types/scene";
import { usePageNavigation } from "@/hooks/usePageNavigation";
import Badge from "@/components/ui/badge/Badge";
import { formatLatLng } from "@/lib/formatLatLng";

export default function Scene() {
  const PATH = "scene";

  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const navigation = usePageNavigation();

  const sceneColumns: Column<Scene>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      filterable: true,
      filterType: "text",
    },
    {
      key: "show",
      label: "Show",
      sortable: true,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.show?.title,
    },
    {
      key: "latitude",
      label: "Latitude",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true,
      render: (value) => value ? <Badge variant="solid" size="sm">{formatLatLng(value, 4)}...</Badge> : "-",
    },
    {
      key: "longitude",
      label: "Longitude",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true,
      render: (value) => value ? <Badge variant="solid" size="sm">{formatLatLng(value, 4)}...</Badge> : "-",
    },
    {
      key: "difficulty",
      label: "Difficulty",
      sortable: true,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.difficulty?.name ? <Badge variant="solid" color="dark" size="sm">{row.difficulty.name}</Badge> : "-",
    },
    {
      key: "city",
      label: "City",
      sortable: true,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.city?.name || "-",
    },
    {
      key: "prefecture",
      label: "Prefecture",
      sortable: true,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.prefecture?.name || "-",
    },
    {
      key: "region",
      label: "Region",
      sortable: true,
      filterable: true,
      filterType: "text",
      render: (_, row) => row?.region?.name || "-",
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

  const [selected, setSelected] = useState<Scene | null>(null);

  const sceneApi = useApi<Scene>(PATH);

  const { data: response, isLoading: isLoadingScene } = sceneApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const scenes = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const deleteMutation = sceneApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Scene",
          message: `Scene has been deleted successfully.`
        });
        onClose("scene-form");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Scene",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  const onClose = (key: string) => {
    closeModal(key);
    setSelected(null);
  }

  const onDelete = async (id: string | number) => {
    if (!selected) {
      toastAlert({
        variant: "error",
        title: "Error Deleting Scene",
        message: "There's no scene selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);
  }

  const { isOpen, openModal, closeModal } = useModal("sceneGroup");

  const handleCreate = () => {
    navigation(`/${PATH}/create`);
  }

  const handleDetail = (id: string | number) => {
    navigation(`/${PATH}/id/${id}`);
  }

  const handleDelete = (row: Scene) => {
    setSelected(row);
    openModal("scene-delete");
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
        title="Scene - Anivoy Admin"
        description="List of scenes for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Scene" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={sceneColumns}
          data={scenes}
          isLoading={isLoadingScene}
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
                startIcon={<EyeIcon className="size-4 -ml-[2px]" />}
                onClick={() => handleDetail(row.id)}
              >
                View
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

      <Modal
        isOpen={isOpen("scene-delete")}
        onClose={() => closeModal("scene-delete")}
        className="max-w-lg m-4"
      >
        <div className="no-scrollbar relative w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">

          <div className="pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              Delete Scene
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.name}"</b> scene?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button size="sm" variant="outlined" onClick={() => {
              closeModal("scene-delete")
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
