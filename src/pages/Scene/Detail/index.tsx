import { useState, useEffect, useMemo } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDropzone } from "react-dropzone";
import { useParams } from "react-router";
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
import { PencilIcon, TrashBinIcon, XMarkIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import { Modal } from "@/components/ui/modal";
import { useModal } from "@/hooks/useModal";

export default function SceneDetail() {
  const { id } = useParams<{ id: string }>();
  const [isEditMode, setIsEditMode] = useState(false);

  const [snippetImage, setSnippetImage] = useState<File | null>(null);
  const [snippetPreview, setSnippetPreview] = useState<string | null>(null);
  const [snippetChanged, setSnippetChanged] = useState(false);

  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);
  const [referenceChanged, setReferenceChanged] = useState(false);

  const [showSearch, setShowSearch] = useState<string | null>(null);

  // API hooks
  const sceneApi = useApi<Scene>("scene");
  const showApi = useApi<Show>("show");
  const difficultyApi = useApi<Difficulty>("difficulty");
  const regionApi = useApi<Region>("region");
  const prefectureApi = useApi<Prefecture>("prefecture");
  const cityApi = useApi<City>("city");

  // Fetch scene data
  const { data: scene, isLoading: isLoadingScene } = sceneApi.useFetchOne(id);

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

  const showOptionsWithSelected = useMemo(() => {
    const selected = scene?.show;
    if (!selected) return showOptions;

    const isInOptions = showOptions.some(s => s.id === selected.id);
    if (isInOptions) return showOptions;

    return [selected, ...showOptions];
  }, [showOptions, scene?.show]);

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
    reset,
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
      queryOptions: { enabled: !!selectedRegionId && isEditMode }
    }
  );

  // Fetch cities based on selected prefecture
  const { data: cityOptions = [], isFetching: isLoadingCity } = cityApi.useFetchList(
    {
      limit: 0,
      prefectureId: selectedPrefectureId,
    },
    {
      queryOptions: { enabled: !!selectedPrefectureId && isEditMode }
    }
  );

  // Populate form when scene data is loaded
  useEffect(() => {
    if (scene) {
      reset({
        name: scene.name,
        description: scene.description,
        latitude: scene.latitude,
        longitude: scene.longitude,
        showId: scene.show?.id || "",
        difficultyId: scene.difficulty?.id || "",
        cityId: scene.city?.id || undefined,
        prefectureId: scene.prefecture?.id || undefined,
        regionId: scene.region?.id || undefined
      });

      // Set image previews from existing data
      if (scene.imagePairs?.snippetUrl) {
        setSnippetPreview(scene.imagePairs.snippetUrl);
      }
      if (scene.imagePairs?.referenceUrl) {
        setReferencePreview(scene.imagePairs.referenceUrl);
      }
    }
  }, [scene, reset]);

  // Update mutation
  const updateMutation = sceneApi.useUpdate<Partial<SceneForm> & { snippet?: File; reference?: File }, Scene>({
    withFiles: true,
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Update Scene",
          message: `Scene "${data?.name}" has been updated successfully.`,
        });
        setIsEditMode(false);
        setSnippetChanged(false);
        setReferenceChanged(false);
        setSnippetImage(null);
        setReferenceImage(null);
      },
      onError: (err) =>
        toastAlert({
          variant: "error",
          title: "Error Updating Scene",
          message: err?.message || "Something happened, please try again later.",
        }),
    },
  });

  // Delete mutation
  const deleteMutation = sceneApi.useDelete({
    mutationOptions: {
      onSuccess: () => {
        toastAlert({
          variant: "success",
          title: "Delete Scene",
          message: `Scene has been deleted successfully.`
        });
        closeModal("scene-delete");
      },
      onError: (err) => toastAlert({
        variant: "error",
        title: "Error Deleting Scene",
        message: err?.message || "Something happened, please try again later."
      })
    }
  })

  // Image upload handlers for snippet
  const onDropSnippet = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSnippetImage(file);
      setSnippetChanged(true);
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
    disabled: !isEditMode,
  });

  const clearSnippetImage = () => {
    setSnippetImage(null);
    setSnippetPreview(scene?.imagePairs?.snippetUrl || null);
    setSnippetChanged(false);
  };

  // Image upload handlers for reference
  const onDropReference = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setReferenceImage(file);
      setReferenceChanged(true);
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
    disabled: !isEditMode,
  });

  const clearReferenceImage = () => {
    setReferenceImage(null);
    setReferencePreview(scene?.imagePairs?.referenceUrl || null);
    setReferenceChanged(false);
  };

  // Get only changed fields for PATCH request
  const getUpdatedFields = (formData: SceneForm): Partial<SceneForm> => {
    if (!scene) return formData;

    const updates: Partial<SceneForm> = {};

    if (formData.name !== scene.name) updates.name = formData.name;
    if (formData.description !== scene.description) updates.description = formData.description;
    if (formData.latitude !== scene.latitude) updates.latitude = formData.latitude;
    if (formData.longitude !== scene.longitude) updates.longitude = formData.longitude;
    if (formData.showId !== scene.show?.id) updates.showId = formData.showId;
    if (formData.difficultyId !== scene.difficulty?.id) updates.difficultyId = formData.difficultyId;
    if (formData.cityId !== scene.city?.id) updates.cityId = formData.cityId;
    if (formData.prefectureId !== scene.prefecture?.id) updates.prefectureId = formData.prefectureId;
    if (formData.regionId !== scene.region?.id) updates.regionId = formData.regionId;

    return updates;
  };

  const onSubmit: SubmitHandler<SceneForm> = async (values) => {
    if (!id) return;

    const updatedFields = getUpdatedFields(values);
    const payload: Partial<SceneForm> & { snippet?: File; reference?: File } = updatedFields;

    // Only include images if they were changed
    if (snippetChanged && snippetImage) {
      payload.snippet = snippetImage;
    }
    if (referenceChanged && referenceImage) {
      payload.reference = referenceImage;
    }

    // Only update if there are changes
    if (Object.keys(payload).length === 0) {
      toastAlert({
        variant: "info",
        title: "No Changes",
        message: "No changes detected to update.",
      });
      return;
    }

    await updateMutation.mutateAsync({ id, data: payload as any });
  };

  const onDelete = async (id: string | number) => {
    if (!id) {
      toastAlert({
        variant: "error",
        title: "Error Deleting Scene",
        message: "There's no scene selected for deletion."
      });
      return;
    }

    await deleteMutation.mutateAsync(id);
  }

  const handleCancel = () => {
    if (scene) {
      reset({
        name: scene.name,
        description: scene.description,
        latitude: scene.latitude,
        longitude: scene.longitude,
        showId: scene.show?.id || "",
        difficultyId: scene.difficulty?.id || "",
        cityId: scene.city?.id || undefined,
        prefectureId: scene.prefecture?.id || undefined,
        regionId: scene.region?.id || undefined
      });

      // Reset images to original
      setSnippetPreview(scene.imagePairs?.snippetUrl || null);
      setReferencePreview(scene.imagePairs?.referenceUrl || null);
      setSnippetImage(null);
      setReferenceImage(null);
      setSnippetChanged(false);
      setReferenceChanged(false);
    }
    setIsEditMode(false);
  };


  const { isOpen, openModal, closeModal } = useModal("sceneGroup");

  if (isLoadingScene) {
    return (
      <>
        <PageMeta title="Loading... - Anivoy Admin" description="Scene detail page for anivoy" />
        <PageBreadcrumb
          items={[{ label: "List of Scene", to: "/scene" }]}
          enableBigTitle
          pageTitle="Scene Detail"
        />
        <div className="grid grid-cols-12 gap-8">
          {/* Image Section Skeleton */}
          <ComponentCard
            title="Images"
            desc="Show snippets and their real life locations."
            className="col-span-12 sm:col-span-6 lg:col-span-4 h-fit"
          >
            <div className="space-y-6">
              {/* Snippet Skeleton */}
              <div>
                <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="w-full aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              </div>
              {/* Reference Skeleton */}
              <div>
                <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="w-full aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              </div>
            </div>
          </ComponentCard>

          {/* Details Section Skeleton */}
          <ComponentCard
            title="Details"
            desc="Scene information."
            className="col-span-12 sm:col-span-6 lg:col-span-8 h-fit"
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              {/* Name - Full width */}
              <div className="col-span-2">
                <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* Description - Full width */}
              <div className="col-span-2">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="space-y-2">
                  <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </div>
              </div>

              {/* Show - Full width */}
              <div className="col-span-2">
                <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* Latitude */}
              <div className="col-span-2 lg:col-span-1">
                <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* Longitude */}
              <div className="col-span-2 lg:col-span-1">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* Difficulty */}
              <div className="col-span-2 lg:col-span-1">
                <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* Region */}
              <div className="col-span-2 lg:col-span-1">
                <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* Prefecture */}
              <div className="col-span-2 lg:col-span-1">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>

              {/* City */}
              <div className="col-span-2 lg:col-span-1">
                <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded mb-2 animate-pulse"></div>
                <div className="h-6 w-28 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </div>
            </div>

            {/* Action Buttons Skeleton */}
            <div className="flex items-center gap-3 px-2 mt-6 lg:justify-between">
              <div className="h-9 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-9 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
          </ComponentCard>
        </div>
      </>
    );
  }

  if (!scene) {
    return (
      <>
        <PageMeta title="Not Found - Anivoy Admin" description="Scene not found" />
        <PageBreadcrumb
          items={[{ label: "List of Scene", to: "/scene" }]}
          enableBigTitle
          pageTitle="Scene Detail"
        />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Scene not found</p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              The scene you're looking for doesn't exist or has been deleted.
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title={`${scene.name} - Anivoy Admin`}
        description="Scene detail page for anivoy"
      />
      <PageBreadcrumb
        overrideBreadcrumbs={[
          { label: "Home", to: "/" },
          { label: "List of Scene", to: "/scene" },
          { label: scene.name.slice(0, 30).trim() + "..." },
        ]}
        enableBigTitle
        pageTitle="Scene Detail"
      />
      <div className="grid grid-cols-12 gap-8">
        <ComponentCard
          title="Images"
          desc="Show snippets and their real life locations."
          className="col-span-12 sm:col-span-6 lg:col-span-4 h-fit"
          bodyClassName="overflow-y-auto max-h-[720px]"
        >
          {/* Snippet Image */}
          <div>
            <Label>Snippet (Show)</Label>
            {!isEditMode ? (
              // View mode - just display image
              snippetPreview ? (
                <div className="relative flex flex-col rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                  <img
                    src={snippetPreview}
                    alt="Snippet"
                    className="w-full object-cover object-center aspect-video"
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-6">
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                    No snippet image uploaded
                  </p>
                </div>
              )
            ) : (
              // Edit mode - allow upload/change
              <div className="relative flex flex-col rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                {snippetPreview && (
                  <>
                    {snippetChanged && (
                      <button
                        type="button"
                        onClick={clearSnippetImage}
                        className="absolute right-2 top-2 z-10 rounded-full bg-gray-800 p-1 text-white hover:bg-gray-700 transition"
                      >
                        <XMarkIcon className="size-4" />
                      </button>
                    )}
                    <img
                      src={snippetPreview}
                      alt="Snippet"
                      className="w-full object-cover object-center aspect-video"
                    />
                  </>
                )}
                <div
                  {...getSnippetRootProps()}
                  className={`
                    cursor-pointer p-3 transition border-t border-gray-200 dark:border-gray-700
                    ${isSnippetDragActive ? "bg-brand-50 dark:bg-brand-900/20" : ""}
                  `}
                >
                  <input {...getSnippetInputProps()} />
                  <Button
                    variant="outlined"
                    size="xs"
                    className="w-full"
                    type="button"
                  >
                    {snippetPreview ? "Change Image" : "Upload Image"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Reference Image */}
          <div>
            <Label>Reference (Real Location)</Label>
            {!isEditMode ? (
              // View mode - just display image
              referencePreview ? (
                <div className="relative flex flex-col rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                  <img
                    src={referencePreview}
                    alt="Reference"
                    className="w-full object-cover object-center aspect-video"
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-6">
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                    No reference image uploaded
                  </p>
                </div>
              )
            ) : (
              // Edit mode - allow upload/change
              <div className="relative flex flex-col rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                {referencePreview && (
                  <>
                    {referenceChanged && (
                      <button
                        type="button"
                        onClick={clearReferenceImage}
                        className="absolute right-2 top-2 z-10 rounded-full bg-gray-800 p-1 text-white hover:bg-gray-700 transition"
                      >
                        <XMarkIcon className="size-4" />
                      </button>
                    )}
                    <img
                      src={referencePreview}
                      alt="Reference"
                      className="w-full object-cover object-center aspect-video"
                    />
                  </>
                )}
                <div
                  {...getReferenceRootProps()}
                  className={`
                    cursor-pointer p-3 transition border-t border-gray-200 dark:border-gray-700
                    ${isReferenceDragActive ? "bg-brand-50 dark:bg-brand-900/20" : ""}
                  `}
                >
                  <input {...getReferenceInputProps()} />
                  <Button
                    variant="outlined"
                    size="xs"
                    className="w-full"
                    type="button"
                  >
                    {referencePreview ? "Change Image" : "Upload Image"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ComponentCard>

        {/* Form Section */}
        <ComponentCard
          title="Details"
          desc={isEditMode ? "Edit the scene details." : "Scene information."}
          className="col-span-12 sm:col-span-6 lg:col-span-8 h-fit"
        >
          <div className="flex flex-col">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              {/* Name */}
              <div className="col-span-2">
                <Label>Name</Label>
                {isEditMode ? (
                  <Input
                    type="text"
                    placeholder="Enter scene name"
                    {...register("name")}
                    error={!!errors.name}
                    hint={errors.name?.message || ""}
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.name}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="col-span-2">
                <Label>Description</Label>
                {isEditMode ? (
                  <TextArea
                    placeholder="Enter scene description (optional)"
                    {...register("description")}
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.description || "-"}
                  </p>
                )}
              </div>

              {/* Show */}
              <div className="col-span-2">
                <Label>Show</Label>
                {isEditMode ? (
                  <>
                    <Controller
                      name="showId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={showOptionsWithSelected.map((s) => ({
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
                  </>
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.show?.title || scene.show?.alternativeTitle || "-"}
                  </p>
                )}
              </div>

              {/* Latitude */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Latitude</Label>
                {isEditMode ? (
                  <Input
                    type="text"
                    placeholder="e.g., 35.6762"
                    {...register("latitude")}
                    error={!!errors.latitude}
                    hint={errors.latitude?.message || "Range: -90 to 90"}
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.latitude}
                  </p>
                )}
              </div>

              {/* Longitude */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Longitude</Label>
                {isEditMode ? (
                  <Input
                    type="text"
                    placeholder="e.g., 139.6503"
                    {...register("longitude")}
                    error={!!errors.longitude}
                    hint={errors.longitude?.message || "Range: -180 to 180"}
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.longitude}
                  </p>
                )}
              </div>

              {/* Difficulty */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Difficulty</Label>
                {isEditMode ? (
                  <>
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
                  </>
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.difficulty?.name || "-"}
                  </p>
                )}
              </div>

              {/* Region */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Region</Label>
                {isEditMode ? (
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
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.region?.name || "-"}
                  </p>
                )}
              </div>

              {/* Prefecture */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Prefecture</Label>
                {isEditMode ? (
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
                      />
                    )}
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.prefecture?.name || "-"}
                  </p>
                )}
              </div>

              {/* City */}
              <div className="col-span-2 lg:col-span-1">
                <Label>City</Label>
                {isEditMode ? (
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
                      />
                    )}
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300 py-2">
                    {scene.city?.name || "-"}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 mt-8 lg:justify-between">
              <Button
                key="delete-scene-btn"
                size="sm"
                variant="outlined"
                color="error"
                onClick={() => openModal("scene-delete")}
                startIcon={<TrashBinIcon className="size-4 -ml-[2px]" />}
                disabled={isEditMode}
                className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                Delete Scene
              </Button>

              <div className="flex items-center gap-3">
                {isEditMode ? (
                  <>
                    <Button
                      key="cancel-edit-scene-btn"
                      size="sm"
                      variant="outlined"
                      onClick={handleCancel}
                      disabled={updateMutation.isPending}
                    >
                      Cancel
                    </Button>
                    <Button
                      key="submit-edit-scene-btn"
                      size="sm"
                      type="button"
                      color="success"
                      onClick={handleSubmit(onSubmit)}
                      loading={updateMutation.isPending}
                    >
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <Button
                    key="edit-scene-btn"
                    size="sm"
                    onClick={() => setIsEditMode(true)}
                    startIcon={<PencilIcon className="size-4 -ml-[2px]" />}
                  >
                    Edit Scene
                  </Button>
                )}
              </div>
            </div>
          </div>
        </ComponentCard>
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
              Are you sure you want to delete <b>"{scene?.name}"</b> scene?
            </p>
          </div>

          <div className="flex items-center gap-3 mt-6 lg:justify-end">
            <Button size="sm" variant="outlined" onClick={() => {
              closeModal("scene-delete")
            }}>
              Cancel
            </Button>
            <Button size="sm" color="error" type="button" loading={
              deleteMutation.isPending
            }
              onClick={() => scene && onDelete(scene.id)}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}