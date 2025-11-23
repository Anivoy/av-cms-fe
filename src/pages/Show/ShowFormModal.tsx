import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { ShowForm, showSchema } from "@/schemas/showSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Show } from ".";
import Select from "@/components/form/Select";
import { useApi } from "@/hooks/useApi";
import { Difficulty } from "@/pages/ShowAttributes/Difficulty";
import { Genre } from "@/pages/ShowAttributes/Genre";
import { Season } from "@/pages/ShowAttributes/Season";
import MultiSelect from "@/components/form/MultiSelect";

interface ShowFormModalProps {
  isLoading: boolean;
  isOpen: boolean;
  onSubmit: (data: ShowForm) => void;
  onClose: () => void;
  selected?: Show | null;
}

export default function ShowFormModal({ isLoading, isOpen, onSubmit, onClose, selected }: ShowFormModalProps) {
  const defaultValues: ShowForm = {
    title: "",
    alternativeTitle: undefined,
    synopsis: undefined,
    type: undefined,
    genreIds: [],
    difficultyId: undefined,
    seasonId: undefined,
  };

  const difficultyApi = useApi<Difficulty>("difficulty");
  const { data: difficultyOptions = [] } = difficultyApi.useFetchList({
    limit: 0,
    sortBy: "multiplier",
    sortOrder: "asc"
  });

  const seasonApi = useApi<Season>("season");
  const { data: seasonOptions = [] } = seasonApi.useFetchList({
    limit: 0,
    sortBy: "year"
  });

  const genreApi = useApi<Genre>("genre");
  const { data: genreOptions = [] } = genreApi.useFetchList({
    limit: 0,
  });

  const { control, register, handleSubmit, formState: { errors }, reset } = useForm<ShowForm>({
    resolver: zodResolver(showSchema),
    defaultValues
  });

  useEffect(() => {
  if (isOpen) {
    if (selected) {
      console.log({selected});
      reset({
        title: selected.title,
        alternativeTitle: selected.alternativeTitle ?? "",
        synopsis: selected.synopsis ?? "",
        type: (selected.type as "Series" | "Movie") ?? "Series",
        genreIds: selected.genres?.map((g) => g.id) ?? [],
        difficultyId: selected.difficulty?.id ?? "",
        seasonId: selected.season?.id ?? "",
      });
    } else {
      reset(defaultValues);
    }
  } else {
    reset(defaultValues);
  }
}, [isOpen, selected]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        onClose();
        reset(defaultValues);
      }}
      className="max-w-[700px] m-4"
    >
      <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">

        <div className="px-2 pr-14">
          <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
            {selected ? "Edit Show" : "Create Show"}
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            {selected
              ? "Update show settings."
              : "Create a new show."}
          </p>
        </div>

        <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
          <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3">

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">

              <div className="col-span-2">
                <Label>Title</Label>
                <Input
                  type="text"
                  placeholder="Enter show title"
                  {...register("title")}
                  error={!!errors.title}
                  hint={errors.title?.message || ""}
                />
              </div>

              <div className="col-span-2">
                <Label>Alternative Title</Label>
                <Input
                  type="text"
                  placeholder="Enter show alternative title"
                  {...register("alternativeTitle")}
                  error={!!errors.alternativeTitle}
                  hint={errors.alternativeTitle?.message || ""}
                />
              </div>

              <div className="col-span-2">
                <Label>Synopsis</Label>
                <TextArea
                  placeholder="Enter show synopsis"
                  {...register("synopsis")}
                />
              </div>

              <div className="col-span-2">
                <Label>Difficulty</Label>
                <Controller
                  name="difficultyId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={difficultyOptions.map((d) => ({ value: d.id, label: d.name }))}
                      placeholder="Select difficulty"
                      value={field.value}
                      onChange={field.onChange}
                      clearable
                      searchable
                    />
                  )}
                />
              </div>

              <div className="col-span-2 md:col-span-1">
                <Label>Type</Label>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={[
                        { value: "Series", label: "Series" },
                        { value: "Movie", label: "Movie" },
                      ]}
                      placeholder="Select type"
                      value={field.value}
                      onChange={field.onChange}
                      clearable
                      searchable
                    />
                  )}
                />
              </div>

              <div className="col-span-2 md:col-span-1">
                <Label>Season</Label>
                <Controller
                  name="seasonId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={seasonOptions.map((s) => ({ value: s.id, label: s.name })) || []}
                      placeholder="Select season"
                      value={field.value}
                      onChange={field.onChange}
                      clearable
                      searchable
                    />
                  )}
                />
              </div>

              <div className="col-span-2">
                <Label>Genres</Label>
                <Controller
                  name="genreIds"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      options={genreOptions.map((g) => ({ value: g.id, text: g.name })) || []}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>

            </div>
          </div>

          <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onClose();
                reset(defaultValues);
              }}
            >
              Close
            </Button>
            <Button size="sm" type="submit" loading={
              isLoading
            }>
              {selected ? "Save Changes" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>

  )
}