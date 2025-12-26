import { useState } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDropzone } from "react-dropzone";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { sceneSchema, type SceneForm } from "@/schemas/sceneSchema";
import { useApi } from "@/hooks/useApi";

import type { Scene } from "@/types/scene";
import type { Difficulty } from "@/types/difficulty";
import type { Show } from "@/types/show";
import type { Region } from "@/types/region";
import type { Prefecture } from "@/types/prefecture";
import type { City } from "@/types/city";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import { XMarkIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import { useNavigate } from "react-router";

export default function SceneCreate() {
  const navigate = useNavigate();

  const [snippetImage, setSnippetImage] = useState<File | null>(null);
  const [snippetPreview, setSnippetPreview] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState<string | null>(null);

  // API hooks
  const sceneApi = useApi<Scene>("scene");
  const showApi = useApi<Show>("show");
  const difficultyApi = useApi<Difficulty>("difficulty");
  const regionApi = useApi<Region>("region");
  const prefectureApi = useApi<Prefecture>("prefecture");
  const cityApi = useApi<City>("city");

  // Fetch options
  const { data: showOptions = [], isFetching: isLoadingShow } = showApi.useFetchList(
    {
      limit: 0,
      search: showSearch,
    },
    {
      queryOptions: { enabled: !!showSearch }
    }
  );

  const { data: difficultyOptions = [], isFetching: isLoadingDifficulty } = difficultyApi.useFetchList({
    limit: 0,
    sortBy: "multiplier",
    sortOrder: "asc",
  });

  const { data: regionOptions = [], isFetching: isLoadingRegion } = regionApi.useFetchList({
    limit: 0,
  });

  // Form setup
  const defaultValues: SceneForm = {
    name: "",
    description: undefined,
    latitude: 0,
    longitude: 0,
    showId: "",
    difficultyId: "",
    cityId: undefined,
    prefectureId: undefined,
    regionId: undefined
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sceneSchema),
    defaultValues,
  });

  const selectedRegionId = watch("regionId");
  const selectedPrefectureId = watch("prefectureId");

  // Fetch prefectures based on selected region
  const { data: prefectureOptions = [], isFetching: isLoadingPrefecture } = prefectureApi.useFetchList(
    {
      limit: 0,
      regionId: selectedRegionId,
    },
    {
      queryOptions: { enabled: !!selectedRegionId }
    }
  );

  // Fetch cities based on selected prefecture
  const { data: cityOptions = [], isFetching: isLoadingCity } = cityApi.useFetchList(
    {
      limit: 0,
      prefectureId: selectedPrefectureId,
    },
    {
      queryOptions: { enabled: !!selectedPrefectureId }
    }
  );

  // Create mutation
  const createMutation = sceneApi.useCreate<SceneForm, Scene>({
    withFiles: true,
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Scene",
          message: `New ${data?.name ? `"${data?.name}" ` : ""}scene has been created successfully.`,
        });
        navigate("/scene", { replace: true });
      },
      onError: (err) =>
        toastAlert({
          variant: "error",
          title: "Error Creating Scene",
          message: err?.message || "Something happened, please try again later.",
        }),
    },
  });

  const onDropSnippet = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSnippetImage(file);
      const reader = new FileReader();
      reader.onload = () => setSnippetPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const {
    getRootProps: getSnippetRootProps,
    getInputProps: getSnippetInputProps,
    isDragActive: isSnippetDragActive,
  } = useDropzone({
    onDrop: onDropSnippet,
    accept: {
      "image/png": [],
      "image/jpg": [],
      "image/jpeg": [],
      "image/webp": [],
    },
    maxFiles: 1,
  });

  const clearSnippetImage = () => {
    setSnippetImage(null);
    setSnippetPreview(null);
  };

  const onDropReference = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setReferenceImage(file);
      const reader = new FileReader();
      reader.onload = () => setReferencePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const {
    getRootProps: getReferenceRootProps,
    getInputProps: getReferenceInputProps,
    isDragActive: isReferenceDragActive,
  } = useDropzone({
    onDrop: onDropReference,
    accept: {
      "image/png": [],
      "image/jpg": [],
      "image/jpeg": [],
      "image/webp": [],
    },
    maxFiles: 1,
  });

  const clearReferenceImage = () => {
    setReferenceImage(null);
    setReferencePreview(null);
  };

  const onSubmit: SubmitHandler<SceneForm> = async (values) => {
    const payload: Partial<SceneForm> & { snippet?: File | null, reference?: File | null } = values;
    if (snippetImage) {
      payload.snippet = snippetImage
    }
    if (referenceImage) {
      payload.reference = referenceImage
    }

    await createMutation.mutateAsync(payload as SceneForm);
  };

  return (
    <>
      <PageMeta
        title="Create Scene - Anivoy Admin"
        description="Scene creation page for anivoy"
      />
      <PageBreadcrumb
        items={[{ label: "List of Scene", to: "/scene" }]}
        enableBigTitle
        pageTitle="Create Scene"
      />
      <div className="grid grid-cols-12 gap-8">
        <ComponentCard
          title="Upload Images"
          desc="Show snippets and their real life locations."
          className="col-span-12 sm:col-span-6 lg:col-span-4 h-fit"
          bodyClassName="overflow-y-auto max-h-[720px]"
        >
          {/* Snippet Image */}
          <div>
            <Label>
              Snippet (Show)
            </Label>
            {!snippetPreview ? (
              <div
                {...getSnippetRootProps()}
                className={`
                    cursor-pointer rounded-lg border border-dashed p-6 transition
                    ${isSnippetDragActive
                    ? "border-brand-500 bg-gray-100 dark:bg-gray-800"
                    : "border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
                  }
                  `}
              >
                <input {...getSnippetInputProps()} />
                <p className="text-center text-sm text-gray-700 dark:text-gray-400">
                  <strong>Click to upload</strong> or drag & drop
                </p>
                <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-500">
                  PNG, JPG, JPEG, WebP
                </p>
              </div>
            ) : (
              <div className="relative flex flex-col rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                <button
                  type="button"
                  onClick={clearSnippetImage}
                  className="absolute right-2 top-2 z-10 rounded-full bg-gray-800 p-1 text-white hover:bg-gray-700 transition"
                >
                  <XMarkIcon className="size-4" />
                </button>
                <img
                  src={snippetPreview}
                  alt="Snippet"
                  className="w-full object-cover object-center aspect-video"
                />
                <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    variant="outlined"
                    size="xs"
                    {...getSnippetRootProps()}
                    className="w-full cursor-pointer"
                  >
                    <input {...getSnippetInputProps()} />
                    Change Image
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Reference Image */}
          <div>
            <Label>
              Reference (Real Location)
            </Label>
            {!referencePreview ? (
              <div
                {...getReferenceRootProps()}
                className={`
                    cursor-pointer rounded-lg border border-dashed p-6 transition
                    ${isReferenceDragActive
                    ? "border-brand-500 bg-gray-100 dark:bg-gray-800"
                    : "border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
                  }
                  `}
              >
                <input {...getReferenceInputProps()} />
                <p className="text-center text-sm text-gray-700 dark:text-gray-400">
                  <strong>Click to upload</strong> or drag & drop
                </p>
                <p className="mt-1 text-center text-xs text-gray-500 dark:text-gray-500">
                  PNG, JPG, JPEG, WebP
                </p>
              </div>
            ) : (
              <div className="relative flex flex-col rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                <button
                  type="button"
                  onClick={clearReferenceImage}
                  className="absolute right-2 top-2 z-10 rounded-full bg-gray-800 p-1 text-white hover:bg-gray-700 transition"
                >
                  <XMarkIcon className="size-4" />
                </button>
                <img
                  src={referencePreview}
                  alt="Reference"
                  className="w-full object-cover object-center aspect-video"
                />
                <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    variant="outlined"
                    size="xs"
                    {...getReferenceRootProps()}
                    className="w-full cursor-pointer"
                  >
                    <input {...getReferenceInputProps()} />
                    Change Image
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ComponentCard>

        {/* Form Section */}
        <ComponentCard
          title="Details"
          desc="Please fill out the scene details."
          className="col-span-12 sm:col-span-6 lg:col-span-8 h-fit"
        >
          <div className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div className="col-span-2">
                <Label>Name</Label>
                <Input
                  type="text"
                  placeholder="Enter scene name"
                  {...register("name")}
                  error={!!errors.name}
                  hint={errors.name?.message || ""}
                />
              </div>

              <div className="col-span-2">
                <Label>Description</Label>
                <TextArea
                  placeholder="Enter scene description (optional)"
                  {...register("description")}
                />
              </div>

              <div className="col-span-2">
                <Label>Show</Label>
                <Controller
                  name="showId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={showOptions.map((s) => ({
                        value: s.id,
                        label: s.title ?? s.alternativeTitle ?? "",
                      }))}
                      placeholder="Select show"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      clearable
                      searchable
                      loading={isLoadingShow}
                      onSearchChange={(query) =>
                        setShowSearch(typeof query === "string" && query !== "" ? query : null)
                      }
                    />
                  )}
                />
                {errors.showId && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.showId.message}
                  </p>
                )}
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Latitude</Label>
                <Input
                  type="text"
                  placeholder="e.g., 35.6762"
                  {...register("latitude")}
                  error={!!errors.latitude}
                  hint={errors.latitude?.message || "Range: -90 to 90"}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Longitude</Label>
                <Input
                  type="text"
                  placeholder="e.g., 139.6503"
                  {...register("longitude")}
                  error={!!errors.longitude}
                  hint={errors.longitude?.message || "Range: -180 to 180"}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Difficulty</Label>
                <Controller
                  name="difficultyId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={difficultyOptions.map((d) => ({
                        value: d.id,
                        label: d.name,
                      }))}
                      placeholder="Select difficulty"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      clearable
                      searchable
                      loading={isLoadingDifficulty}
                    />
                  )}
                />
                {errors.difficultyId && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.difficultyId.message}
                  </p>
                )}
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Region (Optional)</Label>
                <Controller
                  name="regionId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={regionOptions.map((r) => ({
                        value: r.id,
                        label: r.name,
                      }))}
                      placeholder="Select region"
                      value={field.value ?? undefined}
                      onChange={(value) => {
                        field.onChange(value || null);
                        setValue("prefectureId", null, { shouldValidate: true });
                        setValue("cityId", null, { shouldValidate: true });
                      }}
                      clearable
                      searchable
                      loading={isLoadingRegion}
                    />
                  )}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Prefecture (Optional)</Label>
                <Controller
                  name="prefectureId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={prefectureOptions.map((p) => ({
                        value: p.id,
                        label: p.name,
                      }))}
                      placeholder={
                        selectedRegionId
                          ? "Select prefecture"
                          : "Select region first"
                      }
                      value={field.value ?? undefined}
                      onChange={(value) => {
                        field.onChange(value || null);
                        setValue("cityId", null, { shouldValidate: true });
                      }}
                      clearable
                      searchable
                      loading={isLoadingPrefecture}
                      disabled={!selectedRegionId}
                    />
                  )}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>City (Optional)</Label>
                <Controller
                  name="cityId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={cityOptions.map((c) => ({
                        value: c.id,
                        label: c.name,
                      }))}
                      placeholder={
                        selectedPrefectureId
                          ? "Select city"
                          : "Select prefecture first"
                      }
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      clearable
                      searchable
                      loading={isLoadingCity}
                      disabled={!selectedPrefectureId}
                    />
                  )}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                size="sm"
                variant="outlined"
                onClick={() => navigate("/scene")}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                type="button"
                onClick={handleSubmit(onSubmit)}
                loading={createMutation.isPending}
              >
                Submit
              </Button>
            </div>
          </div>
        </ComponentCard>
      </div>
    </>
  );
}