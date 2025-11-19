import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import AdvancedTable, { Column } from "@/components/tables/AdvancedTable";

interface Scene {
  id: number;
  anime: string;
  episode: number;
  difficulty: string;
  prefecture?: string;
  href?: string;
}


export default function AdvancedTables() {
  const sceneColumns: Column<Scene>[] = [
    { key: "anime", label: "Anime", sortable: true },
    { key: "episode", label: "Episode", sortable: true },
    { key: "difficulty", label: "Difficulty", sortable: true },
    { key: "prefecture", label: "Prefecture", sortable: true },
  ];

  const sceneData: Scene[] = [
    {
      id: 1,
      anime: "A Place Further Than The Universe",
      episode: 3,
      difficulty: "easy",
      prefecture: "Tokyo",
      href: `/sceme/id/1`
    },
    {
      id: 2,
      anime: "Hyouka",
      episode: 7,
      difficulty: "medium",
      prefecture: "Gifu",
      href: `/sceme/id/2`
    },
    {
      id: 3,
      anime: "Liz and the Blue Bird",
      episode: 1,
      difficulty: "hard",
      prefecture: "Kyoto",
      href: `/sceme/id/3`
    },
    {
      id: 4,
      anime: "Vivy: Fluorite Eye’s Song",
      episode: 10,
      difficulty: "medium",
      prefecture: "Kanagawa",
      href: `/sceme/id/4`
    },
  ];

  return (
    <>
      <PageMeta
        title="React.js Advanced Tables Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is React.js Advanced Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Advanced Tables" enableBigTitle={false} />
      <div className="space-y-6">
        <AdvancedTable columns={sceneColumns} data={sceneData} />
      </div>
    </>
  );
}
