import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useApi } from "@/hooks/useApi";
import { useModal } from "@/hooks/useModal";
import { TrashBinIcon, EyeIcon } from "@/icons";
import { useCallback, useState } from "react";
import type { GameMode } from "@/types/gameMode";
import { usePageNavigation } from "@/hooks/usePageNavigation";

export default function GameMode() {
  const PATH = "game-mode";

  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | undefined>();
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalSearch, setGlobalSearch] = useState<string>("");

  const gameModeColumns: Column<GameMode>[] = [
    {
      key: "order",
      label: "Order",
      sortable: true,
      filterable: false,
      noWrap: true,
      render: (value) => value || "-",
    },
    {
      key: "title",
      label: "Title",
      sortable: true,
      filterable: true,
      filterType: "text",
      noWrap: true,
    },
    {
      key: "description",
      label: "Description",
      sortable: false,
      filterable: true,
      filterType: "text",
      noWrap: false,
      render: (value) => {
        if (!value) return "-";
        const truncated = value.length > 80 ? `${value.substring(0, 80)}...` : value;
        return (
          <span className="text-sm text-gray-600 dark:text-gray-400" title={value}>
            {truncated}
          </span>
        );
      },
    },
    {
      key: "count",
      label: "Total Rounds",
      sortable: false,
      filterable: false,
      noWrap: true,
      render: (_, row) => {
        if (!row?.sceneQueryConfig?.count) return "-";
        return (
          <Badge variant="solid" color="primary" size="sm">
            {row.sceneQueryConfig.count} rounds
          </Badge>
        );
      },
    },
    {
      key: "playTimeEstimateMinutes",
      label: "Play Time",
      sortable: true,
      filterable: false,
      noWrap: true,
      render: (value) => {
        if (!value) return "-";
        return (
          <Badge variant="solid" color="dark" size="sm">
            {value} min
          </Badge>
        );
      },
    },
    // {
    //   key: "rewardMultiplier",
    //   label: "Reward Multiplier",
    //   sortable: true,
    //   filterable: false,
    //   noWrap: true,
    //   render: (value) => {
    //     if (!value) return "-";
    //     return (
    //       <Badge variant="solid" color="dark" size="sm">
    //         {value}x
    //       </Badge>
    //     );
    //   },
    // },
    {
      key: "createdAt",
      label: "Created Date",
      sortable: true,
      filterable: true,
      filterType: "date",
      noWrap: true,
      render: (value) => {
        if (!value) return "-";
        return new Date(value).toLocaleDateString("en-ID", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      },
    },
  ];

  const [selected, setSelected] = useState<GameMode | null>(null);

  const gameModeApi = useApi<GameMode>(PATH);

  const { data: response, isLoading: isLoadingGameMode } = gameModeApi.useFetchListWithMeta({
    page,
    limit,
    sortBy,
    sortOrder,
    search: globalSearch,
    ...filters,
  });

  const gameModes = response?.data || [];
  const meta = {
    page: response?.meta?.page ?? 1,
    limit: response?.meta?.limit ?? 10,
    total: response?.meta?.total ?? 0,
    totalPages: response?.meta?.totalPages ?? 0,
  };

  const deleteMutation = gameModeApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Game Mode",
          message: `Game mode has been deleted successfully.`
        });
        closeModal("delete");
        setSelected(null);
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Game Mode",
        message: err?.message || "Something happened, please try again later."
      })
    }
  });

  const onClose = (key: string) => {
    closeModal(key);
    setSelected(null);
  }

  const onDelete = async (id: string | number) => {
    if (!selected) {
      toastAlert({
        variant: "error",
        title: "Error Deleting Game Mode",
        message: "There's no game mode selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);
  }

  const { isOpen, openModal, closeModal } = useModal("gameModeGroup");
  const navigation = usePageNavigation();

  const handleCreate = () => {
    navigation(`/${PATH}/create`);
  }

  const handleDetail = (row: GameMode) => {
    navigation(`/${PATH}/id/${row.id}`);
  };

  const handleDelete = (row: GameMode) => {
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

  return (
    <>
      <PageMeta
        title="Game Mode - Anivoy Admin"
        description="List of game modes for Anivoy Admin"
      />
      <PageBreadcrumb pageTitle="List of Game Mode" enableBigTitle />
      <div className="space-y-6">
        <AdvancedTable
          columns={gameModeColumns}
          data={gameModes}
          isLoading={isLoadingGameMode}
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
                onClick={() => handleDetail(row)}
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
          )}
        />
      </div>

      <Modal isOpen={isOpen("delete")} onClose={() => onClose("delete")} className="max-w-lg m-4">
        <div className="no-scrollbar relative w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-8">

          <div className="pr-14">
            <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              Delete Game Mode
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
              Are you sure you want to delete <b>"{selected?.title}"</b> game mode?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button
              size="sm"
              variant="outlined"
              onClick={() => onClose("delete")}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              color="error"
              type="button"
              loading={deleteMutation.isPending}
              onClick={() => selected && onDelete(selected.id)}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}