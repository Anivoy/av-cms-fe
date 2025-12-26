import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { SceneForm, sceneSchema } from "@/schemas/sceneSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Scene } from ".";
import Select from "@/components/form/Select";
import { useApi } from "@/hooks/useApi";
import { Difficulty } from "@/pages/ShowAttributes/Difficulty";
import { Genre } from "@/pages/ShowAttributes/Genre";
import { Season } from "@/pages/ShowAttributes/Season";
import MultiSelect from "@/components/form/MultiSelect";
import { useDropzone } from "react-dropzone";

interface SceneFormModalProps {
  isLoading: boolean;
  isOpen: boolean;
  onSubmit: (data: SceneForm) => void;
  onClose: () => void;
  selected?: Scene | null;
}

export default function SceneFormModal({ isLoading, isOpen, onSubmit, onClose, selected }: SceneFormModalProps) {
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverChanged, setCoverChanged] = useState(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setCoverImage(file);
      setCoverChanged(true);

      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };


  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [],
      "image/jpg": [],
      "image/jpeg": [],
      "image/webp": [],
    },
    maxFiles: 1,
  });

  const defaultValues: SceneForm = {
    title: "",
    alternativeTitle: undefined,
    synopsis: undefined,
    type: undefined,
    genreIds: [],
    difficultyId: undefined,
    cover: undefined,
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

  const { control, register, handleSubmit, formState: { errors }, reset } = useForm<SceneForm>({
    resolver: zodResolver(sceneSchema),
    defaultValues
  });

  useEffect(() => {
    if (isOpen) {
      if (selected) {
        reset({
          title: selected.title,
          alternativeTitle: selected.alternativeTitle ?? undefined,
          synopsis: selected.synopsis ?? undefined,
          type: (selected.type as "Series" | "Movie") ?? undefined,
          genreIds: selected.genres?.map((g) => g.id) ?? [],
          difficultyId: selected.difficulty?.id ?? undefined,
          seasonId: selected.season?.id ?? undefined,
          cover: selected.cover ?? undefined,
        });

        if (selected.cover) {
          setImagePreview(selected.cover);
          setCoverChanged(false);
        }
      } else {
        reset(defaultValues);
        setCoverImage(null);
        setImagePreview(null);
      }
    } else {
      reset(defaultValues);
      setCoverImage(null);
      setImagePreview(null);
    }
  }, [isOpen, selected]);


  const handleFormSubmit = (data: SceneForm) => {
    const { cover, ...rest } = data;
    const payload: Partial<SceneForm> & { cover?: File | null } = { ...rest };

    if (coverChanged) {
      payload.cover = coverImage ?? null;
    }

    onSubmit(payload as SceneForm);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        onClose();
        reset(defaultValues);
        setCoverImage(null);
        setImagePreview(null);
      }}
      className="max-w-[700px] m-4"
    >
      <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">

        <div className="px-2 pr-14">
          <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
            {selected ? "Edit Scene" : "Create Scene"}
          </h4>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400 lg:mb-7">
            {selected
              ? "Update scene settings."
              : "Create a new scene."}
          </p>
        </div>

        <form className="flex flex-col" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3">

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div className="col-span-2">
                <Label>Cover</Label>

                {!imagePreview && (
                  <div
                    {...getRootProps()}
                    className={`
                      cursor-pointer rounded-lg border border-dashed p-6 transition
                      ${isDragActive
                        ? "border-brand-500 bg-gray-100 dark:bg-gray-800"
                        : "border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
                      }
                    `}
                  >
                    <input {...getInputProps()} />

                    <p className="text-center text-sm text-gray-700 dark:text-gray-400">
                      <strong>Click to upload</strong> or drag & drop an image here
                    </p>
                    <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-500">
                      PNG, JPG, JPEG, WebP • Max 1 file
                    </p>
                  </div>
                )}

                {imagePreview && (
                  <div className="relative flex items-start gap-4 mt-2">
                    <img
                      src={imagePreview}
                      alt="Cover"
                      className="h-64 w-auto rounded-lg object-cover"
                    />

                    <div className="flex flex-col gap-4">
                      <Button
                        size="xs"
                        variant="outlined"
                        onClick={() => {
                          setCoverImage(null);
                          setImagePreview(null);
                          setCoverChanged(true);
                        }}
                      >
                        Clear Image
                      </Button>

                      <Button
                        variant="contained"
                        size="xs"
                        {...getRootProps()}
                        className="cursor-pointer"
                      >
                        <input {...getInputProps()} />
                        Change Image
                      </Button>

                    </div>
                  </div>
                )}
              </div>


              <div className="col-span-2">
                <Label>Title</Label>
                <Input
                  type="text"
                  placeholder="Enter scene title"
                  {...register("title")}
                  error={!!errors.title}
                  hint={errors.title?.message || ""}
                />
              </div>

              <div className="col-span-2">
                <Label>Alternative Title</Label>
                <Input
                  type="text"
                  placeholder="Enter scene alternative title"
                  {...register("alternativeTitle")}
                  error={!!errors.alternativeTitle}
                  hint={errors.alternativeTitle?.message || ""}
                />
              </div>

              <div className="col-span-2">
                <Label>Synopsis</Label>
                <TextArea
                  placeholder="Enter scene synopsis"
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
              variant="outlined"
              onClick={() => {
                onClose();
                reset(defaultValues);
                setCoverImage(null);
                setImagePreview(null);
              }}
            >
              Close
            </Button>
            <Button size="sm" type="submit" loading={isLoading}>
              {selected ? "Save Changes" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  )
}